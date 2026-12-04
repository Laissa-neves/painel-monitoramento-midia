import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST as chat } from "@/app/api/chat/route";
import { GET as noticias } from "@/app/api/noticias/route";
import { GET as resumo } from "@/app/api/resumo/route";
import type { RespostaChat, RespostaNoticias, RespostaResumo } from "@/lib/tipos";

const get = (caminho: string) => new NextRequest(`http://localhost${caminho}`);
const post = (corpo: unknown) =>
  new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });

describe("GET /api/noticias", () => {
  it("devolve as notícias da empresa com contagens", async () => {
    const resposta = await noticias(get("/api/noticias?empresa=trevvo"));
    const corpo = (await resposta.json()) as RespostaNoticias;
    expect(resposta.status).toBe(200);
    expect(corpo.total).toBe(70);
    expect(corpo.itens.every((n) => n.empresa === "trevvo")).toBe(true);
    expect(Object.values(corpo.porSentimento).reduce((a, b) => a + b)).toBe(70);
    expect(corpo.porDia.reduce((soma, d) => soma + d.total, 0)).toBe(70);
  });

  it("aplica os filtros da query e ignora o que é inválido", async () => {
    const corpo = (await (
      await noticias(get("/api/noticias?empresa=trevvo&sentimento=negativo&tema=inexistente"))
    ).json()) as RespostaNoticias;
    expect(corpo.total).toBeGreaterThan(0);
    expect(corpo.itens.every((n) => n.sentimento === "negativo")).toBe(true);
    expect(corpo.porSentimento.positivo).toBe(0);
  });

  it("responde 404 para empresa desconhecida", async () => {
    expect((await noticias(get("/api/noticias?empresa=outra"))).status).toBe(404);
  });
});

describe("POST /api/chat", () => {
  it("responde no modo simulado com citações", async () => {
    const resposta = await chat(post({ empresa: "lumeva", idioma: "pt", pergunta: "multa por descarte irregular" }));
    const corpo = (await resposta.json()) as RespostaChat;
    expect(resposta.status).toBe(200);
    expect(corpo.modo).toBe("simulado");
    expect(corpo.citadas.length).toBeGreaterThan(0);
  });

  it("recusa pergunta vazia, idioma desconhecido e corpo que não é JSON", async () => {
    expect((await chat(post({ empresa: "lumeva", idioma: "pt", pergunta: "  " }))).status).toBe(400);
    expect((await chat(post({ empresa: "lumeva", idioma: "fr", pergunta: "oi" }))).status).toBe(400);
    expect((await chat(new Request("http://localhost/api/chat", { method: "POST", body: "{" }))).status).toBe(400);
  });

  it("responde 404 para empresa desconhecida", async () => {
    expect((await chat(post({ empresa: "outra", idioma: "pt", pergunta: "oi" }))).status).toBe(404);
  });
});

describe("GET /api/resumo", () => {
  it("gera o resumo do período", async () => {
    const resposta = await resumo(get("/api/resumo?empresa=cirandi&idioma=es&periodo=semana"));
    const corpo = (await resposta.json()) as RespostaResumo;
    expect(resposta.status).toBe(200);
    expect(corpo.periodo).toBe("semana");
    expect(corpo.texto).toContain("Cirandi Alimentos");
  });

  it("recusa período desconhecido", async () => {
    expect((await resumo(get("/api/resumo?empresa=cirandi&idioma=pt&periodo=ano"))).status).toBe(400);
  });
});
