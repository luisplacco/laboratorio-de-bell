# Estado do projeto

O motor simula as quatro perguntas do jogo CHSH, ruído branco no estado Φ⁺ e
perdas de detecção no modelo local. O teste usa cauda binomial para tamanho
fixo. A verificação Decimal roda sem dependências em Python. Consulte o
[método](metodo.md) para as hipóteses e as referências.

Uma extensão experimental é comparar o ruído branco com erros assimétricos
nas medições. Essa extensão exige recalcular as probabilidades condicionais e
reproduzir a taxa de vitória por par de perguntas.
