import type { Empresa } from "@/empresas";
import type { Idioma } from "@/i18n";
import type { Noticia, Periodo, Sentimento } from "../tipos";
import type { Recuperada } from "../rag";

export interface EntradaChat {
  pergunta: string;
  idioma: Idioma;
  empresa: Empresa;
  recuperadas: Recuperada[];
}

export interface EntradaResumo {
  idioma: Idioma;
  empresa: Empresa;
  periodo: Periodo;
  inicio: string;
  fim: string;
  noticias: Noticia[];
  porSentimento: Record<Sentimento, number>;
}

// O provedor devolve texto com as notícias citadas pelo id entre colchetes, como [lum-012].
export interface ProvedorLLM {
  readonly nome: string;
  responder(entrada: EntradaChat): Promise<string>;
  resumir(entrada: EntradaResumo): Promise<string>;
}
