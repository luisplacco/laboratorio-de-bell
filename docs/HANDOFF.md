# Estado do projeto

O motor simula as quatro perguntas do jogo CHSH, ruído branco no estado Φ⁺ e
perdas de detecção no modelo local. O teste usa cauda binomial para tamanho
fixo. A verificação Decimal roda sem dependências em Python. Consulte o
[método](metodo.md) para as hipóteses e as referências.

A interface é empacotada com `npm run build`. O HTML serve como arquivo
offline e como `index.html` na branch `gh-pages`. A verificação de uma versão
inclui `npm test`, `python experimentos/conferir.py` e a comparação do SHA-256
entre os arquivos público e local.

Uma extensão experimental é comparar o ruído branco com erros assimétricos
nas medições. Essa extensão exige recalcular as probabilidades condicionais e
reproduzir a taxa de vitória por par de perguntas.
