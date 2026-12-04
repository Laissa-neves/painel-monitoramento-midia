"use client";

import { useState } from "react";
import { formatar, formatarData } from "@/i18n";
import { useResumo } from "@/hooks/consultas";
import { PERIODOS, type Periodo } from "@/lib/tipos";
import { useIdioma } from "./i18n";
import { ListaFontes, TextoCitado } from "./texto-citado";

export function ResumoPeriodo({ empresa }: { empresa: string }) {
  const { t, idioma } = useIdioma();
  const [periodo, setPeriodo] = useState<Periodo | null>(null);
  const resumo = useResumo(empresa, idioma, periodo);

  return (
    <div>
      <div role="group" aria-label={t.resumo.titulo} className="flex flex-wrap gap-2">
        {PERIODOS.map((opcao) => (
          <button
            key={opcao}
            type="button"
            aria-pressed={periodo === opcao}
            onClick={() => setPeriodo(opcao)}
            className="rounded-md border border-stone-300 px-3 py-1.5 text-sm font-medium hover:bg-stone-50 aria-pressed:border-marca aria-pressed:bg-marca aria-pressed:text-white"
          >
            {t.resumo[opcao]}
          </button>
        ))}
      </div>
      <div className="mt-3 min-h-16" aria-live="polite">
        {!periodo && <p className="text-sm text-stone-600">{t.resumo.escolha}</p>}
        {resumo.isFetching && <p className="text-sm text-stone-600">{t.app.carregando}</p>}
        {resumo.isError && <p className="text-sm text-red-700">{t.app.erro}</p>}
        {resumo.data && !resumo.isFetching && (
          <>
            <p className="mb-2 text-xs text-stone-600">
              {formatar(t.resumo.periodo, {
                inicio: formatarData(resumo.data.inicio, idioma),
                fim: formatarData(resumo.data.fim, idioma),
              })}
            </p>
            <TextoCitado texto={resumo.data.texto} />
            <ListaFontes fontes={resumo.data.fontes} titulo={t.resumo.fontes} idioma={idioma} />
          </>
        )}
      </div>
    </div>
  );
}
