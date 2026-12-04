"use client";

import { createContext, useContext } from "react";
import { dicionario, type Dicionario, type Idioma } from "@/i18n";

const ContextoIdioma = createContext<{ idioma: Idioma; t: Dicionario } | null>(null);

export function ProvedorIdioma({ idioma, children }: { idioma: Idioma; children: React.ReactNode }) {
  return <ContextoIdioma.Provider value={{ idioma, t: dicionario(idioma) }}>{children}</ContextoIdioma.Provider>;
}

export function useIdioma() {
  const contexto = useContext(ContextoIdioma);
  if (!contexto) throw new Error("useIdioma precisa estar dentro de ProvedorIdioma");
  return contexto;
}
