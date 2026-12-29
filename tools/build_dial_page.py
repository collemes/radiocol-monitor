#!/usr/bin/env python3
"""Monta o Dial: gera docs/app/dial.<hash>.js (cache longo, SRI) e blogger/dial/pagina-dial.html.
Uso: python tools/build_dial_page.py   -> cole blogger/dial/pagina-dial.html na pagina do Blogger."""
import base64, hashlib, glob, os, re
R = os.path.join(os.path.dirname(__file__), '..')
src = open(os.path.join(R, 'blogger/dial/dial.src.js'), 'rb').read()
h = hashlib.sha256(src).digest()
tag = hashlib.sha256(src).hexdigest()[:10]
name = f'dial.{tag}.js'
open(os.path.join(R, 'docs/app', name), 'wb').write(src)
tpl = open(os.path.join(R, 'blogger/dial/pagina-dial.template.html'), encoding='utf8').read()
url = 'https://cdn.jsdelivr.net/gh/collemes/radiocol-monitor@main/docs/app/' + name
sri = 'sha256-' + base64.b64encode(h).decode()
open(os.path.join(R, 'blogger/dial/pagina-dial.html'), 'w', encoding='utf8').write(tpl.replace('@@JS@@', url).replace('@@SRI@@', sri))
print(url, sri)
