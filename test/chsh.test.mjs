import test from "node:test";
import assert from "node:assert/strict";
import {
  distribuicao, enumerarLocais, LIMIAR_VISIBILIDADE, OTIMO_QUANTICO, prever, simular
} from "../src/chsh.mjs";

const proximo = (valor, esperado) => assert.ok(Math.abs(valor - esperado) < 1e-12);

test("as 16 tabelas verdade locais ganham uma ou três perguntas", () => {
  const estrategias = enumerarLocais();
  assert.equal(estrategias.length, 16);
  assert.equal(estrategias.filter(e => e.vitorias === 3).length, 8);
  assert.equal(estrategias.filter(e => e.vitorias === 1).length, 8);
});

test("Phi+ alcança a cota de Tsirelson e o ruído escala as correlações", () => {
  proximo(prever(1).s, 2 * Math.SQRT2);
  proximo(prever(1).taxa, OTIMO_QUANTICO);
  proximo(prever(0).taxa, 0.5);
  proximo(prever(LIMIAR_VISIBILIDADE).s, 2);
  proximo(prever(1, [0, 90, 90, -90]).s, 2);
});

test("as quatro distribuições normalizam e não sinalizam", () => {
  for (const { x, y } of prever(0.8).celulas) {
    const [p00, p01, p10, p11] = distribuicao(x, y, 0.8, [13, 101, 48, -37]);
    proximo(p00 + p01 + p10 + p11, 1);
    proximo(p00 + p01, 0.5);
    proximo(p00 + p10, 0.5);
  }
});

test("detecção local ganha toda rodada retida e perde nas descartadas", () => {
  const amostra = simular({ modo: "deteccao", n: 10000, semente: 42 });
  assert.equal(amostra.detectadas, amostra.vitorias);
  assert.equal(amostra.taxaDetectadas, 1);
  assert.ok(Math.abs(amostra.taxa - 0.5) < 0.02);
  assert.equal(amostra.grupos.reduce((soma, g) => soma + g.n, 0), amostra.n);
  assert.deepEqual(amostra, simular({ modo: "deteccao", n: 10000, semente: 42 }));
});

test("a taxa simulada do estado ideal acompanha a previsão", () => {
  const dados = simular({ n: 20000, semente: 1729 });
  assert.ok(Math.abs(dados.taxa - OTIMO_QUANTICO) < 0.01);
  assert.equal(dados.detectadas, dados.n);
});

test("valida entradas e representa rodada sem detecção sem divisão por zero", () => {
  assert.throws(() => simular({ semente: -1 }), RangeError);
  assert.throws(() => prever(2), RangeError);
  assert.throws(() => simular({ n: 0 }), RangeError);
  assert.throws(() => simular({ modo: "outro" }), RangeError);
  const ausente = Array.from({ length: 10 }, (_, semente) =>
    simular({ modo: "deteccao", n: 1, semente })).find(item => item.detectadas === 0);
  assert.equal(ausente.taxaDetectadas, null);
});
