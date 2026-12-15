import { readFileSync, mkdirSync, writeFileSync } from "node:fs";

const raiz = new URL("../", import.meta.url);
const ler = caminho => readFileSync(new URL(caminho, raiz), "utf8");
const codigo = ["src/chsh.mjs", "src/estatistica.mjs", "web/app.mjs"]
  .map(caminho => ler(caminho).replace(/^import .*;\n/gm, "").replace(/^export /gm, ""))
  .join("\n");
const html = ler("web/index.html")
  .replace("/* CSS */", () => ler("web/style.css"))
  .replace("/* JS */", () => '"use strict";\n' + codigo);
mkdirSync(new URL("dist/", raiz), { recursive: true });
writeFileSync(new URL("dist/bell.html", raiz), html);
console.log("Abra dist/bell.html no navegador.");
