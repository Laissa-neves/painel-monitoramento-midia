import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { dicionario } from "@/i18n";
import { gerarExcel, gerarPdf } from "@/lib/exportar";
import { NOTICIAS } from "@/lib/noticias";

const noticias = NOTICIAS.filter((n) => n.empresa === "cirandi").slice(0, 25);
const opcoes = { noticias, empresa: "Cirandi Alimentos", idioma: "pt" as const, t: dicionario("pt"), geradoEm: new Date("2026-12-01T12:00:00Z") };

describe("exportação", () => {
  it("gera um .xlsx que abre de novo com cabeçalho traduzido e uma linha por notícia", async () => {
    const buffer = await gerarExcel(opcoes);
    expect(new TextDecoder().decode(new Uint8Array(buffer).slice(0, 2))).toBe("PK");

    const livro = new ExcelJS.Workbook();
    await livro.xlsx.load(buffer);
    const planilha = livro.worksheets[0];
    expect(planilha.name).toBe("Notícias");
    expect(planilha.getRow(1).values).toEqual([undefined, "Id", "Data", "Veículo", "Tema", "Sentimento", "Título", "Trecho"]);
    expect(planilha.rowCount).toBe(noticias.length + 1);
    expect(planilha.getRow(2).getCell(1).value).toBe(noticias[0].id);
    expect(planilha.getRow(2).getCell(7).value).toBe(noticias[0].trecho);
  });

  it("usa o idioma da tela nos rótulos", async () => {
    const livro = new ExcelJS.Workbook();
    await livro.xlsx.load(await gerarExcel({ ...opcoes, idioma: "en", t: dicionario("en") }));
    expect(livro.worksheets[0].getRow(1).getCell(3).value).toBe("Outlet");
    expect(livro.worksheets[0].getRow(2).getCell(5).value).toMatch(/^(Positive|Neutral|Negative)$/);
  });

  it("gera um PDF válido, com mais de uma página para listas longas", async () => {
    const buffer = await gerarPdf(opcoes);
    const texto = new TextDecoder("latin1").decode(new Uint8Array(buffer));
    expect(texto.startsWith("%PDF-")).toBe(true);
    expect(texto.trimEnd().endsWith("%%EOF")).toBe(true);
    expect((texto.match(/\/Type \/Page\b/g) ?? []).length).toBeGreaterThan(1);
  });

  it("gera PDF mesmo com a lista vazia", async () => {
    const buffer = await gerarPdf({ ...opcoes, noticias: [] });
    expect(new TextDecoder().decode(new Uint8Array(buffer).slice(0, 5))).toBe("%PDF-");
  });
});
