import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { casoSchema, pontuar, resumir, type Caso } from "../evals/pontuacao";
import { buscarEmpresa } from "@/empresas";
import { responderPergunta } from "@/lib/chat";
import { ProvedorSimulado } from "@/lib/llm/simulado";
import { NOTICIAS } from "@/lib/noticias";

const caso: Caso = {
  id: "teste",
  empresa: "lumeva",
  idioma: "pt",
  pergunta: "?",
  contem: ["R$ 50 mil", "Rio Sereno"],
  fontes: ["lum-014", "lum-041"],
};

describe("pontuação dos evals", () => {
  it("acerta quando todos os trechos aparecem, sem diferenciar acento e maiúsculas", () => {
    expect(pontuar(caso, "Multa de r$ 50 MIL em rio sereno", ["lum-014"]).acertou).toBe(true);
    expect(pontuar(caso, "Multa de R$ 50 mil", []).faltando).toEqual(["Rio Sereno"]);
  });

  it("precisão é a fração das citadas que eram esperadas; cobertura, a fração das esperadas que foram citadas", () => {
    const nota = pontuar(caso, "", ["lum-014", "lum-001"]);
    expect(nota.precisao).toBe(0.5);
    expect(nota.cobertura).toBe(0.5);
  });

  it("quando nada deve ser citado, não citar vale 1 e citar vale 0", () => {
    const semFonte = { ...caso, fontes: [] };
    expect(pontuar(semFonte, "", [])).toMatchObject({ precisao: 1, cobertura: 1 });
    expect(pontuar(semFonte, "", ["lum-001"])).toMatchObject({ precisao: 0, cobertura: 0 });
  });

  it("resume as médias", () => {
    const total = resumir([
      { acertou: true, faltando: [], precisao: 1, cobertura: 1 },
      { acertou: false, faltando: ["x"], precisao: 0.5, cobertura: 0 },
    ]);
    expect(total).toEqual({ casos: 2, acertos: 1, taxaAcerto: 0.5, precisaoFontes: 0.75, coberturaFontes: 0.5 });
  });
});

describe("casos de avaliação", () => {
  const casos = casoSchema
    .array()
    .parse(JSON.parse(readFileSync(path.resolve(import.meta.dirname, "../evals/casos.json"), "utf8")));

  it("têm ids únicos e só apontam para notícias da própria empresa", () => {
    expect(casos.length).toBeGreaterThanOrEqual(20);
    expect(new Set(casos.map((c) => c.id)).size).toBe(casos.length);
    for (const c of casos) {
      for (const id of c.fontes) expect(NOTICIAS.find((n) => n.id === id)?.empresa).toBe(c.empresa);
    }
  });

  it("rodam inteiros no modo simulado", async () => {
    const provedor = new ProvedorSimulado();
    const notas = [];
    for (const c of casos) {
      const resposta = await responderPergunta({ ...c, empresa: buscarEmpresa(c.empresa)!, provedor });
      notas.push(pontuar(c, resposta.resposta, resposta.citadas));
    }
    expect(resumir(notas).taxaAcerto).toBeGreaterThanOrEqual(0.9);
  });
});
