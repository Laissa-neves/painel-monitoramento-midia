import { en } from "./en";
import { es } from "./es";
import { pt, type Dicionario } from "./pt";

export const IDIOMAS = ["pt", "en", "es"] as const;
export type Idioma = (typeof IDIOMAS)[number];
export type { Dicionario };

const DICIONARIOS: Record<Idioma, Dicionario> = { pt, en, es };

export const LOCALES: Record<Idioma, string> = { pt: "pt-BR", en: "en-US", es: "es-ES" };

export function ehIdioma(valor: string): valor is Idioma {
  return (IDIOMAS as readonly string[]).includes(valor);
}

export function dicionario(idioma: Idioma): Dicionario {
  return DICIONARIOS[idioma];
}

// troca {chave} pelo valor correspondente
export function formatar(texto: string, valores: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (trecho, chave: string) =>
    chave in valores ? String(valores[chave]) : trecho,
  );
}

export function formatarData(iso: string, idioma: Idioma, opcoes?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(LOCALES[idioma], { timeZone: "UTC", ...(opcoes ?? { dateStyle: "short" }) }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}
