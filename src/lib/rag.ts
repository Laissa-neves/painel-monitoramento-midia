import { pt } from "@/i18n/pt";
import { normalizar } from "./texto";
import type { Noticia } from "./tipos";

// Recuperação por BM25: pontua cada notícia pelos termos da pergunta, dando mais peso
// a termos raros no acervo e descontando textos longos.

const STOPWORDS = new Set(
  normalizar(
    [
      // pt
      "a o as os um uma uns umas de da do das dos em na no nas nos por para com sem sobre entre e ou que qual quais quanto quantos quantas quando onde como foi foram ser esta este essa esse isso ha tem teve ao aos se sua seu suas seus mais menos muito ja nao sim pela pelo pelas pelos houve existe existem algum alguma alguma noticia noticias empresa",
      // en
      "the an of in on at to for with without about and or what which how many much when where who was were is are be did does do has have had any some news company its it there",
      // es
      "el la los las un una unos unas del al en con sin sobre y o que cual cuales cuanto cuantos cuantas cuando donde como fue fueron es esta este hay tiene tuvo su sus mas muy ya no si por para alguna algun noticia noticias empresa",
    ].join(" "),
  ).split(/\s+/),
);

const K1 = 1.2;
const B = 0.75;
// termo presente em mais da metade das notícias (como o nome da empresa) não basta para recuperar
const LIMITE_TERMO_COMUM = 0.5;

export function reduzir(termo: string): string {
  // plural simples: "vagas" e "vaga" viram o mesmo termo
  if (termo.length > 4 && termo.endsWith("s") && !/\d/.test(termo)) return termo.slice(0, -1);
  return termo;
}

export function tokenizar(texto: string): string[] {
  return normalizar(texto)
    .split(/[^a-z0-9]+/)
    .filter((termo) => termo.length > 1 && !STOPWORDS.has(termo))
    .map(reduzir);
}

function textoIndexado(noticia: Noticia): string {
  return `${noticia.titulo} ${noticia.trecho} ${noticia.veiculo} ${pt.temas[noticia.tema]}`;
}

export interface Indice {
  noticias: Noticia[];
  frequencias: Map<string, number>[];
  tamanhos: number[];
  documentosPorTermo: Map<string, number>;
  tamanhoMedio: number;
}

export function criarIndice(noticias: Noticia[]): Indice {
  const frequencias: Map<string, number>[] = [];
  const tamanhos: number[] = [];
  const documentosPorTermo = new Map<string, number>();

  for (const noticia of noticias) {
    const termos = tokenizar(textoIndexado(noticia));
    const frequencia = new Map<string, number>();
    for (const termo of termos) frequencia.set(termo, (frequencia.get(termo) ?? 0) + 1);
    for (const termo of frequencia.keys()) documentosPorTermo.set(termo, (documentosPorTermo.get(termo) ?? 0) + 1);
    frequencias.push(frequencia);
    tamanhos.push(termos.length);
  }

  const tamanhoMedio = tamanhos.reduce((soma, n) => soma + n, 0) / Math.max(tamanhos.length, 1);
  return { noticias, frequencias, tamanhos, documentosPorTermo, tamanhoMedio };
}

export interface Recuperada {
  noticia: Noticia;
  pontuacao: number;
}

export function buscar(indice: Indice, pergunta: string, limite = 5): Recuperada[] {
  const total = indice.noticias.length;
  const termos = [...new Set(tokenizar(pergunta))];
  const informativos = termos.filter(
    (termo) => (indice.documentosPorTermo.get(termo) ?? 0) / Math.max(total, 1) <= LIMITE_TERMO_COMUM,
  );
  if (!informativos.length) return [];

  const resultados: Recuperada[] = [];
  indice.noticias.forEach((noticia, posicao) => {
    const frequencia = indice.frequencias[posicao];
    if (!informativos.some((termo) => frequencia.has(termo))) return;

    let pontuacao = 0;
    for (const termo of termos) {
      const tf = frequencia.get(termo);
      if (!tf) continue;
      const df = indice.documentosPorTermo.get(termo) ?? 0;
      const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
      const normalizacao = 1 - B + (B * indice.tamanhos[posicao]) / indice.tamanhoMedio;
      pontuacao += (idf * tf * (K1 + 1)) / (tf + K1 * normalizacao);
    }
    resultados.push({ noticia, pontuacao });
  });

  return resultados
    .sort((a, b) => b.pontuacao - a.pontuacao || a.noticia.id.localeCompare(b.noticia.id))
    .slice(0, limite);
}

const ID_NOTICIA = /\b[a-z]{3}-\d{3}\b/g;

// Ids citados entre colchetes, na ordem em que aparecem. Só valem ids que estavam entre as notícias enviadas.
export function extrairCitacoes(texto: string, permitidos: Iterable<string>): string[] {
  const validos = new Set(permitidos);
  const citadas: string[] = [];
  for (const grupo of texto.matchAll(/\[([^\]]+)\]/g)) {
    for (const id of grupo[1].toLowerCase().match(ID_NOTICIA) ?? []) {
      if (validos.has(id) && !citadas.includes(id)) citadas.push(id);
    }
  }
  return citadas;
}
