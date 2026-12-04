import { describe, expect, it } from "vitest";
import { EMPRESAS } from "@/empresas";
import { gerarNoticias, POR_EMPRESA, PRIMEIRO_DIA, SEMENTE, ULTIMO_DIA } from "@/lib/gerador";
import { aplicarFiltros, contarPorDia, NOTICIAS } from "@/lib/noticias";
import { SENTIMENTOS, TEMAS, VEICULOS } from "@/lib/tipos";
import { FILTROS_VAZIOS } from "@/schemas/filtros";

describe("notícias geradas", () => {
  it("o JSON versionado é exatamente o que o script gera com a semente fixa", () => {
    expect(gerarNoticias(SEMENTE)).toEqual(NOTICIAS);
  });

  it("outra semente gera outra lista", () => {
    expect(gerarNoticias(SEMENTE + 1)).not.toEqual(NOTICIAS);
  });

  it("tem 70 notícias por empresa, ids únicos e campos válidos", () => {
    expect(NOTICIAS).toHaveLength(POR_EMPRESA * EMPRESAS.length);
    expect(new Set(NOTICIAS.map((n) => n.id)).size).toBe(NOTICIAS.length);
    for (const n of NOTICIAS) {
      expect(EMPRESAS.map((e) => e.slug)).toContain(n.empresa);
      expect(VEICULOS).toContain(n.veiculo);
      expect(TEMAS).toContain(n.tema);
      expect(SENTIMENTOS).toContain(n.sentimento);
      expect(n.data >= PRIMEIRO_DIA && n.data <= ULTIMO_DIA).toBe(true);
      expect(n.trecho).not.toMatch(/\{\w+\}/);
    }
  });
});

describe("filtros e contagens", () => {
  const lumeva = NOTICIAS.filter((n) => n.empresa === "lumeva");

  it("combina período, tema, sentimento e busca sem acento", () => {
    const resultado = aplicarFiltros(lumeva, {
      ...FILTROS_VAZIOS,
      inicio: "2026-10-01",
      fim: "2026-10-31",
      tema: "empregos",
      q: "VAGAS",
    });
    expect(resultado.length).toBeGreaterThan(0);
    for (const n of resultado) {
      expect(n.data.startsWith("2026-10")).toBe(true);
      expect(n.tema).toBe("empregos");
      expect(`${n.titulo} ${n.trecho}`.toLowerCase()).toContain("vagas");
    }
  });

  it("ordena da mais recente para a mais antiga", () => {
    const datas = aplicarFiltros(lumeva, FILTROS_VAZIOS).map((n) => n.data);
    expect(datas).toEqual([...datas].sort().reverse());
  });

  it("conta por dia preenchendo os dias sem notícia", () => {
    const dias = contarPorDia([
      { ...lumeva[0], data: "2026-11-01" },
      { ...lumeva[1], data: "2026-11-03" },
      { ...lumeva[2], data: "2026-11-03" },
    ]);
    expect(dias).toEqual([
      { data: "2026-11-01", total: 1 },
      { data: "2026-11-02", total: 0 },
      { data: "2026-11-03", total: 2 },
    ]);
  });
});
