import type { Empresa } from "@/empresas";
import type { Idioma } from "@/i18n";
import type { ProvedorLLM } from "./llm";
import { noticiasDaEmpresa } from "./noticias";
import { buscar, criarIndice, extrairCitacoes, type Indice } from "./rag";
import type { Fonte, Noticia, RespostaChat } from "./tipos";

const indices = new Map<string, Indice>();

function indiceDaEmpresa(slug: string): Indice {
  let indice = indices.get(slug);
  if (!indice) {
    indice = criarIndice(noticiasDaEmpresa(slug));
    indices.set(slug, indice);
  }
  return indice;
}

export const paraFonte = ({ id, titulo, veiculo, data }: Noticia): Fonte => ({ id, titulo, veiculo, data });

export async function responderPergunta(opcoes: {
  pergunta: string;
  idioma: Idioma;
  empresa: Empresa;
  provedor: ProvedorLLM;
  topN?: number;
}): Promise<RespostaChat> {
  const { pergunta, idioma, empresa, provedor, topN = 5 } = opcoes;
  const recuperadas = buscar(indiceDaEmpresa(empresa.slug), pergunta, topN);
  const resposta = await provedor.responder({ pergunta, idioma, empresa, recuperadas });
  const citadas = extrairCitacoes(
    resposta,
    recuperadas.map(({ noticia }) => noticia.id),
  );
  const porId = new Map(recuperadas.map(({ noticia }) => [noticia.id, noticia]));
  return {
    resposta,
    citadas,
    fontes: citadas.map((id) => paraFonte(porId.get(id)!)),
    modo: provedor.nome,
  };
}
