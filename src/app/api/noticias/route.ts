import type { NextRequest } from "next/server";
import { buscarEmpresa } from "@/empresas";
import { paramsParaFiltros } from "@/lib/filtros-url";
import { consultarNoticias } from "@/lib/noticias";

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const empresa = buscarEmpresa(params.get("empresa") ?? "");
  if (!empresa) return Response.json({ error: "Empresa não encontrada." }, { status: 404 });

  return Response.json(consultarNoticias(empresa.slug, paramsParaFiltros(params)));
}
