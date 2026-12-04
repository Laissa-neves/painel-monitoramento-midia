// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import LayoutEmpresa from "@/app/[lang]/[empresa]/layout";
import PaginaEmpresa from "@/app/[lang]/[empresa]/page";
import Inicio from "@/app/[lang]/page";
import { Cabecalho } from "@/components/cabecalho";
import { buscarEmpresa, EMPRESAS } from "@/empresas";
import { dicionario, ehIdioma, formatar, formatarData, IDIOMAS } from "@/i18n";
import { renderizar } from "./helpers";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("tema=empregos"),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

function chaves(objeto: object, prefixo = ""): string[] {
  return Object.entries(objeto).flatMap(([chave, valor]) =>
    typeof valor === "object" ? chaves(valor, `${prefixo}${chave}.`) : [`${prefixo}${chave}`],
  );
}

function marcadores(objeto: object): Record<string, string[]> {
  const resultado: Record<string, string[]> = {};
  const visitar = (valor: unknown, caminho: string) => {
    if (typeof valor === "string") resultado[caminho] = (valor.match(/\{\w+\}/g) ?? []).sort();
    else if (valor && typeof valor === "object")
      for (const [chave, filho] of Object.entries(valor)) visitar(filho, `${caminho}.${chave}`);
  };
  visitar(objeto, "");
  return resultado;
}

describe("dicionários", () => {
  it("en e es têm exatamente as mesmas chaves do pt", () => {
    const base = chaves(dicionario("pt")).sort();
    for (const idioma of IDIOMAS) expect(chaves(dicionario(idioma)).sort()).toEqual(base);
  });

  it("as traduções usam os mesmos marcadores {n}, {empresa}...", () => {
    const base = marcadores(dicionario("pt"));
    expect(marcadores(dicionario("en"))).toEqual(base);
    expect(marcadores(dicionario("es"))).toEqual(base);
  });

  it("nenhum texto ficou vazio", () => {
    for (const idioma of IDIOMAS) {
      for (const valor of Object.values(marcadores(dicionario(idioma)))) expect(valor).toBeDefined();
      expect(JSON.stringify(dicionario(idioma))).not.toContain('""');
    }
  });

  it("formata marcadores e datas por idioma", () => {
    expect(formatar("{n} de {t}", { n: 2, t: 5 })).toBe("2 de 5");
    expect(formatar("{sem}", {})).toBe("{sem}");
    expect(formatarData("2026-11-03", "pt")).toBe("03/11/2026");
    expect(formatarData("2026-11-03", "en")).toBe("11/03/2026");
    expect(formatarData("2026-11-03", "es")).toBe("03/11/2026");
  });

  it("reconhece só os idiomas suportados", () => {
    expect(ehIdioma("es")).toBe(true);
    expect(ehIdioma("fr")).toBe(false);
  });
});

describe("empresas white-label", () => {
  it("têm slug único, cor em hexadecimal e logo SVG existente", () => {
    expect(EMPRESAS.length).toBeGreaterThanOrEqual(3);
    expect(new Set(EMPRESAS.map((e) => e.slug)).size).toBe(EMPRESAS.length);
    for (const empresa of EMPRESAS) {
      expect(empresa.cor).toMatch(/^#[0-9a-f]{6}$/);
      const arquivo = path.resolve(import.meta.dirname, "../public", `.${empresa.logo}`);
      expect(existsSync(arquivo)).toBe(true);
      expect(readFileSync(arquivo, "utf8")).toContain("<svg");
    }
  });

  it("o layout da empresa aplica a cor do cliente", async () => {
    const elemento = await LayoutEmpresa({
      children: null,
      params: Promise.resolve({ lang: "pt", empresa: "trevvo" }),
    } as never);
    expect(elemento.props.style).toMatchObject({ "--marca": "#1d4ed8" });
    expect(elemento.props["data-empresa"]).toBe("trevvo");
  });

  it("empresa desconhecida dá 404", async () => {
    await expect(
      LayoutEmpresa({ children: null, params: Promise.resolve({ lang: "pt", empresa: "nao-existe" }) } as never),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("a página da empresa também dá 404 em vez de quebrar, já que renderiza junto com o layout", async () => {
    await expect(PaginaEmpresa({ params: Promise.resolve({ lang: "pt", empresa: "nao-existe" }) } as never)).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
    await expect(Inicio({ params: Promise.resolve({ lang: "fr" }) } as never)).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("o cabeçalho mostra logo, nome e setor traduzido, e a troca de idioma mantém os filtros", () => {
    renderizar(<Cabecalho empresa={buscarEmpresa("cirandi")!} />, "es");

    expect(screen.getByText("Cirandi Alimentos", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText(/Monitoreo de medios/)).toHaveTextContent("Alimentos");
    expect(document.querySelector("img")?.getAttribute("src")).toBe("/logos/cirandi.svg");

    const idiomas = within(screen.getByRole("navigation", { name: "Idioma" }));
    expect(idiomas.getByRole("link", { name: "English" })).toHaveAttribute("href", "/en/cirandi?tema=empregos");
    expect(idiomas.getByRole("link", { name: "Español" })).toHaveAttribute("aria-current", "page");

    const clientes = within(screen.getByRole("navigation", { name: "Cliente" }));
    expect(clientes.getByRole("link", { name: "Lumeva Energia" })).toHaveAttribute("href", "/es/lumeva");
  });
});
