"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { filtrosParaQuery, paramsParaFiltros } from "@/lib/filtros-url";
import type { Filtros } from "@/schemas/filtros";

// A URL é a fonte da verdade dos filtros: ler daqui e gravar aqui mantém link compartilhável e voltar do navegador.
export function useFiltrosUrl() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const chave = params.toString();

  const filtros = useMemo(() => paramsParaFiltros(new URLSearchParams(chave)), [chave]);

  const definirFiltros = useCallback(
    (novos: Filtros) => router.replace(`${pathname}${filtrosParaQuery(novos)}`, { scroll: false }),
    [pathname, router],
  );

  return { filtros, definirFiltros };
}
