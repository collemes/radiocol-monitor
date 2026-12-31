"""Confere se o site de cada webradio parceira ainda mostra o banner do Radiocol.

Lista: data/parceiras.json (gravada por monitor.apply quando a linha "webradio-parceira" da planilha é aprovada).
Estado: data/parceiras_estado.json (só este script grava; o apply.py nunca mexe nele).

Regras:
- banner encontrado = link para radiocol.com.br ou imagem de um dos logos dos banners do Radiocol;
- a página é lida direto e, se o banner não aparecer, de novo no navegador (sites montados por script);
- site que não abre (bloqueio, erro, tempo esgotado) NÃO conta como banner ausente: conta à parte;
- roda 1 vez por semana; só vira "sem banner" depois de PARCEIRAS_CONFIRMA verificações seguidas sem banner (padrão 2);
- o robô só avisa (e-mail + resumo no Actions). O que fazer com a parceira é decisão sua, no Blogger.
Uso: python -m monitor.parceiras
"""
import asyncio
import html
import os
import re
import unicodedata
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse

import aiohttp

from . import config
from .notify import send_email
from .rede import ConectorSeguro, ip_para_conexao
from .run import load, save, today

CONFIRMA = int(os.environ.get("PARCEIRAS_CONFIRMA", "2"))        # verificações seguidas sem banner
ERRO_AVISO = int(os.environ.get("PARCEIRAS_ERRO_AVISO", "3"))    # verificações seguidas sem conseguir abrir o site
MAX_BYTES = 4 * 1024 * 1024
# logos usados nos banners e selos (hospedados no Blogger)
LOGOS = ("AVvXsEikOFEb3kMkWbw2hN9nJ1nzu8j63vYC1Qa3PsTFLwIBa3y9d0EZiIe3a86cYy7l",
         "AVvXsEh9DCGV9vy_cTPycygd04NJgQaZ-hX7H23IVfR0R8CeGfuisQK_NKWoZpEdIJt8yDJVV4Vi7tkJFNaG1RsoWhiNSdT4H")
RADIOCOL = re.compile(r"^(www\.)?radiocol\.com\.br$", re.I)
ARQ_LISTA = "parceiras.json"
ARQ_ESTADO = "parceiras_estado.json"


class _Coleta(HTMLParser):
    def __init__(self, base):
        super().__init__(convert_charrefs=True)
        self.base = base
        self.achados = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for k in ("href", "src", "data-src", "srcset"):
            v = (a.get(k) or "").strip()
            if not v:
                continue
            for parte in v.split(","):
                u = parte.strip().split(" ")[0]
                if k == "href" and tag in ("a", "area"):
                    try:
                        host = urlparse(urljoin(self.base, u)).netloc.split("@")[-1].split(":")[0]
                    except ValueError:
                        continue
                    if RADIOCOL.match(host):
                        self.achados.append(f"link para {host}")
                elif k != "href" and any(lg in u for lg in LOGOS):
                    self.achados.append("imagem do banner do Radiocol")


def tem_banner(pagina_html, base):
    """Devolve a prova (texto curto) ou '' se não achou o banner."""
    c = _Coleta(base)
    try:
        c.feed(pagina_html)
        c.close()
    except Exception:
        pass
    if c.achados:
        return c.achados[0]
    # último recurso: endereço escrito no HTML (ex.: banner dentro de script ou JSON)
    if re.search(r"https?:\\?/\\?/(www\.)?radiocol\.com\.br(?![\w-]|\.\w)", pagina_html, re.I):
        return "endereço do Radiocol no código da página"
    return ""


async def baixar(session, url):
    """(status, html, erro). erro != '' quando o site não pôde ser lido."""
    try:
        async with session.get(url, headers={"User-Agent": config.USER_AGENT,
                                             "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
                                             "Accept-Language": "pt-BR,pt;q=0.9"},
                               timeout=aiohttp.ClientTimeout(total=40, sock_connect=15),
                               allow_redirects=True, max_redirects=8) as r:
            if r.status >= 400:
                return r.status, "", f"HTTP {r.status}"
            corpo = await r.content.read(MAX_BYTES)
            return r.status, corpo.decode(r.charset or "utf-8", "replace"), ""
    except asyncio.TimeoutError:
        return 0, "", "tempo esgotado"
    except Exception as ex:
        return 0, "", type(ex).__name__


async def _publico(url):
    """O navegador não passa pelo ConectorSeguro: só abre endereço que resolve para IP público."""
    p = urlparse(url)
    try:
        await ip_para_conexao(p.hostname, p.port or (443 if p.scheme == "https" else 80))
        return p.scheme in ("http", "https")
    except Exception:
        return False


async def conferir(session, nav, url):
    """Resultado de uma conferência: {'r': 'ok'|'ausente'|'erro', 'motivo': ...}."""
    status, txt, erro = await baixar(session, url)
    if not erro:
        prova = tem_banner(txt, url)
        if prova:
            return {"r": "ok", "motivo": prova}
    # sem banner no HTML simples, ou site recusou a leitura simples: abre como visitante
    if nav is not None and await _publico(url):
        try:
            montado = await nav.html(url, espera=4000)
        except Exception:
            montado = ""
        if montado and len(montado) > 500:
            prova = tem_banner(montado, url)
            if prova:
                return {"r": "ok", "motivo": prova + " (página montada por script)"}
            if not erro:
                return {"r": "ausente", "motivo": "banner não encontrado (lido direto e no navegador)"}
    if erro:
        return {"r": "erro", "motivo": erro}
    return {"r": "ausente", "motivo": "banner não encontrado"}


def atualizar(est, res, hoje):
    """Aplica o resultado ao estado da parceira. Conta no máximo 1 vez por dia (rodar 2x no mesmo dia não acelera o alerta)."""
    novo_dia = est.get("ultima") != hoje
    est["ultima"], est["motivo"] = hoje, res["motivo"]
    if res["r"] == "ok":
        est.update(situacao="ok", ultimo_ok=hoje, ausente_seguidas=0, erro_seguidas=0)
        est.pop("ausente_desde", None)
        est.pop("avisado", None)
    elif res["r"] == "ausente":
        if novo_dia or not est.get("ausente_seguidas"):
            est["ausente_seguidas"] = est.get("ausente_seguidas", 0) + 1
        est.setdefault("ausente_desde", hoje)
        est["erro_seguidas"] = 0
        est["situacao"] = "sem_banner" if est["ausente_seguidas"] >= CONFIRMA else "conferindo"
    else:
        if novo_dia or not est.get("erro_seguidas"):
            est["erro_seguidas"] = est.get("erro_seguidas", 0) + 1
        if est.get("situacao") != "sem_banner":        # erro não apaga uma ausência já confirmada
            est["situacao"] = "inacessivel" if est["erro_seguidas"] >= ERRO_AVISO else "erro"
    return est


def _norm(t):
    t = unicodedata.normalize("NFD", str(t or "")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", t).strip()


def sugestoes(posts, ent, evitar, n=3):
    """Webradios no ar para o redirecionamento: mesma cidade, depois mesmo estado, depois mesmo gênero."""
    eu = next((r for r in posts.values() if r.get("path") == ent.get("path")), None)
    if not eu:
        return []
    loc = [_norm(x) for x in (eu.get("loc") or [])[:2]] + ["", ""]
    cid, uf = loc[0], loc[1]
    fixos = {cid, uf, "webradio", "fm", "am", ""}
    gen = {_norm(lb) for lb in eu.get("labels") or []} - fixos
    cands = [r for r in posts.values() if r.get("path") != eu.get("path") and r.get("status") == "ok"
             and "Webradio" in (r.get("labels") or []) and r.get("path") not in evitar]
    out = []
    for nivel, cond in (("mesma cidade", lambda r: [_norm(x) for x in (r.get("loc") or [])[:2]] == [cid, uf]),
                        ("mesmo estado", lambda r: len(r.get("loc") or []) > 1 and _norm(r["loc"][1]) == uf),
                        ("gênero parecido", lambda r: gen & {_norm(lb) for lb in r.get("labels") or []})):
        for r in cands:
            if len(out) >= n:
                return out
            if cond(r) and all(o["url"] != r.get("url") for o in out):
                out.append({"titulo": r.get("title", ""), "url": r.get("url", ""), "por": nivel})
    return out


def _esc(t):
    return html.escape(str(t or ""))


def relatorio(lista, estado, posts, hoje):
    paths = {k for k in lista if not k.startswith("_")}
    sem, inac, novas_sem, novas_inac = [], [], [], []
    for path in sorted(paths):
        ent, est = dict(lista[path], path=path), estado.get(path) or {}
        if est.get("situacao") == "sem_banner":
            sem.append((ent, est))
            if est.get("avisado") != "sem_banner":
                novas_sem.append(path)
        elif est.get("situacao") == "inacessivel":
            inac.append((ent, est))
            if est.get("avisado") != "inacessivel":
                novas_inac.append(path)
    linhas = []
    if sem:
        linhas.append(f"<h3>🔴 Sem o banner do Radiocol em {CONFIRMA}+ verificações seguidas ({len(sem)})</h3>"
                      "<p>O que fazer é decisão sua. Se quiser redirecionar, as sugestões abaixo estão no ar. "
                      "O robô não mexe no Blogger.</p><table border=1 cellpadding=5 style='border-collapse:collapse'>"
                      "<tr><th>Rádio no Radiocol</th><th>Site com o banner</th><th>Desde</th><th>Sugestões para redirecionar</th></tr>")
        for ent, est in sem:
            sug = sugestoes(posts, ent, {e["path"] for e, _ in sem})
            s = "<br>".join(f"<a href='{_esc(x['url'])}'>{_esc(x['titulo'])}</a> ({x['por']})" for x in sug) or "—"
            linhas.append(f"<tr><td><a href='{_esc(ent.get('post'))}'>{_esc(ent.get('titulo') or ent['path'])}</a></td>"
                          f"<td><a href='{_esc(ent.get('banner'))}'>{_esc(ent.get('banner'))}</a><br>"
                          f"<small>{_esc(est.get('motivo'))}</small></td><td>{_esc(est.get('ausente_desde'))}</td>"
                          f"<td>{s}</td></tr>")
        linhas.append("</table>")
    if inac:
        linhas.append(f"<h3>🟠 Site não abriu para o robô em {ERRO_AVISO}+ verificações seguidas ({len(inac)})</h3>"
                      "<p>Não dá para saber se o banner continua. Confira você mesmo.</p><ul>")
        for ent, est in inac:
            linhas.append(f"<li><a href='{_esc(ent.get('banner'))}'>{_esc(ent.get('titulo') or ent['path'])}</a>: "
                          f"{_esc(est.get('motivo'))} (último banner visto: {_esc(est.get('ultimo_ok') or 'nunca')})</li>")
        linhas.append("</ul>")
    resumo = {"parceiras": len(paths),
              "com banner": sum(1 for p in paths if (estado.get(p) or {}).get("situacao") == "ok"),
              "sem banner (confirmado)": len(sem),
              "conferindo (sem banner na última verificação)": sum(1 for p in paths if (estado.get(p) or {}).get("situacao") == "conferindo"),
              "site não abriu": sum(1 for p in paths if (estado.get(p) or {}).get("situacao") in ("erro", "inacessivel"))}
    titulo = f"Radiocol: {len(sem)} webradio(s) parceira(s) sem banner — {hoje}"
    corpo = (f"<html><head><meta charset=utf-8></head><body style='font-family:Arial;max-width:1000px;margin:auto'>"
             f"<h2>{_esc(titulo)}</h2><p>" + " · ".join(f"{k}: {v}" for k, v in resumo.items()) + "</p>"
             + "".join(linhas) + f"<p style='color:#888;font-size:12px'>radiocol-monitor, {hoje}.</p></body></html>")
    return {"summary": resumo, "subject": titulo, "email_html": corpo,
            "should_send": bool(novas_sem or novas_inac), "_novas": novas_sem + novas_inac}


async def main(hoje=None, usar_navegador=True):
    hoje = hoje or today()
    lista = load(os.path.join(config.DATA_DIR, ARQ_LISTA), {})
    estado_arq = os.path.join(config.DATA_DIR, ARQ_ESTADO)
    estado = load(estado_arq, {})
    paths = [k for k in lista if not k.startswith("_")]
    for k in list(estado):                      # parceria retirada: some do estado
        if k not in lista:
            estado.pop(k)
    if not paths:
        print("Nenhuma webradio parceira cadastrada.")
        save(estado_arq, estado)
        return
    nav = None
    if usar_navegador:
        try:
            from .navegador import Navegador
            nav = Navegador()
            if not nav.disponivel:
                nav = None
        except Exception:
            nav = None
    sem = asyncio.Semaphore(6)
    async with aiohttp.ClientSession(connector=ConectorSeguro(limit=12, limit_per_host=2)) as session:
        async def um(path):
            ent = lista[path]
            est = estado.get(path) or {}
            if est.get("banner") != ent.get("banner"):      # endereço do banner mudou: recomeça a contagem
                est = {"banner": ent.get("banner")}
            async with sem:
                res = await conferir(session, nav, ent.get("banner", ""))
            estado[path] = atualizar(est, res, hoje)
            print(f"[{estado[path]['situacao']}] {ent.get('titulo') or path}: {res['motivo']}", flush=True)
        try:
            await asyncio.gather(*(um(p) for p in paths))
        finally:
            if nav is not None:
                await nav.fechar()
    posts = load(os.path.join(config.DATA_DIR, "state.json"), {"posts": {}}).get("posts", {})
    rep = relatorio(lista, estado, posts, hoje)
    gh = os.environ.get("GITHUB_STEP_SUMMARY")
    if gh:
        with open(gh, "a", encoding="utf-8") as f:
            f.write("## Webradios parceiras (banner do Radiocol)\n\n| item | qtd |\n|---|---|\n")
            for k, v in rep["summary"].items():
                f.write(f"| {k} | {v} |\n")
    try:
        send_email(rep)
        for p in rep["_novas"]:
            estado[p]["avisado"] = estado[p]["situacao"]
    except Exception as ex:                        # e-mail falhou: avisa de novo amanhã
        print(f"E-mail não enviado: {ex}")
    save(estado_arq, estado)


if __name__ == "__main__":
    asyncio.run(main())
