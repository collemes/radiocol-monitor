"""Testa se um endereço de streaming está realmente entregando áudio."""
import asyncio
import re
import ssl
from collections import defaultdict
from dataclasses import dataclass
from urllib.parse import urljoin, urlparse

import aiohttp

from . import config
from .extract import parece_stream, parece_video
from .rede import ip_para_conexao

PLAYLIST_CT = ("mpegurl", "x-scpls", "pls+xml")
AUDIO_CT = ("audio/", "application/ogg", "video/mp2t", "application/octet-stream", "video/mp4")

# Servidor https antigo que o OpenSSL 3 do robô recusa, mas que Chrome e Firefox abrem normalmente (o áudio TOCA
# no site):
#  - sem a extensão de renegociação segura (RFC 5746): UNSAFE_LEGACY_RENEGOTIATION_DISABLED;
#  - só com cifras de troca de chave RSA (AES128-GCM-SHA256, AES128-SHA…), que o Python tirou da lista padrão mas os
#    navegadores ainda oferecem: o servidor responde SSLV3_ALERT_HANDSHAKE_FAILURE.
# Só nesses casos o robô repete o teste UMA vez com o contexto "de navegador" (TLS 1.2 ou mais novo, as mesmas
# cifras do Chrome e o certificado continua sendo verificado). Se ainda falhar, a rádio fica fora do ar.
SSL_LEGADO_MOTIVOS = ("UNSAFE_LEGACY_RENEGOTIATION_DISABLED", "SSLV3_ALERT_HANDSHAKE_FAILURE")
CIFRAS_NAVEGADOR = ("ECDHE+AESGCM:ECDHE+CHACHA20:ECDHE+AES:AES128-GCM-SHA256:AES256-GCM-SHA384:"
                    "AES128-SHA:AES256-SHA:!aNULL:!eNULL:!PSK:!SRP:!DSS:@SECLEVEL=1")


def _ctx_legado():
    ctx = ssl.create_default_context()
    ctx.options |= getattr(ssl, "OP_LEGACY_SERVER_CONNECT", 0x4)
    ctx.minimum_version = ssl.TLSVersion.TLSv1_2      # como o Chrome: TLS 1.0/1.1 continuam recusados
    try:
        ctx.set_ciphers(CIFRAS_NAVEGADOR)
    except ssl.SSLError:
        pass
    return ctx


# Servidor https que manda só o próprio certificado, sem o intermediário da autoridade ("unable to get local issuer
# certificate", código 20 do OpenSSL). Chrome, Edge e Safari buscam o intermediário que falta no endereço indicado
# dentro do próprio certificado (extensão AIA, "caIssuers") e o áudio TOCA no site; o Firefox já traz esses
# intermediários embutidos. O robô faz o mesmo que o navegador: baixa o(s) intermediário(s) do AIA (até 3 níveis)
# e repete o teste UMA vez. A cadeia continua sendo verificada até uma raiz confiável do sistema: raiz baixada
# (autoassinada) nunca é aceita e a cadeia parcial (o intermediário baixado como âncora) fica desligada.
CERT_SEM_INTERMEDIARIO = 20
AIA_MAX_NIVEIS = 3


def aia_ca_issuers(der: bytes):
    """Endereços http(s) do intermediário (AIA caIssuers) dentro de um certificado DER; [] se não houver."""
    try:
        from cryptography import x509
        from cryptography.x509.oid import AuthorityInformationAccessOID, ExtensionOID
        cert = x509.load_der_x509_certificate(der)
        aia = cert.extensions.get_extension_for_oid(ExtensionOID.AUTHORITY_INFORMATION_ACCESS).value
    except Exception:
        return []
    return [d.access_location.value for d in aia
            if d.access_method == AuthorityInformationAccessOID.CA_ISSUERS
            and str(d.access_location.value).lower().startswith(("http://", "https://"))]


def certs_baixados(body: bytes):
    """Certificados (DER) de um arquivo baixado do AIA: DER, PEM ou PKCS#7 (.p7c)."""
    try:
        from cryptography import x509
        from cryptography.hazmat.primitives.serialization import Encoding, pkcs7
    except Exception:
        return []
    for carrega in (lambda b: [x509.load_der_x509_certificate(b)],
                    x509.load_pem_x509_certificates,
                    pkcs7.load_der_pkcs7_certificates,
                    pkcs7.load_pem_pkcs7_certificates):
        try:
            return [c.public_bytes(Encoding.DER) for c in carrega(body)]
        except Exception:
            continue
    return []


def autoassinado(der: bytes) -> bool:
    try:
        from cryptography import x509
        c = x509.load_der_x509_certificate(der)
        return c.issuer == c.subject
    except Exception:
        return True                  # na dúvida, não usa


def ssl_motivo(err) -> str:
    """Código curto do erro TLS (WRONG_VERSION_NUMBER, UNEXPECTED_EOF_WHILE_READING…) para o relatório e para
    o diagnóstico do dia seguinte. Só letras maiúsculas, dígitos e "_" (nunca casa com "Reset"/"Disconnected",
    que o robô usa para reconhecer bloqueio estrangeiro)."""
    r = getattr(err, "reason", None) or ""
    if not r and isinstance(err, ssl.SSLEOFError):
        r = "EOF"
    r = re.sub(r"[^A-Z0-9_]", "", str(r).upper().replace(" ", "_"))
    return r[:40]


def precisa_ssl_legado(err) -> bool:
    return isinstance(err, ssl.SSLError) and ssl_motivo(err) in SSL_LEGADO_MOTIVOS


def cert_motivo(err) -> str:
    """Motivo curto do certificado recusado (cadeia incompleta, vencido, nome diferente, autoassinado)."""
    ce = getattr(err, "certificate_error", None) or err
    m = getattr(ce, "verify_message", None) or ""
    return re.sub(r"[^\w ,.:'-]", "", str(m))[:60]


@dataclass
class Result:
    ok: bool
    reason: str = ""
    url: str = ""
    content_type: str = ""

    @property
    def http_only(self):
        return self.ok and self.url.lower().startswith("http://")


_MP3_BR = {  # kbps por (versão, layer) — só o necessário para medir o quadro
    (3, 1): [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],   # MPEG1 layer III
    (3, 2): [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],  # MPEG1 layer II
    (2, 1): [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],       # MPEG2/2.5 layer III/II
}
_MP3_SR = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}


def _mp3_frame_len(b, i):
    if b[i] != 0xFF or (b[i + 1] & 0xE0) != 0xE0:
        return 0
    ver, layer = (b[i + 1] >> 3) & 3, (b[i + 1] >> 1) & 3
    bri, sri, pad = b[i + 2] >> 4, (b[i + 2] >> 2) & 3, (b[i + 2] >> 1) & 1
    if ver == 1 or layer == 0 or bri in (0, 15) or sri == 3:
        return 0
    table = _MP3_BR.get((ver, layer)) or (_MP3_BR[(2, 1)] if ver in (0, 2) else None)
    if not table:
        return 0
    br, sr = table[bri] * 1000, _MP3_SR[ver][sri]
    coef = 144 if ver == 3 else 72
    return int(coef * br / sr) + pad


def _adts_frame_len(b, i):
    if b[i] != 0xFF or (b[i + 1] & 0xF6) != 0xF0 or ((b[i + 2] >> 2) & 0xF) > 12:
        return 0
    return ((b[i + 3] & 0x03) << 11) | (b[i + 4] << 3) | (b[i + 5] >> 5)


def _looks_audio(data: bytes) -> bool:
    """Reconhece áudio de verdade: exige DOIS quadros MP3/AAC seguidos e válidos
    (bytes soltos 0xFFEx aparecem em qualquer imagem ou arquivo binário)."""
    if data[:4] == b"OggS" or data[:4] == b"fLaC":
        return True
    if len(data) > 376 and data[0] == 0x47 and data[188] == 0x47:
        return True  # MPEG-TS
    start = 0
    if data[:3] == b"ID3" and len(data) > 10:  # pula a tag ID3
        start = 10 + ((data[6] & 0x7F) << 21 | (data[7] & 0x7F) << 14 | (data[8] & 0x7F) << 7 | (data[9] & 0x7F))
    end = min(len(data) - 8, start + 16384)
    for i in range(start, max(start, end)):
        for measure in (_mp3_frame_len, _adts_frame_len):
            n = measure(data, i)
            if n >= 7 and i + n + 6 < len(data) and measure(data, i + n):
                return True
    return False


def _is_html(data: bytes, ct: str) -> bool:
    head = data[:600].lstrip().lower()
    return "text/html" in ct or head.startswith((b"<!doctype", b"<html", b"<?xml", b"<head"))


async def _read_some(resp, limit):
    buf = bytearray()
    async for chunk in resp.content.iter_chunked(4096):
        buf.extend(chunk)
        if len(buf) >= limit:
            break
    return bytes(buf)


def _parse_playlist(text: str, base: str):
    """Devolve (tipo, lista de URLs). tipo: master|media|simple."""
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    urls = []
    if any(l.upper().startswith("[PLAYLIST]") for l in lines[:3]):
        for l in lines:
            if l.lower().startswith("file") and "=" in l:
                urls.append(l.split("=", 1)[1].strip())
        return "simple", urls
    kind = "master" if any("#EXT-X-STREAM-INF" in l for l in lines) else (
        "media" if any(l.startswith("#EXTINF") or l.startswith("#EXT-X-TARGETDURATION") for l in lines)
        else "simple")
    for l in lines:
        if not l.startswith("#"):
            urls.append(urljoin(base, l))
    return kind, urls


class Checker:
    def __init__(self, session: aiohttp.ClientSession):
        self.s = session
        self.sem = asyncio.Semaphore(config.CONCURRENCY)
        self.host_sems = defaultdict(lambda: asyncio.Semaphore(config.PER_HOST))
        self.cache = {}
        self.ssl_legado = set()          # host:porta que só conecta sem renegociação segura (ver SSL_LEGADO_MOTIVOS)
        self._ctx_leg = None
        self.ssl_aia = {}                # host:porta -> intermediários (PEM) baixados do AIA (ver CERT_SEM_INTERMEDIARIO)
        self._ctx_aia = {}
        self.ctx_base = ssl.create_default_context      # os testes trocam pela raiz de teste

    def _ssl(self, url):
        """Contexto TLS para o endereço: o padrão (True), o legado, se o servidor já precisou dele, e/ou com os
        intermediários que o servidor deixou de mandar."""
        try:
            p = urlparse(url)
            chave = f"{p.hostname}:{p.port or 443}"
        except ValueError:
            return True
        aia = self.ssl_aia.get(chave)
        if p.scheme != "https" or (chave not in self.ssl_legado and not aia):
            return True
        if aia:
            leg = chave in self.ssl_legado
            if (chave, leg) not in self._ctx_aia:
                ctx = _ctx_legado() if leg else self.ctx_base()
                ctx.verify_flags &= ~getattr(ssl, "VERIFY_X509_PARTIAL_CHAIN", 0)   # vai até a raiz do sistema
                ctx.load_verify_locations(cadata=aia)
                self._ctx_aia[(chave, leg)] = ctx
            return self._ctx_aia[(chave, leg)]
        if self._ctx_leg is None:
            self._ctx_leg = _ctx_legado()
        return self._ctx_leg

    async def _intermediarios_aia(self, url):
        """Busca, como o navegador, o(s) intermediário(s) que o servidor não mandou. PEM ou "" se não achar."""
        p = urlparse(url)
        host, porta = p.hostname, p.port or 443
        ctx0 = ssl.create_default_context()
        ctx0.check_hostname = False
        ctx0.verify_mode = ssl.CERT_NONE            # só para LER o certificado; o teste de verdade verifica tudo
        try:
            _, w = await asyncio.wait_for(asyncio.open_connection(await ip_para_conexao(host, porta), porta, ssl=ctx0,
                                                                  server_hostname=host),
                                          config.CONNECT_TIMEOUT)
            der = w.get_extra_info("ssl_object").getpeercert(binary_form=True)
            w.close()
        except Exception:
            return ""
        pems = []
        for _ in range(AIA_MAX_NIVEIS):
            urls = aia_ca_issuers(der or b"")
            if not urls:
                break
            try:
                async with self.s.get(urls[0], headers={"User-Agent": config.USER_AGENT}, allow_redirects=True,
                                      timeout=aiohttp.ClientTimeout(total=config.READ_TIMEOUT + 5)) as r:
                    if r.status >= 400:
                        break
                    body = await r.content.read(256 * 1024)
            except Exception:
                break
            novos = [c for c in certs_baixados(body) if not autoassinado(c)]   # raiz baixada nunca vira confiável
            if not novos:
                break
            pems += [ssl.DER_cert_to_PEM_cert(c) for c in novos]
            der = novos[0]
        return "".join(pems)

    async def check(self, url: str) -> Result:
        if not url:
            return Result(False, "sem endereço")
        if url in self.cache:
            return self.cache[url]
        try:
            hp = urlparse(url)
            host_key = f"{hp.hostname}:{hp.port}"
        except ValueError:
            host_key = url
        # primeiro espera a vez do servidor, depois uma vaga geral; só então o relógio começa
        async with self.host_sems[host_key], self.sem:
            try:
                r = await asyncio.wait_for(self._check(url, 0), config.READ_TIMEOUT + config.CONNECT_TIMEOUT + 8)
            except asyncio.TimeoutError:
                r = Result(False, "tempo esgotado", url)
            except Exception as e:  # nunca derruba a execução
                r = Result(False, f"erro: {type(e).__name__}", url)
            # https que redireciona para http (ex.: stream.loopert.com): o Chrome promove o áudio
            # para https sozinho; se o destino também responde em https, o post toca no site
            if r.ok and url.lower().startswith("https://") and r.url.lower().startswith("http://"):
                try:
                    r2 = await asyncio.wait_for(self._check("https://" + r.url[7:], 1),
                                                config.READ_TIMEOUT + config.CONNECT_TIMEOUT + 8)
                    if r2.ok:
                        r = Result(True, r.reason, url, r.content_type)
                except Exception:
                    pass
        self.cache[url] = r
        return r

    async def _check(self, url, depth) -> Result:
        if depth > 3:
            return Result(False, "playlist em excesso de níveis", url)
        if not parece_stream(url):
            return Result(False, "não é endereço de transmissão (página de status, prévia de música ou arquivo)", url)
        if parece_video(url):
            # vinheta/propaganda em vídeo do site: tem áudio dentro, mas não é a rádio ao vivo
            return Result(False, "arquivo de vídeo/anúncio, não é a transmissão ao vivo", url)
        timeout = aiohttp.ClientTimeout(total=None, sock_connect=config.CONNECT_TIMEOUT,
                                        sock_read=config.READ_TIMEOUT)
        headers = {"User-Agent": config.USER_AGENT, "Icy-MetaData": "0", "Accept": "*/*",
                   "Referer": config.SITE_URL + "/"}  # como o player do site faria
        try:
            async with self.s.get(url, headers=headers, timeout=timeout, allow_redirects=True,
                                  max_redirects=6, ssl=self._ssl(url)) as resp:
                ct = (resp.headers.get("Content-Type") or "").lower()
                final = str(resp.url)
                if resp.status >= 400:
                    return Result(False, f"HTTP {resp.status}", final, ct)
                # arquivo com tamanho fechado e sem cabeçalho de rádio (icy-*): é uma música/prévia (ex.: Spotify
                # p.scdn.co/mp3-preview, 30 s), não a transmissão ao vivo. HLS tem a sua própria verificação.
                tamanho = resp.headers.get("Content-Length")
                icy = any(k.lower().startswith("icy-") for k in resp.headers.keys())
                lista_ct = any(k in ct.lower() for k in ("mpegurl", "scpls", "pls+xml"))   # playlist (m3u8, pls)
                if (tamanho and tamanho.isdigit() and int(tamanho) < 25_000_000 and not icy and not lista_ct
                        and ct.startswith("audio/") and not final.lower().split("?")[0].endswith((".m3u8", ".m3u", ".pls"))):
                    return Result(False, "arquivo de áudio de tamanho fechado (música/prévia), não é transmissão ao vivo",
                                  final, ct)
                data = await asyncio.wait_for(_read_some(resp, 32 * 1024), config.READ_TIMEOUT)
        except aiohttp.ClientConnectorCertificateError as e:
            ce = getattr(e, "certificate_error", None)
            if getattr(ce, "verify_code", None) == CERT_SEM_INTERMEDIARIO:
                p = urlparse(url)
                chave = f"{p.hostname}:{p.port or 443}"
                if chave not in self.ssl_aia:
                    self.ssl_aia[chave] = ""                 # uma tentativa só por servidor
                    pem = await self._intermediarios_aia(url)
                    if pem:
                        self.ssl_aia[chave] = pem
                        return await self._check(url, depth)
            m = cert_motivo(e)
            return Result(False, "certificado SSL inválido" + (f" ({m})" if m else ""), url)
        except aiohttp.ClientConnectorError as e:
            oe = e.os_error
            if precisa_ssl_legado(oe):
                p = urlparse(url)
                chave = f"{p.hostname}:{p.port or 443}"
                if chave not in self.ssl_legado:
                    self.ssl_legado.add(chave)
                    return await self._check(url, depth)
            if isinstance(oe, ssl.SSLError) and ssl_motivo(oe):
                return Result(False, f"sem conexão ({oe.__class__.__name__}: {ssl_motivo(oe)})", url)
            return Result(False, f"sem conexão ({oe.__class__.__name__})", url)
        except (aiohttp.ClientResponseError, aiohttp.ServerDisconnectedError,
                aiohttp.ClientPayloadError) as e:
            # Shoutcast v1 responde "ICY 200 OK", que não é HTTP padrão
            return await self._raw_icy(url, str(e))
        except asyncio.TimeoutError:
            return Result(False, "tempo esgotado", url)

        lower = final.lower().split("?")[0]
        head = data[:64].lstrip()
        if (any(p in ct for p in PLAYLIST_CT) or lower.endswith((".m3u8", ".m3u", ".pls"))
                or head.startswith(b"#EXTM3U") or head.lower().startswith(b"[playlist]")):
            return await self._playlist(final, data, depth)
        if _is_html(data, ct):
            return Result(False, "responde página HTML, não áudio", final, ct)
        if ct.startswith(("image/", "text/", "application/json", "application/javascript", "font/")):
            return Result(False, f"não é áudio ({ct.split(';')[0]})", final, ct)
        if len(data) < config.MIN_AUDIO_BYTES:
            return Result(False, f"poucos dados ({len(data)} bytes)", final, ct)
        if ct.startswith(("audio/", "application/ogg", "video/mp2t")) or _looks_audio(data):
            return Result(True, "ok", final, ct)
        return Result(False, f"conteúdo não reconhecido ({ct or 'sem tipo'})", final, ct)

    async def _playlist(self, url, data, depth):
        text = data.decode("utf-8", "ignore")
        kind, urls = _parse_playlist(text, url)
        if not urls:
            return Result(False, "playlist vazia", url)
        if kind == "media":
            if "#EXT-X-ENDLIST" in text.upper():
                dur = 0.0
                for m in re.finditer(r"#EXTINF:\s*([\d.]+)", text):
                    dur += float(m.group(1))
                if dur <= config.CLIPE_MAX_S:
                    return Result(False, f"gravação curta ({dur:.0f} s), não é transmissão ao vivo", url)
            # HLS: basta o primeiro segmento responder
            seg = urls[-1]
            try:
                async with self.s.get(seg, headers={"User-Agent": config.USER_AGENT}, ssl=self._ssl(seg),
                                      timeout=aiohttp.ClientTimeout(total=config.READ_TIMEOUT + 5)) as r:
                    if r.status >= 400:
                        return Result(False, f"segmento HLS HTTP {r.status}", url)
                    chunk = await r.content.read(2048)
                    if not chunk:
                        return Result(False, "segmento HLS vazio", url)
            except Exception as e:
                return Result(False, f"segmento HLS falhou ({type(e).__name__})", url)
            return Result(True, "ok (HLS)", url, "application/vnd.apple.mpegurl")
        # master HLS ou .m3u/.pls simples: testa o primeiro item que funcionar
        last = None
        for u in urls[:3]:
            r = await self._check(u, depth + 1)
            if r.ok:
                # Para HLS master mantemos a URL da playlist (é ela que vai no player)
                return Result(True, r.reason, url if kind == "master" else r.url, r.content_type)
            last = r
        return Result(False, f"playlist sem item válido ({last.reason if last else ''})", url)

    async def _raw_icy(self, url, err):
        p = urlparse(url)
        host = p.hostname
        tls = p.scheme == "https"
        port = p.port or (443 if tls else 80)
        path = (p.path or "/") + (("?" + p.query) if p.query else "")
        try:
            leg = self._ssl(url)
            ctx = (leg if isinstance(leg, ssl.SSLContext) else ssl.create_default_context()) if tls else None
            reader, writer = await asyncio.wait_for(
                asyncio.open_connection(await ip_para_conexao(host, port), port, ssl=ctx,
                                        server_hostname=host if tls else None), config.CONNECT_TIMEOUT)
            writer.write((f"GET {path} HTTP/1.0\r\nHost: {host}\r\nUser-Agent: {config.USER_AGENT}\r\n"
                          f"Referer: {config.SITE_URL}/\r\n"
                          "Icy-MetaData: 0\r\nAccept: */*\r\n\r\n").encode())
            await writer.drain()
            first = await asyncio.wait_for(reader.readline(), config.READ_TIMEOUT)
            if not (first.startswith(b"ICY 200") or (first.startswith(b"HTTP/") and b" 200" in first)):
                writer.close()
                return Result(False, f"resposta inválida ({first[:40]!r})", url)
            data = b""
            while len(data) < 32 * 1024:
                chunk = await asyncio.wait_for(reader.read(4096), config.READ_TIMEOUT)
                if not chunk:
                    break
                data += chunk
            writer.close()
            body = data.split(b"\r\n\r\n", 1)[-1]
            if _is_html(body, ""):
                return Result(False, "responde página HTML, não áudio", url)
            if len(body) >= config.MIN_AUDIO_BYTES:
                return Result(True, "ok (ICY)", url, "audio/mpeg")
            return Result(False, "poucos dados (ICY)", url)
        except Exception as e:
            return Result(False, f"erro de protocolo ({type(e).__name__})", url)
