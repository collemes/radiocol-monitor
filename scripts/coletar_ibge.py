#!/usr/bin/env python3
"""
Dados dos municípios (IBGE) para o Radiocol. Roda toda semana no GitHub (.github/workflows/atualizar_ibge.yml).

Fonte: SIDRA (apisidra.ibge.gov.br), a base oficial de tabelas do IBGE. A outra API
(servicodados.ibge.gov.br) recusa os servidores do GitHub (HTTP 403), por isso não é usada.

Gera:
  docs/ibge/<4 primeiros dígitos do código>.json   lido pelo tema: {"5206206": [7 textos prontos]}
  docs/ibge/uf-<uf>.json                           nome do município -> código (posts sem o código)
  data/ibge_municipios.json e .csv                 base completa, lida pelo gerador de posts

Só grava se algum dado mudou. Se vier dado de menos, não grava nada: vale o que já estava publicado.
"""
import csv
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SIDRA = "https://apisidra.ibge.gov.br/values"
COBERTURA_MINIMA = 0.95
# Ordem dos textos em docs/ibge/*.json: a mesma do blogger/radiocol-ibge.html
CAMPOS = ["pop_estimada", "censo_2022", "pib", "pib_per_capita", "salario_medio", "ocupados", "escolarizacao"]


def baixar(caminho: str, tentativas: int = 4) -> list:
    url = SIDRA + caminho
    erro = None
    for n in range(1, tentativas + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Radiocol-IBGE-Sync/2.0 (+https://www.radiocol.com.br)"})
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.loads(r.read().decode("utf-8"))
        except (urllib.error.URLError, OSError, ValueError) as e:
            erro = e
            if n < tentativas:
                time.sleep(10 * n)
    raise RuntimeError(f"SIDRA não respondeu: {url} ({erro})")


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
        fatias.setdefault(cod[:4], {})[cod] = [m[c] for c in CAMPOS]
        ufs.setdefault(m["uf"].lower(), {})[re.sub(r"[^a-z0-9]", "", sem_acento(m["nome"]))] = cod
        indice[f"{sem_acento(m['nome'])}|{m['uf']}"] = cod
    for k, v in fatias.items():
        escreve(RAIZ / "docs" / "ibge" / f"{k}.json", js(v))
    for k, v in ufs.items():
        escreve(RAIZ / "docs" / "ibge" / f"uf-{k}.json", js(v))
    escreve(RAIZ / "data" / "ibge_municipios.json", js({"indice_cidade_uf": indice, "municipios": municipios}))

    csv_arq = RAIZ / "data" / "ibge_municipios.csv"
    if mudou or not csv_arq.exists():
        with open(csv_arq, "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, ["codigo_ibge", "nome", "uf"] + CAMPOS, delimiter=";", lineterminator="\n")
            w.writeheader()
            w.writerows(municipios.values())
    return mudou


if __name__ == "__main__":
    try:
        dados = coletar()
    except RuntimeError as e:
        sys.exit(f"ERRO: {e}")
    print(f"{len(dados)} municípios; arquivos alterados: {gravar(dados)}")
