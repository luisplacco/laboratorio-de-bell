"""Confere o censo com aritmética Decimal, usando a cauda por recorrência para trás."""

from csv import DictReader
from decimal import Decimal, localcontext
from pathlib import Path
from sys import argv


def caudas(n, p):
    """Começa em P(X=n) e soma as massas em ordem decrescente."""
    acumulada = [Decimal(0)] * (n + 2)
    termo = p**n
    for k in range(n, -1, -1):
        acumulada[k] = acumulada[k + 1] + termo
        if k:
            termo *= Decimal(k) * (1 - p) / (Decimal(n - k + 1) * p)
    return acumulada


def conferir(arquivo):
    with arquivo.open(encoding="utf-8", newline="") as fonte:
        linhas = list(DictReader(fonte))
    with localcontext() as contexto:
        contexto.prec = 55
        for linha in linhas:
            n = int(linha["n"])
            minimo = int(linha["minimo"])
            base = caudas(n, Decimal("0.75"))
            assert base[minimo] <= Decimal("0.05") < base[minimo - 1], linha
            v = Decimal(linha["visibilidade"])
            p = (1 + v / Decimal(2).sqrt()) / 2
            poder = caudas(n, p)[minimo]
            assert abs(poder - Decimal(linha["poder"])) < Decimal("0.000000002"), linha
            assert abs(base[minimo] - Decimal(linha["alfa_real"])) < Decimal("0.00000000001"), linha
    print(f"{len(linhas)} linhas conferidas com 55 algarismos de precisão.")


if __name__ == "__main__":
    padrao = Path(__file__).resolve().parents[1] / "dados" / "poder.csv"
    conferir(Path(argv[1]) if len(argv) > 1 else padrao)
