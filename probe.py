import re,urllib.request
def g(u,n=None):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Radiocol-IBGE-Sync/2.0 (+https://www.radiocol.com.br)"}),timeout=90) as r: return r.read(n) if n else r.read()
    except Exception as e: return ("ERR "+str(e)).encode()
def ls(u):
    s=g(u).decode('utf8','replace'); return [x for x in re.findall(r'href="([^"?]+)"',s) if not x.startswith(('http','/'))] or s[:200]
B="https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/"
def walk(u,d=0):
    l=ls(u); print("@"*(d+1),u[len(B)-12:],l[:40] if isinstance(l,list) else l)
    if isinstance(l,list) and d<4:
        for x in l[:12]:
            if x.endswith('/') and x not in('../','./'): walk(u+x,d+1)
walk(B)
