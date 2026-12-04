import { writeFileSync } from "node:fs";
import path from "node:path";
import { gerarNoticias, SEMENTE } from "../src/lib/gerador";

const destino = path.resolve(import.meta.dirname, "../src/data/noticias.json");
const noticias = gerarNoticias(SEMENTE);

writeFileSync(destino, `${JSON.stringify(noticias, null, 2)}\n`);
console.log(`${noticias.length} notícias gravadas em src/data/noticias.json (semente ${SEMENTE})`);
