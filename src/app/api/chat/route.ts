import { buscarEmpresa } from "@/empresas";
import { responderPergunta } from "@/lib/chat";
import { criarProvedor } from "@/lib/llm";
import { chatRequisicaoSchema } from "@/schemas/chat";

export async function POST(request: Request) {
  const corpo = chatRequisicaoSchema.safeParse(await request.json().catch(() => null));
  if (!corpo.success) return Response.json({ error: "Requisição inválida." }, { status: 400 });

  const empresa = buscarEmpresa(corpo.data.empresa);
  if (!empresa) return Response.json({ error: "Empresa não encontrada." }, { status: 404 });

  try {
    const resposta = await responderPergunta({
      pergunta: corpo.data.pergunta,
      idioma: corpo.data.idioma,
      empresa,
      provedor: criarProvedor(),
      topN: Number(process.env.RAG_TOP_N) || 5,
    });
    return Response.json(resposta);
  } catch (erro) {
    console.error("falha no chat", erro);
    return Response.json({ error: "Não foi possível gerar a resposta." }, { status: 502 });
  }
}
