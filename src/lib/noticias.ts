import dados from "@/data/noticias.json";
import type { Filtros } from "@/schemas/filtros";
import { SENTIMENTOS, type Noticia, type RespostaNoticias, type Sentimento } from "./tipos";
import { normalizar } from "./texto";

export const NOTICIAS = dados as Noticia[];

export function noticiasDaEmpresa(empresa: string, todas: Noticia[] = NOTICIAS): Noticia[] {
  return todas.filter((noticia) => noticia.empresa === empresa);
}

export function aplicarFiltros(noticias: Noticia[], filtros: Filtros): Noticia[] {
  const termos = normalizar(filtros.q).split(/\s+/).filter(Boolean);
  return noticias
    .filter((noticia) => {
      if (filtros.inicio && noticia.data < filtros.inicio) return false;
      if (filtros.fim && noticia.data > filtros.fim) return false;
      if (filtros.veiculo && noticia.veiculo !== filtros.veiculo) return false;
      if (filtros.tema && noticia.tema !== filtros.tema) return false;
      if (filtros.sentimento && noticia.sentimento !== filtros.sentimento) return false;
      if (termos.length) {
        const texto = normalizar(`${noticia.titulo} ${noticia.trecho}`);
        if (!termos.every((termo) => texto.includes(termo))) return false;
      }
      return true;
    })
    .sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
}

export function contarSentimentos(noticias: Noticia[]): Record<Sentimento, number> {
  const contagem = Object.fromEntries(SENTIMENTOS.map((s) => [s, 0])) as Record<Sentimento, number>;
  for (const noticia of noticias) contagem[noticia.sentimento]++;
  return contagem;
}

// um ponto por dia do intervalo, inclusive os dias sem notícia
export function contarPorDia(noticias: Noticia[]): { data: string; total: number }[] {
  if (!noticias.length) return [];
  const contagem = new Map<string, number>();
  for (const noticia of noticias) contagem.set(noticia.data, (contagem.get(noticia.data) ?? 0) + 1);
  const datas = [...contagem.keys()].sort();
  const dias: { data: string; total: number }[] = [];
  for (let dia = datas[0]; dia <= datas[datas.length - 1]; dia = somarDias(dia, 1)) {
    dias.push({ data: dia, total: contagem.get(dia) ?? 0 });
  }
  return dias;
}

export function somarDias(iso: string, dias: number): string {
  const data = new Date(`${iso}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

export function consultarNoticias(empresa: string, filtros: Filtros): RespostaNoticias {
  const itens = aplicarFiltros(noticiasDaEmpresa(empresa), filtros);
  return {
    itens,
    total: itens.length,
    porDia: contarPorDia(itens),
    porSentimento: contarSentimentos(itens),
  };
}
