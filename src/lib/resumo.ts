import type { Empresa } from "@/empresas";
import type { Idioma } from "@/i18n";
import type { ProvedorLLM } from "./llm";
import { paraFonte } from "./chat";
import { contarSentimentos, noticiasDaEmpresa, somarDias } from "./noticias";
import { extrairCitacoes } from "./rag";
import type { Periodo, RespostaResumo } from "./tipos";

const DIAS: Record<Periodo, number> = { dia: 1, semana: 7, mes: 30 };

// O acervo é fixo, então o "hoje" do resumo é o dia da notícia mais recente da empresa.
export function janelaDoPeriodo(periodo: Periodo, ultimoDia: string) {
  return { inicio: somarDias(ultimoDia, -(DIAS[periodo] - 1)), fim: ultimoDia };
}

export async function gerarResumo(opcoes: {
  periodo: Periodo;
  idioma: Idioma;
  empresa: Empresa;
  provedor: ProvedorLLM;
}): Promise<RespostaResumo> {
  const { periodo, idioma, empresa, provedor } = opcoes;
  const todas = noticiasDaEmpresa(empresa.slug);
  const ultimoDia = todas.reduce((maior, n) => (n.data > maior ? n.data : maior), "");
  const { inicio, fim } = janelaDoPeriodo(periodo, ultimoDia);
  const noticias = todas
    .filter((n) => n.data >= inicio && n.data <= fim)
    .sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
  const porSentimento = contarSentimentos(noticias);

  const texto = await provedor.resumir({ idioma, empresa, periodo, inicio, fim, noticias, porSentimento });
  const citadas = extrairCitacoes(
    texto,
    noticias.map((n) => n.id),
  );
  const porId = new Map(noticias.map((n) => [n.id, n]));
  return {
    periodo,
    inicio,
    fim,
    texto,
    citadas,
    fontes: citadas.map((id) => paraFonte(porId.get(id)!)),
    total: noticias.length,
    porSentimento,
    modo: provedor.nome,
  };
}
