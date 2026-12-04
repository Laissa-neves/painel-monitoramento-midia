export const SENTIMENTOS = ["positivo", "neutro", "negativo"] as const;
export type Sentimento = (typeof SENTIMENTOS)[number];

export const TEMAS = [
  "resultados",
  "sustentabilidade",
  "atendimento",
  "inovacao",
  "empregos",
  "regulacao",
  "expansao",
] as const;
export type Tema = (typeof TEMAS)[number];

// veículos inventados para o projeto
export const VEICULOS = [
  "Diário Serra Azul",
  "Portal Ponto Norte",
  "Revista Mercado Claro",
  "Rádio Maré Alta",
  "Canal Horizonte 7",
  "Boletim Cidade Viva",
  "Blog Tecla Verde",
  "Jornal Vale Aberto",
] as const;

export interface Noticia {
  id: string;
  empresa: string;
  veiculo: string;
  data: string;
  tema: Tema;
  sentimento: Sentimento;
  titulo: string;
  trecho: string;
}

export interface Fonte {
  id: string;
  titulo: string;
  veiculo: string;
  data: string;
}

export interface RespostaNoticias {
  itens: Noticia[];
  total: number;
  porDia: { data: string; total: number }[];
  porSentimento: Record<Sentimento, number>;
}

export interface RespostaChat {
  resposta: string;
  citadas: string[];
  fontes: Fonte[];
  modo: string;
}

export const PERIODOS = ["dia", "semana", "mes"] as const;
export type Periodo = (typeof PERIODOS)[number];

export interface RespostaResumo {
  periodo: Periodo;
  inicio: string;
  fim: string;
  texto: string;
  citadas: string[];
  fontes: Fonte[];
  total: number;
  porSentimento: Record<Sentimento, number>;
  modo: string;
}
