"use client";

import { useState } from "react";
import { baixar, gerarExcel, gerarPdf } from "@/lib/exportar";
import type { Noticia } from "@/lib/tipos";
import { useIdioma } from "./i18n";
import { estiloBotaoSecundario } from "./ui";

type Formato = "pdf" | "xlsx";

const TIPOS: Record<Formato, string> = {
  pdf: "application/pdf",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export function ExportarBotoes({ noticias, empresa, slug }: { noticias: Noticia[]; empresa: string; slug: string }) {
  const { t, idioma } = useIdioma();
  const [gerando, setGerando] = useState<Formato | null>(null);

  const exportar = async (formato: Formato) => {
    setGerando(formato);
    try {
      const opcoes = { noticias, empresa, idioma, t };
      const conteudo = formato === "pdf" ? await gerarPdf(opcoes) : await gerarExcel(opcoes);
      baixar(conteudo, `noticias-${slug}.${formato}`, TIPOS[formato]);
    } finally {
      setGerando(null);
    }
  };

  return (
    <div className="flex gap-2">
      {(["pdf", "xlsx"] as const).map((formato) => (
        <button
          key={formato}
          type="button"
          onClick={() => exportar(formato)}
          disabled={!noticias.length || gerando !== null}
          className={`${estiloBotaoSecundario} px-3 py-1.5`}
        >
          {gerando === formato ? t.exportar.gerando : formato === "pdf" ? t.exportar.pdf : t.exportar.excel}
        </button>
      ))}
    </div>
  );
}
