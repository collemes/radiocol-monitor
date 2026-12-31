"""Teste local da conferência do banner das webradios parceiras e do apply.py (tipo parceira).
Uso: python tests/test_parceiras.py"""
import asyncio
import json
import os
import subprocess
import sys
import tempfile

TMP = tempfile.mkdtemp()
P = 8781
os.environ.update(PARCEIRAS_CONFIRMA="2", PARCEIRAS_ERRO_AVISO="3", DATA_DIR=f"{TMP}/data", PUBLIC_DIR=f"{TMP}/docs", PERMITIR_REDE_LOCAL="1",
                  DRY_RUN_EMAIL="1", USE_BROWSER="0")
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RAIZ)

from aiohttp import web  # noqa: E402

from monitor import parceiras  # noqa: E402
from monitor.run import load, save  # noqa: E402

LOGO = "https://blogger.googleusercontent.com/img/a/AVvXsEikOFEb3kMkWbw2hN9nJ1nzu8j63vYC1Qa3PsTFLwIBa3y9d0EZiIe3a86cYy7lZfdA1g2L=s400"
PAGINAS = {
    "/com-link": '<html><body><a href="https://www.radiocol.com.br/" target="_blank"><img src="x.png"></a></body></html>',
    "/so-imagem": f'<html><body><img src="{LOGO}" alt="Radiocol"></body></html>',
    "/sem": '<html><body><a href="https://outro.com.br/">outro</a> radiocol (só texto)</body></html>',
    "/link-falso": '<html><body><a href="https://radiocol.com.br.golpe.net/">x</a></body></html>',
}
estado_sem = {"n": 0}


async def handler(req):
    if req.path == "/bloqueado":
        return web.Response(status=403, text="forbidden")
    if req.path == "/some":                     # banner some depois da 1ª leitura
        estado_sem["n"] += 1
        return web.Response(text=PAGINAS["/com-link"] if estado_sem["n"] == 1 else PAGINAS["/sem"], content_type="text/html")
    return web.Response(text=PAGINAS.get(req.path, "<html></html>"), content_type="text/html")


def ok(cond, msg):
    print(("OK   " if cond else "FALHA ") + msg)
    if not cond:
        raise SystemExit(1)


async def main():
    app = web.Application()
    app.router.add_get("/{x:.*}", handler)
    runner = web.AppRunner(app)
    await runner.setup()
    await web.TCPSite(runner, "127.0.0.1", P).start()
    B = f"http://127.0.0.1:{P}"
    os.makedirs(f"{TMP}/data", exist_ok=True)
    save(f"{TMP}/data/state.json", {"posts": {
        "1": {"id": "1", "path": "/2020/01/ouvir-a.html", "title": "Rádio A", "url": "https://www.radiocol.com.br/2020/01/ouvir-a.html",
              "status": "ok", "labels": ["Itu", "Sertanejo", "SP", "Webradio"], "loc": ["Itu", "sp"]},
        "2": {"id": "2", "path": "/2020/01/ouvir-b.html", "title": "Rádio B", "url": "https://www.radiocol.com.br/2020/01/ouvir-b.html",
              "status": "ok", "labels": ["Itu", "Gospel", "SP", "Webradio"], "loc": ["Itu", "sp"]},
        "3": {"id": "3", "path": "/2020/01/ouvir-c.html", "title": "Rádio C", "url": "https://www.radiocol.com.br/2020/01/ouvir-c.html",
              "status": "ok", "labels": ["Recife", "Sertanejo", "PE", "Webradio"], "loc": ["Recife", "pe"]},
    }})

    # apply.py com o payload que a planilha envia
    def aplicar(payload):
        env = dict(os.environ, REQUEST_JSON=json.dumps(payload))
        return subprocess.run([sys.executable, "-m", "monitor.apply"], cwd=RAIZ, env=env, capture_output=True, text=True)

    casos = {"/2020/01/ouvir-a.html": "/some", "/2020/01/ouvir-b.html": "/so-imagem",
             "/2020/01/ouvir-c.html": "/bloqueado", "/2020/01/ouvir-d.html": "/link-falso"}
    for i, (post, pag) in enumerate(casos.items()):
        r = aplicar({"id": f"R-{i}", "tipo": "parceira", "post": "https://www.radiocol.com.br" + post, "banner": B + pag})
        ok(r.returncode == 0, f"apply grava parceira {post}: {r.stdout.strip()[:90]}")
    r = aplicar({"id": "R-x", "tipo": "parceira", "post": "https://golpe.com/a.html", "banner": B + "/sem"})
    ok(r.returncode != 0, "apply recusa post fora do radiocol.com.br")
    r = aplicar({"id": "R-y", "tipo": "parceira", "post": "https://www.radiocol.com.br/2020/01/ouvir-a.html", "banner": "javascript:alert(1)"})
    ok(r.returncode != 0, "apply recusa endereço de banner inválido")
    lista = load(f"{TMP}/data/parceiras.json", {})
    ok(lista["/2020/01/ouvir-a.html"]["titulo"] == "Rádio A" and lista["/2020/01/ouvir-a.html"]["post_id"] == "1", "liga ao post conhecido")
    ok(lista["/2020/01/ouvir-d.html"]["post_id"] == "", "post novo (ainda não lido) também é aceito")

    for dia in ("2027-01-01", "2027-01-08", "2027-01-08", "2027-01-15"):
        await parceiras.main(hoje=dia, usar_navegador=False)
    est = load(f"{TMP}/data/parceiras_estado.json", {})
    a, b, c, d = (est[p] for p in casos)
    ok(a["situacao"] == "sem_banner" and a["ausente_seguidas"] == 2, f"banner retirado: sem_banner após 2 verificações ({a})")
    ok(a["ausente_desde"] == "2027-01-08", "conta 1 vez por dia (duas execuções no mesmo dia)")
    ok(b["situacao"] == "ok", f"só a imagem do logo conta como banner ({b['motivo']})")
    ok(c["situacao"] == "inacessivel" and c.get("ausente_seguidas", 0) == 0, "site bloqueado não conta como banner ausente (3 vezes = aviso à parte)")
    ok(d["situacao"] == "sem_banner", "link parecido (radiocol.com.br.golpe.net) não conta")
    ok(a.get("avisado") == "sem_banner", "aviso registrado (não repete no dia seguinte)")
    html_ = open(f"{TMP}/data/email_preview.html", encoding="utf-8").read()
    ok("Rádio B" in html_ and "mesma cidade" in html_, "e-mail sugere webradio da mesma cidade para redirecionar")

    r = aplicar({"id": "R-z", "tipo": "parceira-remover", "post": "https://www.radiocol.com.br/2020/01/ouvir-a.html"})
    ok(r.returncode == 0 and "/2020/01/ouvir-a.html" not in load(f"{TMP}/data/parceiras.json", {}), "remover tira da lista")
    await parceiras.main(hoje="2027-01-22", usar_navegador=False)
    ok("/2020/01/ouvir-a.html" not in load(f"{TMP}/data/parceiras_estado.json", {}), "remover tira do estado")
    await runner.cleanup()
    print("Tudo certo.")


asyncio.run(main())
