"""Procura um endereço de streaming novo para uma rádio que parou de tocar.

Ordem de busca (da mais para a menos confiável):
  1. variações do mesmo endereço (http -> https, /; , /stream ...)  -> aplica sozinho
  2. outros endereços que já estão no texto do post                 -> aplica sozinho
  3. site oficial da emissora (link no post) e iframes do player      -> aplica sozinho se só houver 1
  4. Radio Browser (base aberta e gratuita, radio-browser.info)       -> aplica só com nome+frequência batendo
"""
import asyncio
import random
import re
from difflib import SequenceMatcher
from urllib.parse import parse_qsl, quote, urljoin, urlparse, urlsplit

import aiohttp

from . import config
import json

from .navegador import Navegador
from .extract import band, desescapa, ler_tudo, extract_streams, frequency, name_tokens, norm, parece_video

IFRAME_RE = re.compile(r"""<iframe\b[^>]*?\b(?:data-)?src\s*=\s*["']([^"']+)["']""", re.I)
SCRIPT_SRC_RE = re.compile(r"""<script\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']""", re.I)
LINK_RE = re.compile(r"""<a\b[^>]*?\bhref\s*=\s*["']([^"'#]+)["'][^>]*>(.*?)</a>""", re.I | re.S)
API_RE = re.compile(r"""["'`]((?:https?://[^"'`\s]+)?/(?:wp-json|api)/[^"'`\s]*|[^"'`\s]+\.json(?:\?[^"'`\s]*)?)["'`]""", re.I)
POPUP_RE = re.compile(r"""window\.open\(\s*["']([^"']+)["']""", re.I)
# páginas e scripts que costumam ter o player da rádio
PLAYER_HINT_RE = re.compile(r"ao[-_ ]?vivo|player|ou[çc]a|ouvir|escute|listen|live|radio[-_ ]?online|stream|tocador", re.I)
SKIP_HOST_RE = re.compile(r"youtube|youtu\.be|facebook|instagram|google|twitter|x\.com|tiktok|whatsapp|wa\.me|"
                          r"doubleclick|gstatic|cloudflare|jquery|bootstrap|wp-includes|recaptcha|cookie|analytics|"
                          r"hotjar|clarity|pixel|fonts\.|gravatar|addtoany|sharethis|onesignal", re.I)
BROWSER_HEADERS = {
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.6",
}
RB_SERVERS = [
    "https://de1.api.radio-browser.info",
    "https://fi1.api.radio-browser.info",
    "https://de2.api.radio-browser.info",
    "https://all.api.radio-browser.info",
]


# parâmetros que só servem de "anti-cache", rastreamento ou sessão: o servidor toca igual sem eles
RUIDO_QUERY = {"type", "nocache", "ver", "_", "id", "source", "t", "ts", "time", "cache", "rand", "r", "v"}
RASTREIO_QUERY = {"fbclid", "gclid", "lang", "dist", "tdsdk", "pname", "pversion", "banners", "burst-time", "sbmid",
                  "rj-ttl", "rj-tok"}
# pontos de montagem padrão dos painéis de streaming (não identificam a rádio; quem identifica é a porta)
PONTOS_GENERICOS = {"/;", "/stream", "/live", "/;stream.mp3", "/stream.mp3", "/live.mp3", "/aovivo", "/radio",
                    "/autodj"}
PONTO_COMPOSTO_RE = re.compile(r"^/+(?:(?:stream|live|;)/+)*(?:stream|live|;)?/*"
                               r"(?:;?stream(?:/1/?|\.mp3)?)?$", re.I)   # só sid 1: outro sid pode ser outra emissora
PONTOS_GENERICOS_NOMES = {x.strip("/;").split(".")[0] for x in PONTOS_GENERICOS} | {"radio", "live", "stream", "aovivo", "fm", "am"}


def _origem_no_proxy(url: str, p):
    """Proxies de player que embrulham o stream da rádio no próprio endereço
    (…/stream1234?http://IP:PORTA/;  …/proxy.php?ip=X&port=P&mount=/stream  …/?q=http://…).
    Quando o proxy cai, o servidor de origem — o MESMO stream — costuma continuar no ar."""
    q = p.query or ""
    if re.match(r"https?://", q, re.I):
        return q
    try:
        params = dict((k.lower(), v) for k, v in parse_qsl(q, keep_blank_values=True))
    except ValueError:
        return None
    for k in ("url", "q", "u", "stream", "src", "quest"):
        v = params.get(k) or ""
        if re.match(r"https?://[^/\s]+", v, re.I):
            return v
    ip, porta = params.get("ip") or params.get("host") or params.get("server"), params.get("port") or params.get("porta")
    if ip and porta and re.fullmatch(r"[A-Za-z0-9.-]+", ip) and porta.isdigit():
        mount = params.get("mount") or "/"
        if not mount.startswith("/"):
            mount = "/" + mount
        return f"http://{ip}:{porta}{mount}"
    return None


def _query_so_ruido(p):
    """O endereço tem query, mas só de anti-cache/rastreamento (?type=http&nocache=1, ?1794855577, ?fbclid=…)."""
    if not p.query or re.search(r"\.(php|aspx?|cgi|jsp)$", p.path or "", re.I):
        return False
    try:
        pares = parse_qsl(p.query, keep_blank_values=True)
    except ValueError:
        return False
    if not pares:
        return False
    # na raiz de um servidor compartilhado a query pode escolher a rádio: só com porta própria
    if (p.path or "/") == "/" and (p.port in (None, 80, 443)):
        return False
    for k, v in pares:
        k = k.lower()
        if k in RASTREIO_QUERY or k.startswith("utm_"):
            continue
        if re.fullmatch(r"[\d&]+", k) and not v:          # ?1794855577  ?&1630278471824
            continue
        # anti-cache: só com valor numérico/vazio ou tipo de arquivo (?type=http, ?id=1565655919529, ?_=3)
        # — um valor com nome (?id=radiox) pode escolher a rádio e nunca é removido
        if k in RUIDO_QUERY and re.fullmatch(r"\d*|https?|\.?(mp3|aac|m3u|ogg)|site|website|[0-9a-f]{20,}", v, re.I):
            continue
        return False
    return True


# Shoutcast em http://host:porta/ não toca no site (https). O mesmo servidor costuma aceitar https na mesma
# porta: testa https://host:porta/;stream/1 e depois https://host:porta/; — só vale se vier Content-Type de áudio.
SHOUT_HTTPS_RE = re.compile(r"^https://[^/]+:\d+/;(?:stream/1)?$", re.I)
AUDIO_CT_SHOUT = ("audio/mpeg", "audio/aacp", "audio/aac", "audio/x-aac", "audio/mp3")


def shoutcast_https(url: str):
    """http://host:porta/ (ou /;, /stream, /;stream/1) -> [https://host:porta/;stream/1, https://host:porta/;]"""
    try:
        p = urlsplit(url)
        porta = p.port
    except ValueError:
        return []
    caminho = (p.path or "/").lower()
    if p.scheme != "http" or porta in (None, 80, 443) or p.query or \
            caminho not in ("", "/", "/;", "/;stream/1", "/stream", "/;stream.mp3"):
        return []
    raiz = f"https://{p.hostname}:{porta}"
    return [raiz + "/;stream/1", raiz + "/;"]


SSL_FALHA_RE = re.compile(r"certificado SSL|SSLError|SSLCertVerification|CertificateError", re.I)


def audio_ok(url: str, res) -> bool:
    """Para os endereços da regra Shoutcast https, exige Content-Type de áudio (audio/mpeg ou audio/aacp)."""
    if not res.ok:
        return False
    if SHOUT_HTTPS_RE.match(url):
        return (getattr(res, "content_type", "") or "").split(";")[0].strip().lower() in AUDIO_CT_SHOUT
    return True


# servidores do KSHost que passaram para o domínio brascast.com (mesma numeração htsNN, mesmas portas)
KSHOST_PROXY = ("player-ssl.kshost.com.br",)
# Provedor que desligou o servidor antigo (sem DNS) e passou as rádios para servidores AzuraCast novos, com outra
# porta e outro ponto: o catálogo (/api/stations) dos servidores novos diz qual emissora é de qual cidade.
# CM Áudio e Vídeo: audioN.cmaudioevideo.com (sem DNS desde nov/2026) -> azura1..6.cmaudioevideo.com (o dono e
# os diretórios já trocaram assim 15+ posts: Nossa Rádio Caibi, Clock FM, Mauá FM, Lidersom…).
PROVEDOR_CATALOGOS = (
    (re.compile(r"^audio\d{1,2}\.cmaudioevideo\.com$"),
     tuple(f"https://azura{n}.cmaudioevideo.com" for n in range(1, 7))),
)
# erro de quem não responde (firewall que ignora/recusa/derruba o acesso de fora do Brasil), não "endereço errado"
SEM_RESPOSTA_RE = re.compile(r"tempo esgotado|Refused|Reset|Disconnected")
BRASCAST_SERVIDORES = [f"hts{n:02d}" for n in range(1, 13)]


def pontos_kshost(path: str):
    """Pontos a testar no servidor novo: o do post (sem .aac/.mp3) e os padrões do painel (/live, /stream)."""
    ponto = re.sub(r"\.(aac|mp3)$", "", (path or "").rstrip(";")) or "/live"
    if ponto.lower() not in PONTOS_GENERICOS:
        ponto = "/live"
    return list(dict.fromkeys([ponto, "/live", "/stream"]))


# Frente SSL "por porta": um só nome https (ssl.provedor:PORTA) que repassa cada PORTA a UM servidor do provedor —
# então a porta é única no provedor. Quando a frente cai (ou só esgota o tempo para o robô, fora do Brasil), a MESMA
# porta no servidor de verdade é o mesmo stream. O servidor não aparece no endereço: testa todos e só aplica se UM
# só tocar. Confirmado nos posts: hdradios ssl:7506->sv12, ssl:7706->sv13, ssl:7246->sv11; streamproarte
# ssl:7090->stm1, ssl:7050->stm2 (nenhuma porta aparece em dois svNN/stmN nos posts e diretórios).
FRENTES_SSL = (
    # (host da frente, servidores, pontos a testar a partir do caminho do post, nome para o relatório)
    ("player-ssl.kshost.com.br", tuple(f"{s}.brascast.com" for s in BRASCAST_SERVIDORES), "kshost",
     "KSHost -> Brascast"),
    ("ssl.hdradios.net", tuple(f"sv{n}.hdradios.net" for n in range(1, 21)), "generico", "HD Rádios: ssl -> svNN"),
    ("ssl.streamproarte.com.br", tuple(f"stm{n}.streamproarte.com.br" for n in range(1, 5)), "generico",
     "StreamProArte: ssl -> stmN"),
)


# Frente SSL "por caminho": o proxy https do painel leva a PORTA da rádio no caminho (host/player-ssl/PORTA/;) e a
# repassa a UM servidor do provedor, que não aparece no endereço. Mesma ideia das FRENTES_SSL: a porta é única no
# provedor. Confirmado: Painel Vox player-ssl/8066 -> stm8.painelvox.com:8066 (post) e player-ssl/8052 (Difusora
# Bagé, post) -> stm8.painelvox.com:8052/; (tudoradio). Em 22/12/2026 o proxy parou de responder (3 posts).
FRENTES_SSL_CAMINHO = (
    # (host do proxy, caminho com a porta, servidores, nome para o relatório)
    ("player.painelvox.com", re.compile(r"^/player-ssl/(\d{4,5})(?:/|/;|/;stream/1|/stream)?$", re.I),
     tuple(f"stm{n}.painelvox.com" for n in range(1, 13)), "Painel Vox: player-ssl -> stmN"),
)


def frente_ssl(url: str):
    """(servidores, porta, pontos, nome) quando o endereço é uma frente SSL por porta com ponto genérico; senão None.
    Ponto com nome próprio (/radiox) não entra: só a porta identifica a rádio com certeza."""
    try:
        p = urlsplit(url or "")
        porta = p.port
    except ValueError:
        return None
    host = (p.hostname or "").lower()
    for h, cam_re, servidores, nome in FRENTES_SSL_CAMINHO:
        mc = cam_re.match(p.path or "") if h == host and porta in (None, 443) and not p.query else None
        if mc:
            return servidores, int(mc.group(1)), ["/;", "/stream", "/live"], nome
    fr = next((f for f in FRENTES_SSL if f[0] == host), None)
    if not fr or porta in (None, 80, 443):
        return None
    servidores, modo, nome = fr[1], fr[2], fr[3]
    if modo == "kshost":
        return servidores, porta, pontos_kshost(p.path), nome
    cam = p.path or "/"
    if cam.lower() not in PONTOS_GENERICOS | {"/", ""} and not PONTO_COMPOSTO_RE.match(cam):
        return None
    proprio = cam if cam.lower() in PONTOS_GENERICOS else None
    return servidores, porta, list(dict.fromkeys([x for x in (proprio, "/stream", "/;", "/live") if x])), nome


BRLOGIC_RE = re.compile(r"^servidor(\d{1,3})(?:-(\d))?\.brlogic\.com$")


def brlogic_irmaos(url: str):
    """Brlogic: servidorNN.brlogic.com e servidorNN-K.brlogic.com (K = 1..5) são o MESMO servidor NN com nomes
    diferentes; o painel move a conta da rádio entre eles mantendo a porta (Sousa FM :7014 servidor34 -> 34-5,
    Gabriela :7734 24 <-> 24-1, Vibe :8180 36 -> 36-5, Clube :7108 39 -> 39-2… — nos posts e diretórios, mesma
    porta no mesmo NN é sempre a mesma emissora). Devolve os endereços com a MESMA porta e o MESMO caminho nos
    outros nomes do servidor NN; [] se não for Brlogic com porta própria. Nunca outro NN (a porta se repete entre
    servidores diferentes com rádios diferentes)."""
    try:
        p = urlsplit(url or "")
        porta = p.port
    except ValueError:
        return []
    m = BRLOGIC_RE.match((p.hostname or "").lower())
    if not m or porta in (None, 80, 443):
        return []
    nn, k = m.group(1), m.group(2)
    nomes = [f"servidor{nn}"] + [f"servidor{nn}-{i}" for i in range(1, 6)]
    atual = f"servidor{nn}" + (f"-{k}" if k else "")
    cam = p.path or "/live"
    return [f"https://{h}.brlogic.com:{porta}{cam}" for h in nomes if h != atual]


def stmip_player(host, p):
    """(servidor, porta) do player do painel StmIP; [] se não for. "01" também é escrito "1" (1.stmip.net)."""
    srv = porta = None
    mh = re.match(r"^(\d{1,2})\.stmip\.net$", host)
    if mh and re.match(r"^/player\.php$", p.path or "", re.I):
        srv, porta = mh.group(1), dict(parse_qsl(p.query or "")).get("porta", "")
    mp = re.match(r"^/(\d{1,2})/(\d{4,5})/?$", p.path or "")
    if host == "player.stmip.net" and mp:
        srv, porta = mp.groups()
    if not srv or not re.fullmatch(r"\d{4,5}", porta or ""):
        return []
    return [(s, porta) for s in dict.fromkeys((srv, str(int(srv))))]


def variants(url: str, _interno=False):
    out = []
    try:
        # urlsplit, não urlparse: o urlparse corta o ";" final do Shoutcast (".../9940/;" virava path "/"
        # e gerava ".../;/;" e ".../;/stream" em vez de ".../stream" e ".../;stream.mp3")
        p = urlsplit(url)
        p.port
    except ValueError:
        return out
    host = (p.hostname or "").lower()
    # Zeno.FM: nó antigo (node-XX.zeno.fm) ou link com token vencido (?rj-tok=…) -> endereço estável
    # stream.zeno.fm/ID (mesmo ID = mesma rádio). As rádios da Radiojar migraram para a Zeno com o mesmo ID.
    mz = re.match(r"^/([a-z0-9]{8,})(?:\.(?:aac|mp3))?/?$", p.path or "", re.I)
    if mz and (host.endswith(".zeno.fm") or host.endswith(".radiojar.com")) and host != "stream.zeno.fm":
        out.append(f"https://stream.zeno.fm/{mz.group(1)}")
    if host == "stream.zeno.fm" and p.query:
        out.append(url.split("?")[0])
    # EBC (Rádios Nacional/MEC): cada emissora tem o PRÓPRIO servidor NOME-stream.ebc.com.br; o caminho certo é
    # /ebc/NOME/playlist.m3u8 (ou /index.m3u8). Caminho com erro de digitação (".../ebc/adionacionalamazonia/…")
    # dá 404 — no MESMO servidor da emissora o endereço certo é o mesmo stream (nunca o de outra praça).
    me = re.match(r"^([a-z0-9]+)-stream\.ebc\.com\.br$", host)
    if me and not _interno:
        for cam in (f"/ebc/{me.group(1)}/playlist.m3u8", "/index.m3u8"):
            if (p.path or "") != cam:
                out.append(f"https://{host}{cam}")
    # Shoutcast: página de status/música atual na porta própria da rádio (/currentsong?sid=1, /7.html, /played.html,
    # /stats, /admin.cgi) colada no lugar do áudio. Mesmo servidor, mesma porta e mesmo sid = o mesmo stream.
    ms = re.match(r"^/(?:currentsong|nextsong|7\.html|played(?:\.html)?|stats|admin\.cgi)/?$", p.path or "", re.I)
    if ms and p.port not in (None, 80, 443) and not _interno:
        sid = dict(parse_qsl(p.query or "")).get("sid", "1")
        if sid.isdigit():
            raiz = f"{p.scheme}://{p.netloc}"
            out += [f"{raiz}/stream/{sid}/"] + ([f"{raiz}/;", f"{raiz}/;stream/1", f"{raiz}/stream"] if sid == "1" else [])
    # proxy de player fora do ar: testa o servidor de origem embrulhado no endereço (o mesmo stream)
    if not _interno:
        origem = _origem_no_proxy(url, p)
        if origem and origem != url:
            out.append(origem)
            out += [v for v in variants(origem, _interno=True) if v != url]
    # StmIP: página do player do painel colada no lugar do áudio (NN.stmip.net/player.php?porta=PORTA ou
    # player.stmip.net/NN/PORTA). O áudio é a porta própria da rádio no MESMO servidor NN (o site da Rádio Liberdade
    # toca 13.stmip.net:10936/; do player.php?porta=10936; a Rádio Sim, 08.stmip.net:7116 do player.stmip.net/08/7116).
    if not _interno:
        for srv, porta in stmip_player(host, p):
            raiz = f"https://{srv}.stmip.net:{porta}"
            out += [raiz + "/;", raiz + "/stream", raiz + "/live", raiz + "/;stream/1"]
    # painel com proxy por nome (…/proxy/NOME?mp=/live): o ponto de montagem do painel mudou (/live <-> /stream)
    mm = re.search(r"([?&]mp=)(/[^&]*)", url)
    if re.match(r"^/proxy/[^/]+/?$", p.path or "") and mm:
        for m in ("/stream", "/live", "/;"):
            if m != mm.group(2):
                out.append(url[: mm.start(2)] + m + url[mm.end(2):])
    # Wowza/HLS: chunklist com número de sessão (chunklist_w123….m3u8) vence; a playlist.m3u8 é a estável
    if re.search(r"/chunklist[^/]*\.m3u8$", p.path or "", re.I):
        out.append(re.sub(r"/chunklist[^/]*\.m3u8(\?.*)?$", "/playlist.m3u8", url))
    # query só de anti-cache/rastreamento (?type=http&nocache=1, ?1794855577, ?fbclid=…): sem ela
    if _query_so_ruido(p):
        out.append(url.split("?")[0])
    if p.scheme == "http":
        out += shoutcast_https(url)                      # regra Shoutcast: ;stream/1 e ; em https, primeiro
        out.append("https://" + url[len("http://"):])
        if p.port == 80 or p.port is None:
            pass
    path = p.path or ""
    base = url.split("?")[0]
    # espaço digitado por engano no endereço (".../proxy/6798%20/;")
    if re.search(r"%20|\s", path):
        limpo = re.sub(r"(%20|\s)+", "", base)
        out.append(limpo)
        base, path = limpo, re.sub(r"(%20|\s)+", "", path)
    # raiz com query que não é só anti-cache (?id=radiox) num servidor compartilhado: a query escolhe a rádio
    raiz_ok = not p.query or _query_so_ruido(p) or p.port not in (None, 80, 443)
    if path in ("", "/") and raiz_ok:
        root = base.rstrip("/")
        out += [root + "/;", root + "/stream", root + "/;stream.mp3"]
    elif path.endswith("/;"):
        out += [base[:-2] + "/stream", base + "stream.mp3"]
    elif path.endswith(";"):
        out.append(base[:-1])
    # porta própria da rádio (Icecast/Shoutcast de painel) com ponto de montagem de nome GENÉRICO (/live, /stream…):
    # o painel trocou o ponto padrão (/live <-> /stream <-> /;). Mesma porta = mesma conta = mesmo stream.
    # Ponto com nome da rádio (/radiox) ou servidor sem porta própria (compartilhado) nunca entra aqui.
    if p.port not in (None, 80, 443) and path.lower() in PONTOS_GENERICOS:
        root = base[: -len(path)]
        out += [root + m for m in ("/;", "/stream", "/live", "/;stream.mp3") if m != path.lower()]
    # ...e ponto COMPOSTO só de pedaços genéricos (/stream/;stream/1, /;/;, /live/;stream/1, /stream/1/): é o mesmo
    # stream da porta com o caminho "remendado" pelo player; quando ele dá 404, testa os pontos padrão da porta.
    elif p.port not in (None, 80, 443) and path.strip("/") and PONTO_COMPOSTO_RE.match(path):
        root = base[: -len(path)]
        out += [root + m for m in ("/;", "/stream", "/live", "/;stream/1", "/;stream.mp3")]
    # Shoutcast atrás de proxy https dos painéis (player.xxx/proxy/PORTA, /player-ssl/PORTA, /PORTA/stream):
    # sem o ";" o Shoutcast devolve a página HTML de status em vez do áudio
    if re.search(r"/\d{3,5}/?$", path):
        root = base.rstrip("/")
        out += [root + "/;", root + "/stream", root + "/;stream.mp3"]
    elif re.search(r"/\d{3,5}/stream$", path):
        root = base[: -len("stream")]
        out += [root + ";", root + ";stream.mp3"]
    host = (p.hostname or "").lower()
    # StreamTheWorld: nó numerado (12345.live.streamtheworld.com) é temporário — some (sem DNS), dá 404 ou para de
    # responder. O redirecionador oficial com o MESMO ponto de montagem manda para um nó vivo (mesma rádio/praça).
    mt = re.match(r"^/([A-Za-z0-9_]+?)(\.(?:aac|mp3))?/?$", path)
    if re.match(r"^\d+\.live\.streamtheworld\.com$", host) and mt and not _interno:
        red = "https://playerservices.streamtheworld.com/api/livestream-redirect/" + mt.group(1) + (mt.group(2) or "")
        out.append(red)
        out += variants(red, _interno=True)
    # StreamTheWorld: o ponto de montagem mudou de nome (…AAC.aac -> …AAC_SC, sem extensão, versão MP3)
    m = re.search(r"(/api/livestream-redirect/)([A-Za-z0-9_]+?)(\.(?:aac|mp3))?$", path)
    if "streamtheworld.com" in host and m:
        pre = url[: url.index(m.group(1))] + m.group(1)
        nome = m.group(2)
        base_nome = nome[:-3] if nome.upper().endswith("AAC") else nome
        for n in (nome + "_SC", nome, base_nome + "AAC_SC", base_nome + "_SC", base_nome + ".mp3", base_nome + "AAC.aac"):
            if n != m.group(2) + (m.group(3) or ""):
                out.append(pre + n)
    # play.radio.br (Wowza/Icecast): HLS fora do ar, mas o mesmo ponto em icecast.audio no ar (e vice-versa)
    if host.endswith("play.radio.br"):
        if path.endswith("/playlist.m3u8"):
            out.append(base[: -len("playlist.m3u8")] + "icecast.audio")
        elif path.endswith("/icecast.audio"):
            out.append(base[: -len("icecast.audio")] + "playlist.m3u8")
        # o provedor migrou as rádios para o painel sintonizar.tv.br com o MESMO nome de ponto
        # (play.radio.br:8089/cacique/cacique/… -> painel.sintonizar.tv.br/stream/cacique; o site da Tua Rádio
        # já toca de lá). Só quando aplicativo e ponto têm o mesmo nome (nome próprio da rádio, não genérico).
        mp = re.match(r"^/([A-Za-z0-9_-]{4,})/([A-Za-z0-9_-]{4,})/(?:playlist\.m3u8|icecast\.audio)$", path)
        if mp and mp.group(1).lower() == mp.group(2).lower() and mp.group(2).lower() not in PONTOS_GENERICOS_NOMES:
            out.append(f"https://painel.sintonizar.tv.br/stream/{mp.group(2)}")
    # KSHost virou Brascast: htsNN.kshost.com.br não tem mais DNS; o MESMO servidor (htsNN) e a MESMA porta própria da
    # rádio respondem em htsNN.brascast.com (o dono já trocou assim vários posts; tudoradio confirma). Mesma porta
    # no mesmo servidor = mesma conta. O player do painel (app.kshost.com.br/player-ssl/htsNN/PORTA) também.
    mk = re.match(r"^(hts\d{1,2})\.kshost\.com\.br$", host)
    mp_ks = re.match(r"^/player-ssl/(hts\d{1,2})/(\d{4,5})/?$", path) if host == "app.kshost.com.br" else None
    if (mk and p.port not in (None, 80, 443)) or mp_ks:
        srv, porta = (mk.group(1), p.port) if mk else (mp_ks.group(1), int(mp_ks.group(2)))
        for ponto in pontos_kshost(path if mk else "/live"):
            out.append(f"https://{srv}.brascast.com:{porta}{ponto}")
    # Fábrica Host: Icecast compartilhado ice.fabricahost.com.br/NOME (404) -> play.wisestream.io/NOME. O provedor
    # migrou as rádios com o MESMO nome de ponto (o dono já trocou assim Magia FM e Rádio Poema). Só nome próprio.
    mw = re.match(r"^/([A-Za-z0-9_-]{4,})/?$", path)
    if host == "ice.fabricahost.com.br" and mw and mw.group(1).lower() not in PONTOS_GENERICOS_NOMES:
        out.append(f"https://play.wisestream.io/{mw.group(1)}")
        # ...e a frente nacional do MESMO provedor, ice-br.fabricahost.com.br/play/NOME, com o MESMO nome de ponto
        # (a Viola FM de Foz está nos dois endereços com o mesmo nome; 23 posts/diretórios já usam o ice-br)
        out.append(f"https://ice-br.fabricahost.com.br/play/{mw.group(1)}")
    # Brasil Stream: cada conta tem o PRÓPRIO subdomínio numérico (NNNN.brasilstream.com.br) com dois pontos de
    # montagem, /stream e /mp3 (a Rádio Clube de Foz está em 9105…/stream no tudoradio e em 9105…/mp3 no
    # radios.com.br; a Jovem Pan Ijuí, 8454, idem). Quando um dá 404, o outro da MESMA conta é o mesmo stream.
    if re.match(r"^\d{3,5}\.brasilstream\.com\.br$", host) and path.lower() in ("/stream", "/mp3") \
            and p.port in (None, 443):
        out.append(f"https://{host}" + ("/mp3" if path.lower() == "/stream" else "/stream"))
    mib = re.match(r"^/play/([A-Za-z0-9_-]{4,})/?$", path)
    if host == "ice-br.fabricahost.com.br" and mib and mib.group(1).lower() not in PONTOS_GENERICOS_NOMES:
        out.append(f"https://ice.fabricahost.com.br/{mib.group(1)}")
    # Fábrica Host, outras frentes do MESMO provedor com o MESMO nome de ponto: link assinado que vence
    # (f100.fabricahost.com.br/NOME?f=…&tid=… dá HTTP 401 quando o token expira — Aline FM, 25/12/2026) e o
    # player m-cp.fabricahost.com.br/stream/NOME (404 — Hiper FM Criciúma). O nome do ponto é a conta da rádio no
    # provedor (o mesmo nas frentes ice, ice-br/play e wisestream), então é o mesmo stream. Só nome próprio;
    # AzuraCast (/listen/…, /radio/…) do provedor não entra (lá o nome é outro esquema).
    mfh = re.match(r"^/(?:stream/)?([A-Za-z0-9_-]{4,})/?$", path)
    if host.endswith(".fabricahost.com.br") and host not in ("ice.fabricahost.com.br", "ice-br.fabricahost.com.br") \
            and mfh and mfh.group(1).lower() not in PONTOS_GENERICOS_NOMES and not _interno:
        nome = mfh.group(1)
        if p.query:
            out.append(f"https://{host}/{path.strip('/')}")          # o mesmo ponto, sem o token vencido
        out += [f"https://ice.fabricahost.com.br/{nome}", f"https://play.wisestream.io/{nome}",
                f"https://ice-br.fabricahost.com.br/play/{nome}"]
    # Proxy https do painel com a PORTA da rádio no caminho (host/PORTA/stream) e o mesmo servidor também atende
    # direto na porta (host:PORTA/stream): painel.radiosms.com.br/8058/stream e :8024/stream, radio01.zas.media/8020
    # e :8056 nos posts. Quando o proxy devolve página HTML ou 404, a MESMA porta no MESMO host é a mesma conta.
    mpp = re.match(r"^/(\d{4,5})(/|/;|/stream|/live|/;stream\.mp3|/;stream/1)?$", path, re.I)
    if mpp and p.port in (None, 443) and 1024 <= int(mpp.group(1)) <= 65535 and not p.query and not _interno:
        raiz = f"https://{host}:{mpp.group(1)}"
        out += [raiz + m for m in ("/stream", "/;", "/live")]
    # Rede Novo Tempo: o Wowza antigo stream.novotempo.com/radio/NOME/playlist.m3u8 saiu do ar; as emissoras
    # tocam em streamradio.novotempo.com/CDN-RADIO-PT/smil:NOME.smil/playlist.m3u8 com o MESMO nome da praça
    # (rntRioRJ, rntCuritibaPR…: o nome traz cidade e UF, então nunca cai em outra cidade).
    # O endereço intermediário stream.live.novotempo.com/radio/smil:NOME.smil/… (sem DNS desde dez/2026) vai para o
    # mesmo lugar, com o mesmo NOME (rntBelemPA… ou radionovotempo, a programação nacional da rede).
    mn = re.match(r"^/radio/(?:smil:)?([A-Za-z0-9_-]{4,})(?:\.smil)?/(?:playlist|chunklist[^/]*)\.m3u8$", path)
    if host in ("stream.novotempo.com", "stream.live.novotempo.com") and mn:
        out.append(f"https://streamradio.novotempo.com/CDN-RADIO-PT/smil:{mn.group(1)}.smil/playlist.m3u8")
    # UPX: o Shoutcast/Icecast sh.upx.com.br:PORTA passou para sc1s.cdn.upx.com com a MESMA porta própria da rádio
    # (o dono e os diretórios já trocaram assim Jovem Pan Presidente Prudente :8022 e Ribeirão Preto :8130). Mesma
    # porta no mesmo servidor renomeado = mesma conta. Só sh (sh2 e o proxy /proxy/HASH não têm correspondência).
    if host == "sh.upx.com.br" and p.port not in (None, 80, 443):
        out.append(f"https://sc1s.cdn.upx.com:{p.port}/stream")
    # XCast: stmNN.xcast.com.br:PORTA tem a frente SSL ssl.xcast.com.br na MESMA porta. A porta é única no provedor
    # (143 portas nos posts/diretórios: a mesma porta nunca aparece em dois stmNN; em ssl+stmNN é sempre a mesma
    # rádio — tudoradio/radios.com.br já listam a Web Rádio Atividade em ssl.xcast.com.br:8254). Só stmNN -> ssl.
    if re.match(r"^stm\d{1,3}\.xcast\.com\.br$", host) and p.port not in (None, 80, 443):
        cam = p.path or "/"
        out.append(f"https://ssl.xcast.com.br:{p.port}{cam}" + (f"?{p.query}" if p.query else ""))
        if cam.lower() != "/stream" and (cam.lower() in PONTOS_GENERICOS or PONTO_COMPOSTO_RE.match(cam)):
            out.append(f"https://ssl.xcast.com.br:{p.port}/stream")
    # DG Rádios/DG Host: o proxy liveNN.dgradios.com/station/PORTA/PONTO virou streamNN.dghost.com.br:PORTA/PONTO
    # (mesmo número de servidor, porta e ponto; o dono já trocou assim a Cancella FM :8130 e os diretórios listam
    # Sucesso Salvador :8100 e Cancella AM :8030 no endereço novo).
    mdg = re.match(r"^/station/(\d{4,5})/([A-Za-z0-9_.-]+)/?$", p.path or "")
    mdh = re.match(r"^live(\d{1,3})\.dgradios\.com$", host)
    if mdh and mdg:
        out.append(f"https://stream{mdh.group(1)}.dghost.com.br:{mdg.group(1)}/{mdg.group(2)}")
    # Ciclano: o proxy compartilhado rNN.ciclano.io/proxy/NOME/stream passou para a frente própria da conta,
    # cdn-NOME.ciclano.io/proxy/NOME/stream, com o MESMO nome (Jovem Pan SJC: r15…/proxy/radiomu1 -> o site toca
    # cdn-radiomu1…/proxy/radiomu1; jornalfm, radiosin e radiocl8 já estão assim nos posts). O nome é a conta da
    # rádio no provedor e vai no próprio servidor, então é o mesmo stream. Só nome próprio, só rNN -> cdn.
    mci = re.match(r"^/proxy/([a-z0-9][a-z0-9-]{3,})/stream/?$", path, re.I)
    if re.match(r"^r\d{1,3}\.ciclano\.io$", host) and mci and p.port in (None, 443) \
            and mci.group(1).lower() not in PONTOS_GENERICOS_NOMES:
        nome = mci.group(1).lower()
        out.append(f"https://cdn-{nome}.ciclano.io/proxy/{nome}/stream")
    # CBN Amazônia: stream.cbnamazonia.com/cbn/PRACA.m3u8 -> stream2.cbnamazonia.com.br/cbn-PRACA com o MESMO código
    # da praça (mao, mcp, rbo, blm, pvh: tudoradio e radios.com.br já usam o endereço novo). Nunca outra praça.
    mcbn = re.match(r"^/cbn/([a-z]{3})\.m3u8$", p.path or "", re.I)
    if host == "stream.cbnamazonia.com" and mcbn:
        out.append(f"https://stream2.cbnamazonia.com.br/cbn-{mcbn.group(1).lower()}")
    # Rádio Senado: o HLS antigo www12.senado.leg.br/radiosenado/…/playlist.m3u8 saiu do ar; o site da Rádio Senado
    # (www12.senado.leg.br/radio, link "ao vivo") toca radioaovivo.senado.leg.br/fm.mp3. É a mesma programação
    # nacional que o endereço antigo já levava para todas as praças (o post não tinha sinal local próprio).
    if host in ("www12.senado.leg.br", "www.senado.leg.br") and re.match(r"^/radiosenado/", p.path or "", re.I):
        out += ["https://radioaovivo.senado.leg.br/fm.mp3", "http://radioaovivo.senado.leg.br/fm.mp3"]
    # AzuraCast antigo /radio/PORTA/ponto -> com extensão
    if re.match(r"^/radio/\d+/[^/.]+$", path):
        out += [base + ".mp3", base + ".aac"]
    # AzuraCast: /radio/PORTA/ponto é o proxy do painel para a porta da própria emissora; quando o proxy dá 404,
    # a porta direta (host:PORTA/ponto) é o MESMO stream da mesma conta
    ma = re.match(r"^/radio/(\d{4,5})/([^/]+)$", path)
    if ma and p.port in (None, 80, 443):
        for esq in dict.fromkeys((p.scheme, "http")):
            out.append(f"{esq}://{host}:{ma.group(1)}/{ma.group(2)}")
    # AzuraCast com ponto GENÉRICO no proxy do painel (/radio/PORTA/, /radio/PORTA/;stream/1, /radio/PORTA/stream,
    # /radio/PORTA/radio.mp3): quando dá 404, testa os outros pontos padrão da MESMA porta, pelo proxy e direto na
    # porta. Mesma porta = mesma conta = mesmo stream (ponto com nome da rádio não entra: pode ser outra emissora).
    mg = re.match(r"^/radio/(\d{4,5})(/.*)?$", path)
    if mg and (PONTO_COMPOSTO_RE.match(mg.group(2) or "/")
               or (mg.group(2) or "").lower() in PONTOS_GENERICOS | {"/radio.mp3", "/radio.aac"}):
        porta, raiz = mg.group(1), f"{p.scheme}://{p.netloc}"
        out += [f"{raiz}/radio/{porta}/{m}" for m in ("radio.mp3", ";", "stream", ";stream/1")]
        if p.port in (None, 80, 443):
            out += [f"{esq}://{host}:{porta}{m}" for esq in dict.fromkeys((p.scheme, "http"))
                    for m in ("/radio.mp3", "/;", "/stream")]
    if p.scheme == "http":
        out += ["https://" + v[len("http://"):] for v in list(out) if v.startswith("http://")]
    seen, res = set(), []
    for v in out:
        if v != url and v not in seen:
            seen.add(v)
            res.append(v)
    # https primeiro (toca no site sem bloqueio de "conteúdo misto")
    return sorted(res, key=lambda v: 0 if v.startswith("https") else 1)


# Wowza/HLS: chunklist_wNNN.m3u8 é a lista de UMA sessão do player (o navegador do robô captura essa); a
# playlist.m3u8 do MESMO aplicativo/stream é o endereço estável. Indaiatuba, 28/12/2026: o site tocava
# rji/rji.stream/chunklist_w1557134119.m3u8 e rji/rji.stream/playlist.m3u8 tocava também.
CHUNKLIST_RE = re.compile(r"/chunklist[^/]*\.m3u8(\?.*)?$", re.I)


def wowza_playlist(url: str):
    """playlist.m3u8 estável do mesmo stream para um endereço chunklist…m3u8; None se não for chunklist."""
    if not CHUNKLIST_RE.search(urlsplit(url or "").path or ""):
        return None
    return CHUNKLIST_RE.sub("/playlist.m3u8", url.split("?")[0])


def mesma_porta(a, b):
    """Mesmo servidor e mesma porta (o esquema http/https conta pela porta padrão de cada um)."""
    try:
        pa, pb = urlsplit(a or ""), urlsplit(b or "")
        if not pa.hostname or not pb.hostname:
            return False
        porta = lambda p: p.port or (443 if p.scheme == "https" else 80)
        return pa.hostname.lower() == pb.hostname.lower() and porta(pa) == porta(pb)
    except ValueError:
        return False


def _host(url):
    try:
        return (urlsplit(url or "").hostname or "").lower()
    except ValueError:
        return ""


def variacoes_em_outro_servidor(url: str):
    """Variações do endereço que apontam para OUTRO servidor (migração de provedor/CDN com o mesmo ponto:
    nó numerado do StreamTheWorld -> redirecionador, Novo Tempo, UPX, Fábrica Host -> Wisestream, origem do proxy…)."""
    h = _host(url)
    return [v for v in variants(url) if _host(v) and _host(v) != h]


def similarity(post_title: str, station_name: str) -> float:
    a, b = name_tokens(post_title), name_tokens(station_name)
    if not a or not b:
        return 0.0
    sa, sb = set(a), set(b)
    jacc = len(sa & sb) / len(sa | sb)
    seq = SequenceMatcher(None, " ".join(a), " ".join(b)).ratio()
    cover = len(sa & sb) / len(sa)  # quanto do nome do post aparece na estação
    return round(0.4 * seq + 0.3 * jacc + 0.3 * cover, 3)


LIMITE_OUTRA_PRACA = 0.59   # abaixo de APLICAR_MIN_SCORE: vira só sugestão, nunca entra sozinho


def rb_mesma_praca(rec, texto):
    """A estação do Radio Browser é da cidade do post? (sem cidade conhecida: não dá para garantir)"""
    cidade = norm((rec.get("loc") or [""])[0] or "")
    return bool(cidade) and cidade in norm(texto or "")


def _uf_do_texto(texto):
    """UFs citadas no texto ('Paracatu, MG', '(Juiz de Fora/MG)', 'Minas Gerais')."""
    from .extract import UF_NOMES
    t = norm(texto or "")
    achadas = {u for u in re.findall(r"(?<![a-z])([a-z]{2})(?![a-z])", t) if u in UF_NOMES}
    for u, nome in UF_NOMES.items():
        if norm(nome.split(" ", 1)[1]) in t:
            achadas.add(u)
    return achadas


def rb_confere(rec, nome, st=None):
    """Estação do Radio Browser = rádio do post? Cidade E frequência E UF conferem (o nome é opcional).
    'nome' é o nome da estação; 'st' o registro completo (estado, tags, homepage), quando houver."""
    st = st or {}
    loc = rec.get("loc") or [None, None]
    cidade, uf = loc[0] or "", (loc[1] if len(loc) > 1 else None) or ""
    texto = " ".join([nome or "", st.get("tags") or "", st.get("homepage") or ""])
    cid = re.sub(r"[^a-z0-9]", "", norm(cidade))
    if len(cid) < 4 or cid not in re.sub(r"[^a-z0-9]", "", norm(texto)):
        return False                                             # cidade
    f = frequency(rec.get("title", ""))
    if f:
        if frequency(texto) != f:
            return False                                         # frequência
    else:
        # webradio (o título não tem frequência): estado, cidade e NOME
        from .tudoradio import mesmo_nome
        if band(rec.get("title", "")) or frequency(texto) or not mesmo_nome(rec.get("title", ""), nome, cidade):
            return False
    if not uf:
        return False
    ufs = _uf_do_texto((st.get("state") or "") + " " + (nome or "") + " " + (st.get("tags") or ""))
    if uf.lower() not in {u.lower() for u in ufs}:
        return False                                             # estado ausente ou diferente
    return True


class Finder:
    def __init__(self, session: aiohttp.ClientSession, checker):
        self.s = session
        self.c = checker
        self.rb = None
        self.rede = set()          # domínios usados por 3+ posts (sites de rede): o run.py preenche
        self._sites = {}           # cache da raspagem por site (a rede é raspada 1x por execução)
        self._listas = {}          # cache das listas de emissoras dos servidores (AzuraCast/Icecast)
        self.nav = Navegador()     # Chromium: sites com player montado por JavaScript
        self.tudo = None           # índice do tudoradio.com (o run.py preenche)
        self.rcb = None            # índice do radios.com.br (o run.py preenche)
        self.dirs = None           # diretorios.Diretorios: tudoradio e radios.com.br pela cidade do post
        self.erros_texto = {}      # url -> por que a leitura voltou vazia (HTTP 403, tipo…, exceção) — vai no log

    async def _get_text(self, url, limit=400_000):
        try:
            async with self.s.get(url, headers={"User-Agent": config.USER_AGENT, **BROWSER_HEADERS},
                                  timeout=aiohttp.ClientTimeout(total=40)) as r:
                if r.status >= 400:
                    self.erros_texto[url] = f"HTTP {r.status}"
                    return ""
                ct = r.headers.get("Content-Type", "")
                corpo = await ler_tudo(r, limit)
                # sem Content-Type: aceita se o começo parecer texto (HTML/XML/JSON); binário fica de fora
                if not ct and corpo[:200].lstrip()[:1] in (b"<", b"{", b"["):
                    return corpo.decode("utf-8", "ignore")
                if not any(k in ct for k in ("html", "text", "json", "javascript", "ecmascript", "xml")):
                    self.erros_texto[url] = f"tipo {ct or 'vazio'}"
                    return ""
                return corpo.decode("utf-8", "ignore")
        except Exception as ex:
            self.erros_texto[url] = type(ex).__name__
            return ""

    async def _first_ok(self, urls, limit=6):
        for u in urls[:limit]:
            r = await self.c.check(u)
            if r.ok:
                return u, r
        return None, None

    # ------------------------------------------------------------------ 1 e 2
    async def from_variants(self, rec):
        bases = [rec.get("stream"), rec.get("post_stream")] + rec.get("post_candidates", [])
        tried, cands = set(), []
        for b in bases:
            if b and b not in tried:
                tried.add(b)
                if b != rec.get("stream"):
                    cands.append((b, "outro link do post"))
                cands += [(v, "variação do endereço") for v in variants(b)]
        # certificado https vencido/inválido ou porta que não fala https (SSLError): o MESMO endereço em http
        # (mesmo servidor, porta e ponto = mesmo stream). Fica "só http" no relatório; o robô segue tentando https.
        st = rec.get("stream") or ""
        if st.startswith("https://") and SSL_FALHA_RE.search(rec.get("reason") or ""):
            sem_tls = re.sub(r"^https://([^/:]+):443(?=/|$)", r"https://\1", st)     # :443 é a porta do https
            sem_tls = "http://" + sem_tls[len("https://"):]
            cands += [(sem_tls, "variação do endereço: o mesmo em http (certificado https com defeito)")]
            cands += [(v, "variação do endereço") for v in variants(sem_tls) if not v.startswith("https")]
        seen = set()
        so_outro = rec.get("_so_outro_host")
        host_atual = _host(rec.get("stream"))
        for u, src in cands:
            if u in seen or u == rec.get("stream"):
                continue
            if rec.get("_need_https") and not u.startswith("https"):
                continue
            if so_outro and _host(u) == host_atual:
                continue        # servidor que só esgota o tempo: no mesmo servidor também esgotaria
            seen.add(u)
            r = await self.c.check(u)
            if audio_ok(u, r):
                if SHOUT_HTTPS_RE.match(u):
                    src = "Shoutcast em https (mesmo servidor e porta)"
                return {"url": u, "source": src, "confidence": "high", "score": 1.0}
        # frente SSL por porta: o servidor de verdade é OUTRO host, então vale também para quem só esgota o tempo
        achado = await self.from_kshost_porta(rec)
        if achado:
            return achado
        if so_outro:
            return None
        achado = await self.from_brlogic_porta(rec)
        if achado:
            return achado
        achado = await self.from_catalogo_provedor(rec)
        if achado:
            return achado
        return await self.from_mesma_conta(rec)

    async def from_catalogo_provedor(self, rec):
        """Servidor antigo do provedor sem DNS (gaierror) -> a MESMA rádio no catálogo AzuraCast dos servidores novos
        do provedor (PROVEDOR_CATALOGOS). Só a emissora cuja ficha (nome/apelido/descrição/endereço) tem a CIDADE do
        post; com frequência no título, a frequência também tem de conferir para aplicar sozinho. Mais de uma
        emissora possível, ou só cidade sem frequência: vira sugestão (nunca troca por rádio de outra praça)."""
        url = rec.get("stream") or ""
        if "gaierror" not in (rec.get("reason") or ""):
            return None
        host = _host(url)
        bases = next((b for rx, b in PROVEDOR_CATALOGOS if rx.match(host)), None)
        loc = rec.get("loc") or []
        compacto = lambda t: re.sub(r"[^a-z0-9]", "", norm(t))
        cidade = compacto(loc[0]) if loc and loc[0] else ""
        if not bases or len(cidade) < 4:
            return None
        f = frequency(rec.get("title", ""))
        if f and "." in f:
            fx = re.compile(r"(?<!\d)" + f.split(".")[0] + r"[.,_ ]?" + f.split(".")[1] + r"(?!\d)")
        elif f:
            fx = re.compile(r"(?<!\d)" + f + r"(?!\d)")                      # AM: 1160
        emissoras = {}                       # (servidor, ficha) -> endereços da emissora
        for lista in await asyncio.gather(*(self._lista_servidor(b + "/radio/") for b in bases)):
            for u, ctx in lista:
                emissoras.setdefault((_host(u), ctx), []).append(u)
        da_cidade, certas = [], []
        for (_, ctx), urls in emissoras.items():
            caminhos = [urlsplit(u).path for u in urls]        # o nome do servidor/porta não conta
            if not any(cidade in compacto(c) + " " + compacto(ctx) for c in caminhos):
                continue                     # a cidade do post não está na ficha: outra praça
            da_cidade.append(urls)
            if f and any(fx.search(norm(c) + " " + ctx) for c in caminhos):
                certas.append(urls)
        alta = len(certas) == 1              # uma só emissora com a cidade E a frequência do post
        for urls in (certas or da_cidade)[:3]:
            urls = sorted(dict.fromkeys(urls), key=lambda v: 0 if v.startswith("https") else 1)
            if rec.get("_need_https"):
                urls = [u for u in urls if u.startswith("https")]
            for u in urls[:3]:
                if u != url and (await self.c.check(u)).ok:
                    return {"url": u, "source": f"servidor novo do provedor ({_host(u)}: catálogo AzuraCast, "
                                                "cidade" + (" e frequência conferem)" if alta else " confere)"),
                            "confidence": "high" if alta else "suggest", "score": 0.95 if alta else 0.6}
        return None

    async def from_kshost_porta(self, rec):
        """Frente SSL por porta (FRENTES_SSL: player-ssl.kshost -> htsNN.brascast, ssl.hdradios -> svNN,
        ssl.streamproarte -> stmN) -> a MESMA porta no servidor de verdade. A frente escolhia o servidor só pela
        porta, então a porta é única no provedor; o servidor não aparece no endereço. Testa todos na MESMA porta e
        só aplica se UM só tocar (dois tocando = dúvida, não troca)."""
        fr = frente_ssl(rec.get("stream") or "")
        if not fr:
            return None
        servidores, porta, pontos, nome = fr

        async def testa(srv):
            for ponto in pontos:
                u = f"https://{srv}:{porta}{ponto}"
                if audio_ok(u, await self.c.check(u)):
                    return u
            return None

        tocaram = [u for u in await asyncio.gather(*(testa(s) for s in servidores)) if u]
        if len(tocaram) != 1:
            return None
        return {"url": tocaram[0], "source": f"mesma porta da rádio no servidor do provedor ({nome})",
                "confidence": "high", "score": 0.95}

    async def from_brlogic_porta(self, rec):
        """Brlogic servidorNN[-K]:PORTA parou (404, recusa, sem DNS) -> a MESMA porta e o mesmo ponto nos outros
        nomes do servidor NN (brlogic_irmaos). Só aplica se UM só tocar (dois tocando = dúvida, não troca)."""
        irmaos = brlogic_irmaos(rec.get("stream") or "")
        if not irmaos:
            return None
        res = await asyncio.gather(*(self.c.check(u) for u in irmaos))
        tocaram = [u for u, r in zip(irmaos, res) if audio_ok(u, r)]
        if len(tocaram) != 1:
            return None
        return {"url": tocaram[0], "source": f"mesma porta da rádio em outro nome do servidor Brlogic "
                                             f"({_host(tocaram[0])})",
                "confidence": "high", "score": 0.95}

    @staticmethod
    def _conta(url):
        """Chave da 'conta' da rádio no servidor de streaming: host + porta própria (Shoutcast/Icecast de painel)
        ou host + /radio/PORTA (AzuraCast). Sem porta própria o servidor é compartilhado: None."""
        try:
            p = urlparse(url)
            porta = p.port
        except ValueError:
            return None
        host = (p.hostname or "").lower()
        m = re.match(r"/radio/(\d{4,5})(/|$)", p.path or "")
        if m:
            return (host, "radio", m.group(1))
        # AzuraCast /listen/APELIDO/ponto: o apelido (shortcode) identifica UMA emissora no servidor
        m = re.match(r"/listen/([A-Za-z0-9_-]{3,})/[^/]+", p.path or "")
        if m:
            return (host, "listen", m.group(1).lower())
        if porta and porta not in (80, 443):
            return (host, porta)
        return None

    async def from_mesma_conta(self, rec):
        """Ponto de montagem renomeado (HTTP 404) no MESMO servidor e MESMA porta/conta da rádio: pergunta ao
        próprio servidor (Icecast status-json / AzuraCast api) qual é o ponto atual. Só aplica se houver um só."""
        url = rec.get("stream") or ""
        if not (rec.get("reason") or "").startswith("HTTP 404"):
            return None
        conta = self._conta(url)
        if not conta:
            return None
        pu = urlparse(url)
        achados = []
        for u, _ in await self._lista_servidor(url):
            try:
                pv = urlparse(u)
                porta_v = pv.port
                if conta[1] == "radio":
                    ok = re.match(rf"/radio/{conta[2]}(/|$)", pv.path or "")
                elif conta[1] == "listen":
                    ok = re.match(rf"/listen/{re.escape(conta[2])}/[^/]+", pv.path or "", re.I)
                else:
                    ok = pv.port == conta[1]   # Icecast pode anunciar outro nome de host: vale a porta
            except ValueError:
                continue
            caminho = pv.path
            if not ok and conta[1] == "radio" and porta_v == int(conta[2]) and caminho not in ("", "/"):
                # AzuraCast anuncia a porta direta da emissora (host:8040/fm); o post usa o proxy do painel
                # (/radio/8040/am). Mesma porta = mesma emissora: o ponto novo vai pelo proxy, como no post.
                ok, caminho = True, f"/radio/{conta[2]}{caminho}"
            if ok:
                # usa o host e o esquema do endereço do post (o nome anunciado pode não ter certificado)
                achados.append(f"{pu.scheme}://{pu.netloc}{caminho}" + (f"?{pv.query}" if pv.query else ""))
        achados = [a for a in dict.fromkeys(achados) if a != url]
        if rec.get("_need_https"):
            achados = [a for a in achados if a.startswith("https")]
        if conta[1] == "listen":
            # mesmo apelido = mesma emissora; vários pontos (mp3/aac/bitrates) são a MESMA rádio: vale o 1º que tocar
            # (o listen_url, ponto padrão da emissora, vem primeiro na lista)
            for a in achados[:3]:
                if (await self.c.check(a)).ok:
                    return {"url": a, "source": "mesmo servidor AzuraCast e mesma emissora (ponto de montagem novo)",
                            "confidence": "high", "score": 0.95}
            return None
        if len(achados) != 1:
            return None
        if (await self.c.check(achados[0])).ok:
            return {"url": achados[0], "source": "mesmo servidor e porta da rádio (ponto de montagem novo)",
                    "confidence": "high", "score": 0.95}
        return None

    # ------------------------------------------------------------------ 3
    @staticmethod
    def _contextos(texto, urls):
        """Para cada endereço achado, o trecho do texto em volta (onde aparece o nome da praça)."""
        t = desescapa(texto)
        out = []
        for u in urls:
            i = t.find(u)
            if i < 0:
                i = t.find(u.split("//", 1)[-1])
            if i < 0:
                out.append((u, ""))
                continue
            # o trecho é o item da lista onde o endereço está: objeto JSON {...} ou <li>/<option>/<a>/<tr>
            antes, depois = t[max(0, i - 400): i], t[i + len(u): i + len(u) + 300]
            ini = max(antes.rfind(k) for k in ("{", "<li", "<option", "<tr", "<a ", "<button", "<div"))
            antes = antes[ini:] if ini >= 0 else antes[-200:]
            fins = [j for j in (depois.find(k) for k in ("}", "</li", "</option", "</tr", "</a", "</button", "</div")) if j >= 0]
            depois = depois[:min(fins)] if fins else depois[:150]
            ctx = antes + u + depois
            out.append((u, norm(re.sub(r"<[^>]+>", " ", ctx))))
        return out

    async def _lista_servidor(self, url):
        """AzuraCast (/listen/... ou /radio/...): pede /api/stations e devolve todas as emissoras do servidor,
        cada uma com o nome/descrição como contexto. Icecast: /status-json.xsl. Uma vez por servidor."""
        pu = urlparse(url)
        base = f"{pu.scheme}://{pu.netloc}"
        if base in self._listas:
            return self._listas[base]
        self._listas[base] = []
        achados = []
        if re.match(r"/(listen|radio|public)/", pu.path):
            txt = await self._get_text(base + "/api/stations", limit=2_000_000)
            try:
                for st in json.loads(txt) if txt else []:
                    ctx = norm(" ".join(str(st.get(k) or "") for k in ("name", "shortcode", "description")))
                    urls = [st.get("listen_url")] + [m.get("url") for m in st.get("mounts") or []]
                    for u in urls:
                        if u and u.startswith("http"):
                            achados.append((u, ctx))
            except Exception:
                pass
        if not achados:
            txt = await self._get_text(base + "/status-json.xsl", limit=2_000_000)
            try:
                src = (json.loads(txt).get("icestats") or {}).get("source") if txt else None
                for so in ([src] if isinstance(src, dict) else src or []):
                    ctx = norm(" ".join(str(so.get(k) or "") for k in ("server_name", "server_description", "listenurl")))
                    if so.get("listenurl"):
                        achados.append((so["listenurl"].replace("http://", pu.scheme + "://", 1)
                                        if pu.scheme == "https" else so["listenurl"], ctx))
            except Exception:
                pass
        self._listas[base] = achados
        return achados

    async def _site_candidates(self, site):
        """Raspa o site oficial e devolve [(endereço, contexto)]: página inicial, iframes de player,
        janelas popup, scripts (do próprio site e de players), listas JSON/API e até 3 páginas
        internas 'ao vivo/player/ouça'. Sites de rede são raspados uma vez por execução."""
        if site in self._sites:
            return self._sites[site]
        cands, vistos = [], set()
        host = urlparse(site).netloc.replace("www.", "")

        def junta(pares):
            for u, ctx in pares:
                if u not in [c[0] for c in cands]:
                    cands.append((u, ctx))

        async def le(url, profundidade, limite=400_000):
            if url in vistos or len(vistos) >= 24:
                return
            vistos.add(url)
            page = await self._get_text(url, limit=limite)
            if not page:
                return
            junta(self._contextos(page, extract_streams(page)))
            if profundidade == 0:
                return
            texto = desescapa(page)
            extras = []
            for ifr in IFRAME_RE.findall(page)[:6]:                       # player em iframe
                extras.append((urljoin(url, ifr), 400_000))
            for pop in POPUP_RE.findall(page)[:3]:                        # botão que abre janelinha do player
                extras.append((urljoin(url, pop), 400_000))
            for js in SCRIPT_SRC_RE.findall(page):                        # scripts: do site (qualquer nome) e de players
                js_url = urljoin(url, js)
                mesmo = urlparse(js_url).netloc.replace("www.", "") == host
                if mesmo or PLAYER_HINT_RE.search(urlparse(js_url).path) or "radio" in js_url.lower():
                    extras.append((js_url, 2_000_000))
            for api in API_RE.findall(texto)[:8]:                         # listas de praças em JSON / API
                api_url = urljoin(url, api)
                if urlparse(api_url).netloc.replace("www.", "") == host:
                    extras.append((api_url, 2_000_000))
            internas = externas = 0
            for href, txt in LINK_RE.findall(page):                       # página "Ao vivo", "Ouça", "Player"
                u = urljoin(url, href.strip())
                if not u.startswith("http"):
                    continue
                dica = PLAYER_HINT_RE.search(urlparse(u).path) or PLAYER_HINT_RE.search(re.sub(r"<[^>]+>", " ", txt))
                if not dica:
                    continue
                if urlparse(u).netloc.replace("www.", "") == host:
                    if internas < 3:
                        extras.append((u, 400_000))
                        internas += 1
                elif externas < 2 and not SKIP_HOST_RE.search(urlparse(u).netloc):
                    # player hospedado em outro site (provedor de streaming), aberto em popup ou nova aba
                    extras.append((u, 400_000))
                    externas += 1
            scripts = 0
            for u, lim in extras:
                # (abre mesmo se o endereço já estiver entre os candidatos: página de player com porta/"/player/"
                #  parece stream, mas é uma página — o que importa é o áudio dentro dela)
                if SKIP_HOST_RE.search(urlparse(u).netloc):
                    continue
                if lim > 400_000:
                    scripts += 1
                    if scripts > 10:
                        continue
                await le(u, 1 if lim > 400_000 else profundidade - 1, lim)   # script: ainda segue as APIs que ele chama

        await le(site, 2)
        # servidores de rede (AzuraCast / Icecast): a lista completa de emissoras, com nome de cada praça
        for u, _ in list(cands)[:6]:
            junta(await self._lista_servidor(u))
        self._sites[site] = cands
        return cands

    @staticmethod
    def _pontos_praca(rec, url, ctx):
        """Quanto o endereço/trecho combina com a cidade e a frequência do post."""
        pts = 0
        compacto = lambda t: re.sub(r"[^a-z0-9]", "", norm(t))
        alvo = compacto(url) + " " + compacto(ctx)
        loc = rec.get("loc") or []
        if loc and loc[0] and len(compacto(loc[0])) >= 4 and compacto(loc[0]) in alvo:
            pts += 3
        f = frequency(rec.get("title", ""))
        if f and "." in f:
            a, b = f.split(".")
            if re.search(rf"(?<!\d){a}[.,_ ]?{b}(?!\d)", norm(url) + " " + ctx):
                pts += 2
        return pts

    async def _escolhe(self, rec, site, pares, tocou=frozenset()):
        """Escolhe o endereço certo entre os achados no site. 'tocou' = endereços que o navegador
        recebeu como áudio de verdade (vale como teste, mesmo que o teste do robô falhe)."""
        if rec.get("_need_https"):
            pares = [p for p in pares if p[0].startswith("https")]
        pares = [p for p in pares if p[0] != rec.get("stream") and not parece_video(p[0])]
        tocou = frozenset(u for u in tocou if not parece_video(u))
        dominio = urlparse(site).netloc.replace("www.", "")

        async def funciona(u):
            r = await self.c.check(u)
            if r.ok:
                return True
            # tocou no navegador do robô mas o teste daqui falhou: vale, a não ser que seja prévia/arquivo/vídeo
            return u in tocou and not re.search(r"tamanho fechado|prévia|não é endereço de transmissão|vídeo|"
                                                r"gravação curta", r.reason or "")

        if dominio in self.rede or len({p[0] for p in pares}) > 3:
            # site de rede: só serve o player da praça do post (cidade e/ou frequência no endereço ou ao lado dele)
            pontuados = sorted(((self._pontos_praca(rec, u, c), u) for u, c in pares), key=lambda x: -x[0])
            pontuados = [x for x in pontuados if x[0] > 0][:8]
            bons = []
            for pts, u in pontuados:
                if bons and pts < bons[0][0]:
                    break                                 # já achou o melhor nível de pontos
                if await funciona(u):
                    bons.append((pts, u))
            if bons:
                pts, u = bons[0]
                # mais de um endereço QUE TOCA com os mesmos pontos (duas sessões do mesmo HLS contam como um)
                empate = len({wowza_playlist(x[1]) or x[1] for x in bons}) > 1
                u = await self._estavel(u)
                return {"url": u, "source": f"site da rede ({dominio}, praça do post)",
                        "confidence": "high" if pts >= 3 and not empate else "suggest",
                        "score": 0.85 if pts >= 3 and not empate else 0.65}
            return None
        working = []
        for u, _ in pares[:12]:
            if await funciona(u):
                working.append(u)
        if working:
            prefer = [w for w in working if w in tocou] + [w for w in working if w.startswith("https")]
            best = (prefer or working)[0]
            chave = lambda w: wowza_playlist(w) or w          # duas sessões do mesmo HLS são o mesmo endereço
            no_nav = best in tocou
            unico = len({chave(w) for w in working}) == 1
            alternativas = list(dict.fromkeys(chave(w) for w in working if chave(w) != chave(best)))[:3]
            best = await self._estavel(best)
            return {"url": best, "source": f"site oficial ({dominio})" + (" — tocou no navegador" if no_nav else ""),
                    "confidence": "high" if unico or no_nav else "suggest",
                    "score": 0.9, "alternatives": alternativas}
        return None

    async def _estavel(self, u):
        """Troca a lista de sessão do Wowza (chunklist_wNNN.m3u8) pela playlist.m3u8 do mesmo stream, se ela tocar;
        senão fica a que tocou."""
        pl = wowza_playlist(u)
        if pl and pl != u and (await self.c.check(pl)).ok:
            return pl
        return u

    @staticmethod
    def _paginas(rec):
        """Sites oficiais do post (até 2) e, se o 'stream' do post é na verdade a página do player da rádio
        (responde HTML: player.xxx/proxy/PORTA, play.php?porta=…, site/radio/nome), essa página também —
        o áudio de verdade está dentro dela."""
        paginas = list(rec.get("sites", [])[:2])
        st = rec.get("stream") or ""
        if (rec.get("reason") or "").startswith("responde página HTML") and st.startswith("http") \
                and st not in paginas:
            paginas.append(st)
        return paginas

    @staticmethod
    def _ajusta_pagina_player(achado, pagina_player):
        """Página do player que estava no post: só entra sozinho se um único endereço tocar;
        com vários, vira sugestão (abaixo de APLICAR_MIN_SCORE) — pode ser página de rede com outras praças."""
        if achado and pagina_player:
            achado["source"] = achado["source"].replace("site oficial", "página do player do post")
            if achado["confidence"] != "high":
                achado["score"] = min(achado.get("score") or 0, 0.55)
        return achado

    async def from_official_site(self, rec):
        if not config.USE_OFFICIAL_SITE:
            return None
        for site in self._paginas(rec):
            if not site.startswith("http") or "tel+" in site:
                continue
            pagina_player = site == rec.get("stream")
            # 1) leitura rápida do HTML (+ scripts, APIs, servidores de rede)
            achado = self._ajusta_pagina_player(
                await self._escolhe(rec, site, await self._site_candidates(site)), pagina_player)
            if achado:
                return achado
            # 2) navegador de verdade: abre o site (e troca a praça, em site de rede), clica no play
            #    e vê o que o player toca
            dominio = urlparse(site).netloc.replace("www.", "")
            rede = dominio in self.rede
            cidade = (rec.get("loc") or [None])[0] if rede else None
            capt = await self.nav.capturar(site, cidade)
            if capt:
                pares = [(u, c) for u, c, _ in capt]
                for u, _ in list(pares)[:6]:                     # servidor de rede: lista de emissoras
                    pares += [x for x in await self._lista_servidor(u) if x[0] not in {p[0] for p in pares}]
                achado = self._ajusta_pagina_player(
                    await self._escolhe(rec, site, pares, frozenset(u for u, _, t in capt if t)), pagina_player)
                if achado:
                    achado["source"] += " [navegador]"
                    return achado
                # o player do site usa um servidor que não responde ao robô (fora do Brasil): aceita o endereço
                # que o PRÓPRIO site toca, se for um só (em rede: o da praça do post). Ouvintes confirmam depois.
                # Também anota se o player do site AINDA usa o MESMO servidor do endereço atual e ele não responde
                # ao robô: é sinal de bloqueio estrangeiro, não de rádio fora do ar (o run.py decide; ouvintes no
                # Brasil confirmam). "" = o site foi lido e não usa mais esse servidor (desfaz a anotação antiga).
                # Site com players de VÁRIOS servidores (4+ hosts diferentes, no HTML ou no navegador) é página de
                # rede com outras praças, mesmo que o domínio não seja usado por 3+ posts: só vale o endereço que
                # tiver a cidade/frequência do post. Ex.: clube.fm (Clube FM de dezenas de cidades) entregava o
                # player de Ourinhos/SP para a Clube FM Buritis/MG. Os catálogos dos servidores não contam (são um
                # só host com as emissoras de outros clientes).
                hosts_site = {_host(u) for u, _ in await self._site_candidates(site)} | {_host(u) for u, _, _ in capt}
                rede = rede or len(hosts_site - {""}) > 3
                bloq = []
                h_atual = (urlparse(rec.get("stream") or "").hostname or "").lower()
                mesmo = False
                for u, c in pares[:10]:
                    if rede and self._pontos_praca(rec, u, c) < 3:
                        continue
                    no_mesmo = bool(h_atual) and (urlparse(u).hostname or "").lower() == h_atual
                    pula = u == rec.get("stream") or (rec.get("_need_https") and not u.startswith("https"))
                    if pula and not no_mesmo:
                        continue
                    r = await self.c.check(u)
                    sem_resposta = not r.ok and bool(SEM_RESPOSTA_RE.search(r.reason or ""))
                    if no_mesmo and sem_resposta:
                        mesmo = True
                    if not pula and sem_resposta:
                        bloq.append(u)
                rec["_site_mesmo_servidor"] = (rec.get("stream") or "") if mesmo else ""
                # endereço do site no MESMO servidor e porta do atual, e os dois sem resposta: é a mesma conta (só
                # muda o ponto, ex. /listen.pls <-> /stream). Trocar não faz tocar e o link ficava alternando a cada
                # execução (Princesa Serrana, 20-22/12/2026: 6 trocas). Mantém o atual; run.py decide bloqueio/off.
                if mesmo:
                    bloq = [u for u in bloq if not mesma_porta(u, rec.get("stream"))]
                if len(set(bloq)) == 1:
                    return {"url": bloq[0], "source": f"player do site {dominio} (não testável daqui) [navegador]",
                            "confidence": "high", "score": 0.8, "nao_testavel": True}
        return None

    # ------------------------------------------------------------------ 4
    async def _rb_get(self, path):
        servers = [self.rb] if self.rb else random.sample(RB_SERVERS, len(RB_SERVERS))
        for srv in servers:
            try:
                async with self.s.get(srv + path, headers={"User-Agent": "RadiocolMonitor/1.0"},
                                      timeout=aiohttp.ClientTimeout(total=20)) as r:
                    if r.status == 200:
                        self.rb = srv
                        return await r.json(content_type=None)
            except Exception:
                continue
            self.rb = None
        return []

    async def from_radio_browser(self, rec):
        if not config.USE_RADIO_BROWSER:
            return None
        title = rec.get("title", "")
        toks = name_tokens(title)
        if not toks:
            return None
        queries = [" ".join(toks)]
        if len(toks) > 1:
            queries.append(max(toks, key=len))
        freq = frequency(title)
        # o nome é opcional: procura também pela cidade e pela frequência do post
        cidade_post = ((rec.get("loc") or [None])[0] or "").strip()
        if cidade_post:
            queries.append(cidade_post)
        if freq:
            queries += [freq, freq.replace(".", ",")] if "." in freq else [freq]
        post_band = band(title)
        labels = " ".join(norm(l) for l in rec.get("labels", []))
        stations = {}
        for q in queries:
            data = await self._rb_get(
                f"/json/stations/search?name={quote(q)}&countrycode={config.COUNTRY_CODE}"
                f"&hidebroken=true&order=votes&reverse=true&limit=60")
            for st in data or []:
                stations.setdefault(st.get("stationuuid"), st)
        scored = []
        for st in stations.values():
            name = st.get("name", "")
            sc = similarity(title, name)
            sfreq = frequency(name + " " + (st.get("tags") or ""))
            st_band = band(name)
            if freq and sfreq:
                sc += 0.15 if sfreq == freq else -0.4
            elif freq and not sfreq:
                sc -= 0.05
            if post_band and st_band and post_band != st_band:
                sc -= 0.4          # AM x FM: emissoras diferentes
            freq_ok = not freq or sfreq == freq
            state = norm(st.get("state") or "")
            if state and state in labels:
                sc += 0.05
            url = st.get("url_resolved") or st.get("url")
            if rec.get("_need_https") and url and not url.startswith("https"):
                continue
            # rádio de rede (Jovem Pan, Transamérica, Nova Brasil…): só vale a estação da MESMA cidade do post
            if not rb_mesma_praca(rec, name + " " + (st.get("tags") or "") + " " + (st.get("homepage") or "")):
                sc = min(sc, LIMITE_OUTRA_PRACA)
            if not url:
                continue
            confere = rb_confere(rec, name, st)
            if confere or sc >= config.SUGGEST_SCORE:
                scored.append((round(min(sc, 1.0), 3), url, name, confere, st))
        # primeiro as estações em que estado, cidade e frequência conferem (o nome é opcional)
        scored.sort(key=lambda x: (0 if x[3] else 1, -x[0], 0 if x[1].startswith("https") else 1))
        sugestao = None
        for sc, url, name, confere, st in scored[:8]:
            if confere:
                if (await self.c.check(url)).ok:
                    return {"url": url, "site": st.get("homepage") or None, "nome": name,
                            "freq": freq, "banda": post_band,
                            "source": f"Radio Browser: {name} — estado, cidade e "
                                      f"{'frequência' if freq else 'nome'} conferem",
                            "score": max(sc, 0.9), "confidence": "high", "rb_confere": True}
            elif sugestao is None and (await self.c.check(url)).ok:
                sugestao = {"url": url, "source": f"Radio Browser: {name} (estado, cidade ou frequência não conferem)",
                            "score": min(sc, 0.59), "confidence": "suggest"}
        return sugestao

    async def from_tudoradio(self, rec):
        """Diretórios brasileiros (tudoradio.com e radios.com.br): página da MESMA cidade e UF do post e mesma
        frequência e faixa (webradio: mesmo nome) -> endereço do player deles."""
        from . import tudoradio
        tudo, rcb = self.tudo, self.rcb
        if self.dirs:                       # consulta sob demanda: só a cidade do post
            tudo, rcb = await self.dirs.para(rec)
        for rotulo, indice in (("tudoradio", tudo), ("radios.com.br", rcb)):
            if not indice:
                continue
            for pagina, r in tudoradio.candidatos(indice, rec, frequency, band)[:3]:
                if r.get("web"):
                    prova, faixa = "webradio: cidade, UF e nome conferem", "webradio"
                else:
                    prova = "cidade, UF e frequência conferem"
                    faixa = f"{r.get('freq')} {(r.get('banda') or '').upper()}"
                achado = {"confidence": "high", "score": 0.95, "pagina": pagina, "site": r.get("site"),
                          "whatsapp": r.get("whatsapp"),
                          "nome": r.get("nome"), "freq": r.get("freq"), "banda": r.get("banda"),
                          "web": bool(r.get("web")),
                          "source": f"{rotulo}: {r.get('nome')} ({r.get('cidade')}/"
                                    f"{(r.get('uf') or '').upper()}, {faixa}) — {prova}"}
                do_dir = None
                origem = re.match(r"https?://[^/]+", pagina).group(0)
                lidos = [u for u in r.get("streams") or [] if u.rstrip("/") != origem]
                do_diretorio = list(lidos)
                for tentativa in ("página", "variações", "navegador"):
                    if do_dir:
                        break
                    if tentativa == "variações":
                        # o endereço anotado no diretório ficou velho (ponto /stream <-> /mp3, https, ";" do
                        # Shoutcast, token vencido…): as variações do MESMO endereço (mesmo servidor e conta, as
                        # mesmas regras usadas no link do post) antes de abrir o navegador. A emissora já foi
                        # provada pelo diretório (cidade, UF e frequência). Tempo FM Juazeiro, 30/12/2026.
                        lidos = list(dict.fromkeys(v for u in do_diretorio[:3] for v in variants(u)[:6]
                                                   if v not in do_diretorio))
                    if tentativa == "navegador":     # player montado por script: abre a página e dá play
                        lidos = [u for u, _, _ in await self.nav.capturar(pagina)
                                 if urlparse(u).netloc.replace("www.", "") != urlparse(pagina).netloc.replace("www.", "")
                                 and u not in lidos and u not in do_diretorio]
                    for u in lidos[:6]:
                        if u == rec.get("stream") or (rec.get("_need_https") and not u.startswith("https")):
                            continue
                        if audio_ok(u, await self.c.check(u)):
                            do_dir = u
                            break
                # o diretório provou QUAL emissora é; o áudio vem de preferência do site dela (o do diretório
                # costuma ser antigo ou de um servidor que a emissora só liga em alguns horários)
                oficial = None
                if r.get("site") and not rec.get("_dir_site"):
                    sub = {"title": f"{r.get('nome')} {faixa if not r.get('web') else ''} de {r.get('cidade')}",
                           "sites": [r["site"]], "loc": rec.get("loc"), "url": rec.get("url", ""),
                           "_dir_site": True, "_need_https": rec.get("_need_https")}
                    try:
                        oficial = await self.from_official_site(sub)
                    except Exception:
                        oficial = None
                    if oficial and (oficial.get("confidence") != "high" or oficial.get("nao_testavel")
                                    or oficial["url"] == rec.get("stream")):
                        oficial = None
                if oficial:
                    achado["url"] = oficial["url"]
                    achado["source"] += " — áudio do site da emissora"
                    if do_dir and do_dir != oficial["url"]:
                        achado["reserva"] = do_dir
                    return achado
                if do_dir:
                    achado["url"] = do_dir
                    return achado
        return None

    async def find(self, rec):
        """Ordem: variações do mesmo endereço -> site da emissora -> tudoradio e radios.com.br -> Radio Browser.
        Um achado incerto (sugestão) não encerra a busca: os diretórios ainda são consultados e, se um deles
        achar a rádio com estado, cidade e frequência conferidos, esse vale. Senão fica a primeira sugestão."""
        sugestao = None
        for step in (self.from_variants, self.from_official_site, self.from_tudoradio, self.from_radio_browser):
            try:
                res = await step(rec)
            except Exception:
                res = None
            if not res:
                continue
            if res.get("confidence") == "high":
                return res
            sugestao = sugestao or res
        return sugestao
