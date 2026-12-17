"""Diagnóstico: por que o robô não acha endereço novo para as rádios fora do ar nos servidores com mais casos
(17/12/2026: cast.youngtech.radio.br 404, www12.senado.leg.br tempo esgotado, station.azrmcsoftbroadcast tempo
esgotado). Roda o próprio Finder em cada uma e mostra o que o site da emissora entrega e as listas dos servidores."""
import asyncio, json, os, sys
sys.path.insert(0, os.getcwd())
import aiohttp
from monitor import config
from monitor.checker import Checker
from monitor.finder import Finder, variants

ALVOS = ("cast.youngtech.radio.br", "www12.senado.leg.br", "station.azrmcsoftbroadcast.com.br")

LISTAS = ["https://cast.youngtech.radio.br/api/stations", "https://cast2.youngtech.radio.br/api/stations",
          "https://cast3.youngtech.radio.br/api/stations", "https://cast.youngtech.radio.br/status-json.xsl",
          "https://station.azrmcsoftbroadcast.com.br/api/stations"]

TESTES = ["https://radioaovivo.senado.leg.br/fm.mp3", "http://radioaovivo.senado.leg.br/fm.mp3",
          "https://www12.senado.leg.br/radiosenado/fmaac/playlist.m3u8",
          "https://cast.youngtech.radio.br/radio/8600/radio", "https://cast.youngtech.radio.br/radio/8055/radio",
          "https://cast2.youngtech.radio.br/radio/8600/radio", "https://cast3.youngtech.radio.br/radio/8600/radio",
          "https://cast.youngtech.radio.br:8600/radio",
          "https://station.azrmcsoftbroadcast.com.br/listen/radio_sao_luiz/saoluis"]


async def main():
    s = json.load(open("data/state.json"))["posts"]
    recs = [r for r in s.values() if r.get("status") in ("off", "bloqueio") and any(a in (r.get("stream") or "") for a in ALVOS)]
    connector = aiohttp.TCPConnector(limit=60, ssl=False)
    async with aiohttp.ClientSession(connector=connector) as session:
        checker = Checker(session)
        f = Finder(session, checker)
        for u in TESTES:
            res = await checker.check(u)
            print("TESTE", u, res.ok, res.reason, getattr(res, "content_type", ""))
        for u in LISTAS:
            txt = await f._get_text(u, limit=3_000_000)
            print("LISTA", u, len(txt), f.erros_texto.get(u, ""))
            if txt:
                try:
                    j = json.loads(txt)
                    if isinstance(j, list):
                        for st in j:
                            print("   st", st.get("shortcode"), "|", st.get("name"), "|", st.get("listen_url"))
                    else:
                        src = (j.get("icestats") or {}).get("source") or []
                        for so in ([src] if isinstance(src, dict) else src):
                            print("   mt", so.get("listenurl"), "|", so.get("server_name"))
                except Exception:
                    print("   ", txt[:600].replace("\n", " "))
        por_alvo = {}
        for r in recs:
            a = next(a for a in ALVOS if a in (r.get("stream") or ""))
            por_alvo.setdefault(a, []).append(r)
        recs = [r for a in ALVOS for r in por_alvo.get(a, [])[:12 if "youngtech" in a else 4]]
        for r in recs:
            print("\n==", r["title"][:70], "|", r.get("stream"), "|", r.get("reason"), "| sites", r.get("sites"))
            for v in variants(r["stream"])[:6]:
                res = await checker.check(v)
                print("   var", v, res.ok, res.reason)
            for site in (r.get("sites") or [])[:1]:
                cands = await f._site_candidates(site)
                print("   site", site, len(cands), "candidatos", f.erros_texto.get(site, ""))
                for u, ctx in cands[:12]:
                    res = await checker.check(u)
                    print("     cand", u, res.ok, res.reason, "|", ctx[:80])
            try:
                achado = await asyncio.wait_for(f.find(dict(r)), 150)
            except Exception as ex:
                achado = repr(ex)
            print("   FIND ->", achado)
        await f.nav.fechar()

asyncio.run(main())
