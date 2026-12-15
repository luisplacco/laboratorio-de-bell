const porId = id => document.getElementById(id);
const escrever = (id, valor) => { porId(id).textContent = valor; };
const formato = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const inteiro = new Intl.NumberFormat("pt-BR");
const percentual = taxa => formato.format(100 * taxa) + "%";

const formulario = porId("formulario");
const matriz = porId("grupos");
const grafico = porId("grafico");
const entradasAngulo = [...formulario.querySelectorAll("[name=angulo]")];

function opcoesDaTela() {
  const modo = porId("modo").value;
  return {
    modo, n: porId("n").valueAsNumber, semente: porId("semente").valueAsNumber,
    visibilidade: modo === "quantico" ? porId("visibilidade").valueAsNumber : 1,
    angulos: modo === "quantico" ? entradasAngulo.map(campo => campo.valueAsNumber) : ANGULOS
  };
}

function atualizarSelecao() {
  porId("quantico").hidden = porId("modo").value !== "quantico";
  porId("quantico").disabled = porId("quantico").hidden;
  escrever("v-valor", percentual(porId("visibilidade").valueAsNumber));
}

function rotuloP(log10P) {
  if (log10P >= -3) {
    return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 4 })
      .format(10 ** log10P);
  }
  const expoente = Math.floor(log10P);
  const mantissa = (10 ** (log10P - expoente)).toFixed(2);
  return mantissa === "10.00"
    ? "1,00e" + (expoente + 1)
    : mantissa.replace(".", ",") + "e" + expoente;
}

function mostrarGrupos(grupos) {
  matriz.replaceChildren(...grupos.map(({ x, y, n, detectadas, vitorias }) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = String(x) + String(y);
    tr.append(th);
    for (const valor of [x & y ? "01 ou 10" : "00 ou 11", n, detectadas, vitorias]) {
      const td = document.createElement("td");
      td.textContent = typeof valor === "number" ? inteiro.format(valor) : valor;
      tr.append(td);
    }
    return tr;
  }));
}

let ultima;
function desenhar() {
  if (ultima?.modo !== "quantico" || grafico.clientWidth < 90) return;
  const pontos = prever(1, ultima.angulos);
  const escala = Math.min(3, window.devicePixelRatio || 1);
  const largura = grafico.clientWidth;
  const altura = grafico.clientHeight;
  grafico.width = Math.round(largura * escala);
  grafico.height = Math.round(altura * escala);
  const ctx = grafico.getContext("2d");
  if (!ctx) return;
  ctx.scale(escala, escala);
  const x = valor => 45 + valor * (largura - 65);
  const y = valor => 14 + (1 - valor) * (altura - 43);

  ctx.font = "12px Consolas, monospace";
  ctx.textBaseline = "middle";
  for (const nivel of [0, 0.25, 0.5, 0.75, 1]) {
    ctx.beginPath();
    ctx.lineWidth = 1;
    ctx.setLineDash(nivel === LIMITE_LOCAL ? [5, 5] : []);
    ctx.strokeStyle = nivel === LIMITE_LOCAL ? "#f2cc7d" : "#375249";
    ctx.moveTo(x(0), y(nivel));
    ctx.lineTo(x(1), y(nivel));
    ctx.stroke();
    ctx.fillStyle = "#bbcfc2";
    ctx.fillText(percentual(nivel), 0, y(nivel));
  }
  ctx.setLineDash([]);
  ctx.textAlign = "center";
  for (const nivel of [0, 0.25, 0.5, 0.75, 1]) {
    ctx.fillText(formato.format(nivel * 100), x(nivel), altura - 12);
  }
  ctx.beginPath();
  ctx.strokeStyle = "#b5ecc0";
  ctx.lineWidth = 3;
  ctx.moveTo(x(0), y(0.5));
  ctx.lineTo(x(1), y(pontos.taxa));
  ctx.stroke();

  ctx.beginPath();
  ctx.fillStyle = "#f4eedb";
  ctx.arc(x(ultima.visibilidade), y(ultima.esperado), 5, 0, Math.PI * 2);
  ctx.fill();

  grafico.setAttribute("aria-label", "Taxa de vitória esperada entre 50% com ruído total e "
    + percentual(pontos.taxa) + " no estado ideal. Limite clássico de 75%. Ponto selecionado "
    + percentual(ultima.visibilidade) + " de visibilidade e " + percentual(ultima.esperado) + " de vitórias.");
}

function mostrar(amostra) {
  ultima = amostra;
  const teste = avaliar(amostra);
  escrever("amostra", inteiro.format(amostra.n) + " RODADAS");
  escrever("taxa", percentual(amostra.taxa));
  escrever("contagem", inteiro.format(amostra.vitorias) + " de " + inteiro.format(amostra.n));
  escrever("previsao", percentual(amostra.esperado));
  escrever("p", rotuloP(teste.log10P));
  escrever("decisao", teste.significativo ? "Abaixo do nível de 5%" : "Limiar de 5% não atingido");
  const limiarTexto = teste.minimo > amostra.n
    ? "Este tamanho de amostra não permite cruzar o limiar de 5%."
    : "Limiar de 5% em " + inteiro.format(teste.minimo) + " vitórias.";
  escrever("resumo", "Pontuação estimada " + formato.format(amostra.pontuacao)
    + " · " + limiarTexto + " Chance prevista de cruzar o limiar " + percentual(teste.poder) + ".");
  porId("bloco-grafico").hidden = amostra.modo !== "quantico";
  porId("perdas").hidden = amostra.modo !== "deteccao";
  porId("classico").hidden = amostra.modo !== "local";
  if (amostra.modo === "deteccao") {
    escrever("pos", amostra.taxaDetectadas === null ? "nenhuma detecção" : percentual(amostra.taxaDetectadas));
    escrever("todas", percentual(amostra.taxa));
  }
  mostrarGrupos(amostra.grupos);
  escrever("pendente", "");
  desenhar();
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();
  mostrar(simular(opcoesDaTela()));
});
formulario.addEventListener("input", () => {
  atualizarSelecao();
  escrever("pendente", "Simule para aplicar a configuração.");
});
for (const botao of document.querySelectorAll("[data-cenario]")) {
  botao.addEventListener("click", () => {
    const cenario = botao.dataset.cenario;
    porId("modo").value = cenario === "perdas" ? "deteccao" : "quantico";
    porId("visibilidade").value = cenario === "ruido" ? 0.75 : 1;
    porId("n").value = 400;
    porId("semente").value = 20261215;
    entradasAngulo.forEach((campo, indice) => { campo.value = ANGULOS[indice]; });
    atualizarSelecao();
    formulario.requestSubmit();
  });
}

new ResizeObserver(desenhar).observe(porId("bloco-grafico"));
atualizarSelecao();
mostrar(simular(opcoesDaTela()));
