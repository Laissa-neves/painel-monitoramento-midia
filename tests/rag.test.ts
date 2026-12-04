import { describe, expect, it } from "vitest";
import { buscar, criarIndice, extrairCitacoes, tokenizar } from "@/lib/rag";
import { noticia } from "./helpers";

const acervo = [
  noticia({ id: "lum-001", titulo: "Lumeva abre 120 vagas em Porto Celeste", trecho: "A Lumeva abriu 120 vagas de emprego em Porto Celeste.", tema: "empregos" }),
  noticia({ id: "lum-002", titulo: "Lumeva inaugura usina em Nova Brisa", trecho: "A Lumeva inaugurou uma usina solar em Nova Brisa.", tema: "expansao" }),
  noticia({ id: "lum-003", titulo: "Lumeva é multada em Porto Celeste", trecho: "A Lumeva recebeu multa por descarte irregular em Porto Celeste.", tema: "sustentabilidade" }),
  noticia({ id: "lum-004", titulo: "Lumeva cria estágio com 40 vagas", trecho: "O programa de estágio da Lumeva terá 40 vagas.", tema: "empregos" }),
  noticia({ id: "lum-005", titulo: "Lumeva lança assinatura solar", trecho: "A Lumeva lançou a assinatura de energia solar.", tema: "inovacao" }),
];
const indice = criarIndice(acervo);
const ids = (pergunta: string, limite?: number) => buscar(indice, pergunta, limite).map((r) => r.noticia.id);

describe("tokenizar", () => {
  it("tira acento, maiúsculas, stopwords e plural simples", () => {
    expect(tokenizar("Quantas VAGAS a Lumeva abriu em São Paulo?")).toEqual(["vaga", "lumeva", "abriu", "sao", "paulo"]);
  });

  it("mantém números e descarta letras soltas", () => {
    expect(tokenizar("R$ 120 mil e 3 x")).toEqual(["120", "mil"]);
  });
});

describe("buscar (BM25)", () => {
  it("põe primeiro a notícia que tem mais termos raros da pergunta", () => {
    expect(ids("vagas em Porto Celeste")[0]).toBe("lum-001");
  });

  it("encontra pelo singular ou plural e pelo tema", () => {
    expect(ids("vaga de estágio")[0]).toBe("lum-004");
    expect(ids("notícias de inovação")).toEqual(["lum-005"]);
  });

  it("não devolve nada quando só o nome da empresa coincide", () => {
    expect(ids("o que saiu sobre a Lumeva?")).toEqual([]);
    expect(ids("aeroporto internacional")).toEqual([]);
  });

  it("respeita o limite e é estável", () => {
    expect(ids("Lumeva Porto Celeste vagas usina", 2)).toHaveLength(2);
    expect(ids("Porto Celeste")).toEqual(ids("Porto Celeste"));
  });

  it("dá pontuação decrescente", () => {
    const pontos = buscar(indice, "vagas Porto Celeste multa").map((r) => r.pontuacao);
    expect(pontos).toEqual([...pontos].sort((a, b) => b - a));
  });
});

describe("extrairCitacoes", () => {
  it("lê ids entre colchetes, inclusive vários no mesmo colchete, sem repetir", () => {
    const texto = "Abriu vagas [lum-001]. Também houve multa [lum-003, LUM-001] e estágio [lum-004; lum-003].";
    expect(extrairCitacoes(texto, ["lum-001", "lum-003", "lum-004"])).toEqual(["lum-001", "lum-003", "lum-004"]);
  });

  it("descarta id que não estava entre as notícias enviadas ao modelo", () => {
    expect(extrairCitacoes("Inventado [lum-999] e real [lum-002]", ["lum-002"])).toEqual(["lum-002"]);
  });

  it("ignora id fora de colchetes", () => {
    expect(extrairCitacoes("Veja lum-001 depois", ["lum-001"])).toEqual([]);
  });
});
