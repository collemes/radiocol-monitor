"""Execução diária: python -m monitor.run"""
import asyncio
import json
import os
import time
from datetime import date, datetime, timezone, timedelta

import aiohttp
import re
from urllib.parse import unquote, urljoin, urlparse, urlsplit

from . import config
from .blogger import BODY_RE, fetch_post_body, fetch_post_body_raw, fetch_posts, load_blogger_backup
from .checker import Checker
from .extract import (mesmo_blog, nome_da_radio, nome_exibicao, parece_stream, frequency, norm, classify_post, extract_contacts, extract_live_iframe, extract_player_links, extract_sites,
                      extract_location, extract_streams, norm, parece_video, stream_score)
from .extras import check_old_urls, contact_pairs, contatos_da_emissora, register_old_url, scan_site_whatsapp
from . import radioscombr, tudoradio
from .finder import Finder, SEM_RESPOSTA_RE, rb_confere, rb_mesma_praca, variants, SHOUT_HTTPS_RE, audio_ok, variacoes_em_outro_servidor, frente_ssl
from .notify import build_report, send_email, write_public
from .rede import ConectorSeguro

BRT = timezone(timedelta(hours=-3))


def now():
    return datetime.now(BRT).strftime("%Y-%m-%d %H:%M")


def today():
    return datetime.now(BRT).strftime("%Y-%m-%d")


def load(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def save(path, obj):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1, sort_keys=True)
    os.replace(tmp, path)


def log(*a):
    print(f"[{datetime.now(BRT):%H:%M:%S}]", *a, flush=True)


async def ler_tocou(session):
    """Avisos 'tocou / falhou' enviados pelo player dos visitantes (via Apps Script). {post_id: {...}}"""
    if not config.TOCOU_URL:
        return {}
    try:
        async with session.get(config.TOCOU_URL, timeout=aiohttp.ClientTimeout(total=40)) as r:
            if r.status != 200:
                return {}
            d = json.loads(await r.text())
            return d.get("posts") or {}
    except Exception as ex:
        log(f"Avisos 'tocou no Brasil' indisponíveis: {ex}")
        return {}


def situacao_brasil(aviso, stream, hoje):
    """'ok' se tocou para alguém no Brasil há poucos dias; 'off' se só falhou; None sem dados."""
    if not aviso or aviso.get("u") != stream:
        return None, None
    d0 = date.fromisoformat(hoje)
    dias = lambda k, n: {d: c for d, c in (aviso.get(k) or {}).items() if (d0 - date.fromisoformat(d)).days <= n}
    oks = dias("ok", config.TOCOU_DIAS_OK)
    if oks:
        return "ok", max(oks)
    if not dias("ok", 7) and sum(dias("er", 7).values()) >= config.TOCOU_ERROS:
        return "off", max(dias("er", 7))
    return None, None


def change(rec, new_url, source, note=""):
    hist = rec.setdefault("history", [])
    hist.append({"date": today(), "from": rec.get("stream"), "to": new_url, "source": source, "note": note})
    rec["history"] = hist[-6:]
    rec["stream"] = new_url
    rec["source"] = source


_GENERICAS = set("ouvir a o radio radios web fm am ao vivo e online de do da dos das em the mhz khz tv".split())
_UFS = set("ac al ap am ba ce df es go ma mt ms mg pa pb pr pe pi rj rn rs ro rr sc sp se to".split())


def _compacto(t):
    return re.sub(r"[^a-z0-9]", "", norm(t or ""))


def _palavras_nome(t, cidade=""):
    fora = set(norm(cidade or "").split())
    return {w for w in re.findall(r"[a-z]+", norm(t or "")) if len(w) >= 3
            and w not in _GENERICAS and w not in _UFS and w not in fora}


def tem_prova(rec, url, fonte, usos_site, usos_stream):
    """O endereço é da MESMA rádio do post? (sem isso o robô não troca o áudio sozinho)
    - Radio Browser: o nome da emissora no diretório bate em 2 de 3: cidade, frequência, nome da rádio.
    - Site oficial da própria emissora (site usado por menos de 3 posts): sim.
    - Site de rede/grupo: o endereço traz a cidade ou a frequência do post, não aparece em outro post e não é de
      provedor que nomeia pela marca (StreamTheWorld: 'MIXFM_JOAOPESSOA' não é a Correio AM de João Pessoa)."""
    fonte = fonte or ""
    cidade = (rec.get("loc") or [None])[0] or ""
    cid = _compacto(cidade)
    f = frequency(rec.get("title", ""))
    if fonte.startswith(("tudoradio", "radios.com.br")):
        return "conferem" in fonte                   # só entra com cidade, UF e frequência (ou nome) iguais
    if fonte.startswith("Radio Browser"):
        # cidade, UF e frequência precisam conferir (o nome da rádio é opcional)
        if "conferem" in fonte and "não conferem" not in fonte:   # conferido com o registro completo
            return True
        nome_rb = fonte.split(":", 1)[-1].split(" — ")[0]
        return rb_confere(rec, nome_rb)
    m = re.search(r"site oficial \(([^)]+)\)", fonte)
    if m and usos_site.get(m.group(1).replace("www.", ""), 0) < 3:
        return True
    if url and usos_stream.get(url, 0) <= 1 and "streamtheworld" not in url:
        u = _compacto(url)
        return bool((f and f.replace(".", "") in u) or (len(cid) >= 4 and cid in u))
    return False


async def checar_site(session, url):
    """Situação de um site: ("ok", endereço final) | ("fora", motivo). Segue redirecionamentos."""
    try:
        async with session.get(url, headers={"User-Agent": config.USER_AGENT}, allow_redirects=True,
                               timeout=aiohttp.ClientTimeout(total=25)) as r:
            if r.status >= 400:
                return "fora", f"HTTP {r.status}"
            return "ok", str(r.url)
    except aiohttp.ClientConnectorError as ex:
        return "fora", "domínio não existe mais" if "Name or service" in str(ex) or "gaierror" in repr(ex) \
            else "sem conexão"
    except asyncio.TimeoutError:
        return "fora", "tempo esgotado"
    except Exception as ex:
        return "fora", type(ex).__name__


def _dominio(u):
    return (urlparse(u or "").hostname or "").replace("www.", "")


async def verificar_sites(session, recs, hoje):
    """Site do post das rádios fora do ar / sem link / não testáveis, 1x por semana. Redirecionou para outro
    domínio = site novo da emissora; 404, domínio extinto ou sem conexão = site fora do ar."""
    fila = [r for r in recs if r.get("sites") and r.get("status") in ("off", "sem_link", "bloqueio")
            and (not r.get("site_checked") or
                 (date.fromisoformat(hoje) - date.fromisoformat(r["site_checked"])).days >= 7)][:600]
    sem = asyncio.Semaphore(10)

    async def um(rec):
        async with sem:
            situacao, info = await checar_site(session, rec["sites"][0])
        rec["site_checked"] = hoje
        if situacao == "ok":
            rec.pop("site_fora", None)
            if _dominio(info) and _dominio(info) != _dominio(rec["sites"][0]):
                rec["site_novo"] = info.split("?")[0]               # o site mudou de endereço (redirecionamento)
        else:
            rec["site_fora"] = info
    await asyncio.gather(*(um(r) for r in fila))
    return len(fila), sum(1 for r in fila if r.get("site_fora"))


async def adotar_site(session, rec, site):
    """Áudio veio de diretório/Radio Browser com o site da emissora: se o site do post está fora do ar (ou o
    post não tem site), adota o site do diretório — só se ele abrir."""
    if not site or not site.startswith("http"):
        return
    atual = (rec.get("sites") or [None])[0]
    if atual and not rec.get("site_fora"):
        return
    if atual and _dominio(atual) == _dominio(site):
        return
    situacao, final = await checar_site(session, site)
    if situacao == "ok":
        rec["site_novo"] = final.split("?")[0]


def formato_vizinho(url, https_por_host):
    """Outra rádio do MESMO servidor já toca em https: copia o formato dela para a porta desta.
    http://paineldj5.com.br:20033/  +  https://paineldj5.com.br:20015/stream  ->  https://paineldj5.com.br:20033/stream
    Painel com a porta no caminho (/proxy/20015, /20015/stream): troca a porta no caminho."""
    try:
        p = urlsplit(url)
        porta = p.port
    except ValueError:
        return []
    if p.scheme != "http" or not porta or porta in (80, 443):
        return []
    out = []
    for viz in https_por_host.get(p.hostname, [])[:20]:
        try:
            q = urlsplit(viz)
            qp = q.port
        except ValueError:
            continue
        caminho = q.path or "/"
        if qp and qp != 443:
            # porta própria no endereço: mesmo ponto de montagem genérico (/stream, /;, /1;, /live…)
            if re.fullmatch(r"/(?:;|\d?;|;stream/1|;stream\.mp3|stream|live|radio|aovivo|stream/1/?)", caminho, re.I):
                out.append(f"https://{p.hostname}:{porta}{caminho}")
        elif str(qp or "") == "" and re.search(r"/\d{4,5}(?=/|$|;)", caminho):
            out.append(f"https://{q.hostname}" + re.sub(r"/\d{4,5}(?=/|$|;)", f"/{porta}", caminho, count=1))
    vistos = []
    for u in out:
        if u not in vistos:
            vistos.append(u)
    return vistos[:3]


# fontes que só derivam do link do post (o próprio endereço, variações e https dele): sem prova própria
_FONTES_DO_POST = ("post", "https automático", "mesmo formato https", "variação", "outro link do post", "Shoutcast",
                   "mesmo servidor")


def corrigir_popup_de_outro_post(rec, novo_link):
    """O 'popup' do post era OUTRO post do Radiocol (link "ouvir-radio-…" no texto): o áudio que veio de lá é de
    outra rádio. Não é edição do dono: o link do post passa a ser o que o post tem de verdade (ou nenhum), o
    áudio derivado dele sai, e só fica áudio achado com prova própria (site oficial, diretório com cidade/UF/
    frequência conferidos). A marca de 'editado à mão' que veio desse link falso também sai."""
    for k in ("popup", "popup_streams", "popup_read", "popup_source"):
        rec.pop(k, None)
    if novo_link or rec.get("source") == "manual" or not rec.get("post_stream"):
        return          # o post tem link próprio: o fluxo normal decide (link novo no post = edição do dono)
    fonte = rec.get("source") or ""
    if rec.get("stream") and (fonte.startswith(_FONTES_DO_POST) or rec.get("stream") == rec.get("post_stream")):
        change(rec, novo_link, "post", "troca desfeita: o link vinha do post de OUTRA rádio do Radiocol")
        rec["fail_count"] = 0
        for k in ("suggestion", "alerted", "provisorio", "confianca", "conferido_radiocol"):
            rec.pop(k, None)
        if not rec.get("stream"):
            rec.pop("stream", None)
    rec.pop("editado_em", None)
    rec["post_stream"] = None


def resumo_motivos(posts):
    """'HTTP 429: 70, tempo esgotado: 9' — por que as páginas dos posts não abriram."""
    from collections import Counter
    from . import blogger
    c = Counter(blogger.MOTIVOS_FALHA.get(p.url, "sem conteúdo") for p in posts)
    return ", ".join(f"{m}: {n}" for m, n in c.most_common(4))


def manter_link_ja_lido(rec, cands, pagina_falhou=False):
    """O link do post "sumiu" nesta leitura, mas o dono não mexeu no post? Então foi a LEITURA que falhou (página
    do post ou do popup que não abriu ou veio sem o player), não uma edição: vale o link já lido antes.
    Sem isto a rádio no ar virava "sem link" e perdia o endereço e a marca de "editado à mão". No histórico de
    13 a 20/12/2026: 39 posts perderam o link, 38 deles sem nenhuma edição, e voltaram em execuções seguintes.
    rec["post_link_versao"] guarda a versão (data de edição) do post em que o link foi lido de verdade: se o dono
    editar o post e tirar o link, a leitura seguinte que funcionar vale normalmente. Devolve os links a usar."""
    versao = rec.pop("_versao_antes", None)
    antiga = rec.get("post_link_versao") or versao
    atual = rec.get("post_updated")
    ps = rec.get("post_stream")
    if not cands and ps and (pagina_falhou or (antiga and antiga == atual)) \
            and parece_stream(ps) and not parece_video(ps) \
            and not (rec.get("popup") and mesmo_blog(rec["popup"], rec.get("url") or config.SITE_URL)):
        # (popup que é OUTRO post do Radiocol: o link é de outra rádio, corrigir_popup_de_outro_post() o retira)
        if antiga:
            rec["post_link_versao"] = antiga      # segue valendo a versão em que o link foi lido
        return [ps] + [c for c in rec.get("post_candidates") or [] if c != ps]
    if cands:
        rec["post_link_versao"] = atual
    else:
        rec.pop("post_link_versao", None)
    return cands


def protegido(rec):
    """Endereço que o robô não troca sozinho: fixado no overrides.json/planilha ou editado à mão no post."""
    return rec.get("source") == "manual" or bool(rec.get("editado_em"))


def robo_gravou_endereco_invalido(rec):
    """Endereço escolhido pelo ROBÔ (não é o link do post nem um link fixado à mão) que hoje se sabe que nunca
    é stream — ex.: localhost/rede interna capturado do script do site. O link do post não entra aqui (status
    do Shoutcast no post é consertado pelas variações do mesmo endereço)."""
    st = rec.get("stream")
    return bool(st) and not protegido(rec) and st != rec.get("post_stream") and not parece_stream(st)


# falhas que costumam ser passageiras (servidor reiniciando, encoder da rádio reconectando). HTTP 410 (removido),
# "não é áudio", certificado inválido etc. não são reconferidos.
QUEDA_PASSAGEIRA_RE = re.compile(r"HTTP (?:404|408|429|5\d\d)\b|sem conexão|tempo esgotado|resposta inválida|"
                                 r"poucos dados|playlist sem item válido|responde página HTML", re.I)


SITE_CONFIRMA_DIAS = 14


def site_confirma_servidor(rec, hoje=None):
    """O player do site oficial da emissora (lido pelo navegador do robô há até SITE_CONFIRMA_DIAS dias) ainda
    usa o MESMO servidor do endereço atual, que não respondia ao robô. Vale só para o endereço anotado."""
    m = rec.get("site_confirma") or {}
    if not m.get("url") or m.get("url") != rec.get("stream"):
        return False
    try:
        return (date.fromisoformat(hoje or today()) - date.fromisoformat(m.get("data") or "")).days <= SITE_CONFIRMA_DIAS
    except ValueError:
        return False


def registra_site_mesmo_servidor(rec, hoje, host_ok):
    """Depois da busca no site: anota (ou desfaz) "o site ainda toca neste servidor" e, se a rádio caiu nesta
    execução só por falta de resposta e nenhuma outra rádio do servidor tocou para o robô, vira "bloqueio" em vez
    de "fora do ar". Ouvintes no Brasil continuam decidindo (falha avisada por eles nunca vira bloqueio).
    Não troca o link (vale também para link editado à mão). Devolve True se mudou para bloqueio."""
    v = rec.pop("_site_mesmo_servidor", None)
    if v is None:
        return False                      # o navegador não leu o site nesta execução: mantém o que havia
    if not v:
        rec.pop("site_confirma", None)    # o site não usa mais esse servidor (ou ele respondeu)
        return False
    rec["site_confirma"] = {"url": v, "data": hoje}
    r = rec.get("reason") or ""
    h = urlparse(v).hostname or ""
    if rec.get("status") != "off" or rec.get("stream") != v or host_ok.get(h) or "ouvintes no Brasil" in r \
            or not SEM_RESPOSTA_RE.search(r):
        return False
    rec.update(status="bloqueio", fail_count=0,
               reason=f"o site da emissora ainda toca neste servidor, que não responde ao robô (fora do Brasil) — {r}")
    rec.pop("alerted", None)
    return True


# quantas rádios DIFERENTES precisam ter o site oficial ainda tocando no servidor para valer para o servidor todo
SITE_HOST_MIN = 2


def hosts_confirmados_pelo_site(posts, hoje=None):
    """Servidores em que o site oficial de pelo menos SITE_HOST_MIN rádios diferentes ainda toca (anotação
    site_confirma válida). Se um servidor assim não responde a NENHUMA rádio para o robô, é o servidor que recusa o
    robô (fora do Brasil), não N rádios que caíram ao mesmo tempo. Ex.: live.virtualcast.com.br em 16/12/2026."""
    cont = {}
    for r in posts:
        if site_confirma_servidor(r, hoje):
            h = urlparse(r.get("stream") or "").hostname or ""
            if h:
                cont[h] = cont.get(h, 0) + 1
    return {h for h, n in cont.items() if n >= SITE_HOST_MIN}


def ultimo_ok_dos_servidores(posts, hosts_site, hoje=None):
    """Para cada servidor de hosts_site: o último dia em que ele tocou para o robô, visto pelas rádios que o site
    oficial confirma (anotação site_confirma válida) — é o dia em que o servidor passou a recusar o robô."""
    ult = {}
    for r in posts:
        h = urlparse(r.get("stream") or "").hostname or ""
        lo = r.get("last_ok") or ""
        if h in hosts_site and lo and site_confirma_servidor(r, hoje) and lo > ult.get(h, ""):
            ult[h] = lo
    return ult


def caiu_junto_com_servidor(rec, hoje=None, ultimo_ok_servidor=None):
    """A rádio não estava fora do ar antes de o servidor parar de responder: está ok/bloqueio, ou caiu há pouco
    (até 2 falhas seguidas e tocou para o robô há até 2 dias), ou tocou para o robô até a véspera do último dia em
    que o servidor tocou para o robô (ultimo_ok_servidor, de ultimo_ok_dos_servidores) — caiu no mesmo dia que as
    rádios que o site confirma, mesmo que isso já tenha mais de 2 dias. Rádio que já estava fora do ar antes
    continua fora do ar."""
    if rec.get("status") != "off":
        return True
    lo = rec.get("last_ok") or ""
    try:
        dias = (date.fromisoformat(hoje or today()) - date.fromisoformat(lo)).days
    except ValueError:
        return False
    if rec.get("fail_count", 0) <= 2 and dias <= 2:
        return True
    try:
        return (date.fromisoformat(ultimo_ok_servidor or "") - date.fromisoformat(lo)).days <= 1
    except ValueError:
        return False


def bloqueio_pelo_servidor(rec, host_ok, hosts_site, hoje=None, ult_srv=None):
    """Rádio que caiu nesta execução só por falta de resposta, num servidor confirmado pelo site de outras rádios
    (hosts_confirmados_pelo_site) que não tocou para nenhuma rádio: vira "bloqueio". Falha avisada por ouvintes no
    Brasil nunca entra; rádio que já estava fora do ar antes (caiu_junto_com_servidor) também não. Não troca o
    link. Devolve True se mudou."""
    r = rec.get("reason") or ""
    h = urlparse(rec.get("stream") or "").hostname or ""
    if rec.get("status") != "off" or not caiu_junto_com_servidor(rec, hoje, (ult_srv or {}).get(h)) or not h or h not in hosts_site or host_ok.get(h) \
            or "ouvintes no Brasil" in r or not SEM_RESPOSTA_RE.search(r):
        return False
    rec.update(status="bloqueio", fail_count=0,
               reason=f"o site de outras rádios deste servidor ainda toca nele, e ele não responde a nenhuma "
                      f"para o robô (fora do Brasil) — {r}")
    rec.pop("alerted", None)
    return True


def parece_bloqueio_estrangeiro(rec, reason, host_ok, host_n, hosts_site=frozenset(), hoje=None, ult_srv=None):
    """O robô (fora do Brasil) não alcança o servidor, mas isso não prova que a rádio caiu?
    host_ok/host_n: quantas rádios do mesmo servidor tocaram / foram testadas nesta execução.
    hosts_site: servidores em que o site oficial de várias rádios ainda toca (hosts_confirmados_pelo_site)."""
    h = urlparse(rec.get("stream") or "").hostname or ""
    r = reason or ""
    if r in ("HTTP 401", "HTTP 403"):
        return True    # servidor recusa o robô (fora do Brasil / sem navegador); quem decide são os ouvintes
    if not host_ok.get(h) and site_confirma_servidor(rec, hoje) and SEM_RESPOSTA_RE.search(r):
        return True    # o site da emissora ainda toca neste servidor (anotado na última leitura do site)
    if not host_ok.get(h) and h in hosts_site and SEM_RESPOSTA_RE.search(r) \
            and caiu_junto_com_servidor(rec, hoje, (ult_srv or {}).get(h)):
        return True    # o site de outras rádios deste servidor ainda toca nele, e ele não responde a nenhuma
                       # (rádio que já estava fora do ar antes continua fora do ar)
    if host_ok.get(h) or rec.get("last_ok"):
        return False
    if "tempo esgotado" in r or "Reset" in r or "Disconnected" in r:
        return True
    # "sem conexão (OSError)": host/rede inacessível (EHOSTUNREACH/ENETUNREACH) — é o firewall que rejeita o IP
    # estrangeiro com "host proibido" em vez de só ignorar (tempo esgotado). Mesmo sinal: servidor que nunca tocou
    # para o robô. gaierror (domínio sem DNS) NÃO entra: aí o endereço não existe mais e a rádio está fora do ar.
    if "(OSError)" in r:
        return True
    return "ConnectionRefused" in r and host_n.get(h, 0) >= 3


# Execução em que a REDE DO ROBÔ ficou ruim: no histórico, execuções normais têm 0–2 endereços que tocavam e
# passam a só esgotar o tempo; nas ruins (17/12 cedo: 44; 19/12 à tarde: 118, em azrmcsoft, virtualcast,
# senado, jmhost, ei3, tgaurl…) dezenas caem de uma vez e voltam na execução seguinte. É o IP do GitHub (fora do
# Brasil) recusado por firewalls brasileiros naquela execução, não as rádios.
MASSA_TIMEOUT_MIN = 15      # endereços DIFERENTES (não posts) que tocavam e só esgotaram o tempo nesta execução
MASSA_TOCAVA_DIAS = 2       # "tocava": último ok para o robô há até 2 dias (depois disso segue o caminho normal)
MASSA_MARCA = "rede do robô (fora do Brasil), não a rádio"
SO_TEMPO_ESGOTADO_RE = re.compile(r"tempo esgotado|\(OSError\)")


def _tocava_ha_pouco(rec, hoje):
    # "bloqueio" dado por esta mesma regra numa execução ruim anterior também conta: a rede do robô pode ficar ruim
    # em execuções seguidas (20/12: 92 endereços às 14h e os mesmos de novo às 17h — 27 rádios viraram "fora do ar")
    if rec.get("status") != "ok" and not (rec.get("status") == "bloqueio" and MASSA_MARCA in (rec.get("reason") or "")):
        return False
    try:
        return (date.fromisoformat(hoje) - date.fromisoformat(rec.get("last_ok") or "")).days <= MASSA_TOCAVA_DIAS
    except ValueError:
        return False


def quedas_em_massa(recs, results, hoje):
    """Endereços que tocavam para o robô há até MASSA_TOCAVA_DIAS dias e nesta execução só esgotaram o tempo
    (ou rede inacessível). Se forem MASSA_TIMEOUT_MIN ou mais endereços diferentes, a falha é da rede do robô nesta
    execução: devolve esse conjunto (essas rádios viram "bloqueio" só nesta execução). Senão, conjunto vazio e
    cada queda segue o caminho normal (fora do ar). HTTP 404, conexão recusada etc. nunca entram: aí o servidor
    respondeu. Rádio que já estava fora do ar ou em bloqueio por outro motivo também não entra."""
    urls = {rec["stream"] for rec, res in zip(recs, results)
            if not res.ok and rec.get("stream") and SO_TEMPO_ESGOTADO_RE.search(res.reason or "")
            and _tocava_ha_pouco(rec, hoje)}
    return urls if len(urls) >= MASSA_TIMEOUT_MIN else set()


def marca_queda_em_massa(rec, res, massa):
    """Aplica quedas_em_massa a uma rádio: vira "bloqueio" (não testável nesta execução) sem trocar o link e sem
    mexer em fail_count — a próxima execução decide de novo. Devolve True se mudou."""
    if res.ok or rec.get("stream") not in massa or "ouvintes no Brasil" in (rec.get("reason") or ""):
        return False
    rec.update(status="bloqueio",
               reason=f"sem resposta nesta execução junto com outros {len(massa) - 1} endereços que tocavam para o "
                      f"robô — {MASSA_MARCA} — {res.reason}")
    return True


def so_tempo_esgotado(rec):
    """Não testável daqui porque o servidor só esgota o tempo (bloqueio de acesso estrangeiro)."""
    return rec.get("status") == "bloqueio" and "tempo esgotado" in (rec.get("reason") or "")


def precisa_reconferir(rec, hoje):
    """Caiu nesta execução (ainda não confirmado), tocava até poucos dias atrás e o erro costuma ser passageiro.
    Falha avisada por ouvintes no Brasil não entra (já é confirmada)."""
    r = rec.get("reason") or ""
    if rec.get("status") != "off" or not rec.get("stream") or "ouvintes no Brasil" in r:
        return False
    if not 1 <= rec.get("fail_count", 0) <= config.CONFIRM_RUNS or not QUEDA_PASSAGEIRA_RE.search(r):
        return False
    try:
        return (date.fromisoformat(hoje) - date.fromisoformat(rec.get("last_ok") or "")).days <= 7
    except ValueError:
        return False


async def reconferir_quedas(checker, recs, hoje, desde=None, espera=None):
    """Segunda chance no FIM da execução para quem caiu no teste do início. A nova tentativa de 20 s não pega
    servidor que reinicia ou encoder que reconecta em alguns minutos: no histórico, metade ou mais das rádios
    que caíam (quase todas HTTP 404 em brasilstream, brlogic, ciclano, fabricahost…) tocavam na execução
    seguinte. Se tocar agora, está no ar (vale o teste mais recente); se falhar de novo, segue fora do ar.
    Não troca endereço nenhum e não mexe em link editado à mão."""
    alvo = [r for r in recs if precisa_reconferir(r, hoje)]
    if not alvo:
        return 0
    espera = config.RECONF_ESPERA_S if espera is None else espera
    falta = espera - (time.time() - desde) if desde else 0
    if falta > 0:
        log(f"Reconferência: aguardando {int(falta)} s antes de testar de novo {len(alvo)} rádios que caíram…")
        await asyncio.sleep(falta)
    for r in alvo:
        checker.cache.pop(r["stream"], None)
    res = await asyncio.gather(*(checker.check(r["stream"]) for r in alvo))
    n = 0
    for rec, rs in zip(alvo, res):
        if not rs.ok:
            continue
        n += 1
        rec.update(status="ok", fail_count=0, last_ok=hoje,
                   http_only=rec["stream"].startswith("http://"),
                   reason=f"ok na reconferência do fim da execução (no início: {rec.get('reason')})")
        rec.pop("suggestion", None)
        rec.pop("alerted", None)
    log(f"Reconferência no fim da execução: {n} de {len(alvo)} rádios que caíram voltaram a tocar")
    return n


def pendente_conferir(rec):
    """Achado de confiança alta que não foi aplicado só porque não deu para conferir no Radiocol nesta execução
    (cota diária acabou ou o navegador falhou). Volta à frente da fila de busca na próxima execução."""
    return bool((rec.get("suggestion") or {}).get("pendente"))


def marcar_pendente_antiga(rec):
    """Migração (1x): sugestão antiga de confiança alta (cidade, UF e frequência conferem / site da emissora)
    num post fora do ar que o robô pode trocar -> pendente. Radio Browser sem conferência e trocas desfeitas não."""
    sg = rec.get("suggestion") or {}
    fonte = sg.get("source") or ""
    if rec.get("status") != "off" or protegido(rec) or rec.get("encerrada") or not sg.get("url") \
            or (sg.get("score") or 0) < 0.85 or "não conferem" in fonte or "não aplicado" in fonte \
            or not (fonte.startswith(("site oficial", "site da rede", "tudoradio", "radios.com.br"))
                    or (fonte.startswith("Radio Browser") and "conferem" in fonte)):
        return False
    sg["pendente"] = today()
    return True


def _dias_desde(d):
    return 999 if not d else (date.fromisoformat(today()) - date.fromisoformat(d)).days


async def montar_sucessora(session, finder, rec, found, motivo):
    """Outra emissora está hoje na frequência do post (cidade, estado e frequência conferem, nome diferente):
    o post toca a emissora nova e mostra nome, site e contatos dela; o relatório pede revisão manual."""
    uf = ((rec.get("loc") or [None, None]) + [None])[1] or ""
    site = found.get("site")
    html_site = html_dir = ""
    if site:
        situacao, final = await checar_site(session, site)
        site = final.split("?")[0] if situacao == "ok" else None
        if site:
            html_site = await finder._get_text(site) or ""
    if found.get("pagina"):
        html_dir = await finder._get_text(found["pagina"]) or ""
    whats, tel = contatos_da_emissora([html_site, html_dir, ("https://wa.me/" + found["whatsapp"])
                                       if found.get("whatsapp") else ""], uf)
    cidade = (rec.get("loc") or [""])[0] or ""
    fonte = found["source"]
    suc = {"url": found["url"], "fonte": fonte, "pagina": found.get("pagina"),
           "nome": nome_exibicao(found.get("nome") or "", found.get("freq"), found.get("banda"), cidade),
           "antigo": nome_da_radio(rec.get("title", ""), cidade),
           "site": site, "whatsapp": whats, "telefone": tel, "em": today(), "motivo": motivo}
    rec["sucessora"] = {k: v for k, v in suc.items() if v}
    if mesma_emissora_suc(rec):
        rec["sucessora"]["mesma"] = True     # a rádio é a mesma: sem cartão de "outra emissora" e fora da revisão
    change(rec, found["url"], "sucessora: " + fonte, motivo + ": emissora nova na mesma frequência")
    rec.update(status="ok", fail_count=0, last_ok=today(), http_only=found["url"].startswith("http://"),
               reason=motivo + " — nova emissora na mesma frequência (revisar)")
    for k in ("alerted", "suggestion", "provisorio", "confianca", "buscas_vazias", "busca_vazia_em"):
        rec.pop(k, None)


def outra_emissora(rec, found):
    """O achado do diretório/Radio Browser é OUTRA emissora (mesma cidade e frequência, outro nome)?"""
    from .tudoradio import mesmo_nome
    nome = found.get("nome")
    if not nome or found.get("web") or not frequency(rec.get("title", "")):
        return False
    if not (found.get("source") or "").startswith(("tudoradio", "radios.com.br", "Radio Browser")):
        return False
    cidade = (rec.get("loc") or [""])[0] or ""
    nome = nome_exibicao(nome, None, None, cidade)          # tira "MHz", prefixo ZYC813, "(cidade - UF)", "link 2"
    nome = re.sub(r"\b(?:link|stream)\s*\d*\b", " ", nome, flags=re.I)
    from .tudoradio import palavras_nome
    a = palavras_nome(nome_da_radio(rec.get("title", ""), cidade), cidade)
    b = palavras_nome(nome, cidade)
    if not a or not b:
        return False                         # nome curto/genérico ("BH FM", "104"): não dá para afirmar que é outra
    if a <= b or b <= a:
        return False                         # mesma rádio com o nome escrito de outro jeito ("CBN Asa Branca" x "CBN")
    return not mesmo_nome(nome_da_radio(rec.get("title", ""), cidade), nome, cidade)


def mesma_emissora_suc(rec):
    """A 'emissora nova' guardada no post é, na verdade, a mesma rádio (nome escrito de outro jeito)?"""
    from .tudoradio import mesmo_nome, palavras_nome
    suc = rec.get("sucessora") or {}
    if not suc.get("nome") or not frequency(rec.get("title", "")):
        return False
    cidade = (rec.get("loc") or [""])[0] or ""
    nome = nome_exibicao(suc["nome"], None, None, cidade)
    antigo = nome_da_radio(rec.get("title", ""), cidade)
    a, b = palavras_nome(antigo, cidade), palavras_nome(nome, cidade)
    if not a or not b:
        # nome só de número ("89 FM", "106 FM"): mesma rádio se o número do nome também é igual
        na = re.findall(r"\b(\d{2,3})\s*fm\b", norm(antigo)) or re.findall(r"^\D*(\d{2,3})\b", norm(antigo))
        nb = re.findall(r"\b(\d{2,3})\s*fm\b", norm(nome)) or re.findall(r"^\D*(\d{2,3})\b", norm(nome))
        return bool(na and nb and na[0] == nb[0] and not a and not b)
    return a <= b or b <= a or mesmo_nome(antigo, nome, cidade)


async def buscar_sucessoras(session, finder, posts_state, ov_for, events, log=print):
    """Posts de rádio encerrada (título ou marcador 'desativada'): procura nos diretórios a emissora que está
    hoje na MESMA cidade, estado e frequência (webradio: mesmo nome). Cada post 1x por semana; a emissora nova
    também é procurada de novo se o áudio dela cair."""
    fila = []
    for r in posts_state.values():
        if not r.get("encerrada") or protegido(r) or ov_for(r).get("stream"):
            continue
        suc = r.get("sucessora")
        caiu = suc and r.get("status") == "off" and r.get("fail_count", 0) > config.CONFIRM_RUNS
        if (not suc or caiu) and _dias_desde(r.get("sucessora_busca")) >= 7:
            fila.append(r)
    for r in posts_state.values():
        if r.get("converter_sucessora") and not r.get("encerrada"):
            fila.append(r)
    fila.sort(key=lambda r: r.get("sucessora_busca") or "")
    fila = fila[:config.SUCESSORAS_MAX]
    if not fila:
        return
    sem = asyncio.Semaphore(6)
    achadas = 0

    async def uma(rec):
        nonlocal achadas
        rec["sucessora_busca"] = today()
        velha = rec.get("sucessora") or {}
        # conversão: o post já toca a emissora nova; o endereço atual também vale como achado
        alvo = dict(rec, stream=None) if rec.get("converter_sucessora") else rec
        async with sem:
            found = None
            try:
                found = await finder.from_tudoradio(alvo)
            except Exception:
                found = None
            if not found:
                try:
                    rb = await finder.from_radio_browser(alvo)
                except Exception:
                    rb = None
                found = rb if rb and rb.get("rb_confere") else None
            if rec.pop("converter_sucessora", None):
                if found and outra_emissora(rec, found):
                    await montar_sucessora(session, finder, rec, found, "rádio com outro nome")
                    events["sucessoras"].append(rec["url"])
                    achadas += 1
                return
            if not found or found["url"] == velha.get("url"):
                if velha and not found:          # a emissora nova também caiu e não aparece mais: volta a ignorar
                    rec.pop("sucessora", None)
                    change(rec, rec.get("post_stream"), "post", "emissora nova saiu dos diretórios")
                    rec["status"], rec["reason"] = "ignorado", "rádio encerrada/desativada, pelo título ou marcador (automático)"
                return
            await montar_sucessora(session, finder, rec, found, "rádio encerrada")
        if rec.get("sucessora", {}).get("url") == found["url"]:
            events["sucessoras"].append(rec["url"])
            achadas += 1

    await asyncio.gather(*(uma(r) for r in fila))
    log(f"Rádios encerradas: {len(fila)} procuradas nos diretórios, {achadas} com emissora nova na mesma "
        f"frequência (webradio: mesmo nome)")


async def main():
    t0 = time.time()
    state_path = os.path.join(config.DATA_DIR, "state.json")
    state = load(state_path, {"posts": {}})
    posts_state = state["posts"]
    # Mutirão (1x): com os diretórios lidos do jeito certo, todos os posts sem áudio voltam para a fila de busca
    if state.get("mutirao") != config.MUTIRAO:
        n_m = 0
        for _r in posts_state.values():
            if protegido(_r):
                continue
            for _k in ("search_tried", "site_tried", "sucessora_busca", "busca_dir", "https_search"):
                if _r.pop(_k, None):
                    n_m += 1
            _s = _r.get("sucessora")
            if _s and _s.get("nome"):       # nomes vindos do Radio Browser: formato do Radiocol
                _s["nome"] = nome_exibicao(_s["nome"], frequency(_r.get("title", "")), None,
                                           (_r.get("loc") or [""])[0])
        state["mutirao"] = config.MUTIRAO
        log(f"Mutirão {config.MUTIRAO}: filas de busca zeradas ({n_m} marcações) — todos os posts sem áudio "
            "serão procurados de novo nas próximas execuções")
    if not state.get("migr_mesma_emissora"):
        n_s = 0
        for _r in posts_state.values():
            if _r.get("sucessora") and not _r["sucessora"].get("mesma") and mesma_emissora_suc(_r):
                _r["sucessora"]["mesma"] = True
                n_s += 1
        state["migr_mesma_emissora"] = today()
        log(f"{n_s} posts marcados como 'outra emissora' eram a mesma rádio: cartão retirado")
    if not state.get("migr_outra_emissora"):
        # trocas antigas que puseram OUTRA emissora no post sem o cartão: refazer pelo caminho de "emissora nova"
        n_c = 0
        for _r in posts_state.values():
            _f = _r.get("source") or ""
            if _r.get("sucessora") or protegido(_r) or "não conferem" in _f \
                    or not _f.startswith(("tudoradio", "radios.com.br", "Radio Browser")):
                continue
            _m = re.match(r"[^:]+:\s*(.+?)(?:\s+\(|\s+—|$)", _f)
            if _m and outra_emissora(_r, {"nome": _m.group(1), "source": _f}):
                _r["converter_sucessora"] = True
                n_c += 1
        state["migr_outra_emissora"] = today()
        log(f"{n_c} posts com outra emissora na frequência e sem o cartão: serão refeitos hoje")
    if not state.get("migr_pendentes_conferir"):
        # Em 24/11 a busca achou endereço com confiança alta para ~170 rádios fora do ar, mas a cota diária de
        # "conferir no Radiocol antes de trocar" acabou e elas ficaram só como sugestão, esperando 7 dias.
        # Marca essas sugestões como pendentes: voltam para a frente da fila de busca já na próxima execução.
        n_p = sum(marcar_pendente_antiga(_r) for _r in posts_state.values())
        state["migr_pendentes_conferir"] = today()
        log(f"{n_p} rádios fora do ar com achado de confiança alta não aplicado (cota de conferência): "
            "voltam para a fila de busca hoje")
    # para tem_prova(): quantos posts usam cada site e cada endereço de áudio (dados da execução anterior)
    usos_site, usos_stream = {}, {}
    for _r in posts_state.values():
        for _d in {urlparse(x).netloc.replace("www.", "") for x in _r.get("sites") or []}:
            usos_site[_d] = usos_site.get(_d, 0) + 1
        if _r.get("stream"):
            usos_stream[_r["stream"]] = usos_stream.get(_r["stream"], 0) + 1
    overrides = load(os.path.join(config.DATA_DIR, "overrides.json"), {})
    # chave do overrides.json pode ser a URL completa, o caminho (/2023/05/radio.html) ou o ID do post
    overrides = {(urlparse(k).path if k.startswith("http") else k): v
                 for k, v in overrides.items() if not k.startswith("_")}

    def ov_for(rec):
        return overrides.get(rec.get("path")) or overrides.get(rec.get("id")) or {}

    events = {"fixed": [], "recovered": [], "new_posts": [], "sucessoras": []}
    connector = ConectorSeguro(limit=config.CONCURRENCY + 20, limit_per_host=config.PER_HOST * 2,
                                     ttl_dns_cache=600)
    async with aiohttp.ClientSession(connector=connector) as session:
        # 1) posts do Blogger --------------------------------------------------------
        posts, total = await fetch_posts(session)
        log(f"{len(posts)} posts lidos do feed (total informado: {total})")
        if not posts:
            raise SystemExit("Feed vazio — verifique SITE_URL e se o feed do blog está ativo.")

        seen = set()
        need_page = []
        for p in posts:
            seen.add(p.id)
            rec = posts_state.get(p.id)
            if rec is None:
                rec = posts_state[p.id] = {"first_seen": today(), "fail_count": 0}
                events["new_posts"].append(p.path)
            elif rec.get("path") and rec["path"] != p.path:
                # mesmo post com URL nova (ex.: troca de frequência): a antiga precisa de 301
                register_old_url(state, rec["path"], rec, today(), new_path=p.path)
                events.setdefault("url_changed", []).append((rec["path"], p.path))
            rec["_versao_antes"] = rec.get("post_updated")
            rec.update(id=p.id, path=p.path, title=p.title, url=p.url, labels=p.labels, post_updated=p.updated)
            if config.CONTATOS:
                rec["contacts"] = extract_contacts(p.content)
            else:                      # LGPD: telefone/WhatsApp nunca entram no estado (que é público)
                for _k in ("contacts", "contact_auto", "contact_suggestion", "contact_overrides"):
                    rec.pop(_k, None)
            loc = extract_location(p.content, p.title, p.path)
            rec["loc"] = list(loc) if loc else None
            cands = extract_streams(p.content)
            if not cands:
                need_page.append(p)
            rec["_content_sites"] = extract_sites(p.content)
            rec["_cands"] = cands
            rec["_iframe"] = extract_live_iframe(p.content)
            rec["_content"] = p.content

        # URL de post mudou: leva junto os ajustes manuais do overrides.json
        moved = events.get("url_changed", [])
        if moved:
            ov_path = os.path.join(config.DATA_DIR, "overrides.json")
            raw = load(ov_path, {})
            changed = False
            for old, new in moved:
                for k in list(raw):
                    if k == old or (k.startswith("http") and urlparse(k).path == old):
                        raw[new] = raw.pop(k)
                        overrides[new] = overrides.pop(old, raw[new])
                        changed = True
            if changed:
                save(ov_path, raw)
                log("overrides.json: chaves atualizadas para as URLs novas")

        # Plano B: posts sem link no feed (feed resumido ou player montado por script)
        if need_page:
            log(f"{len(need_page)} posts sem link no feed; abrindo as páginas…")
            sem = asyncio.Semaphore(8)

            async def grab(p):
                async with sem:
                    body = await fetch_post_body(session, p.url)
                rec = posts_state[p.id]
                rec["_pagina_falhou"] = not body
                rec["_cands"] = extract_streams(body)
                rec["_content"] = (rec.get("_content") or "") + "\n" + (body or "")
                rec["_content_sites"] = rec["_content_sites"] or extract_sites(body)
            await asyncio.gather(*(grab(p) for p in need_page))
            falhou = [p for p in need_page if posts_state[p.id].get("_pagina_falhou")]
            if falhou:
                log(f"{len(falhou)} páginas de posts não abriram ({resumo_motivos(falhou)}); "
                    f"nova tentativa em 15 s, com menos conexões ao mesmo tempo…")
                await asyncio.sleep(15)
                sem = asyncio.Semaphore(2)     # muitas falhas juntas costumam ser limite de acessos do Blogger
                await asyncio.gather(*(grab(p) for p in falhou))
                falhou = [p for p in falhou if posts_state[p.id].get("_pagina_falhou")]
                if falhou:
                    log(f"  {len(falhou)} seguem sem abrir ({resumo_motivos(falhou)}): "
                        f"nesses vale o link já lido antes (posts não editados)")

        # Iframes antigos (title="Ao vivo"): descobre o stream que está por trás deles
        iframe_recs = [posts_state[p] for p in seen if posts_state[p].get("_iframe")]
        if iframe_recs:
            log(f"{len(iframe_recs)} posts com iframe 'Ao vivo'; lendo os players…")
            sem = asyncio.Semaphore(10)
            week_ago_s = (datetime.now(BRT) - timedelta(days=7)).strftime("%Y-%m-%d")

            async def read_iframe(rec):
                src = rec["_iframe"]
                nested = extract_streams(unquote(src.split("?", 1)[1])) if "?" in src else []
                if nested:
                    found = nested[:5]          # player com o stream na URL (?url=...)
                elif stream_score(src):
                    found = [src]               # o iframe aponta direto para o stream
                elif (rec.get("iframe") == src and rec.get("iframe_streams")
                      and (rec.get("iframe_read") or "") >= week_ago_s):
                    found = rec["iframe_streams"]  # já lido nesta semana
                else:
                    async with sem:
                        page = await fetch_post_body_raw(session, src)
                    found = extract_streams(page)[:5]
                    rec["iframe_read"] = today()
                rec["iframe_streams"] = found
                # streams do iframe vêm primeiro (é o player daquele post); https antes de http
                found = sorted(found, key=lambda u: 0 if u.startswith("https") else 1)
                rec["_cands"] = found + [c for c in rec["_cands"] if c not in found]
            await asyncio.gather(*(read_iframe(r) for r in iframe_recs))

        # Player em popup ("Clique para ouvir ao vivo", window.open, página de player):
        # abre a página do popup e procura o stream lá dentro (1x por semana por post)
        popup_recs = [posts_state[p] for p in seen if not posts_state[p]["_cands"]]
        popup_recs = [r for r in popup_recs if extract_player_links(r.get("_content", ""), r["url"])]
        if popup_recs:
            log(f"{len(popup_recs)} posts com player em popup; abrindo os players…")
            sem_p = asyncio.Semaphore(10)
            sem_wb = asyncio.Semaphore(2)   # Internet Archive: poucas consultas por vez
            week_ago_p = (datetime.now(BRT) - timedelta(days=7)).strftime("%Y-%m-%d")
            month_ago_p = (datetime.now(BRT) - timedelta(days=30)).strftime("%Y-%m-%d")
            backup = {}
            for fn in config.POPUP_BACKUP_FILES:
                fp = os.path.join(config.DATA_DIR, fn)
                if os.path.exists(fp):
                    try:
                        backup.update(load_blogger_backup(fp))
                        log(f"backup {fn}: {len(backup)} páginas de player")
                    except Exception as e:
                        log(f"backup {fn} ilegível: {e}")

            def streams_in(html_text):
                m_b = BODY_RE.search(html_text or "")
                return extract_streams(m_b.group(1) if m_b else (html_text or ""))

            async def from_dead_popup(rec, link):
                """Popup de site desativado: backup do Blogger, depois Internet Archive (cache permanente)."""
                path = urlparse(link).path
                if path in backup:
                    rec["popup_source"] = "backup do Blogger"
                    return streams_in(backup[path])
                if rec.get("popup") == link and rec.get("popup_source") == "Internet Archive" and rec.get("popup_streams"):
                    return list(rec["popup_streams"])
                if not config.USE_WAYBACK or (rec.get("wayback_tried") or "") >= month_ago_p:
                    return []
                rec["wayback_tried"] = today()
                try:
                    async with sem_wb:
                        async with session.get(config.WAYBACK_API, params={"url": urlparse(link).netloc + path},
                                               timeout=aiohttp.ClientTimeout(total=30)) as r:
                            snap = ((await r.json(content_type=None)) or {}).get("archived_snapshots", {}).get("closest") or {}
                        if not snap.get("available") or not snap.get("timestamp"):
                            return []
                        raw = f"{config.WAYBACK_WEB}/{snap['timestamp']}id_/{link}"
                        page = await fetch_post_body_raw(session, raw)
                        await asyncio.sleep(1)
                except Exception:
                    return []
                found = streams_in(page)
                if found:
                    rec["popup_source"] = "Internet Archive"
                return found

            async def read_popup(rec):
                links = extract_player_links(rec.get("_content", ""), rec["url"])
                dead = (urlparse(links[0]).hostname or "").lower() in config.DEAD_POPUP_HOSTS
                if (rec.get("popup") == links[0] and rec.get("popup_streams")
                        and (dead or (rec.get("popup_read") or "") >= week_ago_p)):
                    rec["_cands"] = list(rec["popup_streams"])
                    return
                found = []
                for link in links:
                    if (urlparse(link).hostname or "").lower() in config.DEAD_POPUP_HOSTS:
                        found = await from_dead_popup(rec, link)
                        if found:
                            rec["popup"] = link
                            break
                        continue
                    if "?" in link:  # stream passado na própria URL do player (?url=..., ?radio=...)
                        found += [u for u in extract_streams(unquote(link.split("?", 1)[1])) if u not in found]
                    async with sem_p:
                        page = await fetch_post_body_raw(session, link)
                    # página de player feita no Blogger (ex.: radiosaovivo.radiocol.com.br):
                    # usa só o corpo do post, para não pegar rádios da barra lateral
                    m_body = BODY_RE.search(page or "")
                    if m_body:
                        page = m_body.group(1)
                    found += [u for u in extract_streams(page) if u not in found]
                    if not found:   # player montado dentro de um iframe da página do popup
                        for ifr in re.findall(r"""<iframe\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']""", page, re.I)[:2]:
                            async with sem_p:
                                sub = await fetch_post_body_raw(session, urljoin(link, ifr))
                            found += [u for u in extract_streams(sub) if u not in found]
                    if found:
                        rec["popup"] = link
                        break
                rec["popup_read"] = today()
                rec["popup_streams"] = found[:5]
                rec["_cands"] = sorted(found[:5], key=lambda u: 0 if u.startswith("https") else 1)
            await asyncio.gather(*(read_popup(r) for r in popup_recs))

        # posts apagados (ex.: emissora substituída por outra): a URL antiga precisa de 301
        for pid in [k for k in posts_state if k not in seen]:
            if not config.LIMIT_POSTS:
                old = posts_state.pop(pid)
                if old.get("path"):
                    register_old_url(state, old["path"], old, today())

        # 2) define o endereço atual de cada rádio ------------------------------------
        to_check = []
        n_mantidos = 0
        for pid in seen:
            rec = posts_state[pid]
            lidos = rec.pop("_cands")
            cands = manter_link_ja_lido(rec, lidos, rec.pop("_pagina_falhou", False))
            n_mantidos += bool(cands and not lidos)
            rec.pop("_content", None)
            rec["sites"] = rec.pop("_content_sites")
            iframe = rec.pop("_iframe", None)
            if iframe:
                rec["iframe"] = iframe
            else:
                for k in ("iframe", "iframe_streams", "iframe_read"):
                    rec.pop(k, None)
            new_post_stream = cands[0] if cands else None
            if rec.get("popup") and mesmo_blog(rec["popup"], rec.get("url") or config.SITE_URL):
                corrigir_popup_de_outro_post(rec, new_post_stream)
            if new_post_stream != rec.get("post_stream"):
                # Você editou o post (ou é post novo): o link do post volta a valer
                editado = rec.get("post_stream") is not None
                if editado or not rec.get("stream"):
                    if editado and new_post_stream and rec.get("stream") != new_post_stream:
                        change(rec, new_post_stream, "post", "link editado no post")
                    rec["stream"], rec["source"] = new_post_stream, "post"
                    rec["fail_count"] = 0
                    for k in ("suggestion", "alerted", "provisorio", "confianca"):
                        rec.pop(k, None)
                # Link trocado à mão no post: daqui em diante ele prevalece. O robô continua testando e,
                # se cair, só SUGERE outro endereço por e-mail — nunca troca sozinho.
                if editado and new_post_stream:
                    rec["editado_em"] = today()
                else:
                    rec.pop("editado_em", None)
                rec["post_stream"] = new_post_stream
            rec["post_candidates"] = cands[:6]
            if not rec.get("stream") and new_post_stream:
                rec["stream"], rec["source"] = new_post_stream, "post"

            # Vinheta/propaganda em vídeo que o robô gravou como stream (o navegador "tocou" o vídeo do site):
            # volta ao link do post. Link editado à mão nunca é mexido.
            if rec.get("stream") and rec.get("source") != "post" and not protegido(rec) \
                    and parece_video(rec["stream"]):
                change(rec, rec.get("post_stream"), "post", "troca desfeita: era vídeo/anúncio do site, não o áudio da rádio")
                if parece_video((rec.get("sucessora") or {}).get("url") or ""):
                    # "emissora nova" montada com o vídeo do site dela (ex.: vídeo do X/Twitter): sem áudio de
                    # verdade não há cartão — o post volta ao normal e a busca recomeça já nesta execução
                    rec.pop("sucessora", None)
                for k in ("provisorio", "confianca", "alerted", "suggestion"):
                    rec.pop(k, None)
                rec["fail_count"] = 0
                rec.pop("search_tried", None)  # procura de novo no site já nesta execução (agora sem vídeos)
                if not rec.get("stream"):
                    rec.pop("stream", None)

            # Regra: o robô só troca o áudio por endereço do MESMO servidor (variações, https) ou achado no site
            # da emissora com confiança alta. Trocas antigas vindas do Radio Browser (diretório mundial: já
            # trouxe rádio estrangeira e de outra cidade) ou provisórias voltam ao link do post e viram sugestão.
            fonte = rec.get("source") or ""
            if not protegido(rec) and rec.get("stream") and fonte not in ("post", "") and not parece_stream(rec["stream"]):
                rec["suggestion"] = None
                change(rec, rec.get("post_stream"), "post", "troca desfeita: o endereço não era transmissão ao vivo")
                rec["fail_count"] = 0
                if not rec.get("stream"):
                    rec.pop("stream", None)
                rec.pop("suggestion", None)
            fonte = rec.get("source") or ""
            # troca que desceu de https (post) para http: volta ao link do post; na próxima busca a troca só
            # acontece se o endereço do post não tocar no Radiocol (pode_trocar)
            if (not protegido(rec) and fonte not in ("post", "") and (rec.get("stream") or "").startswith("http://")
                    and (rec.get("post_stream") or "").startswith("https://") and not rec.get("conferido_radiocol")):
                change(rec, rec.get("post_stream"), "post", "troca desfeita: tinha trocado https por http")
                rec["fail_count"] = 0
            fonte = rec.get("source") or ""
            mesmo_servidor = fonte.startswith(("tudoradio", "radios.com.br", "https automático", "mesmo formato https", "variação", "mesmo servidor", "outro link do post",
                                               "Shoutcast", "post"))
            suspeito = fonte.startswith("Radio Browser") or (rec.get("provisorio") and not mesmo_servidor)
            if suspeito and not protegido(rec) and tem_prova(rec, rec.get("stream"), fonte, usos_site, usos_stream):
                rec.pop("provisorio", None)          # tem prova de ser a mesma rádio: fica
                suspeito = False
            if suspeito and not protegido(rec):
                rec["suggestion"] = {"url": rec.get("stream"), "source": fonte + " — não aplicado (só site oficial)",
                                     "score": min(rec.get("confianca") or 0, 0.59)}
                change(rec, rec.get("post_stream"), "post", "troca desfeita: não veio do site da emissora")
                for k in ("provisorio", "confianca", "alerted"):
                    rec.pop(k, None)
                rec["fail_count"] = 0
                if not rec.get("stream"):
                    rec.pop("stream", None)

            ov = ov_for(rec)
            pairs = contact_pairs(rec, ov)
            if pairs:
                rec["contact_overrides"] = pairs
            else:
                rec.pop("contact_overrides", None)
            if ov.get("ignore"):
                rec["status"], rec["reason"] = "ignorado", ov.get("note", "ignorado manualmente")
                continue
            # playlists, especiais, páginas institucionais e rádios encerradas saem do monitoramento
            tipo_post = classify_post(rec.get("title", ""))
            if not tipo_post and any(norm(l) in ("desativada", "desativado", "encerrada", "fora do ar")
                                     for l in rec.get("labels") or []):
                tipo_post = "encerrada"           # você marcou o post como desativado
            if tipo_post == "encerrada":
                rec["encerrada"] = True
            else:
                rec.pop("encerrada", None)
                if protegido(rec) or ov.get("stream"):
                    rec.pop("sucessora", None)      # você editou o post: vale o post
            suc = rec.get("sucessora") if tipo_post == "encerrada" else None
            if suc and suc.get("url") and not ov.get("stream") and not protegido(rec):
                # rádio encerrada, mas outra emissora assumiu a frequência (ou a webradio mudou de servidor):
                # o post toca a emissora nova até você revisar o post
                if rec.get("stream") != suc["url"]:
                    change(rec, suc["url"], "sucessora: " + (suc.get("fonte") or ""))
                rec["source"] = "sucessora: " + (suc.get("fonte") or "")
                to_check.append(rec)
                continue
            if tipo_post and not ov.get("stream"):
                rec["status"] = "ignorado"
                rec["reason"] = ("não é post de rádio (automático)" if tipo_post == "nao_radio"
                                 else "rádio encerrada/desativada, pelo título ou marcador (automático)")
                rec.pop("alerted", None)
                continue
            if ov.get("stream"):
                rec["stream"], rec["source"] = ov["stream"], "manual"
            elif rec.get("source") == "manual":  # override removido: volta ao link do post
                rec["stream"], rec["source"] = rec.get("post_stream"), "post"
            elif robo_gravou_endereco_invalido(rec):
                # o ROBÔ gravou algo que nunca é stream (ex.: localhost do script do site): volta ao link do post
                log(f"  endereço inválido gravado pelo robô descartado: {rec['stream']} ({rec.get('title', rec['url'])})")
                change(rec, rec.get("post_stream"), "post", "endereço gravado pelo robô não é stream")
                for k in ("provisorio", "confianca", "suggestion"):
                    rec.pop(k, None)
            if not rec.get("stream"):
                rec["status"], rec["reason"] = "sem_link", "nenhum endereço de áudio no post"
                continue
            to_check.append(rec)

        if n_mantidos:
            log(f"{n_mantidos} posts não editados vieram sem o link nesta leitura: mantido o link já lido antes")

        # 3) testa todos os streams --------------------------------------------------
        checker = Checker(session)
        log(f"Testando {len(to_check)} streams…")
        results = await asyncio.gather(*(checker.check(r["stream"]) for r in to_check))
        failed = [i for i, res in enumerate(results) if not res.ok]
        if failed:
            log(f"{len(failed)} falharam; nova tentativa em 20 s…")
            await asyncio.sleep(20)
            for i in failed:
                checker.cache.pop(to_check[i]["stream"], None)
            retry = await asyncio.gather(*(checker.check(to_check[i]["stream"]) for i in failed))
            for i, res in zip(failed, retry):
                results[i] = res
        t_teste = time.time()           # a reconferência do fim espera pelo menos RECONF_ESPERA_S depois daqui

        # Servidor que não responde para NENHUMA rádio (tempo esgotado / conexão recusada) e nunca tocou para o
        # robô: muitos servidores brasileiros bloqueiam acesso de fora do Brasil (o GitHub roda nos EUA).
        # Esses ficam como "bloqueio": não entram como fora do ar, o site não mostra aviso e o robô não troca o link.
        host_n, host_ok = {}, {}
        for rec, res in zip(to_check, results):
            h = urlparse(rec["stream"]).hostname or ""
            host_n[h] = host_n.get(h, 0) + 1
            host_ok[h] = host_ok.get(h, 0) + (1 if res.ok else 0)

        hosts_site = hosts_confirmados_pelo_site(posts_state.values(), today())
        ult_srv = ultimo_ok_dos_servidores(posts_state.values(), hosts_site, today())

        def parece_bloqueio(rec, res):
            return parece_bloqueio_estrangeiro(rec, res.reason, host_ok, host_n, hosts_site, today(), ult_srv)

        massa = quedas_em_massa(to_check, results, today())
        if massa:
            log(f"{len(massa)} endereços que tocavam para o robô só esgotaram o tempo nesta execução -> rede do robô; "
                f"ficam como não testáveis (bloqueio) só hoje, não fora do ar")

        tocou = await ler_tocou(session)
        if tocou:
            log(f"Avisos de ouvintes no Brasil: {len(tocou)} posts")

        # O endereço que o ROBÔ colocou falhou, mas o link original do post toca (no teste do robô ou para
        # ouvintes no Brasil)? Volta para o link do post. Ex.: Cultura FM Canguçu (sv12 -> ssl.hdradios.net).
        voltar = [i for i, (rec, res) in enumerate(zip(to_check, results))
                  if not res.ok and rec.get("post_stream") and rec["post_stream"] != rec["stream"]
                  and rec.get("source") != "manual"]
        if voltar:
            res_post = await asyncio.gather(*(checker.check(to_check[i]["post_stream"]) for i in voltar))
            for i, rp in zip(voltar, res_post):
                rec = to_check[i]
                br_post, _ = situacao_brasil(tocou.get(rec.get("id") or ""), rec["post_stream"], today())
                if rp.ok or br_post == "ok":
                    log(f"  link do post voltou a valer: {rec.get('title', rec['url'])}")
                    change(rec, rec["post_stream"], "post", "o endereço do robô falhou e o link do post toca")
                    for k in ("provisorio", "confianca", "suggestion"):
                        rec.pop(k, None)
                    if rp.ok:
                        results[i] = rp
        off = []
        for rec, res in zip(to_check, results):
            rec["last_check"] = today()
            br, quando = situacao_brasil(tocou.get(rec.get("id") or ""), rec["stream"], today()) if not res.ok else (None, None)
            if br == "ok":                     # o robô não alcança, mas tocou para ouvintes no Brasil
                if rec.get("status") in ("off", "bloqueio"):
                    events["recovered"].append(rec["url"])
                rec.update(status="ok", fail_count=0, br_ok=quando, http_only=rec["stream"].startswith("http://"),
                           reason=f"tocou para ouvintes no Brasil em {quando[8:10]}/{quando[5:7]} "
                                  f"(o robô, fora do Brasil, recebe: {res.reason})")
                rec.pop("suggestion", None)
                rec.pop("alerted", None)
                continue
            rec.pop("br_ok", None) if res.ok else None
            if br == "off" and not res.ok:     # falhou também para ouvintes no Brasil: fora do ar de verdade
                rec.update(status="off", reason=f"não tocou para ouvintes no Brasil (último erro {quando[8:10]}/{quando[5:7]})")
                rec["fail_count"] = max(rec.get("fail_count", 0) + 1, config.CONFIRM_RUNS)
                off.append(rec)
                continue
            if marca_queda_em_massa(rec, res, massa):
                continue
            if not res.ok and parece_bloqueio(rec, res):
                rec.update(status="bloqueio", fail_count=0,
                           reason=f"servidor não responde ao robô (fora do Brasil) — {res.reason}")
                rec.pop("alerted", None)
                continue
            if res.ok:
                if rec.get("status") in ("off", "bloqueio"):
                    events["recovered"].append(rec["url"])
                rec.update(status="ok", reason=res.reason, fail_count=0, last_ok=today())
                rec["http_only"] = res.http_only
                rec.pop("suggestion", None)
                rec.pop("alerted", None)
            else:
                rec.update(status="off", reason=res.reason)
                rec["fail_count"] = rec.get("fail_count", 0) + 1
                off.append(rec)

        # 3b) streams http:// que funcionam: tenta a versão https (o navegador bloqueia
        #     áudio http dentro de site https — "conteúdo misto")
        # (repete a tentativa no máximo 1x por semana para cada rádio)
        week_ago = (datetime.now(BRT) - timedelta(days=7)).strftime("%Y-%m-%d")
        http_ok = [r for r in to_check if r.get("http_only") and not protegido(r)
                   and (r.get("https_tried") or "") < week_ago]
        for r in http_ok:
            r["https_tried"] = today()
        if http_ok:
            log(f"{len(http_ok)} streams só em http; testando https…")

            # endereços https que já tocam, por servidor: mostram o formato https que aquele servidor aceita
            https_por_host = {}
            for r in posts_state.values():
                st_ = r.get("stream") or ""
                if r.get("status") == "ok" and st_.startswith("https://"):
                    https_por_host.setdefault(urlsplit(st_).hostname, []).append(st_)

            async def upgrade(rec):
                cands = [(v, None) for v in variants(rec["stream"]) if v.startswith("https")][:3]
                cands += [(v, "mesmo formato https de outra rádio do mesmo servidor")
                          for v in formato_vizinho(rec["stream"], https_por_host) if v not in {c[0] for c in cands}]
                for v, origem in cands:
                    res = await checker.check(v)
                    if origem and not (res.ok and (res.content_type or "").split(";")[0].strip().lower().startswith("audio/")):
                        continue                     # formato copiado de outra rádio: só com Content-Type de áudio
                    if audio_ok(v, res):
                        fonte = origem or ("Shoutcast em https (mesmo servidor e porta)" if SHOUT_HTTPS_RE.match(v)
                                           else "https automático")
                        events["fixed"].append({"url": rec["url"], "title": rec["title"], "from": rec["stream"],
                                                "to": v, "source": fonte})
                        change(rec, v, fonte)
                        rec["http_only"] = False
                        return
            await asyncio.gather(*(upgrade(r) for r in http_ok))

        # 3c) posts com iframe que ainda só têm http: procura uma versão https em
        #     outras fontes (site oficial, Radio Browser) para poder trocar pelo player
        finder = Finder(session, checker)
        if config.USE_TUDORADIO or config.USE_RADIOSCOMBR:
            from .diretorios import Diretorios
            finder.dirs = Diretorios(finder._get_text, log)
            try:
                await finder.dirs.preparar()
            except Exception as ex:
                log(f"diretórios indisponíveis: {ex}")
        # sites usados por 3+ posts são de rede: só vale o player da praça (cidade/frequência) do post
        usos = {}
        for r in posts_state.values():
            for d in {urlparse(x).netloc.replace("www.", "") for x in r.get("sites") or []}:
                usos[d] = usos.get(d, 0) + 1
        finder.rede = {d for d, n in usos.items() if n >= 3}
        # todas as rádios que só tocam em http (o player do site é https e não toca http): busca completa
        # exigindo https — site da emissora, tudoradio, radios.com.br e Radio Browser (1x por semana)
        need_https = [r for r in to_check if r.get("status") == "ok" and r.get("http_only") and not r.get("encerrada")
                      and (r.get("stream") or "").startswith("http://") and not protegido(r)
                      and (r.get("https_search") or "") < week_ago]
        if need_https:
            log(f"{len(need_https)} rádios só com http; procurando versão https…")
            sem_h = asyncio.Semaphore(15)

            async def find_https(rec):
                rec["https_search"] = today()
                rec["_need_https"] = True
                async with sem_h:
                    found = await finder.find(rec)
                rec.pop("_need_https", None)
                if not found:
                    return
                if found["confidence"] == "high":
                    events["fixed"].append({"url": rec["url"], "title": rec["title"], "from": rec["stream"],
                                            "to": found["url"], "source": found["source"] + " (https p/ player)"})
                    change(rec, found["url"], found["source"])
                    rec["http_only"] = False
                else:
                    rec["suggestion"] = {k: found[k] for k in ("url", "source", "score") if k in found}
            await asyncio.gather(*(find_https(r) for r in need_https))

        # 3d) site do post das rádios com problema (1x por semana): mudou de endereço ou saiu do ar?
        n_sites, n_fora = await verificar_sites(session, list(posts_state.values()), today())
        if n_sites:
            log(f"Sites das emissoras: {n_sites} verificados, {n_fora} fora do ar")

        # 3e) rádios encerradas/desativadas: outra emissora assumiu a frequência? -----------
        # tudoradio, radios.com.br e Radio Browser, na MESMA cidade, estado e frequência (webradio: mesmo nome).
        # Achou: o post toca a emissora nova e mostra nome, site e contatos dela; o relatório pede revisão.
        await buscar_sucessoras(session, finder, posts_state, ov_for, events, log)

        # 4) procura substitutos para os que caíram ---------------------------------
        # Fila de busca, revezada: cada post é pesquisado no máximo 1x por semana (quem acabou de cair entra
        # na hora), e a cota do dia é dividida entre "fora do ar" e "sem link" — antes os 1.000+ fora do ar
        # ocupavam toda a cota e os posts sem link nunca eram pesquisados.
        def dias_desde(d):
            return 999 if not d else (date.fromisoformat(today()) - date.fromisoformat(d)).days

        # achado de confiança alta que ficou pendente (não deu para conferir no Radiocol): volta já, na frente
        fila_off = [r for r in off if not r.get("encerrada") and (r.get("fail_count", 0) <= config.CONFIRM_RUNS
                    or dias_desde(r.get("search_tried")) >= 7 or pendente_conferir(r))]
        # "não testáveis daqui" e endereços provisórios (sugestão < alta confiança): procura no site 1x/semana
        fila_off += [r for r in posts_state.values()
                     if (r.get("status") == "bloqueio" or (r.get("status") == "ok" and r.get("provisorio")
                                                            and r.get("sites")))
                     and not protegido(r) and r not in off and not r.get("encerrada")
                     and dias_desde(r.get("search_tried")) >= 7]
        fila_off.sort(key=lambda r: (not pendente_conferir(r), r.get("fail_count", 0) > config.CONFIRM_RUNS,
                                     r.get("search_tried") or ""))
        # posts sem nenhum endereço de áudio, mas com site oficial: procura o player no site
        sem_link = [r for r in posts_state.values()
                    if r.get("status") == "sem_link" and not protegido(r)          # sem site: os diretórios ainda servem
                    and dias_desde(r.get("site_tried")) >= 7]
        sem_link.sort(key=lambda r: r.get("site_tried") or "")
        cota_sem_link = min(len(sem_link), max(config.MAX_SEARCH * 2 // 5, config.MAX_SEARCH - len(fila_off)))
        search = fila_off[: config.MAX_SEARCH - cota_sem_link] + sem_link[:cota_sem_link]
        for r in search:
            r["site_tried" if r.get("status") == "sem_link" else "search_tried"] = today()
        n_sl = sum(1 for r in search if r.get("status") == "sem_link")
        log(f"{len(off)} fora do ar, {len(fila_off)} na fila (fora do ar, não testáveis e provisórios) e "
            f"{len(sem_link)} sem link com site; procurando para {len(search)} ({len(search) - n_sl} da fila + {n_sl} sem link)…")
        sem = asyncio.Semaphore(15)

        conferidos_radiocol = {}

        def mesma_base(a, b):
            """Mesmo servidor, porta e caminho — muda só o código no fim (?…): é o mesmo endereço."""
            try:
                pa, pb = urlsplit(a or ""), urlsplit(b or "")
                return (pa.hostname, pa.port, pa.path.rstrip("/")) == (pb.hostname, pb.port, pb.path.rstrip("/"))
            except ValueError:
                return False

        async def pode_trocar(rec, novo):
            """Antes de trocar um endereço que já existe: se ele TOCA no Radiocol, não troca.
            1) ouvintes no Brasil avisaram que tocou (últimos 14 dias); 2) o navegador do robô abre o post no
            Radiocol, dá play e o áudio anda. Também não troca pelo mesmo endereço com outro código no fim."""
            atual = rec.get("stream")
            if not atual:
                return True
            if mesma_base(atual, novo):
                return False
            aviso = tocou.get(rec.get("id") or "") if tocou else None
            if aviso and aviso.get("u") == atual:
                hoje_ = date.fromisoformat(today())
                if any((hoje_ - date.fromisoformat(d)).days <= 14 for d in (aviso.get("ok") or {})):
                    rec.update(status="ok", fail_count=0, reason="tocou para ouvintes no Brasil (não trocado)")
                    return False
            if not finder.nav.disponivel:
                return True                      # sem navegador: vale só o aviso dos ouvintes no Brasil (acima)
            if rec["url"] not in conferidos_radiocol:
                if len(conferidos_radiocol) >= config.CONFERIR_RADIOCOL_MAX:
                    rec["_conferir_depois"] = True   # tenta de novo amanhã, na frente da fila (não espera 7 dias)
                    return False                 # cota do dia acabou: não arrisca trocar um áudio que pode tocar
                conferidos_radiocol[rec["url"]] = await finder.nav.toca_no_radiocol(rec["url"])
            toca = conferidos_radiocol[rec["url"]]
            if toca:
                rec.update(status="ok", fail_count=0,
                           reason="toca no Radiocol (conferido no navegador do robô antes de trocar)")
                rec.pop("alerted", None)
                return False
            if toca is None:
                rec["_conferir_depois"] = True
                return False                     # navegador indisponível: na dúvida, não troca
            rec["conferido_radiocol"] = today()  # o endereço atual não tocou no Radiocol: troca autorizada
            return True

        async def aplicar_achado(rec, found):
            if outra_emissora(rec, found):
                # a frequência é hoje de OUTRA emissora (nome diferente): toca a nova com nome, site e contatos
                # dela e pede revisão — vale para qualquer caminho (fora do ar, só http, não testável, provisório)
                await montar_sucessora(session, finder, rec, found, "rádio fora do ar" if rec.get("status") == "off"
                                       else "rádio com outro nome")
                events["sucessoras"].append(rec["url"])
                return
            alta = found["confidence"] == "high"
            score = found.get("score") or 0
            events["fixed"].append({"url": rec["url"], "title": rec["title"], "from": rec.get("stream"),
                                    "to": found["url"], "source": found["source"] + ("" if alta else f" — provisório ({score})")})
            change(rec, found["url"], found["source"])
            rec["confianca"] = score
            if alta:
                rec.pop("provisorio", None)
            else:
                rec["provisorio"] = True                 # o robô segue procurando algo melhor no site da emissora
            if found.get("nao_testavel"):
                rec.update(status="bloqueio", fail_count=0,
                           reason="endereço do player do site da emissora; o servidor não responde ao robô (fora do Brasil)")
            else:
                rec.update(status="ok", reason="corrigido automaticamente" + ("" if alta else " (provisório)"),
                           fail_count=0, last_ok=today(), http_only=found["url"].startswith("http://"))
            rec.pop("suggestion", None)
            rec.pop("alerted", None)

        async def fix(rec):
            if rec.get("source") == "manual":
                return
            if protegido(rec):
                # link editado à mão no post: fora do ar, só procura uma SUGESTÃO para o e-mail
                if rec.get("status") == "off":
                    async with sem:
                        found = await finder.find(rec)
                    if found:
                        rec["suggestion"] = {k: found[k] for k in ("url", "source", "score") if k in found}
                return
            atual_ok = rec.get("status") in ("ok", "bloqueio")      # já tem endereço: só troca se for melhor
            if rec.get("status") == "bloqueio":
                # "não testável daqui": antes do site, testa variações do MESMO endereço (ex.: nó numerado da
                # StreamTheWorld que morreu -> redirecionador oficial; proxy AzuraCast -> porta direta).
                # Se uma delas toca para o robô, é o mesmo stream e deixa de ser bloqueio.
                # endereço https não vira http (o player do site bloquearia o áudio — "conteúdo misto")
                if (rec.get("stream") or "").startswith("https"):
                    rec["_need_https"] = True
                async with sem:
                    try:
                        found = await finder.from_variants(rec)
                    except Exception:
                        found = None
                rec.pop("_need_https", None)
                if found and found["confidence"] == "high":
                    await aplicar_achado(rec, found)
                    return
            async with sem:
                if rec.get("status") == "bloqueio":
                    # "não testável daqui": site da emissora -> tudoradio/radios.com.br -> Radio Browser (estado,
                    # cidade e frequência). Só troca por endereço que TOCA para o robô; https não vira http.
                    if (rec.get("stream") or "").startswith("https"):
                        rec["_need_https"] = True
                    found = await finder.from_official_site(rec)
                    if found and (found["confidence"] != "high" or found.get("nao_testavel")):
                        found = None                     # o site só tem o mesmo tipo de servidor que não responde
                    if not found:
                        found = await finder.from_tudoradio(rec)        # outro servidor da mesma rádio
                    if not found:
                        found = await finder.from_radio_browser(rec)
                        if found and not found.get("rb_confere"):
                            found = None
                    rec.pop("_need_https", None)
                    rec["busca_dir"] = today() + (": achou " + found["source"].split(" — ")[0] if found
                                                  else ": nada diferente no site, tudoradio, radios.com.br e Radio Browser")
                elif atual_ok:
                    found = await finder.from_official_site(rec)
                else:
                    found = await finder.find(rec)
            if not found:
                if not atual_ok:
                    rec.pop("suggestion", None)
                    # busca completa sem nada: site, tudoradio, radios.com.br e Radio Browser
                    if rec.get("busca_vazia_em") != today():
                        rec["buscas_vazias"] = rec.get("buscas_vazias", 0) + 1
                        rec["busca_vazia_em"] = today()
                return
            rec.pop("buscas_vazias", None)
            rec.pop("busca_vazia_em", None)
            score = found.get("score") or 0
            if atual_ok:
                # provisório / não testável: troca só por achado do site da emissora com confiança maior
                # (não testável: qualquer endereço da MESMA rádio que toque para o robô já é melhor)
                melhor = rec.get("status") == "bloqueio" or score > (rec.get("confianca") or 0)
                if found["confidence"] == "high" and melhor and await pode_trocar(rec, found["url"]):
                    await aplicar_achado(rec, found)
                return
            alta = found["confidence"] == "high" and not found["source"].startswith("Radio Browser")
            prova = alta or tem_prova(rec, found["url"], found["source"], usos_site, usos_stream)
            if prova and outra_emissora(rec, found) and await pode_trocar(rec, found["url"]):
                # a frequência do post é hoje de OUTRA emissora: toca a nova, com nome e contatos dela, e avisa
                await montar_sucessora(session, finder, rec, found, "rádio fora do ar")
                events["sucessoras"].append(rec["url"])
                return
            if prova and await pode_trocar(rec, found["url"]):
                await aplicar_achado(rec, dict(found, confidence="high"))
                await adotar_site(session, rec, found.get("site"))   # site informado pelo diretório
            else:                                   # Radio Browser / baixa confiança: só sugestão no relatório
                rec["suggestion"] = {k: found[k] for k in ("url", "source", "score") if k in found}
                if prova and rec.get("_conferir_depois"):
                    rec["suggestion"]["pendente"] = today()   # só faltou conferir no Radiocol: amanhã de novo

        await asyncio.gather(*(fix(r) for r in search))
        n_site_bloq = 0
        for r in search:
            r.pop("_conferir_depois", None)
            n_site_bloq += registra_site_mesmo_servidor(r, today(), host_ok)
        if n_site_bloq:
            log(f"{n_site_bloq} rádios: o site da emissora ainda toca no mesmo servidor, que não responde ao robô "
                f"-> não testáveis daqui (bloqueio), não fora do ar")
        # com as leituras de site desta execução: servidor confirmado pelo site de várias rádios e que não tocou
        # para nenhuma -> as outras rádios dele que caíram nesta execução só por falta de resposta também são bloqueio
        hosts_site = hosts_confirmados_pelo_site(posts_state.values(), today())
        ult_srv = ultimo_ok_dos_servidores(posts_state.values(), hosts_site, today())
        n_host_bloq = sum(bloqueio_pelo_servidor(r, host_ok, hosts_site, today(), ult_srv)
                          for r in to_check if r.get("last_check") == today())
        if n_host_bloq:
            log(f"{n_host_bloq} rádios em servidores que o site de outras rádios ainda usa e que não respondem a "
                f"nenhuma para o robô -> bloqueio, não fora do ar ({', '.join(sorted(hosts_site))})")

        # 4b) variações do MESMO endereço, todo dia, para todos os fora do ar / não testáveis que ficaram fora da
        # busca completa (que é semanal). É barato (só testes de endereço) e faz as regras novas de variants()
        # valerem já no dia seguinte, em vez de esperar até 7 dias. Link editado à mão nunca entra aqui.
        ids_busca = {id(r) for r in search}
        diaria = [r for r in posts_state.values() if r.get("status") in ("off", "bloqueio") and r.get("stream")
                  and not protegido(r) and id(r) not in ids_busca
                  # servidor que só esgota o tempo: as variações no mesmo servidor também esgotariam (fica na
                  # semanal) — mas a migração para OUTRO servidor (StreamTheWorld numerado -> redirecionador, CDN
                  # novo do provedor) é testada todo dia, só nesses outros servidores
                  and not (so_tempo_esgotado(r) and not variacoes_em_outro_servidor(r["stream"])
                           and not frente_ssl(r["stream"]))]

        async def so_variacoes(rec):
            # endereço https não vira http (o player do site bloquearia o áudio — "conteúdo misto")
            if rec.get("status") == "bloqueio" and rec["stream"].startswith("https"):
                rec["_need_https"] = True
            if so_tempo_esgotado(rec):
                rec["_so_outro_host"] = True
            async with sem:
                try:
                    found = await finder.from_variants(rec)
                except Exception:
                    found = None
            rec.pop("_need_https", None)
            rec.pop("_so_outro_host", None)
            if found and found["confidence"] == "high" and await pode_trocar(rec, found["url"]):
                await aplicar_achado(rec, found)
                return True
            return False
        if diaria:
            n_var = sum(await asyncio.gather(*(so_variacoes(r) for r in diaria)))
            for r in diaria:
                r.pop("_conferir_depois", None)
            log(f"Variações do próprio endereço (diário): {n_var} corrigidas de {len(diaria)} fora do ar/não testáveis")
        if finder.nav.usados or finder.nav._html_usados or conferidos_radiocol:
            log(f"Navegador abriu {finder.nav.usados} sites, {finder.nav._html_usados} páginas de diretório e "
                f"conferiu {len(conferidos_radiocol)} posts no Radiocol "
                f"({sum(1 for v in conferidos_radiocol.values() if v)} tocavam e não foram trocados)")
        await finder.nav.fechar()
        if finder.dirs:
            log(finder.dirs.resumo())
            finder.dirs.salvar()

        # 5) URLs antigas: confere o redirecionamento 301 ---------------------------
        if state.get("old_urls"):
            log(f"Conferindo {len(state['old_urls'])} URLs antigas (redirecionamento 301)…")
            await check_old_urls(session, state, posts_state, today())

        # 6) WhatsApp no site oficial (cada post 1x por semana) ----------------------
        if config.USE_OFFICIAL_SITE:
            await scan_site_whatsapp(session, list(posts_state.values()), ov_for, today(), finder._get_text,
                                     force=bool(config.LIMIT_POSTS), rede=finder.rede)
            for rec in posts_state.values():         # inclui as trocas automáticas de WhatsApp
                if rec.get("status") == "ignorado":
                    continue
                pairs = contact_pairs(rec, ov_for(rec))
                if pairs:
                    rec["contact_overrides"] = pairs
                else:
                    rec.pop("contact_overrides", None)

        # 6b) quem caiu no teste do início: testa de novo agora, minutos depois -------------
        await reconferir_quedas(checker, list(posts_state.values()), today(), desde=t_teste)

    # 7) saídas -------------------------------------------------------------------
    state["updated"] = now()
    state["site"] = config.SITE_URL
    for rec in posts_state.values():
        rec.pop("_site_mesmo_servidor", None)     # anotação só da execução (busca https etc.)
    save(state_path, state)
    write_public(posts_state)
    report = build_report(posts_state, events, today(), state.get("old_urls", {}))
    save(os.path.join(config.DATA_DIR, "last_report.json"), report["summary"])
    send_email(report)
    save(state_path, state)  # grava marcações de "alertado"
    log(f"Concluído em {int(time.time() - t0)} s — {json.dumps(report['summary'], ensure_ascii=False)}")


if __name__ == "__main__":
    asyncio.run(main())
