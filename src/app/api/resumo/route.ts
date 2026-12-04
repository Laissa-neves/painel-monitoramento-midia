import type { NextRequest } from "next/server";
import { buscarEmpresa } from "@/empresas";
import { criarProvedor } from "@/lib/llm";
import { gerarResumo } from "@/lib/resumo";
import { resumoRequisicaoSchema } from "@/schemas/chat";

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const consulta = resumoRequisicaoSchema.safeParse(params);
  if (!consulta.success) return Response.json({ error: "Requisição inválida." }, { status: 400 });

  const empresa = buscarEmpresa(consulta.data.empresa);
  if (!empresa) return Response.json({ error: "Empresa não encontrada." }, { status: 404 });

  try {
    const resumo = await gerarResumo({ ...consulta.data, empresa, provedor: criarProvedor() });
    return Response.json(resumo);
  } catch (erro) {
    console.error("falha no resumo", erro);
    return Response.json({ error: "Não foi possível gerar o resumo." }, { status: 502 });
  }
}
