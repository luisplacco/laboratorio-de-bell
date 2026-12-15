const porId = id => document.getElementById(id);
const escrever = (id, valor) => { porId(id).textContent = valor; };
const formato = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const inteiro = new Intl.NumberFormat("pt-BR");
const percentual = taxa => formato.format(100 * taxa) + "%";

const formulario = porId("formulario");
const matriz = porId("grupos");
const grafico = porId("grafico");
const entradasAngulo = [...formulario.querySelectorAll("[name=angulo]")];
const botoesPergunta = [...formulario.querySelectorAll("[data-x], [data-y]")];
const modelos = {
  quantico: { simbolo: "Φ⁺", descricao: "par com ruído", nome: "Par de qubits" },
  local: { simbolo: "z", descricao: "bit compartilhado", nome: "Estratégia clássica" },
  deteccao: { simbolo: "g, z", descricao: "bits compartilhados", nome: "Estratégia com perdas" }
};

let x = 0;
let y = 0;
let ultimaAmostra;
let previsaoAtual;

function opcoesDaTela() {
  const modo = porId("modo").value;
  return {
    modo, n: porId("n").valueAsNumber, semente: porId("semente").valueAsNumber,
    visibilidade: modo === "quantico" ? porId("visibilidade").valueAsNumber : 1,
    angulos: modo === "quantico" ? entradasAngulo.map(campo => campo.valueAsNumber) : ANGULOS
  };
}

function rotuloP(log10P) {
  if (log10P >= -3) {
    return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 4 }).format(10 ** log10P);
  }
  const expoente = Math.floor(log10P);
  const mantissa = (10 ** (log10P - expoente)).toFixed(2);
  return mantissa === "10.00" ? "1,00e" + (expoente + 1)
    : mantissa.replace(".", ",") + "e" + expoente;
}

function destacarPergunta() {
  for (const botao of botoesPergunta) {
    const { x: perguntaAlice, y: perguntaBob } = botao.dataset;
    const ativo = perguntaAlice !== undefined ? Number(perguntaAlice) === x : Number(perguntaBob) === y;
    botao.setAttribute("aria-pressed", String(ativo));
  }
  for (const [i, campo] of entradasAngulo.entries()) {
    campo.parentElement.classList.toggle("ativo", i === x || i === 2 + y);
  }
  for (const linha of matriz.rows) {
    linha.classList.toggle("selecionada", linha.dataset.par === String(x) + String(y));
  }
}

function mostrarGrupos(grupos) {
  matriz.replaceChildren(...grupos.map(grupo => {
    const { x, y, n, detectadas, vitorias } = grupo;
    const tr = document.createElement("tr");
    tr.dataset.par = String(x) + String(y);
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = tr.dataset.par;
    tr.append(th);
    for (const valor of [n, detectadas, vitorias]) {
      const td = document.createElement("td");
      td.textContent = inteiro.format(valor);
      tr.append(td);
    }
    return tr;
  }));
  destacarPergunta();
}

function desenhar() {
  if (!previsaoAtual || grafico.clientWidth < 90) return;
  const { taxaIdeal, taxa, visibilidade } = previsaoAtual;
  const escala = Math.min(3, window.devicePixelRatio || 1);
  const largura = grafico.clientWidth;
  const altura = grafico.clientHeight;
  grafico.width = Math.round(largura * escala);
  grafico.height = Math.round(altura * escala);
  const ctx = grafico.getContext("2d");
  if (!ctx) return;
  ctx.scale(escala, escala);
  const px = valor => 42 + valor * (largura - 59);
  const py = valor => 12 + (1 - valor) * (altura - 36);

  ctx.font = "12px Consolas, monospace";
  ctx.textBaseline = "middle";
  for (const nivel of [0, 0.25, 0.5, 0.75, 1]) {
    ctx.beginPath();
    ctx.lineWidth = 1;
    ctx.setLineDash(nivel === LIMITE_LOCAL ? [5, 5] : []);
    ctx.strokeStyle = nivel === LIMITE_LOCAL ? "#98512b" : "#cbd2c8";
    ctx.moveTo(px(0), py(nivel));
    ctx.lineTo(px(1), py(nivel));
    ctx.stroke();
    ctx.fillStyle = "#4d5b56";
    ctx.fillText(percentual(nivel), 0, py(nivel));
  }
  ctx.setLineDash([]);
  ctx.textAlign = "center";
  for (const nivel of [0, 0.25, 0.5, 0.75, 1]) {
    ctx.fillText(formato.format(100 * nivel), px(nivel), altura - 10);
  }
  ctx.beginPath();
  ctx.strokeStyle = "#136b57";
  ctx.lineWidth = 2.5;
  ctx.moveTo(px(0), py(0.5));
  ctx.lineTo(px(1), py(taxaIdeal));
  ctx.stroke();

  ctx.beginPath();
  ctx.fillStyle = "#192523";
  ctx.arc(px(visibilidade), py(taxa), 4.5, 0, Math.PI * 2);
  ctx.fill();

  grafico.setAttribute("aria-label", "Previsão de 50% com ruído total e "
    + percentual(taxaIdeal) + " para o estado ideal. Limite clássico de 75%. Ponto selecionado "
    + percentual(visibilidade) + " de visibilidade e " + percentual(taxa) + " de vitórias.");
}

function mostrarDistribuicao(modo, visibilidade, angulos) {
  const alvos = x & y;
  const distrib = porId("probabilidades");
  escrever("par", String(x) + String(y));
  escrever("regra-par", alvos === 0 ? "Respostas iguais vencem." : "Respostas diferentes vencem.");
  if (modo === "quantico" && !angulos.every(Number.isFinite)) {
    mostrarAngulosInvalidos(distrib);
    return;
  }
  const rotulos = ["00", "01", "10", "11"];
  let chances;
  if (modo === "quantico") {
    chances = distribuicao(x, y, visibilidade, angulos);
  } else if (modo === "local") {
    chances = [0.5, 0, 0, 0.5];
  } else {
    rotulos.push("Sem detecção");
    chances = alvos === 0 ? [0.25, 0, 0, 0.25, 0.5] : [0, 0.25, 0.25, 0, 0.5];
  }
  distrib.replaceChildren(...rotulos.map((rotulo, i) => {
    const li = document.createElement("li");
    const legenda = document.createElement("span");
    const resposta = document.createElement("b");
    resposta.textContent = rotulo;
    legenda.append(resposta, document.createTextNode(percentual(chances[i])));
    const barra = document.createElement("meter");
    barra.min = 0;
    barra.max = 1;
    barra.value = chances[i];
    const ganha = i < 4 && (((i >> 1) ^ (i & 1)) === alvos);
    li.classList.toggle("ganha", ganha);
    barra.setAttribute("aria-label", rotulo + (ganha ? ", resposta vencedora" : ""));
    li.append(legenda, barra);
    return li;
  }));
}

function mostrarAngulosInvalidos(distrib) {
  distrib.replaceChildren();
  escrever("regra-par", "Preencha os quatro ângulos para calcular a previsão.");
}

function preparar() {
  const { modo, visibilidade, angulos } = opcoesDaTela();
  const eQuantico = modo === "quantico";
  porId("controle-ruido").hidden = !eQuantico;
  for (const campo of entradasAngulo) {
    campo.disabled = !eQuantico;
    campo.parentElement.hidden = !eQuantico;
  }
  escrever("v-valor", percentual(visibilidade));
  escrever("fonte-simbolo", modelos[modo].simbolo);
  escrever("fonte-texto", modelos[modo].descricao);
  mostrarDistribuicao(modo, visibilidade, angulos);
  const angulosValidos = angulos.every(Number.isFinite);
  previsaoAtual = eQuantico && angulosValidos
    ? { visibilidade, taxa: prever(visibilidade, angulos).taxa, taxaIdeal: prever(1, angulos).taxa }
    : undefined;
  porId("curva").hidden = !previsaoAtual;
  porId("perdas").hidden = eQuantico || ultimaAmostra?.modo !== "deteccao";
  porId("classico").hidden = eQuantico || ultimaAmostra?.modo !== "local";
  desenhar();
}

function mostrar(amostra) {
  const teste = avaliar(amostra);
  escrever("amostra", inteiro.format(amostra.n) + " rodadas");
  escrever("taxa", percentual(amostra.taxa));
  escrever("contagem", inteiro.format(amostra.vitorias) + " de " + inteiro.format(amostra.n));
  escrever("previsao", percentual(amostra.esperado));
  escrever("modelo-amostra", modelos[amostra.modo].nome);
  escrever("p", rotuloP(teste.log10P));
  escrever("decisao", teste.significativo ? "Abaixo do nível de 5%" : "Limiar de 5% não atingido");
  const limiarTexto = teste.minimo > amostra.n
    ? "Este tamanho de amostra não permite cruzar o limiar de 5%."
    : "Limiar de 5% em " + inteiro.format(teste.minimo) + " vitórias.";
  escrever("resumo", "Pontuação estimada " + formato.format(amostra.pontuacao)
    + " · " + limiarTexto + " Chance prevista de cruzá-lo " + percentual(teste.poder) + ".");
  porId("perdas").hidden = amostra.modo !== "deteccao";
  porId("classico").hidden = amostra.modo !== "local";
  if (amostra.modo === "deteccao") {
    escrever("pos", amostra.taxaDetectadas === null ? "sem detecção" : percentual(amostra.taxaDetectadas));
    escrever("todas", percentual(amostra.taxa));
  }
  mostrarGrupos(amostra.grupos);
  ultimaAmostra = amostra;
  escrever("pendente", "");
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();
  preparar();
  mostrar(simular(opcoesDaTela()));
});
formulario.addEventListener("input", () => {
  preparar();
  escrever("pendente", ultimaAmostra ? "A coleta exibida é da execução anterior." : "");
});

for (const botao of botoesPergunta) {
  botao.addEventListener("click", () => {
    if (botao.dataset.x !== undefined) x = Number(botao.dataset.x);
    if (botao.dataset.y !== undefined) y = Number(botao.dataset.y);
    destacarPergunta();
    const { modo, visibilidade, angulos } = opcoesDaTela();
    mostrarDistribuicao(modo, visibilidade, angulos);
  });
}
for (const botao of document.querySelectorAll("[data-cenario]")) {
  botao.addEventListener("click", () => {
    const cenario = botao.dataset.cenario;
    porId("modo").value = cenario === "perdas" ? "deteccao" : "quantico";
    porId("visibilidade").value = cenario === "ruido" ? 0.75 : 1;
    porId("n").value = 400;
    porId("semente").value = 20261215;
    entradasAngulo.forEach((campo, indice) => { campo.value = ANGULOS[indice]; });
    x = 0;
    y = 0;
    preparar();
    formulario.requestSubmit();
  });
}

new ResizeObserver(desenhar).observe(grafico);
preparar();
mostrar(simular(opcoesDaTela()));
