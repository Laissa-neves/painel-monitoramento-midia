"use client";

import { useState } from "react";
import { formatar, formatarData } from "@/i18n";
import type { Noticia } from "@/lib/tipos";
import { CORES_SENTIMENTO } from "./grafico-sentimento";
import { useIdioma } from "./i18n";
import { estiloBotaoSecundario } from "./ui";

export const POR_PAGINA = 10;

export function ListaNoticias({ noticias }: { noticias: Noticia[] }) {
  const { t, idioma } = useIdioma();
  const [pagina, setPagina] = useState(1);
  const [lista, setLista] = useState(noticias);

  // filtro novo volta para a primeira página
  if (lista !== noticias) {
    setLista(noticias);
    setPagina(1);
  }

  if (!noticias.length) return <p className="py-6 text-center text-sm text-stone-600">{t.lista.vazio}</p>;

  const paginas = Math.ceil(noticias.length / POR_PAGINA);
  const visiveis = noticias.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  return (
    <div>
      <ul className="divide-y divide-stone-100">
        {visiveis.map((noticia) => (
          <li key={noticia.id} className="py-3">
            <article>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600">
                <span className="font-mono">{noticia.id}</span>
                <time dateTime={noticia.data}>{formatarData(noticia.data, idioma)}</time>
                <span>{noticia.veiculo}</span>
                <span className="rounded bg-stone-100 px-1.5 py-0.5">{t.temas[noticia.tema]}</span>
                <span className="flex items-center gap-1">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ backgroundColor: CORES_SENTIMENTO[noticia.sentimento] }}
                  />
                  {t.sentimentos[noticia.sentimento]}
                </span>
              </div>
              <h3 className="mt-1 font-medium">{noticia.titulo}</h3>
              <p className="text-sm text-stone-700">{noticia.trecho}</p>
            </article>
          </li>
        ))}
      </ul>
      {paginas > 1 && (
        <nav aria-label={t.lista.titulo} className="mt-3 flex items-center justify-between gap-2 text-sm">
          <button
            type="button"
            className={`${estiloBotaoSecundario} px-3 py-1.5`}
            onClick={() => setPagina(pagina - 1)}
            disabled={pagina === 1}
          >
            {t.lista.anterior}
          </button>
          <span aria-live="polite">{formatar(t.lista.pagina, { p: pagina, t: paginas })}</span>
          <button
            type="button"
            className={`${estiloBotaoSecundario} px-3 py-1.5`}
            onClick={() => setPagina(pagina + 1)}
            disabled={pagina === paginas}
          >
            {t.lista.proxima}
          </button>
        </nav>
      )}
    </div>
  );
}
