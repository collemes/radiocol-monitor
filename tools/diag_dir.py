"""Diagnóstico: por que o robô não acha endereço novo para as rádios fora do ar (26/12/2026: 40 com HTTP 404,
10 sem conexão, 5 tempo esgotado). Roda o próprio Finder em cada uma e mostra as variações do endereço, o que o
site da emissora entrega e o resultado da busca completa. Só lê — não grava nada."""
import asyncio, json, os, sys
sys.path.insert(0, os.getcwd())
import aiohttp
from monitor.checker import Checker
from monitor.finder import Finder, variants

MOTIVOS = ("HTTP 4", "HTTP 5", "sem conexão", "tempo esgotado", "certificado", "responde página HTML", "segmento HLS")


async def main():
    s = json.load(open("data/state.json"))["posts"]
    recs = [r for r in s.values() if r.get("status") == "off" and (r.get("reason") or "").startswith(MOTIVOS)]
    recs.sort(key=lambda r: r.get("stream") or "")
    connector = aiohttp.TCPConnector(limit=80, ssl=False)
    sem = asyncio.Semaphore(6)
    async with aiohttp.ClientSession(connector=connector) as session:
        checker = Checker(session)
        f = Finder(session, checker)

        async def um(r):
            async with sem:
                lin = [f"\n== {r['title'][:70]} | {r.get('stream')} | {r.get('reason')} | src {str(r.get('source'))[:40]}"
                       f" | sites {r.get('sites')}"]
                for v in variants(r.get("stream") or "")[:8]:
                    res = await checker.check(v)
                    lin.append(f"   var {v} {res.ok} {res.reason}")
                for site in (r.get("sites") or [])[:1]:
                    try:
                        cands = await asyncio.wait_for(f._site_candidates(site), 60)
                    except Exception as ex:
                        cands = []
                        lin.append(f"   site erro {ex!r}")
                    lin.append(f"   site {site} {len(cands)} candidatos {f.erros_texto.get(site, '')}")
                    for u, ctx in cands[:10]:
                        res = await checker.check(u)
                        lin.append(f"     cand {u} {res.ok} {res.reason} | {ctx[:80]}")
                try:
                    achado = await asyncio.wait_for(f.find(dict(r)), 90)
                except Exception as ex:
                    achado = repr(ex)
                lin.append(f"   FIND -> {achado}")
                print("\n".join(lin), flush=True)

        await asyncio.gather(*(um(r) for r in recs))
        await f.nav.fechar()

asyncio.run(main())
