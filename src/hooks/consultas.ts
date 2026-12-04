"use client";

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import type { Idioma } from "@/i18n";
import { api } from "@/lib/api";
import type { Periodo } from "@/lib/tipos";
import type { Filtros } from "@/schemas/filtros";

export function useNoticias(empresa: string, filtros: Filtros) {
  return useQuery({
    queryKey: ["noticias", empresa, filtros],
    queryFn: () => api.noticias(empresa, filtros),
    placeholderData: keepPreviousData,
  });
}

export function useResumo(empresa: string, idioma: Idioma, periodo: Periodo | null) {
  return useQuery({
    queryKey: ["resumo", empresa, idioma, periodo],
    queryFn: () => api.resumo(empresa, idioma, periodo!),
    enabled: periodo !== null,
    staleTime: Infinity,
  });
}

export function usePergunta(empresa: string, idioma: Idioma) {
  return useMutation({
    mutationFn: (pergunta: string) => api.chat(empresa, idioma, pergunta),
  });
}
