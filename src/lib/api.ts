import type { Idioma } from "@/i18n";
import type { Filtros } from "@/schemas/filtros";
import { filtrosParaParams } from "./filtros-url";
import type { Periodo, RespostaChat, RespostaNoticias, RespostaResumo } from "./tipos";

export class ErroApi extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function requisitar<T>(caminho: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(caminho, init);
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) throw new ErroApi(resposta.status, corpo?.error ?? "Erro inesperado.");
  return corpo as T;
}

export const api = {
  noticias: (empresa: string, filtros: Filtros) => {
    const params = filtrosParaParams(filtros);
    params.set("empresa", empresa);
    return requisitar<RespostaNoticias>(`/api/noticias?${params}`);
  },
  resumo: (empresa: string, idioma: Idioma, periodo: Periodo) =>
    requisitar<RespostaResumo>(`/api/resumo?${new URLSearchParams({ empresa, idioma, periodo })}`),
  chat: (empresa: string, idioma: Idioma, pergunta: string) =>
    requisitar<RespostaChat>("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ empresa, idioma, pergunta }),
    }),
};
