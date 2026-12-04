import { dicionario, formatar, formatarData } from "@/i18n";
import type { Noticia } from "../tipos";
import type { EntradaChat, EntradaResumo, ProvedorLLM } from "./tipos";

// Provedor sem modelo: monta a resposta com as próprias notícias recuperadas.
// Serve para rodar o projeto, os testes e os evals sem chave e sem custo.

// cita só as notícias com pontuação perto da melhor, até três
const FRACAO_DA_MELHOR = 0.6;
const MAX_CITADAS = 3;

export function selecionarParaResposta<T extends { pontuacao: number }>(recuperadas: T[]): T[] {
  if (!recuperadas.length) return [];
  const melhor = recuperadas[0].pontuacao;
  return recuperadas.filter((item) => item.pontuacao >= melhor * FRACAO_DA_MELHOR).slice(0, MAX_CITADAS);
}

function maisFrequentes(valores: string[], quantidade: number): string[] {
  const contagem = new Map<string, number>();
  for (const valor of valores) contagem.set(valor, (contagem.get(valor) ?? 0) + 1);
  return [...contagem.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, quantidade)
    .map(([valor]) => valor);
}

const maisRecente = (noticias: Noticia[]) =>
  [...noticias].sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id))[0];

export class ProvedorSimulado implements ProvedorLLM {
  readonly nome = "simulado";

  async responder({ idioma, empresa, recuperadas }: EntradaChat): Promise<string> {
    const t = dicionario(idioma).simulado;
    const usadas = selecionarParaResposta(recuperadas);
    if (!usadas.length) return formatar(t.nenhuma, { empresa: empresa.nome });

    const linhas = usadas.map(({ noticia }) => {
      const data = formatarData(noticia.data, idioma);
      return `- ${noticia.titulo}. ${noticia.trecho} (${noticia.veiculo}, ${data}) [${noticia.id}]`;
    });
    return [formatar(t.intro, { n: usadas.length }), ...linhas].join("\n");
  }

  async resumir({ idioma, empresa, inicio, fim, noticias, porSentimento }: EntradaResumo): Promise<string> {
    const d = dicionario(idioma);
    const t = d.simulado;
    const datas = { inicio: formatarData(inicio, idioma), fim: formatarData(fim, idioma) };
    if (!noticias.length) return formatar(t.resumoVazio, { empresa: empresa.nome, ...datas });

    const partes = [
      formatar(t.resumoAbertura, { empresa: empresa.nome, n: noticias.length, ...datas, ...porSentimento }),
      formatar(t.resumoTemas, {
        temas: maisFrequentes(noticias.map((n) => n.tema), 3)
          .map((tema) => d.temas[tema as keyof typeof d.temas])
          .join(", "),
      }),
      formatar(t.resumoVeiculo, { veiculo: maisFrequentes(noticias.map((n) => n.veiculo), 1)[0] }),
    ];
    const positiva = maisRecente(noticias.filter((n) => n.sentimento === "positivo"));
    const negativa = maisRecente(noticias.filter((n) => n.sentimento === "negativo"));
    if (positiva) partes.push(`${formatar(t.resumoDestaquePositivo, { titulo: positiva.titulo })} [${positiva.id}]`);
    if (negativa) partes.push(`${formatar(t.resumoDestaqueNegativo, { titulo: negativa.titulo })} [${negativa.id}]`);
    return partes.join("\n");
  }
}
