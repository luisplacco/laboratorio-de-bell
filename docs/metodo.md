# Método

## Das perguntas ao limite clássico

Em cada rodada o árbitro sorteia dois bits uniformes e independentes, x e y. Alice recebe x, Bob recebe y. Eles devolvem a e b. A condição de vitória é a XOR b = xy. As quatro condições seriam simultaneamente satisfeitas se a paridade de seus lados esquerdos fosse 1. Cada resposta aparece duas vezes, de modo que a paridade é 0. Pelo menos uma condição falha. A enumeração em código encontra oito tabelas que acertam três condições e oito que acertam uma. Uma mistura de tabelas com aleatoriedade compartilhada ainda respeita o limite de 75%.

## Da regra de Born à previsão quântica

O simulador prepara a mistura ρ = v |Φ⁺⟩⟨Φ⁺| + (1−v)I/4, com |Φ⁺⟩ = (|00⟩+|11⟩)/√2. Para ângulo θ em graus no plano XZ, o observável é Z cos θ + X sen θ. Os projetores de saída são (I + (−1)ᵃ A)/2 e (I + (−1)ᵇ B)/2.

Em Φ⁺, as correlações XX e ZZ valem 1, as cruzadas XZ e ZX são zero e os estados reduzidos são maximamente mistos. O traço de ρ com o produto dos projetores dá

```text
E(x,y) = v cos(Ax − By)
P(a,b | x,y) = [1 + (−1)^(a+b) E(x,y)] / 4
S = E(0,0) + E(0,1) + E(1,0) − E(1,1)
P(vitória) = (4+S)/8
```

Com observáveis em 0°, 90° e 45°, −45°, o estado ideal alcança S = 2√2. Com os mesmos ângulos e ruído branco, S = 2√2 v. A violação estrita começa acima de v = 1/√2 ≈ 70,71%. Esse limiar descreve a desigualdade e o protocolo simulados. A presença de emaranhamento por si só é uma pergunta separada.

## Ruído, amostragem e o valor p

Se o número N de rodadas foi fixado antes de coletar a amostra, calcule a cauda P(Binomial(N, 0,75) ≥ W), em que W é o número de vitórias. Sob o modelo local, com perguntas frescas e independentes dos dispositivos, a probabilidade condicional de vencer cada rodada é no máximo 0,75. Pode-se acoplar as vitórias a uniformes Uᵢ e dominar a soma por indicadores Uᵢ ≤ 0,75. Assim a cauda serve como cota mesmo se a estratégia local guardar memória, desde que mantenha as hipóteses do sorteio e da localidade.

A simulação estima a pontuação por 8W/N − 4. Esse estimador usa o sorteio uniforme para ponderar as perguntas em média. O programa evita calcular o valor p sobre uma média de correlações em grupos de tamanhos diferentes.

O menor W com cauda ≤ 0,05 define a decisão. O poder é a chance de cruzar esse limiar com o modelo alternativo, assumindo rodadas independentes e a taxa teórica escolhida. Um poder de 80% significa que cerca de uma em cinco amostras de mesmo tamanho ainda deixaria de cruzar o limiar. Selecionar a semente, o tamanho de amostra ou o resultado depois de observar os dados altera a interpretação do teste. Comparar configurações na simulação serve para explorar os modelos.

## A lacuna de detecção

Alice e Bob compartilham bits ocultos g e z, uniformes e independentes. Alice detecta apenas se x = g e devolve z. Bob sempre devolve z XOR gy. Cada lado usa sua pergunta local e os bits compartilhados. Nas rodadas aceitas, g = x e o resultado sempre satisfaz a condição de vitória. Em média, metade das rodadas desaparece e o escore pós-selecionado usa uma amostra condicionada às perguntas. Quando cada tentativa conta e uma ausência vale derrota, a taxa volta a 50%. A interface mostra as duas taxas e usa a contagem de todas as tentativas no teste.

## Referências

- Clauser, Horne, Shimony e Holt (1969), [Proposed Experiment to Test Local Hidden-Variable Theories](https://doi.org/10.1103/PhysRevLett.23.880).
- Cleve, Høyer, Toner e Watrous (2004), [Consequences and Limits of Nonlocal Strategies](https://arxiv.org/abs/quant-ph/0404076).
- Elkouss e Wehner (2016), [(Nearly) optimal P values for all Bell inequalities](https://doi.org/10.1038/npjqi.2016.26).
