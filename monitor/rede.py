"""Impede que um endereço vindo de fora (formulário, sites, diretórios) faça o robô acessar a rede interna.

Vale para nomes, IPs escritos direto e redirecionamentos: tudo passa pelo conector.
Só os testes locais ligam PERMITIR_REDE_LOCAL=1.
"""
import asyncio
import ipaddress
import os
import socket

import aiohttp


class EnderecoInterno(OSError):
    pass


def ip_publico(ip):
    try:
        a = ipaddress.ip_address(str(ip).split("%")[0])
    except ValueError:
        return False
    a = getattr(a, "ipv4_mapped", None) or a
    # 168.63.129.16: serviço interno da Azure (onde rodam as máquinas do GitHub), fora das faixas privadas
    return a.is_global and not a.is_multicast and str(a) != "168.63.129.16"


def liberado():
    return os.environ.get("PERMITIR_REDE_LOCAL") == "1"


class ConectorSeguro(aiohttp.TCPConnector):
    async def _resolve_host(self, host, port, traces=None):
        infos = await super()._resolve_host(host, port, traces=traces)
        if liberado():
            return infos
        bons = [i for i in infos if ip_publico(i["host"])]
        if not bons:
            raise EnderecoInterno(f"endereço interno recusado: {host}")
        return bons


async def ip_para_conexao(host, port):
    """Para conexões diretas (sem aiohttp): devolve um IP público já resolvido ou recusa."""
    if liberado():
        return host
    infos = await asyncio.get_running_loop().getaddrinfo(host, port, type=socket.SOCK_STREAM)
    for i in infos:
        if ip_publico(i[4][0]):
            return i[4][0]
    raise EnderecoInterno(f"endereço interno recusado: {host}")
