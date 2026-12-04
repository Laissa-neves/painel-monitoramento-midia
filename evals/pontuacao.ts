import { z } from "zod";
import { IDIOMAS } from "../src/i18n";
import { normalizar } from "../src/lib/texto";

export const casoSchema = z.object({
  id: z.string(),
  empresa: z.string(),
  idioma: z.enum(IDIOMAS),
  pergunta: z.string().min(1),
  // trechos que a resposta precisa conter, sem diferenciar acento ou maiúsculas
  contem: z.array(z.string()).min(1),
  // ids das notícias que deveriam ser citadas; vazio quando a resposta certa é "não encontrei"
  fontes: z.array(z.string()),
});
export type Caso = z.infer<typeof casoSchema>;

export interface Nota {
  acertou: boolean;
  faltando: string[];
  precisao: number;
  cobertura: number;
}

export function pontuar(caso: Caso, resposta: string, citadas: string[]): Nota {
  const texto = normalizar(resposta);
  const faltando = caso.contem.filter((trecho) => !texto.includes(normalizar(trecho)));
  const certas = citadas.filter((id) => caso.fontes.includes(id)).length;

  // sem citação e sem fonte esperada é o comportamento certo: vale 1
  const precisao = citadas.length ? certas / citadas.length : caso.fontes.length ? 0 : 1;
  const cobertura = caso.fontes.length ? certas / caso.fontes.length : citadas.length ? 0 : 1;

  return { acertou: faltando.length === 0, faltando, precisao, cobertura };
}

export function resumir(notas: Nota[]) {
  const media = (valores: number[]) => valores.reduce((soma, v) => soma + v, 0) / Math.max(valores.length, 1);
  return {
    casos: notas.length,
    acertos: notas.filter((n) => n.acertou).length,
    taxaAcerto: media(notas.map((n) => (n.acertou ? 1 : 0))),
    precisaoFontes: media(notas.map((n) => n.precisao)),
    coberturaFontes: media(notas.map((n) => n.cobertura)),
  };
}
