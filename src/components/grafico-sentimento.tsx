"use client";

import { SENTIMENTOS, type Sentimento } from "@/lib/tipos";
import { useIdioma } from "./i18n";

// verde e vermelho nas pontas, cinza no meio; o rótulo com o número evita depender só da cor
export const CORES_SENTIMENTO: Record<Sentimento, string> = {
  positivo: "#1f8a5b",
  neutro: "#8a8f98",
  negativo: "#c2412d",
};

export function GraficoSentimento({ contagem }: { contagem: Record<Sentimento, number> }) {
  const { t } = useIdioma();
  const total = SENTIMENTOS.reduce((soma, s) => soma + contagem[s], 0);
  if (!total) return <p className="py-10 text-center text-sm text-stone-600">{t.graficos.semDados}</p>;

  const percentual = (s: Sentimento) => Math.round((contagem[s] / total) * 100);

  return (
    <figure>
      <div className="flex h-6 w-full gap-0.5 overflow-hidden rounded-md" aria-hidden="true">
        {SENTIMENTOS.filter((s) => contagem[s] > 0).map((s) => (
          <div
            key={s}
            title={`${t.sentimentos[s]}: ${contagem[s]} (${percentual(s)}%)`}
            style={{ width: `${(contagem[s] / total) * 100}%`, backgroundColor: CORES_SENTIMENTO[s] }}
          />
        ))}
      </div>
      <ul className="mt-4 grid gap-2" aria-label={t.graficos.sentimento}>
        {SENTIMENTOS.map((s) => (
          <li key={s} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 rounded-sm" style={{ backgroundColor: CORES_SENTIMENTO[s] }} />
              {t.sentimentos[s]}
            </span>
            <span className="tabular-nums text-stone-700">
              <strong className="font-semibold text-stone-900">{contagem[s]}</strong> ({percentual(s)}%)
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
