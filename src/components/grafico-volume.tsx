"use client";

import { useState } from "react";
import { formatarData } from "@/i18n";
import { useIdioma } from "./i18n";

const LARGURA = 640;
const ALTURA = 180;
const MARGEM = { topo: 12, direita: 8, base: 24, esquerda: 28 };

function marcasEixo(maximo: number): number[] {
  const passo = Math.max(1, Math.ceil(maximo / 3));
  const marcas = [];
  for (let valor = 0; valor <= maximo; valor += passo) marcas.push(valor);
  if (marcas[marcas.length - 1] < maximo) marcas.push(marcas[marcas.length - 1] + passo);
  return marcas;
}

export function GraficoVolume({ dias }: { dias: { data: string; total: number }[] }) {
  const { t, idioma } = useIdioma();
  const [ativo, setAtivo] = useState<number | null>(null);

  if (!dias.length) return <p className="py-10 text-center text-sm text-stone-600">{t.graficos.semDados}</p>;

  const marcas = marcasEixo(Math.max(...dias.map((d) => d.total)));
  const topo = marcas[marcas.length - 1];
  const areaLargura = LARGURA - MARGEM.esquerda - MARGEM.direita;
  const areaAltura = ALTURA - MARGEM.topo - MARGEM.base;
  const coluna = areaLargura / dias.length;
  const barra = Math.max(2, Math.min(18, coluna - 2));
  const y = (valor: number) => MARGEM.topo + areaAltura - (valor / topo) * areaAltura;
  const rotulos = [0, Math.floor((dias.length - 1) / 2), dias.length - 1];
  const curta = (iso: string) => formatarData(iso, idioma, { day: "2-digit", month: "2-digit" });

  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
        className="h-auto w-full"
        role="img"
        aria-label={t.graficos.volumeDescricao}
        onMouseLeave={() => setAtivo(null)}
      >
        {marcas.map((marca) => (
          <g key={marca}>
            <line
              x1={MARGEM.esquerda}
              x2={LARGURA - MARGEM.direita}
              y1={y(marca)}
              y2={y(marca)}
              className="stroke-stone-200"
              strokeWidth={1}
            />
            <text x={MARGEM.esquerda - 6} y={y(marca) + 4} textAnchor="end" className="fill-stone-500 text-[10px]">
              {marca}
            </text>
          </g>
        ))}
        {dias.map((dia, indice) => {
          const x = MARGEM.esquerda + indice * coluna + (coluna - barra) / 2;
          const altura = MARGEM.topo + areaAltura - y(dia.total);
          const raio = Math.min(4, barra / 2, altura);
          const base = MARGEM.topo + areaAltura;
          return (
            <g key={dia.data} onMouseEnter={() => setAtivo(indice)}>
              <rect
                x={MARGEM.esquerda + indice * coluna}
                y={MARGEM.topo}
                width={coluna}
                height={areaAltura}
                fill="transparent"
              />
              {dia.total > 0 && (
                <path
                  d={`M${x},${base} V${base - altura + raio} Q${x},${base - altura} ${x + raio},${base - altura} H${x + barra - raio} Q${x + barra},${base - altura} ${x + barra},${base - altura + raio} V${base} Z`}
                  className={ativo === null || ativo === indice ? "fill-marca" : "fill-marca/40"}
                />
              )}
            </g>
          );
        })}
        {rotulos.map((indice) => (
          <text
            key={indice}
            x={MARGEM.esquerda + indice * coluna + coluna / 2}
            y={ALTURA - 6}
            textAnchor={indice === 0 ? "start" : indice === dias.length - 1 ? "end" : "middle"}
            className="fill-stone-500 text-[10px]"
          >
            {curta(dias[indice].data)}
          </text>
        ))}
      </svg>
      {ativo !== null && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 rounded-md border border-stone-200 bg-white px-2 py-1 text-xs shadow-sm"
          style={{
            left: `${((MARGEM.esquerda + ativo * coluna + coluna / 2) / LARGURA) * 100}%`,
            transform: "translateX(-50%)",
          }}
        >
          <span className="font-medium">{formatarData(dias[ativo].data, idioma)}</span>: {dias[ativo].total}{" "}
          {t.graficos.noticias}
        </div>
      )}
      <table className="sr-only">
        <caption>{t.graficos.volume}</caption>
        <thead>
          <tr>
            <th scope="col">{t.graficos.dia}</th>
            <th scope="col">{t.graficos.total}</th>
          </tr>
        </thead>
        <tbody>
          {dias
            .filter((dia) => dia.total > 0)
            .map((dia) => (
              <tr key={dia.data}>
                <td>{formatarData(dia.data, idioma)}</td>
                <td>{dia.total}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </figure>
  );
}
