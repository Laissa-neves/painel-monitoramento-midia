import { describe, expect, it } from "vitest";
import { filtrosParaParams, filtrosParaQuery, paramsParaFiltros } from "@/lib/filtros-url";
import { FILTROS_VAZIOS } from "@/schemas/filtros";

describe("filtros na URL", () => {
  it("grava só os campos preenchidos, sempre na mesma ordem", () => {
    const params = filtrosParaParams({ ...FILTROS_VAZIOS, q: "vagas", tema: "empregos", inicio: "2026-10-01" });
    expect(params.toString()).toBe("inicio=2026-10-01&tema=empregos&q=vagas");
    expect(filtrosParaQuery(FILTROS_VAZIOS)).toBe("");
  });

  it("lê de volta o que gravou", () => {
    const filtros = {
      inicio: "2026-09-01",
      fim: "2026-09-30",
      veiculo: "Blog Tecla Verde",
      tema: "inovacao",
      sentimento: "positivo",
      q: "laboratório",
    } as const;
    expect(paramsParaFiltros(filtrosParaParams(filtros))).toEqual(filtros);
  });

  it("descarta só o campo inválido e mantém os outros", () => {
    const filtros = paramsParaFiltros(new URLSearchParams("tema=futebol&sentimento=negativo&inicio=ontem"));
    expect(filtros).toEqual({ ...FILTROS_VAZIOS, sentimento: "negativo" });
  });

  it("ignora parâmetros desconhecidos e descarta fim anterior ao início", () => {
    const filtros = paramsParaFiltros(new URLSearchParams("empresa=lumeva&inicio=2026-11-10&fim=2026-11-01"));
    expect(filtros).toEqual({ ...FILTROS_VAZIOS, inicio: "2026-11-10" });
  });

  it("codifica acentos e espaços", () => {
    const query = filtrosParaQuery({ ...FILTROS_VAZIOS, veiculo: "Rádio Maré Alta" });
    expect(query).toBe("?veiculo=R%C3%A1dio+Mar%C3%A9+Alta");
    expect(paramsParaFiltros(new URLSearchParams(query.slice(1))).veiculo).toBe("Rádio Maré Alta");
  });
});
