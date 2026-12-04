"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { EMPRESAS, type Empresa } from "@/empresas";
import { IDIOMAS } from "@/i18n";
import { useIdioma } from "./i18n";

function Seletores({ empresa, query }: { empresa: Empresa; query: string }) {
  const { t, idioma } = useIdioma();
  const link = "rounded px-2 py-1 hover:bg-stone-100 aria-[current=page]:bg-marca aria-[current=page]:text-white";

  return (
    <div className="flex flex-col gap-2 text-sm sm:items-end">
      <nav aria-label={t.app.cliente} className="flex flex-wrap items-center gap-1">
        <span className="mr-1 text-stone-600">{t.app.cliente}:</span>
        {EMPRESAS.map((outra) => (
          <Link
            key={outra.slug}
            href={`/${idioma}/${outra.slug}`}
            aria-current={outra.slug === empresa.slug ? "page" : undefined}
            className={link}
          >
            {outra.nome}
          </Link>
        ))}
      </nav>
      <nav aria-label={t.app.idioma} className="flex flex-wrap items-center gap-1">
        <span className="mr-1 text-stone-600">{t.app.idioma}:</span>
        {IDIOMAS.map((opcao) => (
          <Link
            key={opcao}
            href={`/${opcao}/${empresa.slug}${query}`}
            hrefLang={opcao}
            lang={opcao}
            aria-current={opcao === idioma ? "page" : undefined}
            className={link}
          >
            {t.idiomas[opcao]}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function Cabecalho({ empresa }: { empresa: Empresa }) {
  const { t } = useIdioma();
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="h-1 bg-marca" />
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Image src={empresa.logo} alt="" width={44} height={44} unoptimized priority />
          <div>
            <p className="text-lg leading-tight font-semibold tracking-tight">{empresa.nome}</p>
            <p className="text-sm text-stone-600">
              {t.app.titulo} · {t.setores[empresa.setor]}
            </p>
          </div>
        </div>
        <Suspense fallback={<Seletores empresa={empresa} query="" />}>
          <SeletoresComFiltros empresa={empresa} />
        </Suspense>
      </div>
    </header>
  );
}

// a troca de idioma mantém os filtros da URL
function SeletoresComFiltros({ empresa }: { empresa: Empresa }) {
  const params = useSearchParams();
  return <Seletores empresa={empresa} query={params.size ? `?${params}` : ""} />;
}
