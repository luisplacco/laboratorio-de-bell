# Laboratório de Bell

Duas pessoas recebem perguntas aleatórias e respondem sem conversar. No jogo CHSH, oito das 16 estratégias clássicas determinísticas ganham três quartos das rodadas. Um par de qubits emaranhados, medido nas bases certas, eleva essa taxa para cerca de 85,36%.

[**Abrir o laboratório**](https://luisplacco.github.io/laboratorio-de-bell/) · [Baixar HTML offline](https://github.com/luisplacco/laboratorio-de-bell/releases/latest/download/bell.html) · [Método e referências](docs/metodo.md)

## Três experimentos

1. **Estado ideal.** Abra com 400 rodadas. As quatro combinações de perguntas têm a mesma chance teórica de vitória. Mude os ângulos de Bloch para ver quanto a escolha das bases de medida importa.
2. **Ruído perto do limite.** Com 75% de visibilidade, a previsão fica em 76,52%. O [censo](dados/poder.csv) dá cerca de 11% de chance de rejeitar o limite clássico a 5% com 250 rodadas e 80% com 5.000. As chances vêm da distribuição binomial, calculada sem sorteio.
3. **Descartar perdas.** Um mecanismo inteiramente local vence todas as rodadas detectadas. Ao contar cada tentativa, a previsão cai para 50%. A simulação mostra as duas taxas e usa todas as rodadas no cálculo do valor p.

O teste pressupõe perguntas uniformes e um número de rodadas escolhido antes da coleta. As amostras vêm de uma simulação reproduzível. O mesmo motor roda no terminal e na página.

## Reproduzir

Use Node.js 20 ou superior. O laboratório não instala pacotes.

```powershell
npm test
node cli.mjs --modo quantico --n 250 --visibilidade 0.75 --semente 42
node cli.mjs --modo deteccao --n 400
node cli.mjs censo dados/poder.csv
npm run build
```

Abra `dist/bell.html` em um navegador ou use `ABRIR LABORATORIO.bat` no Windows. Para uma conferência independente do CSV em Python, execute `python experimentos/conferir.py`.

## Referências de interface

A bancada traz a fonte e os instrumentos de medida para o centro, como na mesa óptica do [Quantum Flytrap Virtual Lab](https://arxiv.org/abs/2203.13300). A previsão responde imediatamente aos controles, seguindo a interação direta do [Quirk, de Craig Gidney](https://github.com/Strilanc/Quirk). Os controles e o desenho da bancada são específicos para as perguntas e resultados do CHSH.
