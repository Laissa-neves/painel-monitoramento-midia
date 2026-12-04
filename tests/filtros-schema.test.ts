import { describe, expect, it } from "vitest";
import { FILTROS_VAZIOS, filtrosSchema } from "@/schemas/filtros";

const validar = (dados: Record<string, string>) => filtrosSchema.safeParse({ ...FILTROS_VAZIOS, ...dados });
const primeiroErro = (dados: Record<string, string>) => validar(dados).error?.issues[0];

describe("filtrosSchema", () => {
  it("aceita todos os campos vazios", () => {
    expect(validar({}).success).toBe(true);
  });

  it("aceita filtros completos e tira espaços da busca", () => {
    const resultado = validar({
      inicio: "2026-10-01",
      fim: "2026-10-31",
      veiculo: "Rádio Maré Alta",
      tema: "empregos",
      sentimento: "negativo",
      q: "  greve  ",
    });
    expect(resultado.success).toBe(true);
    expect(resultado.data?.q).toBe("greve");
  });

  it("recusa data fora do formato e data que não existe", () => {
    expect(primeiroErro({ inicio: "01/10/2026" })).toMatchObject({ path: ["inicio"], message: "dataInvalida" });
    expect(primeiroErro({ fim: "2026-02-30" })).toMatchObject({ path: ["fim"], message: "dataInvalida" });
  });

  it("recusa data final antes da inicial, apontando o campo fim", () => {
    expect(primeiroErro({ inicio: "2026-11-10", fim: "2026-11-01" })).toMatchObject({
      path: ["fim"],
      message: "fimAntesDoInicio",
    });
    expect(validar({ inicio: "2026-11-10", fim: "2026-11-10" }).success).toBe(true);
  });

  it("recusa veículo, tema e sentimento fora da lista", () => {
    expect(primeiroErro({ veiculo: "Jornal Inventado" })).toMatchObject({ path: ["veiculo"], message: "opcaoInvalida" });
    expect(primeiroErro({ tema: "esportes" })).toMatchObject({ path: ["tema"], message: "opcaoInvalida" });
    expect(primeiroErro({ sentimento: "otimo" })).toMatchObject({ path: ["sentimento"], message: "opcaoInvalida" });
  });

  it("limita a busca a 100 caracteres", () => {
    expect(primeiroErro({ q: "a".repeat(101) })).toMatchObject({ path: ["q"], message: "buscaLonga" });
    expect(validar({ q: "a".repeat(100) }).success).toBe(true);
  });
});
