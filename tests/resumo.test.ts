import { describe, expect, it } from "vitest";
import { buscarEmpresa } from "@/empresas";
import { ProvedorSimulado } from "@/lib/llm/simulado";
import { NOTICIAS } from "@/lib/noticias";
import { gerarResumo, janelaDoPeriodo } from "@/lib/resumo";

const provedor = new ProvedorSimulado();
const trevvo = buscarEmpresa("trevvo")!;

describe("janela do período", () => {
  it("conta para trás a partir do último dia, incluindo ele", () => {
    expect(janelaDoPeriodo("dia", "2026-11-30")).toEqual({ inicio: "2026-11-30", fim: "2026-11-30" });
    expect(janelaDoPeriodo("semana", "2026-11-30")).toEqual({ inicio: "2026-11-24", fim: "2026-11-30" });
    expect(janelaDoPeriodo("mes", "2026-11-30")).toEqual({ inicio: "2026-11-01", fim: "2026-11-30" });
  });
});

describe("resumo no modo simulado", () => {
  it.each(["dia", "semana", "mes"] as const)("resumo %s conta só as notícias da janela e cita ids dela", async (periodo) => {
    const resumo = await gerarResumo({ periodo, idioma: "pt", empresa: trevvo, provedor });
    const naJanela = NOTICIAS.filter((n) => n.empresa === "trevvo" && n.data >= resumo.inicio && n.data <= resumo.fim);

    expect(resumo.total).toBe(naJanela.length);
    expect(resumo.porSentimento.positivo + resumo.porSentimento.neutro + resumo.porSentimento.negativo).toBe(
      naJanela.length,
    );
    const ids = new Set(naJanela.map((n) => n.id));
    expect(resumo.citadas.every((id) => ids.has(id))).toBe(true);
    expect(resumo.fontes.map((f) => f.id)).toEqual(resumo.citadas);
  });

  it("o resumo mensal traz destaque positivo e ponto de atenção com citação", async () => {
    const resumo = await gerarResumo({ periodo: "mes", idioma: "pt", empresa: trevvo, provedor });
    expect(resumo.texto).toMatch(/Destaque positivo: .+ \[tre-\d{3}\]/);
    expect(resumo.texto).toMatch(/Ponto de atenção: .+ \[tre-\d{3}\]/);
    expect(resumo.citadas).toHaveLength(2);
  });

  it("sai no idioma pedido", async () => {
    const resumo = await gerarResumo({ periodo: "mes", idioma: "en", empresa: trevvo, provedor });
    expect(resumo.texto).toContain("Trevvo Mobilidade appeared in");
    expect(resumo.texto).toContain("Most frequent topics:");
  });
});
