#!/usr/bin/env python3
"""
Dados dos municípios (IBGE) para o Radiocol. Roda toda semana no GitHub (.github/workflows/atualizar_ibge.yml).

Fonte: SIDRA (apisidra.ibge.gov.br), a base oficial de tabelas do IBGE. A outra API
(servicodados.ibge.gov.br) recusa os servidores do GitHub (HTTP 403), por isso não é usada.

Gera:
  docs/ibge/<4 primeiros dígitos do código>.json   lido pelo tema: {"5206206": [7 textos, altitude, distâncias, nome, UF]}
  docs/ibge/uf-<uf>.json                           nome do município -> código (posts sem o código)
  data/ibge_municipios.json e .csv                 base completa, lida pelo gerador de posts
  data/ibge_geo.json                               coordenadas e altitude das sedes (só baixa se não existir)

Só grava se algum dado mudou. Se vier dado de menos, não grava nada: vale o que já estava publicado.
"""
import csv
import io
import json
import math
import re
import struct
import sys
import time
import unicodedata
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SIDRA = "https://apisidra.ibge.gov.br/values"
COBERTURA_MINIMA = 0.95
# Ordem dos textos em docs/ibge/*.json: a mesma do blogger/radiocol-ibge.html
CAMPOS = ["pop_estimada", "censo_2022", "pib", "pib_per_capita", "salario_medio", "ocupados", "escolarizacao"]


GEO = "https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/"
GEO_2022 = GEO + "Localidades_do_Brasil/2022/Localidades_Brasil_shp.zip"            # coordenadas das sedes
GEO_2010 = GEO + "cadastro_de_localidades_selecionadas_2010/Shapefile_SHP/BR_Localidades_2010_v1.dbf"   # altitude
BRASILIA = "5300108"
CAPITAIS = {"RO": "1100205", "AC": "1200401", "AM": "1302603", "RR": "1400100", "PA": "1501402", "AP": "1600303",
            "TO": "1721000", "MA": "2111300", "PI": "2211001", "CE": "2304400", "RN": "2408102", "PB": "2507507",
            "PE": "2611606", "AL": "2704302", "SE": "2800308", "BA": "2927408", "MG": "3106200", "ES": "3205309",
            "RJ": "3304557", "SP": "3550308", "PR": "4106902", "SC": "4205407", "RS": "4314902", "MS": "5002704",
            "MT": "5103403", "GO": "5208707", "DF": BRASILIA}
# Nomes que os posts usam e que diferem do nome oficial (UF do post, nome sem acento nem espaço): código
APELIDOS = {("df", "ceilandia"): BRASILIA, ("df", "gama"): BRASILIA, ("df", "paranoa"): BRASILIA,
            ("df", "taguatinga"): BRASILIA, ("df", "luziania"): "5212501", ("df", "aguaslindasdegoias"): "5200258",
            ("df", "santoantoniododescoberto"): "5219753", ("go", "santahelena"): "5219308",
            ("ms", "rioverde"): "5007406", ("mt", "pontes"): "5106752",
            ("mt", "poxoreo"): "5107008", ("mt", "terranova"): "5108055", ("pr", "paraguacupaulista"): "3535507",
            ("rs", "palmeiradamissoes"): "4313706", ("sp", "joaomonlevade"): "3136207",
            ("am", "manacupuru"): "1302504"}
CIDADE_GRANDE = 60_000    # habitantes: outras cidades de referência, além da capital e de Brasília
OUTRAS = 3                # quantas dessas cidades mostrar
AFASTAMENTO = 50          # km entre as cidades mostradas (evita listar várias da mesma região metropolitana)


def baixar(caminho: str) -> list:
    return json.loads(baixar_url(SIDRA + caminho).decode("utf-8"))


def baixar_url(url: str, tentativas: int = 4) -> bytes:
    erro = None
    for n in range(1, tentativas + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Radiocol-IBGE-Sync/2.0 (+https://www.radiocol.com.br)"})
            with urllib.request.urlopen(req, timeout=300) as r:
                return r.read()
        except (urllib.error.URLError, OSError, ValueError) as e:
            erro = e
            if n < tentativas:
                time.sleep(10 * n)
    raise RuntimeError(f"O IBGE não respondeu: {url} ({erro})")


def tabela(t: int, v: int, extra: str = "", periodo: str = "last") -> tuple:
    """Uma variável para todos os municípios: ({código: número}, {código: "Nome (UF)"}, ano)."""
    linhas = baixar(f"/t/{t}/n6/all/v/{v}/p/{periodo}{extra}")
    cab = linhas[0]
    col = {rotulo: chave for chave, rotulo in cab.items()}
    c_cod, c_nome, c_ano = col["Município (Código)"], col["Município"], col["Ano (Código)"]
    valores, nomes, anos = {}, {}, set()
    for x in linhas[1:]:
        nomes[x[c_cod]] = x[c_nome]
        anos.add(x[c_ano])
        try:
            valores[x[c_cod]] = float(x["V"])
        except ValueError:
            pass                      # "...", "-", "X": o IBGE não informa este município
    if len(anos) != 1:
        raise RuntimeError(f"Tabela {t}: esperava um ano só, veio {sorted(anos)}")
    print(f"  tabela {t}, variável {v}: {len(valores)} municípios, {next(iter(anos))}")
    return valores, nomes, next(iter(anos))


def num(v: float, casas: int = 0) -> str:
    return f"{v:,.{casas}f}".replace(",", "_").replace(".", ",").replace("_", ".")


def pib_texto(mil_reais: float) -> str:
    reais = mil_reais * 1000
    return f"R$ {num(reais / 1e9, 2)} bi" if reais >= 1e9 else f"R$ {num(reais / 1e6, 2)} mi"


def sem_acento(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower().strip()


def ler_dbf(b: bytes, codificacao: str):
    """Linhas de uma tabela .dbf como dicionários."""
    n, inicio, tam = struct.unpack("<IHH", b[4:12])
    campos, p = [], 32
    while b[p] != 13:
        campos.append((b[p:p + 11].split(b"\0")[0].decode("latin1"), b[p + 16]))
        p += 32
    for i in range(n):
        linha, q, o = b[inicio + i * tam:inicio + (i + 1) * tam], 1, {}
        for nome, larg in campos:
            o[nome] = linha[q:q + larg].decode(codificacao, "replace").strip()
            q += larg
        yield o


def localizacao() -> dict:
    """{código: [latitude, longitude, altitude em metros ou None]} da sede de cada município."""
    arq = RAIZ / "data" / "ibge_geo.json"
    if arq.exists():
        return json.loads(arq.read_text(encoding="utf-8"))
    alt = {}
    for x in ler_dbf(baixar_url(GEO_2010), "latin1"):
        if x["NM_CATEGOR"] == "CIDADE" and x["ALT"]:
            alt.setdefault(x["CD_GEOCODM"], round(float(x["ALT"])))
    z = zipfile.ZipFile(io.BytesIO(baixar_url(GEO_2022)))
    dbf = next(n for n in z.namelist() if n.lower().endswith(".dbf"))
    geo = {}
    for x in ler_dbf(z.read(dbf), "utf-8"):
        if x["CT_LOCALID"] in ("Cidade", "Distrito Estadual de Fernando de Noronha") and (
                x["SCT_LOCALI"] in ("Sede Municipal", "Capital Estadual", "Capital Federal") or x["CT_LOCALID"] != "Cidade"):
            geo[x["CD_MUN"]] = [float(x["LAT_LOCALI"]), float(x["LONG_LOCAL"]), alt.get(x["CD_MUN"])]
    print(f"  localização: {len(geo)} sedes, {sum(1 for g in geo.values() if g[2] is not None)} com altitude")
    if len(geo) < 5500 or any(c not in geo for c in CAPITAIS.values()):
        raise RuntimeError(f"Localização incompleta: {len(geo)} sedes. Nada foi gravado.")
    arq.write_text(json.dumps(geo, separators=(",", ":"), sort_keys=True), encoding="utf-8")
    return geo


def km(a: list, b: list) -> float:
    """Distância em linha reta (haversine)."""
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371.0088 * math.asin(math.sqrt(h))


def distancias(cod: str, uf: str, geo: dict, grandes: list) -> list:
    """[código, km, tipo]: capital da UF ("c"), Brasília ("b") e as grandes cidades mais próximas ("")."""
    if cod not in geo:
        return []
    aqui, lista = geo[cod], []
    for alvo, tipo in ((CAPITAIS[uf], "c"), (BRASILIA, "b")):
        if alvo != cod and all(alvo != x[0] for x in lista):
            lista.append([alvo, km(aqui, geo[alvo]), tipo])
    outras = 0
    for d, g in sorted((km(aqui, geo[g]), g) for g in grandes if g != cod):
        if outras == OUTRAS:
            break
        if d >= 20 and all(km(geo[g], geo[x[0]]) >= AFASTAMENTO for x in lista):   # 20 km: não lista a cidade colada
            lista.append([g, d, ""])
            outras += 1
    return [[c, max(1, round(d)), t] for c, d, t in lista]


def coletar() -> dict:
    pop, n1, a_pop = tabela(6579, 9324)
    censo, n2, a_censo = tabela(4714, 93, periodo="2022")
    pib, _, a_pib = tabela(5938, 37)
    sal, _, a_sal = tabela(9509, 1606)
    ocu, _, a_ocu = tabela(9509, 707)
    esc, _, a_esc = tabela(10056, 3795, "/c2/6794/c58/31615/c86/95251")
    # PIB per capita = PIB / população do mesmo ano. Em 2022 e 2023 não houve estimativa: o IBGE usa o Censo.
    if a_pib in ("2022", "2023"):
        base_pc = censo
    elif a_pib == a_pop:
        base_pc = pop
    else:
        base_pc, _, _ = tabela(6579, 9324, periodo=a_pib)

    nomes = {**n2, **n1}
    if len(nomes) < 5500:
        raise RuntimeError(f"Lista de municípios incompleta: {len(nomes)}")
    for rotulo, mapa in (("população", pop), ("Censo", censo), ("PIB", pib), ("população do PIB", base_pc),
                         ("salário", sal), ("ocupados", ocu), ("escolarização", esc)):
        if len(mapa) < len(nomes) * COBERTURA_MINIMA:
            raise RuntimeError(f"Dados incompletos ({rotulo}): {len(mapa)} de {len(nomes)}. Nada foi gravado.")

    geo = localizacao()
    grandes = [c for c, v in pop.items() if v >= CIDADE_GRANDE and c in geo]
    municipios = {}
    for cod in sorted(nomes):
        m = re.match(r"^(.*?)\s*(?:\(([A-Z]{2})\)|-\s*([A-Z]{2}))$", nomes[cod].strip())
        if not m:
            raise RuntimeError(f"Nome de município inesperado: {nomes[cod]!r}")
        pc = pib[cod] * 1000 / base_pc[cod] if cod in pib and base_pc.get(cod) else None
        municipios[cod] = {
            "codigo_ibge": cod,
            "nome": m.group(1),
            "uf": m.group(2) or m.group(3),
            "pop_estimada": f"{num(pop[cod])} ({a_pop})" if cod in pop else "",
            "censo_2022": f"{num(censo[cod])} ({a_censo})" if cod in censo else "",
            "pib": f"{pib_texto(pib[cod])} ({a_pib})" if cod in pib else "",
            "pib_per_capita": f"R$ {num(pc)} ({a_pib})" if pc else "",
            "salario_medio": f"{num(sal[cod], 1)} salários mínimos ({a_sal})" if cod in sal else "",
            "ocupados": f"{num(ocu[cod])} ({a_ocu})" if cod in ocu else "",
            "escolarizacao": f"{num(esc[cod], 2)}% ({a_esc})" if cod in esc else "",
        }
    for cod, m in municipios.items():
        alt = geo.get(cod, [0, 0, None])[2]
        m["altitude"] = f"{num(alt)} m" if alt else ""
        m["distancias"] = [[municipios[c]["nome"], municipios[c]["uf"], d, t]
                           for c, d, t in distancias(cod, m["uf"], geo, grandes)]
    return municipios


def gravar(municipios: dict) -> int:
    """Grava só os arquivos que mudaram; devolve quantos."""
    mudou = 0

    def escreve(caminho: Path, texto: str):
        nonlocal mudou
        if caminho.exists() and caminho.read_text(encoding="utf-8") == texto:
            return
        caminho.parent.mkdir(parents=True, exist_ok=True)
        caminho.write_text(texto, encoding="utf-8", newline="\n")
        mudou += 1

    def js(o):
        return json.dumps(o, ensure_ascii=False, separators=(",", ":"), sort_keys=True)

    fatias, ufs, indice = {}, {}, {}
    for cod, m in municipios.items():
        fatias.setdefault(cod[:4], {})[cod] = [m[c] for c in CAMPOS] + [m["altitude"], m["distancias"], m["nome"], m["uf"]]
        ufs.setdefault(m["uf"].lower(), {})[re.sub(r"[^a-z0-9]", "", sem_acento(m["nome"]))] = cod
        indice[f"{sem_acento(m['nome'])}|{m['uf']}"] = cod
    for (uf, nome), cod in APELIDOS.items():
        if cod in municipios:
            ufs[uf].setdefault(nome, cod)
    for k, v in fatias.items():
        escreve(RAIZ / "docs" / "ibge" / f"{k}.json", js(v))
    for k, v in ufs.items():
        escreve(RAIZ / "docs" / "ibge" / f"uf-{k}.json", js(v))
    escreve(RAIZ / "data" / "ibge_municipios.json", js({"indice_cidade_uf": indice, "municipios": municipios}))

    csv_arq = RAIZ / "data" / "ibge_municipios.csv"
    if mudou or not csv_arq.exists():
        with open(csv_arq, "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, ["codigo_ibge", "nome", "uf"] + CAMPOS + ["altitude"], delimiter=";",
                               lineterminator="\n", extrasaction="ignore")
            w.writeheader()
            w.writerows(municipios.values())
    return mudou


if __name__ == "__main__":
    try:
        dados = coletar()
    except RuntimeError as e:
        sys.exit(f"ERRO: {e}")
    print(f"{len(dados)} municípios; arquivos alterados: {gravar(dados)}")
