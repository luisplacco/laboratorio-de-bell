import { LIMITE_LOCAL, MAX_RODADAS } from "./chsh.mjs";

function somarLogs(a, b) {
  if (a === -Infinity) return b;
  const maior = Math.max(a, b);
  return maior + Math.log1p(Math.exp(Math.min(a, b) - maior));
}

/** ln P(X >= k), X binomial. Acumula a cauda em escala logarítmica. */
export function logCauda(n, k, p) {
  if (!Number.isInteger(n) || n < 0 || n > MAX_RODADAS
      || !Number.isInteger(k) || !(p >= 0 && p <= 1)) {
    throw new RangeError("Distribuição binomial inválida.");
  }
  if (k <= 0) return 0;
  if (k > n || p === 0) return -Infinity;
  if (p === 1) return 0;

  const logP = Math.log(p);
  const logQ = Math.log1p(-p);
  let logCoeficiente = 0;
  const m = Math.min(k, n - k);
  for (let i = 1; i <= m; i++) {
    logCoeficiente += Math.log((n - m + i) / i);
  }
  let termo = logCoeficiente + k * logP + (n - k) * logQ;
  let cauda = termo;
  for (let i = k; i < n; i++) {
    termo += Math.log((n - i) / (i + 1)) + logP - logQ;
    cauda = somarLogs(cauda, termo);
  }
  return Math.min(0, cauda);
}

/** Mínimo de vitórias que rejeita a 5% (ou alfa escolhido) para N fixo. */
export function limiar(n, alfa = 0.05) {
  if (!Number.isInteger(n) || n < 1 || n > MAX_RODADAS || !(alfa > 0 && alfa < 1)) {
    throw new RangeError("Use N positivo e alfa entre zero e um.");
  }
  const alvo = Math.log(alfa);
  let inferior = 1;
  let superior = n + 1; // n + 1 sinaliza que nem vencer todas basta.
  while (inferior < superior) {
    const meio = Math.floor((inferior + superior) / 2);
    if (logCauda(n, meio, LIMITE_LOCAL) <= alvo) superior = meio;
    else inferior = meio + 1;
  }
  return inferior;
}

export function avaliar(amostra, alfa = 0.05) {
  const { n, vitorias, esperado } = amostra;
  const minimo = limiar(n, alfa);
  const logP = logCauda(n, vitorias, LIMITE_LOCAL);
  return {
    alfa, minimo, significativo: vitorias >= minimo,
    p: Math.exp(logP),
    log10P: logP / Math.LN10,
    poder: Math.exp(logCauda(n, minimo, esperado))
  };
}
