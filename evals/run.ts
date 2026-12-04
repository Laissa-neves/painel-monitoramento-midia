import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buscarEmpresa } from "../src/empresas";
import { responderPergunta } from "../src/lib/chat";
import { criarProvedor } from "../src/lib/llm";
import { casoSchema, pontuar, resumir } from "./pontuacao";

const pasta = import.meta.dirname;
const casos = casoSchema.array().parse(JSON.parse(readFileSync(path.join(pasta, "casos.json"), "utf8")));
const provedor = criarProvedor();
// taxa de acerto mínima para terminar sem erro; 0 desliga o corte
const minimo = Number(process.env.EVALS_MIN ?? 0.7);

async function main() {
  const resultados = [];
  for (const caso of casos) {
    const empresa = buscarEmpresa(caso.empresa);
    if (!empresa) throw new Error(`empresa desconhecida no caso ${caso.id}`);
    const inicio = performance.now();
    const resposta = await responderPergunta({ pergunta: caso.pergunta, idioma: caso.idioma, empresa, provedor });
    const nota = pontuar(caso, resposta.resposta, resposta.citadas);
    const ms = Math.round(performance.now() - inicio);
    resultados.push({ ...caso, ...nota, citadas: resposta.citadas, resposta: resposta.resposta, ms });

    const marca = nota.acertou ? "ok   " : "falha";
    console.log(
      `${marca} ${caso.id.padEnd(34)} precisão ${nota.precisao.toFixed(2)}  cobertura ${nota.cobertura.toFixed(2)}  citou [${resposta.citadas.join(", ")}]`,
    );
  }

  const total = resumir(resultados);
  console.log(
    `\nProvedor: ${provedor.nome}\n` +
      `Acerto: ${total.acertos} de ${total.casos} (${(total.taxaAcerto * 100).toFixed(1)}%)\n` +
      `Precisão das fontes citadas: ${(total.precisaoFontes * 100).toFixed(1)}%\n` +
      `Cobertura das fontes esperadas: ${(total.coberturaFontes * 100).toFixed(1)}%`,
  );

  mkdirSync(path.join(pasta, "resultados"), { recursive: true });
  writeFileSync(
    path.join(pasta, "resultados", "ultimo.json"),
    `${JSON.stringify({ provedor: provedor.nome, em: new Date().toISOString(), total, resultados }, null, 2)}\n`,
  );

  if (total.taxaAcerto < minimo) {
    console.error(`\nTaxa de acerto abaixo do mínimo (${minimo}).`);
    process.exit(1);
  }
}

main();
