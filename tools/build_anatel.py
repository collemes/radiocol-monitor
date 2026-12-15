#!/usr/bin/env python3
"""Converte os CSVs do Spectrum (Anatel, "|" como separador) em docs/r/anatel.json.
Uso: python3 tools/build_anatel.py fm.csv am.csv [saida.json]
Ignora canais vagos (status terminado em C0). Formato:
  {"v":"AAAA-MM-DD","d":{"SP":{"campinas":[[FM em décimos de MHz],[AM em kHz]]}}}
"""
import csv, json, re, sys, unicodedata, datetime

def nrm(t):
    t = unicodedata.normalize('NFD', str(t or ''))
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn').lower()
    return re.sub(r'[^a-z0-9]+', ' ', t).strip()

def ler(path, d):
    n = 0
    with open(path, encoding='utf-8-sig', newline='') as fh:
        for r in csv.DictReader(fh, delimiter='|'):
            st = (r.get('Status.state') or '').strip()
            sv = (r.get('SiglaServico') or '').strip().upper()
            if not st.endswith(('C1','C2','C3','C4','C5','C7','C8')) and not re.search(r'C[1-9]\d*$', st):
                continue                                   # C0 = canal vago
            if sv not in ('FM', 'RTRFM', 'OM'):
                continue
            uf = (r.get('srd_planobasico.SiglaUF') or '').strip().upper()
            mun = nrm(r.get('srd_planobasico.NomeMunicipio'))
            try:
                f = float((r.get('frequency') or '').replace(',', '.'))
            except ValueError:
                continue
            am = sv == 'OM'
            v = int(round(f if am else f * 10))
            if not uf or not mun: continue
            e = d.setdefault(uf, {}).setdefault(mun, [[], []])
            lst = e[1 if am else 0]
            if v not in lst: lst.append(v)
            n += 1
    return n

def main(*args):
    dst = 'docs/r/anatel.json'
    srcs = [a for a in args if a.lower().endswith('.csv')]
    outs = [a for a in args if a.lower().endswith('.json')]
    if outs: dst = outs[0]
    d = {}
    tot = sum(ler(s, d) for s in srcs)
    for u in d.values():
        for e in u.values():
            e[0].sort(); e[1].sort()
    json.dump({'v': datetime.date.today().isoformat(), 'd': d}, open(dst, 'w'), separators=(',', ':'), ensure_ascii=False)
    print('estações:', tot, '| cidades:', sum(len(u) for u in d.values()), '|', dst)

if __name__ == '__main__':
    main(*sys.argv[1:])
