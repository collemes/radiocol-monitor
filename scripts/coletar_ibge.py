#!/usr/bin/env python3
"""
Coleta indicadores municipais oficiais do IBGE (5.571 municípios / localidades)
e gera data/ibge_municipios.json + data/ibge_municipios.csv para uso no Radiocol.
"""

import csv
import json
import os
import sys
import time
import unicodedata
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

LOCALIDADES_URL = "https://servicodados.ibge.gov.br/api/v1/localidades/municipios"

# Agregados SIDRA / API v3
AGREGADO_CENSO_2022 = "https://servicodados.ibge.gov.br/api/v3/agregados/4714/periodos/2022/variaveis/93?localidades=N6[all]"
AGREGADO_POP_EST = "https://servicodados.ibge.gov.br/api/v3/agregados/6579/periodos/-1/variaveis/9324?localidades=N6[all]"
AGREGADO_PIB = "https://servicodados.ibge.gov.br/api/v3/agregados/5938/periodos/-1/variaveis/37?localidades=N6[all]"

# Indicadores IBGE Cidades / Pesquisas v1
INDICADORES = {
    "pib_per_capita": 47001,
    "salario_medio": 29765,
    "ocupados": 29763,
    "escolarizacao": 60045,
}


def norm_txt(s: str) -> str:
    nfkd = unicodedata.normalize("NFD", s or "")
    sem_acento = "".join(ch for ch in nfkd if unicodedata.category(ch) != "Mn")
    return " ".join(sem_acento.lower().strip().split())


def fetch_json(url: str, timeout: int = 60, retries: int = 3):
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Radiocol-IBGE-Sync/1.0 (+https://radiocol.com.br)"},
            )
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as err:
            last_err = err
            time.sleep(1.5 * attempt)
    print(f"[WARN] Falha ao baixar {url}: {last_err}", file=sys.stderr)
    return None


def parse_agregado_map(payload) -> dict:
    out = {}
    if not isinstance(payload, list) or not payload:
        return out
    resultados = payload[0].get("resultados") or []
    for res in resultados:
        series = res.get("series") or []
        for item in series:
            loc = item.get("localidade") or {}
            cod = str(loc.get("id") or "").strip()
            serie = item.get("serie") or {}
            if not cod or not serie:
                continue
            for ano in sorted(serie.keys(), reverse=True):
                val = serie.get(ano)
                if val not in (None, "", "...", "-", "X"):
                    out[cod] = {"valor": str(val).strip(), "ano": str(ano)}
                    break
    return out


def fetch_indicador_all(ind_id: int) -> dict:
    url = f"https://servicodados.ibge.gov.br/api/v1/pesquisas/indicadores/{ind_id}/resultados/N6[all]"
    payload = fetch_json(url, timeout=90, retries=3)
    out = {}
    if not isinstance(payload, list) or not payload:
        return out
    res_list = payload[0].get("res") or []
    for entry in res_list:
        cod = str(entry.get("localidade") or "").strip()
        res_map = entry.get("res") or {}
        if not cod or not res_map:
            continue
        for ano in sorted(res_map.keys(), reverse=True):
            val = res_map.get(ano)
            if val not in (None, "", "...", "-", "X"):
                out[cod] = {"valor": str(val).replace(",", ".").strip(), "ano": str(ano)}
                break
    return out


def fmt_pt_num(val_str: str, decimals: int = 2) -> str:
    try:
        num = float(str(val_str).replace(",", "."))
        if num.is_integer():
            return f"{int(num):,}".replace(",", ".")
        formatted = f"{num:,.{decimals}f}".replace(",", "X").replace(".", ",").replace("X", ".")
        return formatted.rstrip("0").rstrip(",") if decimals > 2 else formatted
    except Exception:
        return str(val_str)


def fmt_brl(val_str: str) -> str:
    try:
        num = float(str(val_str).replace(",", "."))
        s = f"{num:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
        return f"R$ {s}"
    except Exception:
        return str(val_str)


def fmt_pib_mil(val_str: str, ano: str) -> str:
    try:
        reais = float(str(val_str).replace(",", ".")) * 1000.0
        if reais >= 1e9:
            v = f"{reais / 1e9:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
            return f"R$ {v} bi ({ano})"
        if reais >= 1e6:
            v = f"{reais / 1e6:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
            return f"R$ {v} mi ({ano})"
        return f"{fmt_brl(str(reais))} ({ano})"
    except Exception:
        return f"{val_str} ({ano})"


def main():
    print("1. Baixando lista de municípios/localidades do IBGE...")
    municipios_raw = fetch_json(LOCALIDADES_URL, timeout=60, retries=3)
    if not municipios_raw:
        raise RuntimeError("Não foi possível obter a lista de municípios do IBGE.")

    print("2. Baixando agregados SIDRA (Censo 2022, Pop. estimada, PIB)...")
    censo_raw = fetch_json(AGREGADO_CENSO_2022, timeout=120, retries=3)
    pop_raw = fetch_json(AGREGADO_POP_EST, timeout=120, retries=3)
    pib_raw = fetch_json(AGREGADO_PIB, timeout=120, retries=3)

    censo_map = parse_agregado_map(censo_raw)
    pop_map = parse_agregado_map(pop_raw)
    pib_map = parse_agregado_map(pib_raw)

    print("3. Baixando indicadores da API de Pesquisas do IBGE...")
    ind_maps = {k: {} for k in INDICADORES}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futuros = {pool.submit(fetch_indicador_all, v): k for k, v in INDICADORES.items()}
        for fut in as_completed(futuros):
            chave = futuros[fut]
            ind_maps[chave] = fut.result()

    por_codigo = {}
    indice_cidade_uf = {}
    csv_rows = []

    for m in municipios_raw:
        cod = str(m.get("id") or "").strip()
        nome = (m.get("nome") or "").strip()
        uf = ""
        regiao_inter = (m.get("regiao-imediata") or {}).get("regiao-intermediaria") or {}
        uf_obj = regiao_inter.get("UF") or {}
        uf = (uf_obj.get("sigla") or "").strip().upper()
        if not uf:
            micro = (m.get("microrregiao") or {}).get("mesorregiao") or {}
            uf = ((micro.get("UF") or {}).get("sigla") or "").strip().upper()

        censo = censo_map.get(cod)
        pop = pop_map.get(cod)
        pib = pib_map.get(cod)
        pib_pc = ind_maps["pib_per_capita"].get(cod)
        sal = ind_maps["salario_medio"].get(cod)
        ocup = ind_maps["ocupados"].get(cod)
        esc = ind_maps["escolarizacao"].get(cod)

        registro = {
            "codigo_ibge": cod,
            "nome": nome,
            "uf": uf,
            "censo_2022": f"{fmt_pt_num(censo['valor'], 0)} (2022)" if censo else "",
            "pop_estimada": f"{fmt_pt_num(pop['valor'], 0)} ({pop['ano']})" if pop else "",
            "pib": fmt_pib_mil(pib["valor"], pib["ano"]) if pib else "",
            "pib_per_capita": f"{fmt_brl(pib_pc['valor'])} ({pib_pc['ano']})" if pib_pc else "",
            "salario_medio": f"{fmt_pt_num(sal['valor'], 1)} salários mínimos ({sal['ano']})" if sal else "",
            "ocupados": f"{fmt_pt_num(ocup['valor'], 0)} ({ocup['ano']})" if ocup else "",
            "escolarizacao": f"{fmt_pt_num(esc['valor'], 1)}% ({esc['ano']})" if esc else "",
        }
        por_codigo[cod] = registro

        if nome and uf:
            chave_loc = f"{norm_txt(nome)}|{uf}"
            indice_cidade_uf[chave_loc] = cod

        csv_rows.append(registro)

    json_out = {
        "gerado_em": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "total_localidades": len(por_codigo),
        "indice_cidade_uf": indice_cidade_uf,
        "municipios": por_codigo,
    }

    json_path = DATA_DIR / "ibge_municipios.json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(json_out, f, ensure_ascii=False, separators=(",", ":"))

    csv_path = DATA_DIR / "ibge_municipios.csv"
    fieldnames = [
        "codigo_ibge", "nome", "uf", "pop_estimada", "censo_2022",
        "pib", "pib_per_capita", "salario_medio", "ocupados", "escolarizacao",
    ]
    with open(csv_path, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, delimiter=";")
        writer.writeheader()
        writer.writerows(csv_rows)

    print(f"Concluído: {len(por_codigo)} localidades salvas em {json_path} e {csv_path}.")


if __name__ == "__main__":
    main()
