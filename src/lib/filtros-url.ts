import { campoFiltros, FILTROS_VAZIOS, type CampoFiltro, type Filtros } from "@/schemas/filtros";

const CAMPOS = Object.keys(FILTROS_VAZIOS) as CampoFiltro[];

interface LeitorParams {
  get(nome: string): string | null;
}

// Lê os filtros da URL campo a campo: um valor inválido cai para o padrão sem derrubar os outros.
export function paramsParaFiltros(params: LeitorParams): Filtros {
  const filtros = { ...FILTROS_VAZIOS } as Record<CampoFiltro, string>;
  for (const campo of CAMPOS) {
    const resultado = campoFiltros[campo].safeParse(params.get(campo) ?? "");
    if (resultado.success) filtros[campo] = resultado.data;
  }
  if (filtros.inicio && filtros.fim && filtros.inicio > filtros.fim) filtros.fim = "";
  return filtros as Filtros;
}

// Só os campos preenchidos vão para a URL, sempre na mesma ordem.
export function filtrosParaParams(filtros: Filtros): URLSearchParams {
  const params = new URLSearchParams();
  for (const campo of CAMPOS) {
    const valor = filtros[campo].trim();
    if (valor) params.set(campo, valor);
  }
  return params;
}

export function filtrosParaQuery(filtros: Filtros): string {
  const query = filtrosParaParams(filtros).toString();
  return query ? `?${query}` : "";
}
