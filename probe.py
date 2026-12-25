import io,struct,urllib.request,zipfile,collections
def g(u):
    with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Radiocol-IBGE-Sync/2.0 (+https://www.radiocol.com.br)"}),timeout=300) as r: return r.read()
def dbf(b,enc):
    n,h,l=struct.unpack('<IHH',b[4:12]);F=[];p=32
    while b[p]!=13: F.append((b[p:p+11].split(b'\0')[0].decode('latin1'),b[p+16]));p+=32
    for i in range(n):
        r=b[h+i*l:h+(i+1)*l];q=1;o={}
        for k,w in F:o[k]=r[q:q+w].decode(enc,'replace').strip();q+=w
        yield o
B="https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/"
try:
    b=g(B+"cadastro_de_localidades_selecionadas_2010/Shapefile_SHP/BR_Localidades_2010_v1.dbf");print("@2010",len(b))
    R=list(dbf(b,'latin1'));print("@",len(R),R[0]);print("@",collections.Counter(x.get('NM_CATEGOR') for x in R))
    for x in R:
        if x.get('NM_CATEGOR')=='CIDADE' and x.get('CD_GEOCODM','')[:7] in('5206206','5208707','5300108','3550308','2308708'):print("@",x)
except Exception as e:print("@ERR",e)
try:
    b=g(B+"Localidades_do_Brasil/2022/Localidades_Brasil_shp.zip");print("@2022",len(b));z=zipfile.ZipFile(io.BytesIO(b))
    for i in z.infolist():print("@",i.filename,i.file_size)
    for i in z.namelist():
        if i.lower().endswith('.dbf'):
            cp=[z.read(c) for c in z.namelist() if c==i[:-4]+'.cpg'];R=list(dbf(z.read(i),'utf8'));print("@",cp,len(R),R[0])
            for k in R[0]:
                c=collections.Counter(x[k] for x in R)
                if len(c)<25:print("@",k,c)
            for x in R:
                if '5206206' in x.values() and 'idade' in str(x.values()).lower():print("@C",x);
except Exception as e:print("@ERR",repr(e))
