"""Teste ponta a ponta com um "Blogger" e emissoras simuladas em localhost.
Uso: python tests/run_local.py"""
import asyncio
import json
import os
import shutil
import sys
import tempfile

TMP = tempfile.mkdtemp()
P = 8765          # site/feed/streams
ICY = 8766        # servidor Shoutcast v1 (ICY 200 OK)
TLS = 8767        # servidor https (certificado de teste)
PAINEL = 8768     # servidor de painel com porta própria da rádio (ponto /live trocado por /stream)
CERT = os.path.join(TMP, "c.pem")
KEY = os.path.join(TMP, "k.pem")
os.system(f'openssl req -x509 -newkey rsa:2048 -nodes -keyout {KEY} -out {CERT} -days 2 '
          f'-subj "/CN=127.0.0.1" -addext "subjectAltName=IP:127.0.0.1" 2>/dev/null')
os.system(f"cat {CERT} /etc/ssl/certs/ca-certificates.crt > {TMP}/bundle.pem")
os.environ["SSL_CERT_FILE"] = f"{TMP}/bundle.pem"
os.environ.update(
    SITE_URL=f"http://127.0.0.1:{P}", DATA_DIR=f"{TMP}/data", PUBLIC_DIR=f"{TMP}/docs",
    PERMITIR_REDE_LOCAL="1", DRY_RUN_EMAIL="1", CONFIRM_RUNS="2", READ_TIMEOUT="4", CONNECT_TIMEOUT="3",
)
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from aiohttp import web  # noqa: E402

from monitor import finder, run  # noqa: E402
from monitor import navegador  # noqa: E402


async def _toca_no_radiocol_teste(self, url_post):
    """Os posts do teste não existem no Radiocol de verdade: o player do site "não toca" (troca autorizada).
    Sem isto o teste dependia de o navegador alcançar radiocol.com.br (fora da rede, dava None = não troca)."""
    return False


navegador.Navegador.toca_no_radiocol = _toca_no_radiocol_teste

AUDIO = b"ID3\x03\x00\x00\x00\x00\x00\x00" + (b"\xff\xfb\x90\x64" + b"\x00" * 413) * 60
B = f"http://127.0.0.1:{P}"
STATE = {"dead_fixed": False}
WHATS, WHATS_AUTO = [], []


def entry(i, title, content, labels=()):
    return {"id": {"$t": f"tag:blogger.com,1999:blog-1.post-{i}"},
            "title": {"$t": title}, "content": {"$t": content},
            "updated": {"$t": "2026-11-01T00:00:00Z"},
            "category": [{"term": l} for l in labels],
            "link": [{"rel": "alternate", "href": f"https://www.radiocol.com.br/2026/11/post-{i}.html"}]}


POSTS = [
    entry(1, "Rádio Boa FM 99.1", f'<audio controls src="{B}/ok.mp3"></audio> <a href="tel:+558434210000">(84) 3421-0000</a>'),
    entry(2, "Rádio Site FM", f'<audio src="{B}/morto.mp3"></audio> <a href="http://localhost:{P}/index.html">Site oficial</a>'
                              f' <a href="https://wa.me/5584999887766">WhatsApp</a>'),
    entry(3, "Rádio Html FM", f'Ouça: {B}/pagina-html/stream'),
    entry(4, "Rádio Shout FM", f'<a data-stream="http://127.0.0.1:{ICY}/;">play</a>'),
    entry(5, "Rádio HLS", f'<source src="{B}/hls/master.m3u8">'),
    entry(6, "Rádio Só Na Página", "texto sem link no feed"),
    entry(7, "Rádio Sem Nada", "nenhum link aqui"),
    entry(8, "Rádio Coluna FM 87.9 - Coluna MG", f'<audio src="{B}/coluna-morta.mp3"></audio>', ["Minas Gerais"]),
    entry(9, "Rádio Desconhecida XYZ", f'<audio src="{B}/xyz-morta.mp3"></audio>'),
    entry(10, "Rádio Iframe Antiga", f'Gênero: Sertanejo<br><iframe title="Ao vivo" src="{B}/player-antigo.html"></iframe>'),
    entry(11, "Rádio Iframe Só Http", f'Gênero: Gospel<br><iframe width="300" title="AO VIVO" '
              f'src="{B}/player?url=http%3A%2F%2F127.0.0.1%3A{P}%2Fsohttp.mp3"></iframe>'),
    # servidor recusa o robô (403 = "bloqueio"), mas uma variação do MESMO endereço toca: deixa de ser bloqueio
    entry(12, "Rádio Bloqueio FM", f'<audio src="{B}/bloq/1234"></audio> <a href="http://localhost:{P}/x.html">Site</a>'),
    # porta própria no painel: o ponto /live sumiu e o /stream só aparece no dia 3, quando a rádio já foi pesquisada
    # nesta semana (fora da busca completa): a passada diária de variações tem de corrigir
    entry(13, "Rádio Painel FM", f'<audio src="http://127.0.0.1:{PAINEL}/live"></audio>'),
]


async def feed(req):
    start = int(req.query.get("start-index", 1))
    n = int(req.query.get("max-results", 150))
    n = min(n, 4)  # força paginação no teste
    return web.json_response({"feed": {"openSearch$totalResults": {"$t": str(len(POSTS))},
                                       "entry": POSTS[start - 1:start - 1 + n]}})


async def audio(req):
    resp = web.StreamResponse(headers={"Content-Type": "audio/mpeg"})
    await resp.prepare(req)
    for _ in range(4):
        await resp.write(AUDIO)
        await asyncio.sleep(0.05)
    return resp


async def painel_stream(req):
    if not STATE.get("painel_stream"):
        raise web.HTTPNotFound()
    return await audio(req)


async def proibido(req):
    raise web.HTTPForbidden()


async def html_page(req):
    return web.Response(text="<!doctype html><html><body>Página</body></html>", content_type="text/html")


async def site(req):  # site oficial da rádio 2, com player em iframe e WhatsApp novo
    return web.Response(text=f'<html><iframe src="/player-frame"></iframe>'
                             f'<a href="https://api.whatsapp.com/send?phone=5584977776666">Zap</a></html>',
                        content_type="text/html")


async def player_antigo(req):
    return web.Response(text=f'<audio src="https://127.0.0.1:{TLS}/seguro.mp3"></audio>', content_type="text/html")


async def player_q(req):
    return web.Response(text="<html>player</html>", content_type="text/html")


async def frame(req):
    return web.Response(text=f'<audio src="{B}/novo-site.mp3"></audio>', content_type="text/html")


async def master(req):
    return web.Response(text="#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=64000\nmedia.m3u8\n",
                        content_type="application/vnd.apple.mpegurl")


async def media(req):
    return web.Response(text="#EXTM3U\n#EXT-X-TARGETDURATION:6\n#EXTINF:6,\nseg1.aac\n",
                        content_type="application/vnd.apple.mpegurl")


async def seg(req):
    return web.Response(body=AUDIO, content_type="audio/aac")


async def post_page(req):  # plano B para o post 6 + URLs antigas
    if req.match_info["n"] == "1":   # URL antiga do post 1, com redirecionamento personalizado
        raise web.HTTPMovedPermanently("/2026/11/post-1-nova.html")
    if req.match_info["n"] == "9":   # post 9 apagado, sem redirecionamento
        raise web.HTTPNotFound()
    if req.match_info["n"] == "6":
        return web.Response(text=f'<div class="post-body"><audio src="{B}/pagina.mp3"></audio></div>'
                                 f'<div class="post-footer"></div>', content_type="text/html")
    return web.Response(text='<div class="post-body">nada</div><div class="post-footer"></div>',
                        content_type="text/html")


async def rb(req):
    name = req.query.get("name", "")
    if "coluna" in name:
        return web.json_response([
            {"stationuuid": "a", "name": "Rádio Coluna AM 1450", "url_resolved": f"{B}/errada.mp3", "state": ""},
            {"stationuuid": "b", "name": "Radio Coluna FM 87.9", "url_resolved": f"{B}/coluna-nova.mp3",
             "state": "Minas Gerais"},
        ])
    if "xyz" in name or "desconhecida" in name:
        return web.json_response([{"stationuuid": "c", "name": "XYZ Web Rádio Gospel", "url_resolved": f"{B}/xyz-sug.mp3"}])
    return web.json_response([])


async def icy_server(reader, writer):
    try:
        await reader.readuntil(b"\r\n\r\n")
    except Exception:  # ex.: tentativa https (TLS) no servidor http
        writer.close()
        return
    writer.write(b"ICY 200 OK\r\nicy-name: Shout\r\nContent-Type: audio/mpeg\r\n\r\n" + AUDIO * 2)
    await writer.drain()
    writer.close()


async def main():
    app = web.Application()
    app.router.add_get("/feeds/posts/default", feed)
    app.router.add_get("/player-antigo.html", player_antigo)
    app.router.add_get("/player", player_q)
    for p in ("/sohttp.mp3", "/seguro.mp3", "/ok.mp3", "/novo-site.mp3", "/pagina.mp3", "/coluna-nova.mp3", "/errada.mp3", "/xyz-sug.mp3"):
        app.router.add_get(p, audio)
    app.router.add_get("/pagina-html/stream", html_page)
    app.router.add_get("/bloq/1234", proibido)
    app.router.add_get("/bloq/1234/stream", audio)
    app.router.add_get("/", site)
    app.router.add_get("/player-frame", frame)
    app.router.add_get("/hls/master.m3u8", master)
    app.router.add_get("/hls/media.m3u8", media)
    app.router.add_get("/hls/seg1.aac", seg)
    app.router.add_get("/2026/11/post-{n}.html", post_page)
    app.router.add_get("/json/stations/search", rb)
    runner = web.AppRunner(app)
    await runner.setup()
    await web.TCPSite(runner, "127.0.0.1", P).start()
    icy = await asyncio.start_server(icy_server, "127.0.0.1", ICY)
    app_p = web.Application()
    app_p.router.add_get("/stream", painel_stream)
    runner_p = web.AppRunner(app_p)
    await runner_p.setup()
    await web.TCPSite(runner_p, "127.0.0.1", PAINEL).start()
    import ssl as _ssl
    sctx = _ssl.create_default_context(_ssl.Purpose.CLIENT_AUTH)
    sctx.load_cert_chain(CERT, KEY)
    await web.TCPSite(runner, "127.0.0.1", TLS, ssl_context=sctx).start()
    finder.RB_SERVERS[:] = [B]
    # posts do feed apontam para radiocol.com.br; o plano B precisa abrir localhost
    import monitor.blogger as bl
    orig = bl.fetch_post_body

    async def local_body(session, url):
        return await orig(session, url.replace("https://www.radiocol.com.br", B))
    run.fetch_post_body = local_body

    run.asyncio.sleep = _fast_sleep
    import monitor.extras as ex
    ex.todays_slice = lambda pid: True
    os.makedirs(f"{TMP}/data", exist_ok=True)
    json.dump({}, open(f"{TMP}/data/overrides.json", "w"))   # LGPD: sem troca manual de telefone
    for dia in (1, 2, 3):
        print(f"\n===== execução {dia} =====")
        if dia == 2:   # dia 2: post 1 mudou de URL (frequência nova) e post 9 foi apagado
            POSTS[0]["link"][0]["href"] = "https://www.radiocol.com.br/2026/11/post-1-nova.html"
            del POSTS[8]
        if dia == 3:   # dia 3: o painel passou a usar /stream (post 13 já pesquisado nesta semana)
            STATE["painel_stream"] = True
            st_path = f"{TMP}/data/state.json"
            stj = json.load(open(st_path))
            r13 = stj["posts"]["13"]
            print("post 13 antes do dia 3:", r13.get("status"), r13.get("fail_count"), r13.get("search_tried"))
            r13["fail_count"] = 9
            json.dump(stj, open(st_path, "w"))
        if dia == 3:   # dia 3: o robô tinha gravado no post 1 o vídeo de propaganda que o navegador "tocou" no site
            st_path = f"{TMP}/data/state.json"
            stj = json.load(open(st_path))
            r1 = stj["posts"]["1"]
            r1["stream"] = "https://rr3---sn-o097znzd.c.2mdn.net/videoplayback/id/9f7b/itag/342/file/file.mp4"
            r1["source"] = "site oficial (x.com.br) — tocou no navegador [navegador]"
            json.dump(stj, open(st_path, "w"))
        if dia == 2:   # migração única pendente com o mutirão já feito (24/11: o robô caiu com UnboundLocalError)
            st_path = f"{TMP}/data/state.json"
            stj = json.load(open(st_path))
            stj.pop("migr_outra_emissora", None)
            json.dump(stj, open(st_path, "w"))
        if dia == 3:   # dia 3: você trocou à mão o link do post 8 (que o robô tinha corrigido) — mesmo fora do ar, vale o seu
            POSTS[7]["content"]["$t"] = f'<audio src="{B}/editado-morto.mp3"></audio>'
        await run.main()
        st2 = json.load(open(f"{TMP}/data/state.json"))["posts"]["2"]
        WHATS.append((st2.get("contact_suggestion") or {}).get("score"))
        WHATS_AUTO.append(st2.get("contact_auto"))

    # Solicitações aprovadas na planilha
    from monitor import apply
    print("\n===== solicitações aprovadas =====")
    for req in (
        {"id": "R-1", "tipo": "Atualizar dados", "post": "https://www.radiocol.com.br/2026/11/post-3.html",
         "stream": f"{B}/ok.mp3", "whatsapp": "(84) 98888-1111", "nome_do_solicitante": "não deve passar"},
        {"id": "R-2", "post": "https://www.radiocol.com.br/2026/11/post-2.html", "whatsapp": "84 98888-2222"},  # só contato: recusado (LGPD)
        {"id": "R-3", "tipo": "Remover / corrigir", "post_id": "7"},
    ):
        os.environ["REQUEST_JSON"] = json.dumps(req)
        try:
            await apply.main()
            if req["id"] == "R-2":
                bad += 1; print("FALHOU: pedido só com WhatsApp deveria ser recusado (LGPD)")
        except SystemExit:
            if req["id"] != "R-2":
                raise
            print("recusado corretamente (LGPD):", req["id"])
    for bad_req in ({"id": "X", "post": "https://www.radiocol.com.br/nao-existe.html", "stream": f"{B}/ok.mp3"},
                    {"id": "Y", "post_id": "1", "stream": "javascript:alert(1)"}):
        os.environ["REQUEST_JSON"] = json.dumps(bad_req)
        try:
            await apply.main()
            print("ERRO: deveria ter recusado", bad_req["id"])
        except SystemExit:
            print("recusado corretamente:", bad_req["id"])
    icy.close()
    await runner.cleanup()
    await runner_p.cleanup()


_real_sleep = asyncio.sleep


async def _fast_sleep(t, *a, **k):
    return await _real_sleep(min(t, 0.1))


asyncio.run(main())

full_state = json.load(open(f"{TMP}/data/state.json"))
state = {r["path"]: r for r in full_state["posts"].values()}
print("\n===== estado final =====")
for path, r in sorted(state.items()):
    print(f"{path}: {r.get('status'):9} {r.get('stream')}  [{r.get('source')}] {r.get('reason')}"
          + (f"  SUGESTÃO={r['suggestion']['url']}" if r.get("suggestion") else ""))

exp = {
    "/2026/11/post-1-nova.html": ("ok", "/ok.mp3"),
    "/2026/11/post-2.html": ("ok", "/novo-site.mp3"),
    "/2026/11/post-3.html": ("ok", "/ok.mp3"),   # corrigido por solicitação aprovada
    "/2026/11/post-4.html": ("ok", f":{ICY}/;"),
    "/2026/11/post-5.html": ("ok", "master.m3u8"),
    "/2026/11/post-6.html": ("ok", "/pagina.mp3"),
    "/2026/11/post-7.html": ("ignorado", None),  # remoção aprovada
    "/2026/11/post-8.html": ("off", "/editado-morto.mp3"),   # editado à mão: o robô não troca
    "/2026/11/post-10.html": ("ok", f"https://127.0.0.1:{TLS}/seguro.mp3"),
    "/2026/11/post-11.html": ("ok", "/sohttp.mp3"),
    "/2026/11/post-12.html": ("ok", "/bloq/1234/stream"),   # bloqueio -> variação do mesmo endereço
    "/2026/11/post-13.html": ("ok", f"127.0.0.1:{PAINEL}/stream"),   # passada diária de variações
}
bad = 0
for p, (st, frag) in exp.items():
    r = state[p]
    good = r["status"] == st and (frag is None or frag in (r.get("stream") or ""))
    bad += not good
    print(("OK  " if good else "FALHOU ") + p)
pub = json.load(open(f"{TMP}/docs/radios.json"))
r1 = state["/2026/11/post-1-nova.html"]
print("post 1 (vídeo de propaganda desfeito):", r1.get("source"), (r1.get("history") or [{}])[-1].get("note"))
if r1.get("source") != "post" or "2mdn" in json.dumps(r1.get("stream")) or \
        not any("vídeo/anúncio" in (h.get("note") or "") for h in r1.get("history") or []):
    bad += 1; print("FALHOU: vídeo/anúncio gravado como stream deve voltar ao link do post")
print("\nradios.json exemplo:", json.dumps(pub["8"], ensure_ascii=False))
print("post 10 (iframe -> player https):", pub["10"])
print("post 11 (iframe só http):", pub["11"])
if pub["10"].get("f") != 1 or pub["11"].get("h") != 1:
    bad += 1
print("WhatsApp do site (post 2):", WHATS, "| troca automática:", WHATS_AUTO)
# LGPD (21/12/2026): o robô não lê, não guarda e não publica telefone/WhatsApp
if any(w is not None for w in WHATS) or any(a is not None for a in WHATS_AUTO):
    bad += 1; print("FALHOU LGPD: o robô guardou contato")
r8 = state["/2026/11/post-8.html"]
print("post 8 editado à mão:", pub["8"], "| editado_em:", r8.get("editado_em"), "| sugestão:", r8.get("suggestion"))
if pub["8"].get("p") != 1 or "o" in pub["8"] or not r8.get("editado_em"):
    bad += 1; print("FALHOU link editado no post deve prevalecer")
olds = full_state.get("old_urls", {})
print("URLs antigas:", json.dumps(olds, ensure_ascii=False))
if olds.get("/2026/11/post-1.html", {}).get("status") != "ok" or olds.get("/2026/11/post-9.html", {}).get("status") != "sem_redirect":
    bad += 1; print("FALHOU redirecionamentos")
print("contatos post 1 (deve ser vazio):", pub["1"].get("c"))
if pub["1"].get("c") or any("c" in v for v in pub.values()):
    bad += 1; print("FALHOU LGPD: contatos no JSON público")
if any(k in r for r in state.values() for k in ("contacts", "contact_suggestion", "contact_auto", "contact_overrides", "wa_post_visto")):
    bad += 1; print("FALHOU LGPD: contatos no estado")
import re as _re
_txt = json.dumps(state) + open(f"{TMP}/docs/relatorio.html", encoding="utf-8").read() + json.dumps(pub)
if _re.search(r"5584\d{8,9}|\(84\) ?\d{4,5}-\d{4}|api\.whatsapp|wa\.me/\d", _txt):
    bad += 1; print("FALHOU LGPD: número de telefone no relatório/estado/JSON público")
ovs = json.load(open(f"{TMP}/data/overrides.json"))
print("overrides após aprovações:", json.dumps(ovs, ensure_ascii=False))
if pub.get("3", {}).get("u", "").endswith("/ok.mp3") is False \
        or pub.get("2", {}).get("c") or "7" in pub or "nome_do_solicitante" in json.dumps(ovs) \
        or "whatsapp" in json.dumps(ovs) or "telefone" in json.dumps(ovs):
    bad += 1; print("FALHOU aprovações")
print("paths.json:", list(json.load(open(f"{TMP}/docs/paths.json")).items())[:2])
print("arquivos de shard:", len(os.listdir(f"{TMP}/docs/r")))
print("prévia do e-mail:", os.path.exists(f"{TMP}/data/email_preview.html"))
shutil.copy(f"{TMP}/data/email_preview.html", "/tmp/email_preview.html")
shutil.copy(f"{TMP}/docs/relatorio.html", "/tmp/relatorio.html")

# ----- regras novas (2026-11-18): variações Shoutcast de painel, mesma conta no servidor, página do player
print("\n===== regras de busca (unitárias) =====")
v = finder.variants("https://player.roxcast.com.br/proxy/7440")
if "https://player.roxcast.com.br/proxy/7440/;" not in v or "https://player.roxcast.com.br/proxy/7440/stream" not in v:
    bad += 1; print("FALHOU variação /proxy/PORTA -> /;", v)
v = finder.variants("https://stream02.ouveai.com.br/8010/stream")
if "https://stream02.ouveai.com.br/8010/;" not in v:
    bad += 1; print("FALHOU variação /PORTA/stream -> /PORTA/;", v)
v = finder.variants("https://player.srvstm.com/proxy/6798%20/;")
if "https://player.srvstm.com/proxy/6798/;" not in v:
    bad += 1; print("FALHOU espaço no endereço", v)
if finder.variants("https://ice.fabricahost.com.br/arenafm2") != ["https://play.wisestream.io/arenafm2",
                                                                  "https://ice-br.fabricahost.com.br/play/arenafm2"]:  # só a migração do provedor
    bad += 1; print("FALHOU: Icecast compartilhado sem porta não deve gerar variações de Shoutcast")
# ----- regras novas (2026-11-19)
v = finder.variants("http://servidor21.dnip.com.br:9940/;")
if "http://servidor21.dnip.com.br:9940/stream" not in v or "https://servidor21.dnip.com.br:9940/;stream.mp3" not in v \
        or any("/;/" in x for x in v):
    bad += 1; print("FALHOU Shoutcast '/;' (o ';' final não pode sumir)", v)
v = finder.variants("https://node-30.zeno.fm/n2s14rugfv8uv?rj-ttl=5&rj-tok=AAABeuqk8qAA")
v2 = finder.variants("http://ample-zeno-05.radiojar.com/4xa2ects7a5tv")
if "https://stream.zeno.fm/n2s14rugfv8uv" not in v or "https://stream.zeno.fm/4xa2ects7a5tv" not in v2 \
        or "https://stream.zeno.fm/qfau0echa8zuv" not in finder.variants("https://node-04.zeno.fm/qfau0echa8zuv.aac"):
    bad += 1; print("FALHOU Zeno.FM nó antigo/token vencido -> stream.zeno.fm/ID", v, v2)
v = finder.variants("https://cdn.radioscast.com.br/bs/proxy/stream.php?ip=stm3.xcast.com.br&port=7244&mount=/stream")
v2 = finder.variants("https://cdn.radioscast.com.br/stream1234?http://stm7.betelhost.com.br:11824/;")
if "http://stm3.xcast.com.br:7244/stream" not in v or "http://stm7.betelhost.com.br:11824/;" not in v2 \
        or "http://stm7.betelhost.com.br:11824/stream" not in v2:
    bad += 1; print("FALHOU origem embrulhada no proxy do player", v, v2)
v = finder.variants("https://live.paineldj.com.br/proxy/tparanavai?mp=/live")
if "https://live.paineldj.com.br/proxy/tparanavai?mp=/stream" not in v or any("paineldj" not in x for x in v):
    bad += 1; print("FALHOU painel /proxy/NOME?mp=/live -> /stream", v)
v = finder.variants("https://5a1c76baf08c0.streamlock.net/difusora/difusora/chunklist_w1355963099.m3u8")
if v != ["https://5a1c76baf08c0.streamlock.net/difusora/difusora/playlist.m3u8"]:
    bad += 1; print("FALHOU Wowza chunklist de sessão -> playlist.m3u8", v)
v = finder.variants("https://r13.ciclano.io:15219/stream?type=http&nocache=40")
if "https://r13.ciclano.io:15219/stream" not in v:
    bad += 1; print("FALHOU query de anti-cache", v)
# query que escolhe a rádio (?id=nome, stream.php?porta=) nunca é removida; raiz de servidor compartilhado não vira /;
if finder.variants("https://host.com/live?id=radiox") or finder.variants("https://host.com/?id=radiox") \
        or finder.variants("https://svrstream2.svreua.com/stream.php?porta=8380"):
    bad += 1; print("FALHOU: query que escolhe a rádio não pode ser removida")
# ----- regras novas (2026-11-20)
v = finder.variants("https://21933.live.streamtheworld.com/RT_SALAAC.aac?")
v2 = finder.variants("http://1061.live.streamtheworld.com:3690/SP_STUDIOC_SC")
if not v or v[0] != "https://playerservices.streamtheworld.com/api/livestream-redirect/RT_SALAAC.aac" \
        or "https://playerservices.streamtheworld.com/api/livestream-redirect/SP_STUDIOC_SC" not in v2 \
        or finder.variants("https://24253.live.streamtheworld.com/RADIO_ELDORADOAAC/HLS/playlist.m3u8"):
    bad += 1; print("FALHOU StreamTheWorld nó numerado -> redirecionador com o mesmo ponto", v, v2)
v = finder.variants("https://cast.youngtech.radio.br/radio/8850/radio?fbclid=IwAR2")
if "https://cast.youngtech.radio.br:8850/radio" not in v or "https://cast.youngtech.radio.br:9850/radio" in v \
        or any(":8850" in x for x in finder.variants("https://host.com:8000/radio/8850/radio")):
    bad += 1; print("FALHOU AzuraCast /radio/PORTA/ponto -> porta direta", v)
F = finder.Finder.__new__(finder.Finder)
if F._conta("https://ice.fabricahost.com.br/arenafm2") is not None or \
        F._conta("https://stm01.virtualcast.com.br:8168/live") != ("stm01.virtualcast.com.br", 8168):
    bad += 1; print("FALHOU chave da conta no servidor")
pg = finder.Finder._paginas({"sites": ["https://a.com.br/"], "stream": "https://livecasthd.com.br/play.php?porta=1",
                             "reason": "responde página HTML, não áudio"})
if pg != ["https://a.com.br/", "https://livecasthd.com.br/play.php?porta=1"] or \
        finder.Finder._paginas({"sites": [], "stream": "https://x/1", "reason": "HTTP 404"}) != []:
    bad += 1; print("FALHOU página do player do post", pg)
a = finder.Finder._ajusta_pagina_player({"url": "u", "source": "site oficial (x)", "confidence": "suggest", "score": 0.9}, True)
if a["score"] >= 0.6:
    bad += 1; print("FALHOU: página do player com vários endereços deve ser só sugestão", a)


class _Chk:
    def __init__(self, bons):
        self.bons = bons

    async def check(self, u):
        return type("R", (), {"ok": u in self.bons, "reason": "ok"})()


async def _conta_testes():
    global bad
    lista = [("http://outro-nome:8168/stream", "radio a"), ("http://outro-nome:8170/live", "radio b")]
    f = finder.Finder.__new__(finder.Finder)
    f.c = _Chk({"https://stm01.virtualcast.com.br:8168/stream"})
    f._listas = {"https://stm01.virtualcast.com.br:8168": lista}
    r = await f.from_mesma_conta({"stream": "https://stm01.virtualcast.com.br:8168/live", "reason": "HTTP 404"})
    print("mesma conta (404):", r)
    if not r or r["url"] != "https://stm01.virtualcast.com.br:8168/stream" or r["confidence"] != "high":
        bad += 1; print("FALHOU ponto de montagem novo na mesma porta")
    # servidor compartilhado (porta padrão): nunca troca por outra rádio do mesmo servidor
    f._listas = {"https://ice.fabricahost.com.br": [("https://ice.fabricahost.com.br/outra", "outra")]}
    f.c = _Chk({"https://ice.fabricahost.com.br/outra"})
    if await f.from_mesma_conta({"stream": "https://ice.fabricahost.com.br/arenafm2", "reason": "HTTP 404"}):
        bad += 1; print("FALHOU: servidor compartilhado não pode trocar de rádio")
    # dois pontos na mesma porta: ambíguo, não troca
    f._listas = {"https://s.x.com:9000": [("http://s.x.com:9000/a", ""), ("http://s.x.com:9000/b", "")]}
    f.c = _Chk({"https://s.x.com:9000/a", "https://s.x.com:9000/b"})
    if await f.from_mesma_conta({"stream": "https://s.x.com:9000/live", "reason": "HTTP 404"}):
        bad += 1; print("FALHOU: mais de um ponto na porta deve ficar sem troca")

# ----- regras novas (2026-11-21): ponto de montagem genérico trocado na porta própria da rádio
v = finder.variants("https://stm01.virtualcast.com.br:8168/live")
if "https://stm01.virtualcast.com.br:8168/stream" not in v or "https://stm01.virtualcast.com.br:8168/;" not in v:
    bad += 1; print("FALHOU porta própria /live -> /stream e /;", v)
if "http://servidor21.dnip.com.br:9940/live" not in finder.variants("http://servidor21.dnip.com.br:9940/;"):
    bad += 1; print("FALHOU porta própria /; -> /live")
# ponto com nome da rádio ou servidor compartilhado (sem porta própria): nunca troca o ponto
if any(x.endswith(("/stream", "/live")) for x in finder.variants("https://stm01.virtualcast.com.br:8000/massasaopaulo")) \
        or any(x.endswith(("/stream", "/;")) for x in finder.variants("https://ice.fabricahost.com.br/live")):
    bad += 1; print("FALHOU: ponto com nome da rádio / servidor compartilhado não pode trocar o ponto")

asyncio.run(_conta_testes())


# ----- regra nova (2026-11-22): diretórios que não abrem dizem no log o MOTIVO (HTTP 403, tipo, erro)
async def _diretorios_motivo():
    global bad
    import tempfile
    from monitor import config as cfg, radioscombr, tudoradio

    async def recusa(req):
        return web.Response(status=403, text="bloqueado")
    app = web.Application()
    app.router.add_get("/{x:.*}", recusa)
    rn = web.AppRunner(app)
    await rn.setup()
    await web.TCPSite(rn, "127.0.0.1", 8799).start()
    async with aiohttp.ClientSession() as s:
        f = finder.Finder(s, None)
        u = "http://127.0.0.1:8799/player/sitemap"
        if await f._get_text(u) != "" or f.erros_texto.get(u) != "HTTP 403":
            bad += 1; print("FALHOU motivo da leitura vazia", f.erros_texto)
    await rn.cleanup()
    antigo = cfg.DATA_DIR
    cfg.DATA_DIR = tempfile.mkdtemp()
    linhas = []

    async def vazio(url, limit=0):
        return ""
    try:
        await tudoradio.atualizar(vazio, "2026-11-22", linhas.append, motivo=lambda u: "HTTP 403")
        ind = await radioscombr.atualizar(vazio, "2026-11-22", linhas.append, motivo=lambda u: "HTTP 403")
    finally:
        cfg.DATA_DIR = antigo
    print("diretórios:", linhas)
    if not any("mapa indisponível hoje (HTTP 403)" in l for l in linhas) or \
            not any("listas sem resposta" in l and "HTTP 403" in l for l in linhas):
        bad += 1; print("FALHOU: log dos diretórios sem o motivo")
    if ind["listas"][radioscombr.INICIO].get("lido"):
        bad += 1; print("FALHOU: lista que não abriu deve ser tentada de novo na próxima execução")

import aiohttp  # noqa: E402
asyncio.run(_diretorios_motivo())


# ----- regras novas (2026-11-23): vídeo/anúncio nunca é stream; certificado https com defeito -> o mesmo em http
async def _video_e_ssl():
    global bad
    from monitor.extract import parece_video, extract_streams
    from monitor.checker import Checker
    videos = ["https://rr1---sn-qja5m5-5o.c.2mdn.net/videoplayback/id/2dc8/file/file.mp4",
              "https://v.adsrvr.org/dx2n68l/ntvhf5uu_1_52.mp4", "https://t6.al/1x5l.mp4",
              "https://www.colinasfm.com.br/video/sound.mp4",
              "https://vid.cdn-website.com/f716eb66/videos/Composicao-v.mp4"]
    audios = ["https://stream.zeno.fm/abc12345", "https://s.x.com:8000/live.mp3", "https://h.com/radio/playlist.m3u8",
              "http://servidor21.dnip.com.br:9940/;", "https://cast.mp4radio.com.br/stream", "https://h.com/hls/seg.ts"]
    if not all(parece_video(u) for u in videos) or any(parece_video(u) for u in audios):
        bad += 1; print("FALHOU parece_video", [u for u in videos if not parece_video(u)], [u for u in audios if parece_video(u)])
    achados = extract_streams('<audio src="https://www.colinasfm.com.br/video/sound.mp4"></audio> '
                              '<video src="https://t6.al/1x5l.mp4"></video> https://stm.radiox.com.br:8000/live')
    if achados != ["https://stm.radiox.com.br:8000/live"]:
        bad += 1; print("FALHOU: vídeo não pode sair como stream do HTML", achados)
    async with aiohttp.ClientSession() as s:
        r = await Checker(s).check("https://v.adsrvr.org/dx2n68l/ntvhf5uu_1_52.mp4")
    if r.ok or "vídeo" not in r.reason:
        bad += 1; print("FALHOU: checker deve recusar vídeo/anúncio", r)
    # o navegador "tocou" a propaganda do site: não vale como prova
    f = finder.Finder.__new__(finder.Finder)
    f.rede = set()
    f.c = _Chk(set())
    ad = "https://rr3---sn-o097znzd.c.2mdn.net/videoplayback/id/9f7b/file/file.mp4"
    if await f._escolhe({"stream": "http://morto:8000/live"}, "https://radiox.com.br/", [(ad, "")], frozenset([ad])):
        bad += 1; print("FALHOU: vídeo que tocou no navegador não pode virar stream")
    # certificado https inválido / porta que não fala https: testa o MESMO endereço em http
    f.c = _Chk({"http://audio01.viaflux.com:5499/live", "http://59e4b6c1beddc.streamlock.net/c/c/playlist.m3u8"})
    r = await f.from_variants({"stream": "https://audio01.viaflux.com:5499/live", "post_candidates": [],
                               "reason": "sem conexão (SSLError)"})
    r2 = await f.from_variants({"stream": "https://59e4b6c1beddc.streamlock.net:443/c/c/playlist.m3u8",
                                "post_candidates": [], "reason": "certificado SSL inválido"})
    print("https com defeito -> http:", r and r["url"], "|", r2 and r2["url"])
    if not r or r["url"] != "http://audio01.viaflux.com:5499/live" or not r["source"].startswith("variação") \
            or not r2 or r2["url"] != "http://59e4b6c1beddc.streamlock.net/c/c/playlist.m3u8":
        bad += 1; print("FALHOU https com certificado com defeito -> mesmo endereço em http", r, r2)
    # outro motivo (404, recusado) ou rádio que precisa de https: não desce para http
    if await f.from_variants({"stream": "https://audio01.viaflux.com:5499/live", "post_candidates": [],
                              "reason": "sem conexão (ConnectionRefusedError)"}) or \
            await f.from_variants({"stream": "https://audio01.viaflux.com:5499/live", "post_candidates": [],
                                   "reason": "certificado SSL inválido", "_need_https": True}):
        bad += 1; print("FALHOU: http só quando o problema é o certificado e a rádio aceita http")

asyncio.run(_video_e_ssl())

# ----- regra nova (2026-11-25): "radio.co" (provedor) não casa com o site "…radio.com.br" da emissora
from monitor.extract import extract_sites as _es, extract_streams as _xs, stream_score as _ss
_post = ('<a href="https://www.tuaradio.com.br/Sarandi/">site</a> <a href="https://cacapavaradio.com.br/">site</a> '
         'https://play.radio.br:8089/sarandi/sarandi/playlist.m3u8')
if _es(_post) != ["https://www.tuaradio.com.br/", "https://cacapavaradio.com.br/"] or \
        _xs(_post) != ["https://play.radio.br:8089/sarandi/sarandi/playlist.m3u8"]:
    bad += 1; print("FALHOU: site '…radio.com.br' tem de ser site, não stream", _es(_post), _xs(_post))
for _u in ("https://minharadio.radio.co/live", "https://streaming.radio.co/s1234/listen",
           "https://shout25.crossradio.com.br:18202/1", "https://stream.zeno.fm/abc12345"):
    if not _ss(_u):
        bad += 1; print("FALHOU: stream de provedor conhecido deixou de valer", _u)

# ----- regra nova (2026-11-25): AzuraCast anuncia a porta direta (host:8040/fm) e o post usa o proxy /radio/8040/am
async def _azuracast_porta():
    global bad
    f = finder.Finder.__new__(finder.Finder)
    f._listas = {"https://cast.y.radio.br": [("https://cast.y.radio.br:8040/fm", "a"), ("https://cast.y.radio.br:8020/radio", "b")]}
    f.c = _Chk({"https://cast.y.radio.br/radio/8040/fm"})
    r = await f.from_mesma_conta({"stream": "https://cast.y.radio.br/radio/8040/am", "reason": "HTTP 404"})
    if not r or r["url"] != "https://cast.y.radio.br/radio/8040/fm":
        bad += 1; print("FALHOU AzuraCast: ponto novo na mesma porta", r)
    # porta que não está na lista (emissora removida do servidor): nada
    if await f.from_mesma_conta({"stream": "https://cast.y.radio.br/radio/8035/radio", "reason": "HTTP 404"}):
        bad += 1; print("FALHOU AzuraCast: porta de outra emissora não pode ser usada")

asyncio.run(_azuracast_porta())


# ----- regra nova (2026-12-19): AzuraCast /listen/APELIDO/ponto com 404 -> ponto atual da MESMA emissora (apelido)
async def _azuracast_apelido():
    global bad
    f = finder.Finder.__new__(finder.Finder)
    base = "https://station.azr.com.br"
    f._listas = {base: [(base + "/listen/radio_campinas_sp/radio.mp3", "campinas"),
                        (base + "/listen/radio_campinas_sp/radio.aac", "campinas"),
                        (base + "/listen/radio_sorocaba_sp/radio.mp3", "sorocaba")]}
    f.c = _Chk({base + "/listen/radio_campinas_sp/radio.mp3", base + "/listen/radio_sorocaba_sp/radio.mp3"})
    r = await f.from_mesma_conta({"stream": base + "/listen/radio_campinas_sp/campinassp", "reason": "HTTP 404"})
    if not r or r["url"] != base + "/listen/radio_campinas_sp/radio.mp3" or r["confidence"] != "high":
        bad += 1; print("FALHOU AzuraCast: ponto novo da mesma emissora (apelido)", r)
    if F._conta(base + "/listen/radio_campinas_sp/x") != ("station.azr.com.br", "listen", "radio_campinas_sp"):
        bad += 1; print("FALHOU chave da conta AzuraCast /listen/")
    # emissora removida do servidor: nunca troca pela de outra cidade do mesmo servidor
    if await f.from_mesma_conta({"stream": base + "/listen/radio_jundiai_sp/jundiai", "reason": "HTTP 404"}):
        bad += 1; print("FALHOU AzuraCast: apelido de outra emissora não pode ser usado")
    # apelido que só começa igual (radio_campinas_sp2) não é a mesma emissora
    f._listas = {base: [(base + "/listen/radio_campinas_sp2/radio.mp3", "x")]}
    f.c = _Chk({base + "/listen/radio_campinas_sp2/radio.mp3"})
    if await f.from_mesma_conta({"stream": base + "/listen/radio_campinas_sp/campinassp", "reason": "HTTP 404"}):
        bad += 1; print("FALHOU AzuraCast: apelido parecido não é a mesma emissora")

asyncio.run(_azuracast_apelido())
# ----- regra nova (2026-11-25): play.radio.br migrou para painel.sintonizar.tv.br com o mesmo nome de ponto
if "https://painel.sintonizar.tv.br/stream/cacique" not in finder.variants("https://play.radio.br:8089/cacique/cacique/playlist.m3u8") \
        or "https://painel.sintonizar.tv.br/stream/Solaris97" not in finder.variants("https://stream1.play.radio.br:8089/Solaris97/Solaris97/icecast.audio"):
    bad += 1; print("FALHOU play.radio.br -> sintonizar")
if any("sintonizar" in x for x in finder.variants("https://play.radio.br:8089/Redesul/RSCultura/playlist.m3u8")
       + finder.variants("https://play.radio.br:8089/live/live/playlist.m3u8")
       + finder.variants("https://outro.com.br:8089/cacique/cacique/playlist.m3u8")):
    bad += 1; print("FALHOU: sintonizar só com nome próprio igual nos dois pedaços e só para play.radio.br")
# ----- regra nova (2026-11-25): link para OUTRO post do Radiocol nunca é o player desta rádio
from monitor.extract import extract_player_links as _epl
from monitor import run as _run
_base = "https://www.radiocol.com.br/2015/01/ouvir-radio-sucesso-fm-899-de-sao-luis.html"
_html = ('<a href="https://www.radiocol.com.br/2020/02/ouvir-super-radio-boa-vontade-am-1210-brasilia-df-ao-vivo.html">'
         'Ouvir a Super Rádio Boa Vontade</a> <a href="/2014/05/ouvir-radio-pelotense-am-620-de-pelotas.html">Ouça</a> '
         '<a href="https://radiosaovivo.radiocol.com.br/2019/01/sucesso.html">Clique aqui para ouvir</a>')
if _epl(_html, _base) != ["https://radiosaovivo.radiocol.com.br/2019/01/sucesso.html"]:
    bad += 1; print("FALHOU: post vizinho do blog virou player", _epl(_html, _base))
_r = {"url": _base, "popup": "https://www.radiocol.com.br/2020/02/x.html", "popup_streams": ["https://8802.b.com.br/stream"],
      "post_stream": "https://8802.b.com.br/stream", "stream": "https://8802.b.com.br/stream", "source": "post",
      "editado_em": "2026-11-20"}
_run.corrigir_popup_de_outro_post(_r, None)
if _r.get("stream") or _r.get("post_stream") or _r.get("popup") or _run.protegido(_r):
    bad += 1; print("FALHOU: áudio vindo do post vizinho tem de sair", _r)
_r = {"url": _base, "popup": "https://www.radiocol.com.br/2020/02/x.html", "post_stream": "https://8802.b.com.br/stream",
      "stream": "https://s03.t.com:7582/stream", "source": "tudoradio: Rádio X (Cidade/UF, 89.9 FM) — conferem"}
_run.corrigir_popup_de_outro_post(_r, None)
if _r.get("stream") != "https://s03.t.com:7582/stream" or _r.get("post_stream"):
    bad += 1; print("FALHOU: áudio com prova própria (diretório) fica", _r)
_r = {"url": _base, "popup": "https://www.radiocol.com.br/2020/02/x.html", "post_stream": "https://8802.b.com.br/stream",
      "stream": "https://8802.b.com.br/stream", "source": "post"}
_run.corrigir_popup_de_outro_post(_r, "https://novo.link.com.br:8000/live")
if _r.get("post_stream") != "https://8802.b.com.br/stream" or _r.get("popup"):
    bad += 1; print("FALHOU: com link próprio no post, o fluxo normal (edição do dono) decide", _r)
# ----- regra nova (2026-11-26): KSHost -> Brascast (mesmo servidor htsNN, mesma porta) e Fábrica Host -> Wisestream
_v = finder.variants("http://hts02.kshost.com.br:8842/live")
if "https://hts02.brascast.com:8842/live" not in _v or \
        "https://hts06.brascast.com:10482/live" not in finder.variants("https://app.kshost.com.br/player-ssl/hts06/10482"):
    bad += 1; print("FALHOU htsNN.kshost -> htsNN.brascast", _v)
if any("brascast" in x for x in finder.variants("https://ice01.kshost.com.br:8000/live")
       + finder.variants("https://hts02.kshost.com.br/live") + finder.variants("https://hts02.outro.com.br:8842/live")):
    bad += 1; print("FALHOU: brascast só para htsNN.kshost com porta própria")
if "https://play.wisestream.io/maximafmpr" not in finder.variants("https://ice.fabricahost.com.br/maximafmpr"):
    bad += 1; print("FALHOU ice.fabricahost -> play.wisestream.io")
if any("wisestream" in x for x in finder.variants("https://ice.fabricahost.com.br/live")
       + finder.variants("https://ice.fabricahost.com.br/radio/abc") + finder.variants("https://outro.com.br/maximafmpr")):
    bad += 1; print("FALHOU: wisestream só com nome próprio no ice.fabricahost")
# ----- regra nova (2026-12-25): Brasil Stream NNNN/stream <-> NNNN/mp3 (mesma conta = mesmo subdomínio)
if "https://9437.brasilstream.com.br/mp3" not in finder.variants("https://9437.brasilstream.com.br/stream") \
        or "https://9105.brasilstream.com.br/stream" not in finder.variants("https://9105.brasilstream.com.br/mp3") \
        or "https://8214.brasilstream.com.br/mp3" not in finder.variants("https://8214.brasilstream.com.br/stream?rand=SEp0t"):
    bad += 1; print("FALHOU brasilstream /stream <-> /mp3")
if any(finder.urlsplit(x).hostname != "9437.brasilstream.com.br" for x in finder.variants("https://9437.brasilstream.com.br/stream")) \
        or any(x.endswith("/mp3") for x in finder.variants("https://hls.brasilstream.com.br/live/utv/utv/index.m3u8")
               + finder.variants("https://princesa2.brasilstream.com.br/hls/princesa2/index.m3u8")
               + finder.variants("https://9437.brasilstream.com.br/outra")):
    bad += 1; print("FALHOU: brasilstream /mp3 só no mesmo subdomínio numérico e nos pontos /stream e /mp3")
# ----- regra nova (2026-12-07): Fábrica Host ice <-> ice-br/play com o MESMO nome de ponto
if "https://ice-br.fabricahost.com.br/play/sucessocanapolis" not in finder.variants("https://ice.fabricahost.com.br/sucessocanapolis") \
        or "https://ice.fabricahost.com.br/radioviolafoz" not in finder.variants("https://ice-br.fabricahost.com.br/play/radioviolafoz"):
    bad += 1; print("FALHOU ice.fabricahost <-> ice-br.fabricahost/play")
if any("ice-br" in x for x in finder.variants("https://ice.fabricahost.com.br/live")) or \
        any("ice.fabricahost.com.br/" in x for x in finder.variants("https://ice-br.fabricahost.com.br/play/radio")
            + finder.variants("https://ice-br.fabricahost.com.br/outro/radiox")):
    bad += 1; print("FALHOU: ice <-> ice-br só com nome próprio e no caminho /play/NOME")


async def _kshost_porta():
    global bad
    f = finder.Finder.__new__(finder.Finder)
    f.c = _Chk({"https://hts07.brascast.com:13492/live"})
    r = await f.from_kshost_porta({"stream": "https://player-ssl.kshost.com.br:13492/live.aac"})
    if not r or r["url"] != "https://hts07.brascast.com:13492/live":
        bad += 1; print("FALHOU player-ssl.kshost -> servidor brascast com a mesma porta", r)
    # dois servidores tocando na mesma porta: dúvida, não troca
    f.c = _Chk({"https://hts07.brascast.com:13492/live", "https://hts03.brascast.com:13492/stream"})
    if await f.from_kshost_porta({"stream": "https://player-ssl.kshost.com.br:13492/live"}):
        bad += 1; print("FALHOU: dois servidores na mesma porta não pode trocar")
    f.c = _Chk({"https://hts07.brascast.com:13492/live"})
    if await f.from_kshost_porta({"stream": "https://player-br.outro.com.br:13492/live"}):
        bad += 1; print("FALHOU: só o proxy player-ssl.kshost")
    # regra nova (2026-12-11): frentes SSL por porta da HD Rádios (ssl -> svNN) e StreamProArte (ssl -> stmN)
    f.c = _Chk({"https://sv12.hdradios.net:7040/stream"})
    r = await f.from_kshost_porta({"stream": "https://ssl.hdradios.net:7040/"})
    if not r or r["url"] != "https://sv12.hdradios.net:7040/stream" or "HD Rádios" not in r["source"]:
        bad += 1; print("FALHOU ssl.hdradios -> svNN.hdradios com a mesma porta", r)
    f.c = _Chk({"https://stm2.streamproarte.com.br:7374/stream"})
    r = await f.from_kshost_porta({"stream": "https://ssl.streamproarte.com.br:7374/stream"})
    if not r or r["url"] != "https://stm2.streamproarte.com.br:7374/stream":
        bad += 1; print("FALHOU ssl.streamproarte -> stmN com a mesma porta", r)
    # dois servidores na mesma porta: dúvida, não troca
    f.c = _Chk({"https://sv12.hdradios.net:7040/stream", "https://sv14.hdradios.net:7040/live"})
    if await f.from_kshost_porta({"stream": "https://ssl.hdradios.net:7040/"}):
        bad += 1; print("FALHOU: hdradios com dois servidores tocando na mesma porta não pode trocar")
    # ponto com nome próprio, sem porta própria ou outro host: não entra
    f.c = _Chk({"https://sv12.hdradios.net:7040/radiox", "https://sv12.hdradios.net:7040/stream"})
    for u in ("https://ssl.hdradios.net:7040/radiox", "https://ssl.hdradios.net/stream",
              "https://sv12.hdradios.net:7040/live", "https://player.hdradios.net/proxy/7040/stream"):
        if await f.from_kshost_porta({"stream": u}) or finder.frente_ssl(u):
            bad += 1; print("FALHOU: frente SSL só com ssl.hdradios:PORTA e ponto genérico", u)
    # quem só esgota o tempo (bloqueio fora do Brasil) também tenta a frente SSL (servidor é outro host)
    f.c = _Chk({"https://sv13.hdradios.net:7596/stream"})
    r = await f.from_variants({"stream": "https://ssl.hdradios.net:7596/;", "_so_outro_host": True,
                               "_need_https": True})
    if not r or r["url"] != "https://sv13.hdradios.net:7596/stream":
        bad += 1; print("FALHOU: bloqueio por tempo esgotado deve testar a frente SSL", r)
    # regra nova (2026-12-24): frente "por caminho" do Painel Vox (player.painelvox.com/player-ssl/PORTA/;)
    # -> a MESMA porta no servidor stmN.painelvox.com (Difusora Bagé 8052 -> stm8:8052)
    f.c = _Chk({"https://stm8.painelvox.com:8052/stream"})
    r = await f.from_variants({"stream": "https://player.painelvox.com/player-ssl/8052/;", "_so_outro_host": True,
                               "_need_https": True, "reason": "tempo esgotado"})
    if not r or r["url"] != "https://stm8.painelvox.com:8052/stream" or "Painel Vox" not in r["source"]:
        bad += 1; print("FALHOU player.painelvox/player-ssl/PORTA -> stmN.painelvox:PORTA", r)
    f.c = _Chk({"https://stm8.painelvox.com:8052/stream", "https://stm7.painelvox.com:8052/live"})
    if await f.from_kshost_porta({"stream": "https://player.painelvox.com/player-ssl/8052/;"}):
        bad += 1; print("FALHOU: Painel Vox com dois servidores tocando na mesma porta não pode trocar")
    for u in ("https://player.painelvox.com/player-ssl/8052/radiox", "https://player.painelvox.com/proxy/8052/;",
              "https://player.outro.com/player-ssl/8052/;", "https://player.painelvox.com/player-ssl/8052/;?id=radiox"):
        if finder.frente_ssl(u):
            bad += 1; print("FALHOU: frente Painel Vox só com /player-ssl/PORTA e ponto genérico", u)

asyncio.run(_kshost_porta())


# ----- regra nova (2026-12-22): Brlogic servidorNN <-> servidorNN-K com a MESMA porta (mesmo servidor NN)
async def _brlogic_porta():
    global bad
    _i = finder.brlogic_irmaos("https://servidor34.brlogic.com:7014/live")
    if "https://servidor34-5.brlogic.com:7014/live" not in _i or len(_i) != 5 \
            or "https://servidor34.brlogic.com:7014/live" in _i:
        bad += 1; print("FALHOU brlogic_irmaos servidor34 -> 34-1..34-5", _i)
    _i = finder.brlogic_irmaos("https://servidor28-1.brlogic.com:8028/live")
    if "https://servidor28.brlogic.com:8028/live" not in _i or any("28-1." in x for x in _i):
        bad += 1; print("FALHOU brlogic_irmaos servidor28-1 -> 28 e 28-K", _i)
    # nunca outro número de servidor, nem sem porta própria, nem outro provedor
    if any("servidor35" in x or "servidor3." in x for x in finder.brlogic_irmaos("https://servidor34.brlogic.com:7014/live")) \
            or finder.brlogic_irmaos("https://servidor34.brlogic.com/live") \
            or finder.brlogic_irmaos("https://servidor34.outro.com:7014/live") \
            or finder.brlogic_irmaos("https://play.brlogic.co/radio/238c5d72358a4355"):
        bad += 1; print("FALHOU: brlogic_irmaos só no mesmo servidor NN com porta própria")
    f = finder.Finder.__new__(finder.Finder)
    f.c = _Chk({"https://servidor34-5.brlogic.com:7014/live"})
    r = await f.from_brlogic_porta({"stream": "https://servidor34.brlogic.com:7014/live", "reason": "HTTP 404"})
    if not r or r["url"] != "https://servidor34-5.brlogic.com:7014/live" or r["confidence"] != "high":
        bad += 1; print("FALHOU brlogic servidor34:7014 -> servidor34-5:7014", r)
    # dois nomes tocando na mesma porta: dúvida, não troca
    f.c = _Chk({"https://servidor34-5.brlogic.com:7014/live", "https://servidor34-2.brlogic.com:7014/live"})
    if await f.from_brlogic_porta({"stream": "https://servidor34.brlogic.com:7014/live"}):
        bad += 1; print("FALHOU: brlogic com dois nomes tocando na mesma porta não pode trocar")
    # a mesma porta em OUTRO servidor (servidor35) não conta
    f.c = _Chk({"https://servidor35.brlogic.com:7014/live"})
    if await f.from_brlogic_porta({"stream": "https://servidor34.brlogic.com:7014/live"}):
        bad += 1; print("FALHOU: brlogic não pode ir para outro servidor NN")
    # entra pela busca de variações (from_variants)
    f.c = _Chk({"https://servidor40-2.brlogic.com:7008/live"})
    f._listas = {}
    r = await f.from_variants({"stream": "https://servidor40-5.brlogic.com:7008/live",
                               "reason": "sem conexão (ConnectionRefusedError)", "post_candidates": []})
    if not r or r["url"] != "https://servidor40-2.brlogic.com:7008/live":
        bad += 1; print("FALHOU: from_variants deve achar a porta em outro nome do servidor Brlogic", r)

asyncio.run(_brlogic_porta())

# ----- regra nova (2026-11-28): achado de confiança alta que só não foi aplicado porque a cota de "conferir no
# Radiocol" acabou fica PENDENTE e volta na frente da fila no dia seguinte (antes esperava 7 dias como sugestão)
_sg = lambda fonte, score=0.95, url="https://novo.com.br:8000/live": {"url": url, "source": fonte, "score": score}
_casos = [
    ({"status": "off", "suggestion": _sg("tudoradio: Rádio X (Cidade/UF, 89.9 FM) — cidade, UF e frequência conferem")}, True),
    ({"status": "off", "suggestion": _sg("site oficial (radiox.com.br)", 0.9)}, True),
    ({"status": "off", "suggestion": _sg("Radio Browser: X FM — estado, cidade e frequência conferem", 0.9)}, True),
    ({"status": "off", "suggestion": _sg("Radio Browser: X FM (estado, cidade ou frequência não conferem)", 0.59)}, False),
    ({"status": "off", "suggestion": _sg("site oficial (radiox.com.br)", 0.65)}, False),           # incerto
    ({"status": "off", "editado_em": "2026-11-20", "suggestion": _sg("site oficial (radiox.com.br)", 0.9)}, False),
    ({"status": "off", "source": "manual", "suggestion": _sg("site oficial (radiox.com.br)", 0.9)}, False),
    ({"status": "ok", "suggestion": _sg("site oficial (radiox.com.br)", 0.9)}, False),
    ({"status": "off", "encerrada": True, "suggestion": _sg("site oficial (radiox.com.br)", 0.9)}, False),
    ({"status": "off", "suggestion": _sg("site oficial (radiox.com.br) — não aplicado (só site oficial)", 0.9)}, False),
]
for _rec, _esperado in _casos:
    if _run.marcar_pendente_antiga(_rec) != _esperado or _run.pendente_conferir(_rec) != _esperado:
        bad += 1; print("FALHOU pendente de conferência (migração)", _esperado, _rec)
if _run.pendente_conferir({"status": "off"}) or _run.pendente_conferir({"suggestion": None}):
    bad += 1; print("FALHOU: sem sugestão não é pendente")
# ----- regras novas (2026-12-01): EBC no próprio servidor; status do Shoutcast -> stream; vídeo do X/Twitter
v = finder.variants("https://radionacionalamazonia-stream.ebc.com.br/ebc/adionacionalamazonia/playlist.m3u8")
if v[:2] != ["https://radionacionalamazonia-stream.ebc.com.br/ebc/radionacionalamazonia/playlist.m3u8",
             "https://radionacionalamazonia-stream.ebc.com.br/index.m3u8"]:
    bad += 1; print("FALHOU EBC: caminho certo no MESMO servidor da emissora", v)
if any("ebc.com.br" in x and "radionacionalamazonia-stream" not in x for x in v) \
        or "https://radiomecfm-stream.ebc.com.br/ebc/radiomecfm/playlist.m3u8" in \
        finder.variants("https://radiomecfm-stream.ebc.com.br/ebc/radiomecfm/playlist.m3u8") \
        or any("ebc" in x for x in finder.variants("https://radio2.lflr.com.br/ebc-live/radio-nacional-fm/playlist.m3u8")):
    bad += 1; print("FALHOU EBC: nunca outro servidor/praça, nem o próprio endereço")
v = finder.variants("https://ssl.srvstm.com:7694/currentsong?sid=1")
if "https://ssl.srvstm.com:7694/stream/1/" not in v or "https://ssl.srvstm.com:7694/;" not in v:
    bad += 1; print("FALHOU Shoutcast: página de status -> stream na mesma porta", v)
v = finder.variants("http://s.x.com.br:8010/played.html?sid=2")
if "http://s.x.com.br:8010/stream/2/" not in v or any(x.endswith(("/;", "/stream")) for x in v):
    bad += 1; print("FALHOU Shoutcast: sid 2 só vira /stream/2/", v)
if any("/stream/1/" in x for x in finder.variants("https://site.com.br/currentsong")):
    bad += 1; print("FALHOU Shoutcast: sem porta própria (servidor compartilhado) não vira stream")
from monitor.extract import parece_video as _pv  # noqa: E402
if not _pv("https://video.twimg.com/amplify_video/2124933532061413376/pl/GvZ45vdGMta_UsTN.m3u8?v=061") \
        or _pv("https://stream.twimgradio.com.br/live"):
    bad += 1; print("FALHOU: vídeo do X/Twitter (video.twimg.com) não é áudio de rádio")
# ----- regras novas (2026-12-02): ponto composto genérico na porta própria; link do relatório no e-mail
v = finder.variants("https://stm30.xcast.com.br:9762/stream/;stream/1")
if not {"https://stm30.xcast.com.br:9762/;", "https://stm30.xcast.com.br:9762/stream",
        "https://stm30.xcast.com.br:9762/;stream/1"} <= set(v):
    bad += 1; print("FALHOU ponto composto (/stream/;stream/1) -> pontos padrão da mesma porta", v)
if any(x.endswith(("/;", "/stream", "/live")) for x in finder.variants("https://host.com.br/stream/;stream/1")
       + finder.variants("https://s.x.com.br:8010/stream/2/") + finder.variants("https://s.x.com.br:8010/radiox/;stream/1")
       + finder.variants("https://s.x.com.br:8010/stream/;radiosu.aac")):
    bad += 1; print("FALHOU: ponto composto só em porta própria, sid 1 e pedaços genéricos")
from monitor.config import _report_url  # noqa: E402
if _report_url("https://github.com/collemes/radiocol-monitor/relatorio.html") != \
        "https://collemes.github.io/radiocol-monitor/relatorio.html" \
        or _report_url("https://github.com/a/b/blob/main/docs/relatorio.html") != "https://github.com/a/b/blob/main/docs/relatorio.html" \
        or _report_url("") != "":
    bad += 1; print("FALHOU link do relatório (github.com -> github.io)")
# ----- regras novas (2026-12-03): localhost/rede interna nunca é stream; reconferência no fim da execução
from monitor import config as _cfg  # noqa: E402
from monitor.extract import endereco_local as _el, parece_stream as _ps  # noqa: E402
if not all(_el(u) for u in ("http://localhost:4502/bin/searchTerms/?searchInput=", "http://127.0.0.1:8000/;",
                            "http://192.168.0.10:8000/stream", "http://10.1.2.3/live", "http://172.20.0.5:8080/",
                            "http://radio.local:8000/")) \
        or any(_el(u) for u in ("http://192.163.193.115:6032/;", "http://172.32.1.1/live", "https://s.localhostfm.com.br/x",
                                "http://45.43.200.106:27714/;")):
    bad += 1; print("FALHOU endereço local / rede interna")
_site_antigo = _cfg.SITE_URL
_cfg.SITE_URL = "https://www.radiocol.com.br"
if _ps("http://localhost:4502/bin/searchTerms/?searchInput=") or not _ps("http://192.163.193.115:6032/;"):
    bad += 1; print("FALHOU: localhost não é stream no site de verdade (e IP público continua valendo)")
_r = {"stream": "http://localhost:4502/bin/searchTerms/?searchInput=", "post_stream": None,
      "source": "player do site novadutra.com.br (não testável daqui) [navegador]"}
if not _run.robo_gravou_endereco_invalido(_r) \
        or _run.robo_gravou_endereco_invalido(dict(_r, editado_em="2026-12-01")) \
        or _run.robo_gravou_endereco_invalido(dict(_r, source="manual")) \
        or _run.robo_gravou_endereco_invalido({"stream": "https://ssl.srvstm.com:7694/currentsong?sid=1",
                                               "post_stream": "https://ssl.srvstm.com:7694/currentsong?sid=1",
                                               "source": "post"}) \
        or _run.robo_gravou_endereco_invalido({"stream": "https://s.x.com.br/live", "post_stream": None, "source": "x"}):
    bad += 1; print("FALHOU: só endereço inválido gravado pelo ROBÔ volta ao link do post (manual/editado/post nunca)")
_cfg.SITE_URL = _site_antigo

_h = "2026-12-03"
_base = {"status": "off", "stream": "https://8905.brasilstream.com.br/stream", "fail_count": 1,
         "last_ok": "2026-12-02", "reason": "HTTP 404"}
_ok = [_run.precisa_reconferir(dict(_base, reason=x), _h)
       for x in ("HTTP 404", "HTTP 503", "sem conexão (ConnectionRefusedError)", "tempo esgotado")]
_nao = [_run.precisa_reconferir(x, _h) for x in (
    dict(_base, reason="HTTP 410"), dict(_base, reason="não é áudio (text/plain)"),
    dict(_base, fail_count=3), dict(_base, fail_count=0), dict(_base, last_ok=None), dict(_base, last_ok="2026-11-20"),
    dict(_base, status="bloqueio"), dict(_base, reason="não tocou para ouvintes no Brasil (último erro 02/12)"))]
if not all(_ok) or any(_nao):
    bad += 1; print("FALHOU: quem reconferir no fim da execução", _ok, _nao)


async def _reconf():
    global bad

    class _C:
        def __init__(self):
            self.cache = {"https://a/stream": "velho"}

        async def check(self, u):
            return type("R", (), {"ok": u == "https://a/stream", "reason": "ok"})()
    a = dict(_base, stream="https://a/stream")
    b = dict(_base, stream="https://b/stream")
    c = dict(_base, stream="https://c/stream", fail_count=5)       # já confirmado: não entra
    n = await _run.reconferir_quedas(_C(), [a, b, c], _h, desde=None)
    if n != 1 or a["status"] != "ok" or a["fail_count"] != 0 or a["last_ok"] != _h or "reconferência" not in a["reason"] \
            or b["status"] != "off" or b["fail_count"] != 1 or c["status"] != "off" or a["stream"] != "https://a/stream":
        bad += 1; print("FALHOU reconferência no fim da execução", a, b, c)

asyncio.run(_reconf())
# ----- regras novas (2026-12-04): Novo Tempo no CDN novo e firewall que rejeita estrangeiro (OSError)
v = finder.variants("http://stream.novotempo.com/radio/rntCampinasSP/playlist.m3u8")
if "https://streamradio.novotempo.com/CDN-RADIO-PT/smil:rntCampinasSP.smil/playlist.m3u8" not in v \
        or any("rntRioRJ" in x for x in v):
    bad += 1; print("FALHOU Novo Tempo stream.novotempo.com -> streamradio (mesma praça)", v)
if any("streamradio.novotempo" in x for x in finder.variants("http://outro.com/radio/rntCampinasSP/playlist.m3u8")):
    bad += 1; print("FALHOU: regra Novo Tempo não vale para outro servidor")
_pb = _run.parece_bloqueio_estrangeiro
_r = {"stream": "http://69.30.202.98:7192/live;stream.mp3", "last_ok": None}
_casos = [
    (_pb(_r, "sem conexão (OSError)", {}, {}), True),                       # rede inacessível, nunca tocou
    (_pb(dict(_r, last_ok="2026-12-01"), "sem conexão (OSError)", {}, {}), False),   # já tocou para o robô: caiu
    (_pb(_r, "sem conexão (OSError)", {"69.30.202.98": 2}, {}), False),     # outras rádios do servidor tocam
    (_pb(_r, "sem conexão (gaierror)", {}, {}), False),                     # domínio sem DNS: fora do ar
    (_pb(_r, "sem conexão (ConnectionRefusedError)", {}, {"69.30.202.98": 1}), False),
    (_pb(_r, "tempo esgotado", {}, {}), True),
    (_pb(dict(_r, last_ok="2026-12-01"), "HTTP 403", {}, {}), True),
]
if [a for a, _ in _casos] != [b for _, b in _casos]:
    bad += 1; print("FALHOU bloqueio estrangeiro (OSError)", _casos)

# ----- regras novas (2026-12-05): Novo Tempo em stream.live, UPX sh -> sc1s, bloqueio por tempo esgotado
v = finder.variants("https://stream.live.novotempo.com/radio/smil:rntBelemPA.smil/playlist.m3u8")
v2 = finder.variants("https://stream.live.novotempo.com/radio/smil:radionovotempo.smil/chunklist_b96000_slpor.m3u8")
if "https://streamradio.novotempo.com/CDN-RADIO-PT/smil:rntBelemPA.smil/playlist.m3u8" not in v \
        or any("rntRioRJ" in x or "radionovotempo" in x for x in v) \
        or "https://streamradio.novotempo.com/CDN-RADIO-PT/smil:radionovotempo.smil/playlist.m3u8" not in v2:
    bad += 1; print("FALHOU Novo Tempo stream.live.novotempo.com -> streamradio (mesmo nome)", v, v2)
if any("streamradio.novotempo" in x for x in finder.variants("https://outro.com/radio/smil:rntBelemPA.smil/playlist.m3u8")):
    bad += 1; print("FALHOU: regra Novo Tempo (stream.live) não vale para outro servidor")
if "https://sc1s.cdn.upx.com:8246/stream" not in finder.variants("http://sh.upx.com.br:8246/stream") \
        or "https://sc1s.cdn.upx.com:8022/stream" not in finder.variants("http://sh.upx.com.br:8022/;stream.mp3"):
    bad += 1; print("FALHOU UPX sh.upx.com.br:PORTA -> sc1s.cdn.upx.com:PORTA")
if any("cdn.upx.com" in x for x in finder.variants("http://sh.upx.com.br/proxy/fd7e?mp=/;stream.mp3")
       + finder.variants("http://sh2.upx.com.br:8246/stream") + finder.variants("http://sh.outro.com.br:8246/stream")):
    bad += 1; print("FALHOU: UPX só sh.upx.com.br com porta própria")
if finder.variacoes_em_outro_servidor("https://s.x.com.br:8000/stream") \
        or not finder.variacoes_em_outro_servidor("http://stream.novotempo.com/radio/rntCampinasSP/playlist.m3u8"):
    bad += 1; print("FALHOU variações em outro servidor")
_bl = {"status": "bloqueio", "reason": "servidor não responde ao robô (fora do Brasil) — tempo esgotado"}
if not _run.so_tempo_esgotado(_bl) or _run.so_tempo_esgotado(dict(_bl, reason="… — HTTP 403")) \
        or _run.so_tempo_esgotado(dict(_bl, status="off")):
    bad += 1; print("FALHOU so_tempo_esgotado")

# ----- regras novas (2026-12-06): XCast stmNN -> ssl, DG Rádios -> DG Host, CBN Amazônia -> stream2
v = finder.variants("https://stm1.xcast.com.br:8254/stream")
if "https://ssl.xcast.com.br:8254/stream" not in v \
        or "https://ssl.xcast.com.br:13164/stream" not in finder.variants("http://stm46.xcast.com.br:13164/;") \
        or "https://ssl.xcast.com.br:13164/;" not in finder.variants("http://stm46.xcast.com.br:13164/;"):
    bad += 1; print("FALHOU XCast stmNN.xcast.com.br:PORTA -> ssl.xcast.com.br:PORTA", v)
if any("ssl.xcast" in x for x in finder.variants("https://stm1.outro.com.br:8254/stream")
       + finder.variants("https://stm1.xcast.com.br/stream")
       + finder.variants("https://painel.xcast.com.br:8254/stream")):
    bad += 1; print("FALHOU: XCast só stmNN.xcast.com.br com porta própria")
if not any("ssl.xcast.com.br:9082" in x for x in finder.variants(
        "https://cdn.radioscast.com.br/bs/proxy/stream.php?ip=stm12.xcast.com.br&port=9082&mount=/stream")):
    bad += 1; print("FALHOU: XCast na origem do proxy de player")
if "https://stream03.dghost.com.br:8030/cancellaam" not in finder.variants(
            "https://live03.dgradios.com/station/8030/cancellaam"):
    bad += 1; print("FALHOU DG Rádios liveNN/station/PORTA/PONTO -> streamNN.dghost.com.br:PORTA/PONTO")
if any("dghost" in x for x in finder.variants("https://live03.outro.com/station/8030/cancellaam")
       + finder.variants("https://live03.dgradios.com/radio/8030/cancellaam")):
    bad += 1; print("FALHOU: regra DG Rádios só no proxy /station/ do dgradios")
v = finder.variants("https://stream.cbnamazonia.com/cbn/mao.m3u8")
if "https://stream2.cbnamazonia.com.br/cbn-mao" not in v or any("cbn-mcp" in x or "cbn-rbo" in x for x in v):
    bad += 1; print("FALHOU CBN Amazônia /cbn/PRACA.m3u8 -> stream2 …/cbn-PRACA (mesma praça)", v)
if any("stream2.cbnamazonia" in x for x in finder.variants("https://stream.outro.com/cbn/mao.m3u8")
       + finder.variants("https://stream.cbnamazonia.com/cbn/manaus/live.m3u8")):
    bad += 1; print("FALHOU: regra CBN Amazônia só no servidor antigo e com código de praça")
if not finder.variacoes_em_outro_servidor("https://stream.cbnamazonia.com/cbn/mcp.m3u8"):
    bad += 1; print("FALHOU: CBN Amazônia (tempo esgotado) precisa entrar no teste diário de migração")
if "https://cdn-radiomu1.ciclano.io/proxy/radiomu1/stream" not in finder.variants(
        "https://r15.ciclano.io/proxy/radiomu1/stream"):
    bad += 1; print("FALHOU Ciclano rNN.ciclano.io/proxy/NOME/stream -> cdn-NOME.ciclano.io (mesma conta)")
if any("cdn-" in x for x in finder.variants("https://r15.ciclano.io/proxy/stream/stream")
       + finder.variants("https://r15.outro.io/proxy/radiomu1/stream")
       + finder.variants("https://cdn-radiomu1.ciclano.io/proxy/radiomu1/stream")
       + finder.variants("https://r13.ciclano.io:8165/stream")):
    bad += 1; print("FALHOU: regra Ciclano só no proxy rNN com nome próprio")
if not finder.variacoes_em_outro_servidor("https://r17.ciclano.io/proxy/radiogau/stream"):
    bad += 1; print("FALHOU: Ciclano rNN -> cdn-NOME precisa contar como migração de servidor")


async def _so_outro_host():
    global bad
    testados = []

    class _C:
        async def check(self, u):
            testados.append(u)
            return type("R", (), {"ok": "streamradio" in u, "reason": "ok", "content_type": "", "url": u})()
    f = finder.Finder.__new__(finder.Finder)
    f.c = _C()
    rec = {"stream": "http://stream.novotempo.com/radio/rntCampinasSP/playlist.m3u8", "_so_outro_host": True,
           "reason": "servidor não responde ao robô (fora do Brasil) — tempo esgotado"}
    r = await f.from_variants(rec)
    if not r or "streamradio.novotempo.com" not in r["url"] or any("//stream.novotempo.com" in u for u in testados):
        bad += 1; print("FALHOU: bloqueio por tempo esgotado só testa variação em outro servidor", r, testados)
    testados.clear()
    r = await f.from_variants({"stream": "https://s.x.com.br:8000/stream", "_so_outro_host": True, "reason": "x"})
    if r or testados:
        bad += 1; print("FALHOU: sem variação em outro servidor não testa nada", r, testados)

asyncio.run(_so_outro_host())


async def _catalogo_provedor():
    """Servidor antigo sem DNS (audio8.cmaudioevideo.com) -> catálogo AzuraCast dos servidores novos do provedor."""
    global bad
    testados = []

    class _C:
        async def check(self, u):
            testados.append(u)
            return type("R", (), {"ok": True, "reason": "ok", "content_type": "", "url": u})()
    f = finder.Finder.__new__(finder.Finder)
    f.c = _C()
    catalogo = {
        "https://azura4.cmaudioevideo.com": [
            ("https://azura4.cmaudioevideo.com:8110/radio.mp3", finder.norm("Nossa Rádio 96,7 FM Caibi")),
            ("https://azura4.cmaudioevideo.com:8270/radio.mp3", finder.norm("Tropical FM 97,7 São Carlos")),
            ("https://azura4.cmaudioevideo.com:8280/radio.mp3", finder.norm("Nossa Rádio 104 FM São Carlos")),
            ("https://azura4.cmaudioevideo.com:8290/radio.mp3", finder.norm("Nossa Rádio 88,9 Irineópolis")),
        ],
        "https://azura5.cmaudioevideo.com": [
            ("https://azura5.cmaudioevideo.com:8010/radio.mp3", finder.norm("Nossa Rádio 88,9 Horizontina")),
        ],
    }

    async def _lista(url):
        b = url.split("/radio/")[0]
        return catalogo.get(b, [])
    f._lista_servidor = _lista
    base = {"reason": "sem conexão (gaierror)"}
    r = await f.from_catalogo_provedor(dict(base, stream="https://audio8.cmaudioevideo.com:10181/stream",
                                            loc=["Irineópolis", "sc"],
                                            title="Ouvir a Nossa Rádio FM 88,9 de Irineópolis SC Ao Vivo"))
    if not r or r["url"] != "https://azura4.cmaudioevideo.com:8290/radio.mp3" or r["confidence"] != "high":
        bad += 1; print("FALHOU catálogo do provedor: cidade e frequência -> aplica", r)
    # São Carlos tem duas emissoras no catálogo; o post sem frequência decimal (104 FM) só vira sugestão
    r = await f.from_catalogo_provedor(dict(base, stream="https://audio8.cmaudioevideo.com:10141/stream",
                                            loc=["São Carlos", "sc"],
                                            title="Ouvir a Nossa Rádio 104 FM de São Carlos SC Ao Vivo"))
    if not r or r["confidence"] == "high":
        bad += 1; print("FALHOU catálogo do provedor: só cidade (duas emissoras) não aplica sozinho", r)
    # cidade que não está no catálogo: nada (nunca outra praça)
    r = await f.from_catalogo_provedor(dict(base, stream="https://audio8.cmaudioevideo.com:10207/stream",
                                            loc=["Passos Maia", "sc"],
                                            title="Ouvir a Nossa Rádio FM 100,7 de Passos Maia SC Ao Vivo"))
    if r:
        bad += 1; print("FALHOU catálogo do provedor: cidade ausente não pode achar nada", r)
    # sem ser 'sem DNS' ou em outro provedor: não consulta
    testados.clear()
    r1 = await f.from_catalogo_provedor(dict(stream="https://audio8.cmaudioevideo.com:10181/stream", reason="HTTP 404",
                                             loc=["Irineópolis", "sc"], title="Nossa Rádio FM 88,9 de Irineópolis"))
    r2 = await f.from_catalogo_provedor(dict(base, stream="https://outro.com.br:10181/stream",
                                             loc=["Irineópolis", "sc"], title="Nossa Rádio FM 88,9 de Irineópolis"))
    if r1 or r2 or testados:
        bad += 1; print("FALHOU catálogo do provedor: só servidor sem DNS do provedor conhecido", r1, r2)

asyncio.run(_catalogo_provedor())

# ----- regra nova (2026-12-08): erro TLS com o código no motivo; renegociação legada (RFC 5746) testa de novo
async def _ssl_motivo_e_legado():
    global bad
    import ssl as _ssl
    import socket
    from types import SimpleNamespace
    from monitor.checker import Checker, precisa_ssl_legado, ssl_motivo

    def porta_livre():
        with socket.socket() as so:
            so.bind(("127.0.0.1", 0))
            return so.getsockname()[1]

    async def mp3(req):                      # transmissão ao vivo: sem tamanho fechado
        resp = web.StreamResponse(headers={"Content-Type": "audio/mpeg", "icy-name": "teste"})
        await resp.prepare(req)
        await resp.write(AUDIO)
        return resp
    app = web.Application()
    app.router.add_get("/live", mp3)
    run_ = web.AppRunner(app)
    await run_.setup()
    p_http, p_tls = porta_livre(), porta_livre()
    await web.TCPSite(run_, "127.0.0.1", p_http).start()
    sctx = _ssl.create_default_context(_ssl.Purpose.CLIENT_AUTH)
    sctx.load_cert_chain(CERT, KEY)
    await web.TCPSite(run_, "127.0.0.1", p_tls, ssl_context=sctx).start()
    try:
        async with aiohttp.ClientSession() as s:
            c = Checker(s)
            r1 = await c.check(f"https://127.0.0.1:{p_http}/live")        # porta que não fala https
            r2 = await c.check(f"https://localhost:{p_tls}/live")          # certificado de outro nome
            r3 = await c.check(f"https://127.0.0.1:{p_tls}/live")          # certificado bom: toca
    finally:
        await run_.cleanup()
    print("motivos TLS:", r1.reason, "|", r2.reason, "|", r3.reason)
    if r1.ok or not r1.reason.startswith("sem conexão (SSL") or ": " not in r1.reason or "Reset" in r1.reason:
        bad += 1; print("FALHOU: erro TLS deve trazer o código (sem conexão (SSLError: …))", r1)
    if r2.ok or not r2.reason.startswith("certificado SSL inválido (") or not r3.ok:
        bad += 1; print("FALHOU: certificado recusado deve trazer o motivo; certificado bom toca", r2, r3)
    # o motivo continua reconhecido pelas regras de "https com defeito -> http" e de queda passageira
    if not finder.SSL_FALHA_RE.search(r1.reason) or not finder.SSL_FALHA_RE.search(r2.reason) \
            or not run.QUEDA_PASSAGEIRA_RE.search(r1.reason):
        bad += 1; print("FALHOU: motivo novo do TLS deixou de casar com as regras antigas", r1.reason, r2.reason)
    e_leg = _ssl.SSLError(1, "unsafe legacy renegotiation disabled")
    e_leg.reason = "UNSAFE_LEGACY_RENEGOTIATION_DISABLED"
    e_ver = _ssl.SSLError(1, "wrong version number")
    e_ver.reason = "WRONG_VERSION_NUMBER"
    if not precisa_ssl_legado(e_leg) or precisa_ssl_legado(e_ver) or ssl_motivo(e_ver) != "WRONG_VERSION_NUMBER":
        bad += 1; print("FALHOU: só a renegociação legada repete o teste")

    # servidor sem renegociação segura: 1ª tentativa recusada pelo OpenSSL 3; repete UMA vez com o contexto legado
    chamadas = []

    class _Resp:
        status = 200
        headers = {"Content-Type": "audio/mpeg"}
        url = "https://velho.exemplo.com.br:8000/live"

        def __init__(self):
            self.content = SimpleNamespace(iter_chunked=self._chunks)

        async def _chunks(self, n):
            yield AUDIO

    class _CM:
        def __init__(self, kw):
            self.kw = kw

        async def __aenter__(self):
            chamadas.append(self.kw.get("ssl"))
            if self.kw.get("ssl") is True:
                raise aiohttp.ClientConnectorSSLError(
                    SimpleNamespace(host="velho.exemplo.com.br", port=8000, ssl=True), e_leg)
            return _Resp()

        async def __aexit__(self, *a):
            return False

    class _Sess:
        def get(self, url, **kw):
            return _CM(kw)
    c = Checker(_Sess())
    r = await c.check("https://velho.exemplo.com.br:8000/live")
    print("renegociação legada:", r.reason, [type(x).__name__ for x in chamadas])
    if not r.ok or len(chamadas) != 2 or not isinstance(chamadas[1], _ssl.SSLContext) \
            or chamadas[1].verify_mode != _ssl.CERT_REQUIRED:
        bad += 1; print("FALHOU: renegociação legada deve tocar na 2ª tentativa, com certificado verificado", r, chamadas)

    # servidor que só aceita cifras RSA (como o Chrome ainda aceita): SSLV3_ALERT_HANDSHAKE_FAILURE repete UMA vez com
    # as cifras de navegador, TLS 1.2+ e certificado verificado; se falhar de novo, continua fora do ar com o código
    from monitor.checker import _ctx_legado
    e_hs = _ssl.SSLError(1, "sslv3 alert handshake failure")
    e_hs.reason = "SSLV3_ALERT_HANDSHAKE_FAILURE"
    if not precisa_ssl_legado(e_hs):
        bad += 1; print("FALHOU: handshake failure deve repetir com cifras de navegador")
    cx = _ctx_legado()
    nomes = {x["name"] for x in cx.get_ciphers()}
    if "AES128-GCM-SHA256" not in nomes or cx.minimum_version < _ssl.TLSVersion.TLSv1_2 \
            or any("PSK" in n for n in nomes) or cx.verify_mode != _ssl.CERT_REQUIRED:
        bad += 1; print("FALHOU: contexto de navegador deve ter cifras RSA, TLS 1.2+, sem PSK e com certificado", nomes)
    chamadas2 = []

    class _CMhs(_CM):
        async def __aenter__(self):
            chamadas2.append(self.kw.get("ssl"))
            raise aiohttp.ClientConnectorSSLError(
                SimpleNamespace(host="rsa.exemplo.com.br", port=8443, ssl=True), e_hs)

    class _SessHs:
        def get(self, url, **kw):
            return _CMhs(kw)
    r = await Checker(_SessHs()).check("https://rsa.exemplo.com.br:8443/live")
    print("handshake failure persistente:", r.reason, len(chamadas2))
    if r.ok or len(chamadas2) != 2 or "SSLV3_ALERT_HANDSHAKE_FAILURE" not in r.reason:
        bad += 1; print("FALHOU: handshake failure: só 2 tentativas e motivo com o código", r, chamadas2)

asyncio.run(_ssl_motivo_e_legado())


# ----- regra nova (2026-12-10): servidor https sem o certificado intermediário ("unable to get local issuer
# certificate"): como o Chrome, o robô baixa o intermediário do AIA e testa de novo, verificando até a raiz.
async def _aia_intermediario():
    global bad
    import datetime as _dt
    import ssl as _ssl
    from cryptography import x509 as _x
    from cryptography.hazmat.primitives import hashes as _h, serialization as _se
    from cryptography.hazmat.primitives.asymmetric import ec as _ec
    from cryptography.x509.oid import NameOID as _N, AuthorityInformationAccessOID as _A
    from monitor.checker import Checker, aia_ca_issuers
    import ipaddress as _ip
    PA, PT = 8771, 8772
    agora = _dt.datetime.now(_dt.timezone.utc)

    def cert(cn, chave, emissor, chave_emissor, ca, aia=None, ip=False):
        b = (_x.CertificateBuilder().subject_name(_x.Name([_x.NameAttribute(_N.COMMON_NAME, cn)]))
             .issuer_name(emissor).public_key(chave.public_key()).serial_number(_x.random_serial_number())
             .not_valid_before(agora - _dt.timedelta(days=1)).not_valid_after(agora + _dt.timedelta(days=2))
             .add_extension(_x.BasicConstraints(ca=ca, path_length=None), critical=True)
             .add_extension(_x.SubjectKeyIdentifier.from_public_key(chave.public_key()), False)
             .add_extension(_x.AuthorityKeyIdentifier.from_issuer_public_key(chave_emissor.public_key()), False))
        if ca:
            b = b.add_extension(_x.KeyUsage(False, False, False, False, False, True, True, False, False), True)
        if aia:
            b = b.add_extension(_x.AuthorityInformationAccess(
                [_x.AccessDescription(_A.CA_ISSUERS, _x.UniformResourceIdentifier(aia))]), critical=False)
        if ip:
            b = b.add_extension(_x.SubjectAlternativeName([_x.IPAddress(_ip.ip_address("127.0.0.1"))]), False)
        return b.sign(chave_emissor, _h.SHA256())
    kr, ki, kf = (_ec.generate_private_key(_ec.SECP256R1()) for _ in range(3))
    nr = _x.Name([_x.NameAttribute(_N.COMMON_NAME, "Raiz Teste")])
    raiz = cert("Raiz Teste", kr, nr, kr, True)
    inter = cert("Intermediario Teste", ki, nr, kr, True, aia=f"http://127.0.0.1:{PA}/raiz.cer")
    folha = cert("127.0.0.1", kf, inter.subject, ki, False, aia=f"http://127.0.0.1:{PA}/inter.cer", ip=True)
    der = lambda c: c.public_bytes(_se.Encoding.DER)
    if aia_ca_issuers(der(folha)) != [f"http://127.0.0.1:{PA}/inter.cer"] or aia_ca_issuers(der(raiz)):
        bad += 1; print("FALHOU: leitura do AIA do certificado")
    fc, fk, fr = (os.path.join(TMP, n) for n in ("folha.pem", "folha.key", "raiz.pem"))
    open(fc, "wb").write(folha.public_bytes(_se.Encoding.PEM))           # SÓ a folha, sem o intermediário
    open(fk, "wb").write(kf.private_bytes(_se.Encoding.PEM, _se.PrivateFormat.PKCS8, _se.NoEncryption()))
    open(fr, "wb").write(raiz.public_bytes(_se.Encoding.PEM))
    baixados = []

    async def cer(req):
        baixados.append(req.path)
        return web.Response(body=der(inter if req.path == "/inter.cer" else raiz),
                            content_type="application/pkix-cert")
    app_a = web.Application(); app_a.router.add_get("/{n}", cer)
    app_t = web.Application(); app_t.router.add_get("/live", audio)
    ra, rt = web.AppRunner(app_a), web.AppRunner(app_t)
    await ra.setup(); await rt.setup()
    sctx = _ssl.create_default_context(_ssl.Purpose.CLIENT_AUTH); sctx.load_cert_chain(fc, fk)
    await web.TCPSite(ra, "127.0.0.1", PA).start()
    await web.TCPSite(rt, "127.0.0.1", PT, ssl_context=sctx).start()
    url = f"https://127.0.0.1:{PT}/live"
    try:
        async with aiohttp.ClientSession() as s:
            c = Checker(s)
            c.ctx_base = lambda: _ssl.create_default_context(cafile=fr)      # a "raiz do sistema" do teste
            r = await c.check(url)
            print("cadeia sem intermediário (raiz confiável):", r.reason, baixados)
            if not r.ok or "/inter.cer" not in baixados:
                bad += 1; print("FALHOU: intermediário do AIA deve completar a cadeia", r, baixados)
            baixados.clear()
            c2 = Checker(s)                                                   # raiz NÃO confiável: segue fora
            r2 = await c2.check(url)
            print("cadeia sem intermediário (raiz desconhecida):", r2.reason, baixados)
            if r2.ok or "certificado SSL inválido" not in r2.reason or baixados.count("/inter.cer") != 1:
                bad += 1; print("FALHOU: raiz baixada/cadeia parcial não pode valer; uma tentativa só", r2, baixados)
    finally:
        await ra.cleanup(); await rt.cleanup()

asyncio.run(_aia_intermediario())

# ----- regra nova (2026-12-10): player do painel StmIP no lugar do áudio -> porta própria no MESMO servidor
_v = finder.variants("https://13.stmip.net/player.php?porta=9498")
_v2 = finder.variants("https://player.stmip.net/01/9256")
print("StmIP player:", _v[:2], _v2[:3])
if "https://13.stmip.net:9498/;" not in _v or "https://13.stmip.net:9498/stream" not in _v \
        or "https://01.stmip.net:9256/;" not in _v2 or "https://1.stmip.net:9256/stream" not in _v2 \
        or any("stmip" in u for u in finder.variants("https://13.stmip.net/player.php?porta=abc")) \
        or any(":9498" in u and "13.stmip" not in u for u in _v):
    bad += 1; print("FALHOU: player StmIP -> mesma porta no mesmo servidor", _v, _v2)

# ----- regra nova (2026-12-15): o site da emissora ainda toca no MESMO servidor, que não responde ao robô
#       (ex.: live.ojc.com.br, das rádios do grupo Jaime Câmara) -> bloqueio, não fora do ar; nunca troca o link
_st = "https://live.ojc.com.br/e9cd_3/myStream/playlist"
_rs = {"stream": _st, "status": "off", "reason": "tempo esgotado", "fail_count": 1, "last_ok": "2026-12-13",
       "source": "manual", "_site_mesmo_servidor": _st}
_ok1 = _run.registra_site_mesmo_servidor(_rs, "2026-12-15", {})
if not _ok1 or _rs["status"] != "bloqueio" or _rs["stream"] != _st or _rs["fail_count"] != 0 \
        or _rs.get("site_confirma") != {"url": _st, "data": "2026-12-15"} or "_site_mesmo_servidor" in _rs:
    bad += 1; print("FALHOU: site toca no mesmo servidor -> bloqueio", _rs)
# dia seguinte: o teste esgota o tempo de novo -> já classifica como bloqueio (mesmo com last_ok)
if not _pb(_rs, "tempo esgotado", {}, {}, frozenset(), "2026-12-20") or not _run.site_confirma_servidor(_rs, "2026-12-20"):
    bad += 1; print("FALHOU: anotação do site deve manter o bloqueio")
_casos_s = [
    _pb(_rs, "tempo esgotado", {"live.ojc.com.br": 1}, {}),        # outra rádio do servidor tocou: caiu de verdade
    _pb(_rs, "HTTP 404", {}, {}),                                   # endereço errado não é bloqueio
    _pb(dict(_rs, stream=_st + ".m3u8"), "tempo esgotado", {}, {}), # anotação é de outro endereço
    _run.site_confirma_servidor(_rs, "2027-01-10"),                 # anotação vencida
]
if any(_casos_s):
    bad += 1; print("FALHOU: limites da anotação do site", _casos_s)
_casos_r = []
for _extra, _ho in ((dict(reason="HTTP 404"), {}), (dict(reason="não tocou para ouvintes no Brasil (último erro 14/12)"), {}),
                    ({}, {"live.ojc.com.br": 2}), (dict(stream=_st + "x"), {})):
    _r2 = dict({"stream": _st, "status": "off", "reason": "tempo esgotado", "_site_mesmo_servidor": _st}, **_extra)
    _casos_r.append(_run.registra_site_mesmo_servidor(_r2, "2026-12-15", _ho) or _r2["status"] != "off")
if any(_casos_r):
    bad += 1; print("FALHOU: só falta de resposta, sem ouvintes contra e sem rádio do servidor tocando", _casos_r)
# o site foi lido e não usa mais esse servidor: desfaz a anotação; sem leitura do site: mantém
_r3 = dict(_rs, _site_mesmo_servidor="")
_run.registra_site_mesmo_servidor(_r3, "2026-12-16", {})
_r4 = dict(_rs)
_r4.pop("_site_mesmo_servidor", None)
_run.registra_site_mesmo_servidor(_r4, "2026-12-16", {})
if "site_confirma" in _r3 or _r4.get("site_confirma", {}).get("data") != "2026-12-15":
    bad += 1; print("FALHOU: anotação do site desfeita/mantida", _r3, _r4)


# ----- regra nova (2026-12-16): servidor que o site de 2+ rádios ainda usa e que não responde a NENHUMA rádio para
#       o robô (ex.: live.virtualcast.com.br, 23 rádios caíram juntas) -> as outras rádios dele que caíram junto
#       viram bloqueio; quem já estava fora do ar antes continua fora do ar; nunca troca o link
_vh = "live.virtualcast.com.br"
_vc = lambda m, **k: dict({"stream": f"https://{_vh}/{m}", "status": "bloqueio",
                           "site_confirma": {"url": f"https://{_vh}/{m}", "data": "2026-12-16"}}, **k)
_hs = _run.hosts_confirmados_pelo_site([_vc("a"), _vc("b"), _vc("c", stream="https://outro.com.br/c")], "2026-12-16")
_hs1 = _run.hosts_confirmados_pelo_site([_vc("a"), _vc("c", stream="https://outro.com.br/c")], "2026-12-16")
_hsv = _run.hosts_confirmados_pelo_site([_vc("a"), _vc("b")], "2027-02-01")        # anotações vencidas
if _hs != {_vh} or _hs1 or _hsv:
    bad += 1; print("FALHOU: servidores confirmados pelo site de 2+ rádios", _hs, _hs1, _hsv)
_novo = lambda **k: dict({"stream": f"https://{_vh}/massatubarao", "status": "off", "reason": "tempo esgotado",
                          "fail_count": 1, "last_ok": "2026-12-15", "editado_em": "2026-11-26"}, **k)
_rb = _novo()
if not _run.bloqueio_pelo_servidor(_rb, {}, _hs, "2026-12-16") or _rb["status"] != "bloqueio" \
        or _rb["stream"] != f"https://{_vh}/massatubarao" or _rb["fail_count"] != 0:
    bad += 1; print("FALHOU: rádio que caiu junto com o servidor -> bloqueio", _rb)
_casos_h = [
    _run.bloqueio_pelo_servidor(_novo(), {_vh: 1}, _hs, "2026-12-16"),                 # outra rádio do servidor tocou
    _run.bloqueio_pelo_servidor(_novo(reason="HTTP 404"), {}, _hs, "2026-12-16"),       # endereço errado
    _run.bloqueio_pelo_servidor(_novo(fail_count=4, last_ok="2026-12-14"), {}, _hs, "2026-12-16"),  # já estava fora
    _run.bloqueio_pelo_servidor(_novo(last_ok=None), {}, _hs, "2026-12-16"),            # nunca tocou para o robô
    _run.bloqueio_pelo_servidor(_novo(reason="não tocou para ouvintes no Brasil (último erro 16/12)"), {}, _hs, "2026-12-16"),
    _run.bloqueio_pelo_servidor(_novo(), {}, _hs1, "2026-12-16"),                       # só 1 site confirma
    _run.bloqueio_pelo_servidor(_novo(stream="https://outro.com.br/x"), {}, _hs, "2026-12-16"),
]
if any(_casos_h):
    bad += 1; print("FALHOU: limites do bloqueio pelo servidor", _casos_h)
# dia seguinte: já está como bloqueio (ou caiu ontem junto) -> continua bloqueio; quem já estava fora continua fora
_pbh = lambda rec, ho=None: _pb(rec, "tempo esgotado", ho or {}, {}, _hs, "2026-12-17")
if not _pbh(dict(_rb)) or not _pbh(_novo()) or _pbh(_novo(fail_count=4, last_ok="2026-12-13")) \
        or _pbh(dict(_rb), {_vh: 3}) or _pb(dict(_rb), "HTTP 404", {}, {}, _hs, "2026-12-17"):
    bad += 1; print("FALHOU: bloqueio pelo servidor nos dias seguintes")

# ----- regra nova (2026-12-18): rádio do servidor que caiu NO MESMO DIA em que o servidor parou de tocar para o robô
#       (último dia ok igual ao das rádios que o site confirma), mesmo com 10 falhas seguidas -> bloqueio
#       (ex.: live.ojc.com.br, 6 rádios com último ok em 13/12; 2 confirmadas pelo site e 1 por ouvintes no Brasil)
_oj = "live.ojc.com.br"
_ojc = lambda m, **k: dict({"stream": f"https://{_oj}/{m}/myStream.m3u8", "status": "bloqueio", "last_ok": "2026-12-13",
                            "site_confirma": {"url": f"https://{_oj}/{m}/myStream.m3u8", "data": "2026-12-17"}}, **k)
_ojs = [_ojc("e9cd_3"), _ojc("e9cd_8")]
_hso = _run.hosts_confirmados_pelo_site(_ojs, "2026-12-18")
_ult = _run.ultimo_ok_dos_servidores(_ojs + [_ojc("x", site_confirma=None, last_ok="2026-12-17")], _hso, "2026-12-18")
if _hso != {_oj} or _ult != {_oj: "2026-12-13"}:
    bad += 1; print("FALHOU: último dia em que o servidor tocou para o robô", _hso, _ult)
_ojoff = lambda **k: dict({"stream": f"https://{_oj}/e9cd_6/myStream.m3u8", "status": "off", "reason": "tempo esgotado",
                           "fail_count": 10, "last_ok": "2026-12-13", "editado_em": "2026-11-01"}, **k)
_ro = _ojoff()
if not _run.bloqueio_pelo_servidor(_ro, {}, _hso, "2026-12-18", _ult) or _ro["status"] != "bloqueio" \
        or _ro["stream"] != f"https://{_oj}/e9cd_6/myStream.m3u8" \
        or not _pb(_ojoff(), "tempo esgotado", {}, {}, _hso, "2026-12-18", _ult):
    bad += 1; print("FALHOU: rádio que caiu no mesmo dia que o servidor -> bloqueio", _ro)
_casos_o = [
    _run.bloqueio_pelo_servidor(_ojoff(last_ok="2026-12-05"), {}, _hso, "2026-12-18", _ult),   # já estava fora antes
    _run.bloqueio_pelo_servidor(_ojoff(last_ok=None), {}, _hso, "2026-12-18", _ult),           # nunca tocou
    _run.bloqueio_pelo_servidor(_ojoff(), {}, _hso, "2026-12-18"),                              # sem o dia do servidor
    _run.bloqueio_pelo_servidor(_ojoff(reason="HTTP 404"), {}, _hso, "2026-12-18", _ult),      # endereço errado
    _run.bloqueio_pelo_servidor(_ojoff(), {_oj: 1}, _hso, "2026-12-18", _ult),                 # outra rádio tocou
    _run.bloqueio_pelo_servidor(_ojoff(reason="não tocou para ouvintes no Brasil (último erro 17/12)"), {}, _hso,
                                "2026-12-18", _ult),
    _pb(_ojoff(last_ok="2026-12-05"), "tempo esgotado", {}, {}, _hso, "2026-12-18", _ult),
]
if any(_casos_o):
    bad += 1; print("FALHOU: limites do bloqueio de quem caiu no mesmo dia que o servidor", _casos_o)


class _Res:
    def __init__(self, ok, reason):
        self.ok, self.reason = ok, reason


class _ChkSR:
    async def check(self, u):
        return _Res(False, "tempo esgotado" if "ojc" in u else "HTTP 404")


class _NavSR:
    def __init__(self, urls):
        self.urls = urls

    async def capturar(self, site, cidade=None):
        return [(u, "", False) for u in self.urls]


async def _site_mesmo_servidor():
    global bad
    f = finder.Finder.__new__(finder.Finder)
    f.c, f.rede = _ChkSR(), set()

    async def _vazio(*a, **k):
        return []
    f._site_candidates = _vazio
    f._lista_servidor = _vazio
    base = {"stream": _st, "sites": ["https://www.cbngoiania.com.br/"], "title": "CBN Goiânia 97,1", "loc": ["Goiânia", "go"],
            "url": "https://www.radiocol.com.br/x.html"}
    for urls, esperado in (([_st], _st), (["https://outro.com.br/x.mp3"], ""),
                           (["https://live.ojc.com.br/e9cd_3/myStream/playlist.m3u8"], _st)):
        f.nav = _NavSR(urls)
        rec = dict(base)
        try:
            achado = await f.from_official_site(rec)
        except Exception as ex:
            bad += 1; print("FALHOU from_official_site (mesmo servidor):", repr(ex)); return
        if rec.get("_site_mesmo_servidor") != esperado:
            bad += 1; print("FALHOU anotação do site no finder", urls, rec.get("_site_mesmo_servidor"), achado)
        if urls == [_st] and achado:
            bad += 1; print("FALHOU: o mesmo endereço não pode virar 'achado'", achado)

asyncio.run(_site_mesmo_servidor())


async def _site_rede_varios_servidores():
    """Player 'não testável' num site com players de vários servidores (rede com outras praças): só aplica se for da
    praça do post. Ex.: clube.fm entregava o player de Ourinhos/SP (stm1.pousadavirtual) para a Clube FM Buritis/MG."""
    global bad
    f = finder.Finder.__new__(finder.Finder)
    f.c, f.rede = _ChkSR(), set()
    rede_cands = [("https://clubefm1.brasilstream.com.br/hls/clubefm1/index.m3u8", "clube fm brasil"),
                  ("https://radio.saopaulo01.com.br:10866/live", "clubefmaltamira"),
                  ("https://stma1.svrstream.com.br:8484/stream", "clubefmbarretos"),
                  ("https://s41.maxcast.com.br:9126/live", ""),
                  ("https://live.ojc.com.br/ourinhos/stream", "clubefmourinhos")]
    unico = [("https://live.ojc.com.br/clubeburitis/stream", "")]

    async def _vazio(*a, **k):
        return []
    f._lista_servidor = _vazio
    rec0 = {"stream": "https://cast.youngtech.radio.br/radio/8970/radio", "sites": ["https://clube.fm/"],
            "title": "Rádio Clube FM 91,9 de Buritis MG", "loc": ["Buritis", "mg"], "reason": "HTTP 404",
            "url": "https://www.radiocol.com.br/y.html"}
    for cands, nav, espera in ((rede_cands, ["https://live.ojc.com.br/ourinhos/stream"], None),
                               (rede_cands, ["https://live.ojc.com.br/buritis919/stream"],   # praça do post: vale
                                "https://live.ojc.com.br/buritis919/stream"),
                               (unico, ["https://live.ojc.com.br/clubeburitis/stream"],
                                "https://live.ojc.com.br/clubeburitis/stream")):
        async def _cands(site, _c=cands):
            return list(_c)
        f._site_candidates = _cands
        f.nav = _NavSR(nav)
        try:
            achado = await f.from_official_site(dict(rec0))
        except Exception as ex:
            bad += 1; print("FALHOU from_official_site (rede com vários servidores):", repr(ex)); return
        if (achado or {}).get("url") != espera:
            bad += 1; print("FALHOU site de rede com vários servidores: player de outra praça não pode entrar", nav, achado)

asyncio.run(_site_rede_varios_servidores())

# ----- regra nova (2026-12-23): player do site no MESMO servidor e porta do endereço atual, os dois sem resposta ->
#       não troca (Princesa Serrana alternava /listen.pls <-> /stream 2x por execução); outro servidor segue valendo
class _ChkRec:
    async def check(self, u):
        return _Res(False, "sem conexão (ConnectionRefusedError)")


async def _site_mesma_porta():
    global bad
    f = finder.Finder.__new__(finder.Finder)
    f.c, f.rede = _ChkRec(), set()

    async def _vazio(*a, **k):
        return []
    f._site_candidates = _vazio
    f._lista_servidor = _vazio
    atual = "https://live8.livemus.com.br:28100/stream"
    base = {"stream": atual, "sites": ["https://www.princesaserrana.com.br/"], "title": "Rádio Princesa Serrana AM 1000",
            "loc": ["Timbaúba", "pe"], "url": "https://www.radiocol.com.br/z.html", "reason": "sem conexão"}
    for nav, espera in (([atual, "http://live8.livemus.com.br:28100/listen.pls"], None),
                        (["https://outro.srvstm.com/princesa/playlist.m3u8"], "https://outro.srvstm.com/princesa/playlist.m3u8")):
        f.nav = _NavSR(nav)
        rec = dict(base)
        try:
            achado = await f.from_official_site(rec)
        except Exception as ex:
            bad += 1; print("FALHOU from_official_site (mesma porta):", repr(ex)); return
        if (achado or {}).get("url") != espera:
            bad += 1; print("FALHOU player do site na mesma porta do atual não pode alternar o link", nav, achado)

asyncio.run(_site_mesma_porta())
if not finder.mesma_porta("http://a.com:8000/x", "https://a.com:8000/y") or finder.mesma_porta("https://a.com/x", "http://a.com/x") \
        or finder.mesma_porta("https://a.com:8000/x", "https://b.com:8000/x"):
    bad += 1; print("FALHOU mesma_porta")

# ----- regra nova (2026-12-23): AzuraCast /radio/PORTA/ com ponto genérico (vazio, ;stream/1, stream, radio.mp3) dá 404
#       -> outros pontos padrão da MESMA porta, pelo proxy e direto na porta; ponto com nome da rádio não entra
v = finder.variants("https://radion.jmhost.com.br/radio/8010/;stream/1")
v2 = finder.variants("https://streammaior.jmhost.com.br/radio/8020/")
v3 = finder.variants("https://webradio.amsolution.com.br/radio/8100/radio.mp3")
if "https://radion.jmhost.com.br/radio/8010/radio.mp3" not in v or "https://radion.jmhost.com.br:8010/;" not in v \
        or "https://streammaior.jmhost.com.br/radio/8020/radio.mp3" not in v2 \
        or "https://webradio.amsolution.com.br/radio/8100/;" not in v3 \
        or any(":8010" not in x and "/radio/8010/" not in x for x in v) \
        or any(x.endswith("/radio.mp3") or x.endswith("/;") for x in finder.variants("https://x.com/radio/8100/meionorte")):
    bad += 1; print("FALHOU AzuraCast /radio/PORTA/ com ponto genérico -> pontos padrão da mesma porta", v, v2, v3)

# ----- regra nova (2026-12-23): motivo das páginas de post que não abriram aparece no log
import monitor.blogger as _bl
_bl.MOTIVOS_FALHA.clear(); _bl.MOTIVOS_FALHA.update({"u1": "HTTP 429", "u2": "HTTP 429"})
class _P:
    def __init__(self, url): self.url = url
if _run.resumo_motivos([_P("u1"), _P("u2"), _P("u3")]) != "HTTP 429: 2, sem conteúdo: 1":
    bad += 1; print("FALHOU resumo dos motivos das páginas que não abriram", _run.resumo_motivos([_P("u1"), _P("u3")]))
class _E(Exception):
    status = 429
if _bl.motivo_erro(_E()) != "HTTP 429" or _bl.motivo_erro(asyncio.TimeoutError()) != "tempo esgotado":
    bad += 1; print("FALHOU motivo_erro")
_bl.MOTIVOS_FALHA.clear()

# Rádio Senado: HLS antigo (radiosenado/…/playlist.m3u8) -> radioaovivo.senado.leg.br/fm.mp3 (link "ao vivo" do site)
v = finder.variants("https://www12.senado.leg.br/radiosenado/fmaac/playlist.m3u8")
if not v or v[0] != "https://radioaovivo.senado.leg.br/fm.mp3":
    bad += 1; print("FALHOU Rádio Senado HLS antigo -> radioaovivo.senado.leg.br/fm.mp3", v)
if any("radioaovivo.senado" in x for x in finder.variants("https://www12.senado.leg.br/noticias/audios/x.mp3")
       + finder.variants("https://outro.com.br/radiosenado/fmaac/playlist.m3u8")):
    bad += 1; print("FALHOU: só o endereço antigo da Rádio Senado vira radioaovivo.senado.leg.br")

# ----- regra nova (2026-12-20): execução com a rede do robô ruim (dezenas de endereços que tocavam só esgotam o
#       tempo de uma vez, como em 19/12 à tarde: 118) -> bloqueio só nesta execução; poucas quedas seguem fora do ar
class _RM:
    def __init__(self, ok, reason=""):
        self.ok, self.reason = ok, reason
_hj = "2026-12-20"
_tm = lambda i, **k: dict({"stream": f"https://s{i}.exemplo.com.br/live", "status": "ok", "last_ok": "2026-12-19",
                           "fail_count": 0, "reason": "ok"}, **k)
_recs = [_tm(i) for i in range(_run.MASSA_TIMEOUT_MIN)] + [_tm(0, url="mesmo endereço, outro post")]
_res = [_RM(False, "tempo esgotado") for _ in _recs]
_massa = _run.quedas_em_massa(_recs, _res, _hj)
if len(_massa) != _run.MASSA_TIMEOUT_MIN:
    bad += 1; print("FALHOU: quedas em massa por tempo esgotado devem ser detectadas", len(_massa))
_r0 = _recs[0]
if not _run.marca_queda_em_massa(_r0, _res[0], _massa) or _r0["status"] != "bloqueio" or _r0["fail_count"] != 0 \
        or _r0["stream"] != "https://s0.exemplo.com.br/live" or "rede do robô" not in _r0["reason"]:
    bad += 1; print("FALHOU: queda em massa vira bloqueio sem trocar o link", _r0)
_poucos = [_tm(i) for i in range(_run.MASSA_TIMEOUT_MIN - 1)] + [_tm(1, url="dup")] * 5   # endereços repetidos não contam
if _run.quedas_em_massa(_poucos, [_RM(False, "tempo esgotado")] * len(_poucos), _hj):
    bad += 1; print("FALHOU: menos endereços DIFERENTES que o mínimo não é queda em massa")
_mist = [_tm(i) for i in range(_run.MASSA_TIMEOUT_MIN)]
_casos_m = [
    _run.quedas_em_massa(_mist, [_RM(False, "HTTP 404")] * len(_mist), _hj),                         # servidor respondeu
    _run.quedas_em_massa(_mist, [_RM(False, "sem conexão (ConnectionRefusedError)")] * len(_mist), _hj),
    _run.quedas_em_massa([_tm(i, last_ok="2026-12-10") for i in range(20)], [_RM(False, "tempo esgotado")] * 20, _hj),
    _run.quedas_em_massa([_tm(i, status="off") for i in range(20)], [_RM(False, "tempo esgotado")] * 20, _hj),
    _run.quedas_em_massa([_tm(i, status="bloqueio") for i in range(20)], [_RM(False, "tempo esgotado")] * 20, _hj),
]
if any(_casos_m):
    bad += 1; print("FALHOU: limites da queda em massa (404/recusada/sem ok recente/já fora)", _casos_m)
_fora = _tm(99)
if _run.marca_queda_em_massa(_fora, _RM(False, "tempo esgotado"), _massa) or _fora["status"] != "ok" \
        or _run.marca_queda_em_massa(_tm(1), _RM(True, "ok"), _massa):
    bad += 1; print("FALHOU: queda em massa só vale para os endereços do conjunto e que falharam")

# ----- regra nova (2026-12-21): segunda execução ruim seguida -> quem já estava em bloqueio por queda em massa continua
#       contando (até MASSA_TOCAVA_DIAS dias do último ok); bloqueio por outro motivo não conta
_mr = f"sem resposta nesta execução — {_run.MASSA_MARCA} — tempo esgotado"
_seg = [_tm(i, status="bloqueio", reason=_mr) for i in range(20)]
_ts = [_RM(False, "tempo esgotado")] * 20
_m2 = _run.quedas_em_massa(_seg, _ts, _hj)
if len(_m2) != 20 or not _run.marca_queda_em_massa(_seg[0], _ts[0], _m2) or _seg[0]["status"] != "bloqueio" \
        or _run.MASSA_MARCA not in _seg[0]["reason"]:
    bad += 1; print("FALHOU: segunda execução ruim seguida continua sendo da rede do robô", len(_m2))
if _run.quedas_em_massa([_tm(i, status="bloqueio", reason=_mr, last_ok="2026-12-17") for i in range(20)], _ts, _hj) \
        or _run.quedas_em_massa([_tm(i, status="bloqueio", reason=_mr) for i in range(3)], _ts[:3], _hj):
    bad += 1; print("FALHOU: limites da segunda execução ruim (mais de 2 dias sem tocar / poucas rádios)")

# ----- regra nova (2026-12-21): post não editado que veio sem o link (página não abriu) mantém o link já lido
_pl = "https://stm44.exemplo.com.br:9168/stream"
_pp = lambda **k: dict({"post_stream": _pl, "post_candidates": [_pl], "post_updated": "v1", "_versao_antes": "v1",
                        "editado_em": "2026-12-17"}, **k)
_ml = _run.manter_link_ja_lido
_r = _pp()
if _ml(_r, []) != [_pl] or _r["post_link_versao"] != "v1" or "_versao_antes" in _r or not _run.protegido(_r):
    bad += 1; print("FALHOU: post não editado mantém o link e a marca de editado à mão", _r)
if _ml(_pp(post_updated="v2"), []) != []:
    bad += 1; print("FALHOU: dono editou o post e tirou o link: vale a edição")
_r = _pp(post_updated="v2")                    # editou e a página não abriu: mantém só até conseguir ler
if _ml(_r, [], True) != [_pl] or _r["post_link_versao"] != "v1":
    bad += 1; print("FALHOU: página não abriu não é edição", _r)
_r["_versao_antes"] = "v2"
if _ml(_r, []) != [] or "post_link_versao" in _r:
    bad += 1; print("FALHOU: leitura boa depois da falha vale a edição do dono", _r)
_r = _pp(post_updated="v2")
if _ml(_r, ["https://novo.exemplo.com.br/live"]) != ["https://novo.exemplo.com.br/live"] or _r["post_link_versao"] != "v2":
    bad += 1; print("FALHOU: link novo no post sempre prevalece", _r)
if _ml(_pp(post_stream=None), []) != [] or _ml(_pp(post_stream="https://x.com.br/anuncio.mp4"), []) != []:
    bad += 1; print("FALHOU: sem link anterior (ou vídeo) não há o que manter")
if _ml(_pp(url="https://www.radiocol.com.br/2020/01/ouvir-a.html",
           popup="https://www.radiocol.com.br/2020/01/ouvir-radio-b.html"), []) != []:
    bad += 1; print("FALHOU: link que veio do post de OUTRA rádio não é mantido")

# Fábrica Host: link assinado (token vencido, HTTP 401) e player m-cp/stream/NOME -> mesmo nome nas frentes do provedor
_v = finder.variants("https://f100.fabricahost.com.br/alinefmpr?f=1798127160N01&tid=01MAM")
if _v[:4] != ["https://f100.fabricahost.com.br/alinefmpr", "https://ice.fabricahost.com.br/alinefmpr",
              "https://play.wisestream.io/alinefmpr", "https://ice-br.fabricahost.com.br/play/alinefmpr"]:
    bad += 1; print("FALHOU: Fábrica Host com token vencido -> mesmo ponto sem token e frentes do provedor", _v)
if "https://ice.fabricahost.com.br/hiperativacriciuma" not in finder.variants(
        "https://m-cp.fabricahost.com.br/stream/hiperativacriciuma"):
    bad += 1; print("FALHOU: m-cp.fabricahost /stream/NOME -> ice.fabricahost/NOME")
if any("ice.fabricahost" in x or "wisestream" in x for x in
       finder.variants("https://m-cp.fabricahost.com.br/stream/live")
       + finder.variants("https://painel-a-01.fabricahost.com.br/listen/metrosantarem/stream")
       + finder.variants("https://outro.com.br/stream/hiperativacriciuma")):
    bad += 1; print("FALHOU: frentes Fábrica Host só com nome próprio, fora do AzuraCast e só no provedor")
# proxy do painel com a porta no caminho -> a MESMA porta direto no MESMO host
_v = finder.variants("https://painel.radiosms.com.br/8032/stream")
if "https://painel.radiosms.com.br:8032/stream" not in _v or "https://painel.radiosms.com.br:8032/;" not in _v:
    bad += 1; print("FALHOU: host/PORTA/stream -> host:PORTA/stream", _v)
if any(":8032" in x or ":123" in x for x in finder.variants("https://radio.exemplo.com.br/8032/radiox")
       + finder.variants("https://radio.exemplo.com.br:9000/8032/stream")
       + finder.variants("https://radio.exemplo.com.br/123/stream")
       + finder.variants("https://radio.exemplo.com.br/8032/stream?id=radiox")):
    bad += 1; print("FALHOU: porta do caminho só com ponto genérico, sem outra porta e sem query que escolhe a rádio")


# Wowza: a chunklist de sessão que o navegador captura vira a playlist.m3u8 estável do mesmo stream (se tocar)
_ck = "https://5a2b083e9f360.streamlock.net/rji/rji.stream/chunklist_w1557134119.m3u8"
_ck2 = "https://5a2b083e9f360.streamlock.net/rji/rji.stream/chunklist_w1075475134.m3u8"
_pl = "https://5a2b083e9f360.streamlock.net/rji/rji.stream/playlist.m3u8"
if finder.wowza_playlist(_ck) != _pl or finder.wowza_playlist(_pl) is not None \
        or finder.wowza_playlist("https://x.com.br/radio.mp3") is not None:
    bad += 1; print("FALHOU: chunklist de sessão -> playlist.m3u8")


async def _chunklist_estavel():
    global bad
    f = finder.Finder.__new__(finder.Finder)
    f.rede = set()
    f.c = _Chk({_ck, _ck2, _pl})
    r = await f._escolhe({"stream": "https://morto.com.br/x.m3u8"}, "https://radiox.com.br/", [(_ck, ""), (_ck2, "")])
    if not r or r["url"] != _pl or r["confidence"] != "high" or r["alternatives"]:
        bad += 1; print("FALHOU: duas sessões do mesmo HLS = um endereço, aplicado como playlist.m3u8", r)
    f.c = _Chk({_ck})                       # a playlist não toca: fica a chunklist que tocou
    r = await f._escolhe({"stream": "https://morto.com.br/x.m3u8"}, "https://radiox.com.br/", [(_ck, "")])
    if not r or r["url"] != _ck:
        bad += 1; print("FALHOU: sem playlist que toque, mantém a chunklist", r)
    _out = "https://5a2b083e9f360.streamlock.net/outra/outra.stream/playlist.m3u8"
    f.c = _Chk({_ck, _out, _pl})            # dois streams diferentes continuam sendo dois (sugestão)
    r = await f._escolhe({"stream": "https://morto.com.br/x.m3u8"}, "https://radiox.com.br/", [(_ck, ""), (_out, "")])
    if not r or r["confidence"] == "high":
        bad += 1; print("FALHOU: streams diferentes no site não podem virar alta confiança", r)

asyncio.run(_chunklist_estavel())


# Diretório com o endereço velho da MESMA emissora (cidade, UF e frequência conferem): antes do navegador, testa
# as variações do mesmo endereço (Brasil Stream /stream -> /mp3 da mesma conta). Emissora de outra frequência não.
class _NavNunca:
    async def capturar(self, *a, **k):
        raise AssertionError("não devia abrir o navegador")


async def _dir_variacoes():
    global bad
    f = finder.Finder.__new__(finder.Finder)
    f.dirs, f.rcb, f.nav = None, None, _NavNunca()
    f.c = _Chk({"https://8296.brasilstream.com.br/mp3"})
    f.tudo = {"radios": {"https://www.radios.com.br/aovivo/radio-tempo-1015-fm/14768": {
        "cidade": "Juazeiro do Norte", "uf": "ce", "freq": "101.5", "banda": "fm", "nome": "Rádio Tempo FM 101.5",
        "streams": ["https://8296.brasilstream.com.br/stream?rand=iet1n"]}}}
    rec = {"title": "Ouvir a Rádio Tempo FM 101,5 de Juazeiro do Norte CE", "loc": ["Juazeiro do Norte", "ce"],
           "status": "sem_link", "sites": []}
    r = await f.from_tudoradio(rec)
    if not r or r.get("url") != "https://8296.brasilstream.com.br/mp3" or r.get("confidence") != "high":
        bad += 1; print("FALHOU: variação do endereço velho do diretório (mesma emissora)", r)
    rec2 = dict(rec, title="Ouvir a Rádio Tempo FM 99,1 de Juazeiro do Norte CE")
    if await f.from_tudoradio(rec2):
        bad += 1; print("FALHOU: diretório de outra frequência não pode entrar nem por variação")

asyncio.run(_dir_variacoes())

print("RESULTADO:", "TUDO CERTO" if not bad else f"{bad} FALHA(S)")
