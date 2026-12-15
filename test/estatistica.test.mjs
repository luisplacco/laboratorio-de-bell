import test from "node:test";
import assert from "node:assert/strict";
import { logCauda, limiar, avaliar } from "../src/estatistica.mjs";

test("cauda para p=3/4 coincide com somas inteiras independentes", () => {
  let linha = [1n];
  for (let n = 1; n <= 36; n++) {
    const anterior = linha;
    linha = Array.from({ length: n + 1 }, (_, k) =>
      (anterior[k] ?? 0n) + 3n * (anterior[k - 1] ?? 0n));
    let numerador = 0n;
    for (let k = n; k >= 0; k--) {
      numerador += linha[k];
      const exata = Number(numerador) / Number(4n ** BigInt(n));
      assert.ok(Math.abs(Math.exp(logCauda(n, k, 0.75)) / exata - 1) < 1e-11);
    }
  }
});

test("conserva números em escala log mesmo quando o valor p seria arredondado a zero", () => {
  assert.ok(Math.abs(logCauda(100000, 100000, 0.75) - 100000 * Math.log(0.75)) < 1e-9);
  assert.equal(logCauda(50, 51, 1), -Infinity);
  assert.equal(logCauda(50, 1, 0), -Infinity);
  assert.equal(logCauda(50, 0, 0), 0);
});

test("limiar é o primeiro resultado compatível com o nível fixado", () => {
  assert.equal(limiar(4), 5);
  for (const n of [40, 250, 1000, 5000]) {
    const k = limiar(n);
    assert.ok(Math.exp(logCauda(n, k, 0.75)) <= 0.05);
    assert.ok(Math.exp(logCauda(n, k - 1, 0.75)) > 0.05);
  }
});

test("ausências entram como derrotas no cálculo do valor p", () => {
  const resultado = avaliar({ n: 100, vitorias: 50, esperado: 0.5, taxaDetectadas: 1 });
  assert.ok(resultado.p > 0.999999);
  assert.equal(resultado.significativo, false);
  assert.ok(resultado.poder < 1e-9);
});
