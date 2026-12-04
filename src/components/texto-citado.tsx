import { Fragment } from "react";
import { formatarData, type Idioma } from "@/i18n";
import type { Fonte } from "@/lib/tipos";

// Mostra o texto do modelo com as citações [id] destacadas.
export function TextoCitado({ texto }: { texto: string }) {
  return (
    <div className="space-y-1 text-sm leading-relaxed whitespace-pre-line">
      {texto.split(/(\[[^\]]+\])/g).map((parte, indice) =>
        /^\[[^\]]+\]$/.test(parte) ? (
          <span key={indice} className="mx-0.5 rounded bg-marca-suave px-1 font-mono text-xs text-marca-escura">
            {parte.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={indice}>{parte}</Fragment>
        ),
      )}
    </div>
  );
}

export function ListaFontes({ fontes, titulo, idioma }: { fontes: Fonte[]; titulo: string; idioma: Idioma }) {
  if (!fontes.length) return null;
  return (
    <div className="mt-3 border-t border-stone-100 pt-2">
      <p className="text-xs font-medium tracking-wide text-stone-600 uppercase">{titulo}</p>
      <ul className="mt-1 space-y-1 text-xs text-stone-700">
        {fontes.map((fonte) => (
          <li key={fonte.id}>
            <span className="font-mono text-marca-escura">{fonte.id}</span> {fonte.titulo} ({fonte.veiculo},{" "}
            {formatarData(fonte.data, idioma)})
          </li>
        ))}
      </ul>
    </div>
  );
}
