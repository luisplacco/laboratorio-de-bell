import { isDeepStrictEqual } from "node:util";
import { writeFile } from "node:fs/promises";
import { ANGULOS, LIMIAR_VISIBILIDADE, prever, simular } from "./src/chsh.mjs";
import { avaliar, limiar, logCauda } from "./src/estatistica.mjs";

const csv = () => {
  const linhas = ["n,visibilidade,s_esperado,taxa_esperada,minimo,poder,alfa_real"];
  for (const n of [40, 100, 250, 500, 1000, 5000]) {
    const minimo = limiar(n);
    const alfaReal = Math.exp(logCauda(n, minimo, 0.75));
    for (const v of [0.6, LIMIAR_VISIBILIDADE, 0.75, 0.8, 0.9, 1]) {
      const { s, taxa } = prever(v);
      const poder = Math.exp(logCauda(n, minimo, taxa));
      // Precisão explícita para gerar o mesmo arquivo em versões diferentes de Node.
      linhas.push([n, v.toFixed(12), s.toFixed(12), taxa.toFixed(12),
        minimo, poder.toExponential(9), alfaReal.toExponential(9)].join(","));
    }
  }
  return linhas.join("\n") + "\n";
};

const ajuda = `node cli.mjs [--modo quantico|local|deteccao] [--n 400]
             [--visibilidade 1] [--semente 20261215] [--angulos 0,90,45,-45]
node cli.mjs censo [arquivo.csv]`;

const [comando, caminho, ...resto] = process.argv.slice(2);
try {
  if (comando === "--help") {
    console.log(ajuda);
  } else if (comando === "censo") {
    if (resto.length) throw new Error("Informe apenas um caminho para o CSV.");
    if (caminho) await writeFile(caminho, csv(), "utf8");
    else process.stdout.write(csv());
  } else {
    const argumentos = process.argv.slice(2);
    const chaves = new Map([
      ["--modo", "modo"], ["--n", "n"], ["--visibilidade", "visibilidade"],
      ["--semente", "semente"], ["--angulos", "angulos"]
    ]);
    const opcoes = {};
    for (let i = 0; i < argumentos.length; i += 2) {
      const chave = chaves.get(argumentos[i]);
      const valor = argumentos[i + 1];
      if (!chave || valor === undefined || valor === "" || Object.hasOwn(opcoes, chave)) {
        throw new Error("Opções inválidas. Use --help.");
      }
      opcoes[chave] = chave === "modo" ? valor
        : chave === "angulos" ? valor.split(",").map(item => item.trim() ? Number(item) : NaN)
        : Number(valor);
    }
    const amostra = simular(opcoes);
    const hipotese = avaliar(amostra);
    if (amostra.modo !== "quantico" && (opcoes.visibilidade !== undefined
        || !isDeepStrictEqual(amostra.angulos, ANGULOS))) {
      throw new Error("Ângulos e visibilidade são controles do modo quântico.");
    }
    console.log(JSON.stringify({ ...amostra, teste: hipotese }, null, 2));
  }
} catch (erro) {
  console.error(erro.message);
  process.exitCode = 1;
}
