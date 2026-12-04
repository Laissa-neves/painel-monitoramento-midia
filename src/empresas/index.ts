export interface Empresa {
  slug: string;
  nome: string;
  // chave do setor no dicionário
  setor: "energia" | "mobilidade" | "alimentos";
  cor: string;
  corEscura: string;
  corSuave: string;
  logo: string;
}

export const EMPRESAS: Empresa[] = [
  {
    slug: "lumeva",
    nome: "Lumeva Energia",
    setor: "energia",
    cor: "#b45309",
    corEscura: "#8a3f06",
    corSuave: "#fdf1e3",
    logo: "/logos/lumeva.svg",
  },
  {
    slug: "trevvo",
    nome: "Trevvo Mobilidade",
    setor: "mobilidade",
    cor: "#1d4ed8",
    corEscura: "#173ba3",
    corSuave: "#e7eefc",
    logo: "/logos/trevvo.svg",
  },
  {
    slug: "cirandi",
    nome: "Cirandi Alimentos",
    setor: "alimentos",
    cor: "#15803d",
    corEscura: "#0f5f2d",
    corSuave: "#e5f4ea",
    logo: "/logos/cirandi.svg",
  },
];

export function buscarEmpresa(slug: string): Empresa | undefined {
  return EMPRESAS.find((empresa) => empresa.slug === slug);
}
