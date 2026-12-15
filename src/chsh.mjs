export const ANGULOS = Object.freeze([0, 90, 45, -45]);
export const LIMITE_LOCAL = 0.75;
export const OTIMO_QUANTICO = (2 + Math.SQRT2) / 4;
export const LIMIAR_VISIBILIDADE = 1 / Math.SQRT2;
export const MAX_RODADAS = 100_000;
const RAD = Math.PI / 180;

/** Os bits 0 e 1 representam os autovalores +1 e -1. */
export function distribuicao(x, y, visibilidade, angulos = ANGULOS) {
  if (![x, y].every(bit => bit === 0 || bit === 1)) {
    throw new RangeError("Cada pergunta deve ser 0 ou 1.");
  }
  if (!(visibilidade >= 0 && visibilidade <= 1)
      || angulos.length !== 4 || !angulos.every(Number.isFinite)) {
    throw new RangeError("Use visibilidade entre 0 e 1 e quatro ângulos finitos.");
  }
  const alice = angulos[x] % 360;
  const bob = angulos[2 + y] % 360;
  const correlacao = visibilidade * Math.cos((alice - bob) * RAD);
  const iguais = (1 + correlacao) / 4;
  const distintos = (1 - correlacao) / 4;
  return [iguais, distintos, distintos, iguais]; // 00, 01, 10, 11
}

export function prever(visibilidade, angulos = ANGULOS) {
  const celulas = [];
  for (const x of [0, 1]) {
    for (const y of [0, 1]) {
      const probabilidades = distribuicao(x, y, visibilidade, angulos);
      const correlacao = probabilidades[0] + probabilidades[3]
        - probabilidades[1] - probabilidades[2];
      const vitoria = (x & y) === 0
        ? probabilidades[0] + probabilidades[3]
        : probabilidades[1] + probabilidades[2];
      celulas.push({ x, y, probabilidades, correlacao, vitoria });
    }
  }
  const [e00, e01, e10, e11] = celulas.map(celula => celula.correlacao);
  const s = e00 + e01 + e10 - e11;
  return { s, taxa: (s + 4) / 8, celulas };
}

/** Cada função binária tem quatro tabelas verdade, de 00 a 11. */
export function enumerarLocais() {
  const estrategias = [];
  for (let alice = 0; alice < 4; alice++) {
    for (let bob = 0; bob < 4; bob++) {
      let vitorias = 0;
      for (const x of [0, 1]) {
        for (const y of [0, 1]) {
          if ((((alice >> x) ^ (bob >> y)) & 1) === (x & y)) vitorias++;
        }
      }
      estrategias.push({ alice, bob, vitorias });
    }
  }
  return estrategias;
}

/** Mulberry32. A semente serve à reprodução de simulações. */
export function gerador(semente) {
  if (!Number.isInteger(semente) || semente < 0 || semente > 0xffffffff) {
    throw new RangeError("A semente deve ser um inteiro entre 0 e 4294967295.");
  }
  let estado = semente;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = Math.imul(estado ^ (estado >>> 15), estado | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

function sortearSaida(probabilidades, u) {
  for (let i = 0; i < 3; i++) {
    u -= probabilidades[i];
    if (u < 0) return i;
  }
  return 3;
}

export function simular({
  modo = "quantico", n = 400, semente = 20261215, visibilidade = 1, angulos = ANGULOS
} = {}) {
  if (!["quantico", "local", "deteccao"].includes(modo)) {
    throw new RangeError("Escolha quantico, local ou deteccao.");
  }
  if (!Number.isInteger(n) || n < 1 || n > MAX_RODADAS) {
    throw new RangeError("Use de 1 a 100000 rodadas.");
  }
  const previsao = prever(visibilidade, angulos);
  const sorteio = gerador(semente);
  const grupos = previsao.celulas.map(({ x, y }) =>
    ({ x, y, n: 0, detectadas: 0, vitorias: 0, saidas: [0, 0, 0, 0] }));
  for (let rodada = 0; rodada < n; rodada++) {
    const pergunta = Math.floor(sorteio() * 4);
    const z = sorteio() < 0.5 ? 0 : 1;
    const u = sorteio();
    const grupo = grupos[pergunta];
    const { x, y } = grupo;
    let a = z;
    let b = z;
    grupo.n++;
    if (modo === "quantico") {
      const saida = sortearSaida(previsao.celulas[pergunta].probabilidades, u);
      a = saida >> 1;
      b = saida & 1;
    } else if (modo === "deteccao") {
      const g = u < 0.5 ? 0 : 1;
      if (x !== g) continue; // Alice pode perder a detecção usando apenas x e g.
      b = z ^ (g & y);
    }
    grupo.detectadas++;
    grupo.saidas[2 * a + b]++;
    if ((a ^ b) === (x & y)) grupo.vitorias++;
  }
  const detectadas = grupos.reduce((total, grupo) => total + grupo.detectadas, 0);
  const vitorias = grupos.reduce((total, grupo) => total + grupo.vitorias, 0);
  const taxa = vitorias / n;
  const esperado = { quantico: previsao.taxa, local: LIMITE_LOCAL, deteccao: 0.5 }[modo];
  return {
    modo, n, semente, visibilidade, angulos: [...angulos], vitorias, detectadas, taxa,
    taxaDetectadas: detectadas ? vitorias / detectadas : null,
    pontuacao: 8 * taxa - 4, esperado, grupos
  };
}
