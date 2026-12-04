import { z } from "zod";
import { IDIOMAS } from "@/i18n";
import { PERIODOS } from "@/lib/tipos";

// mensagens são chaves do dicionário (chat.*)
export const perguntaSchema = z.object({
  pergunta: z.string().trim().min(1, "vazia").max(300, "longa"),
});
export type PerguntaForm = z.infer<typeof perguntaSchema>;

export const chatRequisicaoSchema = perguntaSchema.extend({
  empresa: z.string().min(1),
  idioma: z.enum(IDIOMAS),
});
export type ChatRequisicao = z.infer<typeof chatRequisicaoSchema>;

export const resumoRequisicaoSchema = z.object({
  empresa: z.string().min(1),
  idioma: z.enum(IDIOMAS),
  periodo: z.enum(PERIODOS),
});
export type ResumoRequisicao = z.infer<typeof resumoRequisicaoSchema>;
