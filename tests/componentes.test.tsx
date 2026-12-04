// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Chat } from "@/components/chat";
import { ExportarBotoes } from "@/components/exportar-botoes";
import { GraficoSentimento } from "@/components/grafico-sentimento";
import { GraficoVolume } from "@/components/grafico-volume";
import { ListaNoticias, POR_PAGINA } from "@/components/lista-noticias";
import { Painel } from "@/components/painel";
import { ResumoPeriodo } from "@/components/resumo-periodo";
import { consultarNoticias } from "@/lib/noticias";
import { FILTROS_VAZIOS } from "@/schemas/filtros";
import { noticia, renderizar, respostaJson } from "./helpers";

vi.mock("next/navigation", () => ({
  usePathname: () => "/pt/lumeva",
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams("sentimento=negativo"),
}));

const baixar = vi.hoisted(() => vi.fn());
vi.mock("@/lib/exportar", async (original) => ({ ...(await original<object>()), baixar }));

afterEach(() => {
  vi.unstubAllGlobals();
  baixar.mockReset();
});

describe("GraficoSentimento", () => {
  it("mostra contagem e percentual de cada sentimento", () => {
    renderizar(<GraficoSentimento contagem={{ positivo: 5, neutro: 3, negativo: 2 }} />);
    const lista = within(screen.getByRole("list", { name: "Distribuição de sentimento" }));
    expect(lista.getByText("Positivo").closest("li")).toHaveTextContent("5 (50%)");
    expect(lista.getByText("Negativo").closest("li")).toHaveTextContent("2 (20%)");
  });

  it("avisa quando não há dados", () => {
    renderizar(<GraficoSentimento contagem={{ positivo: 0, neutro: 0, negativo: 0 }} />, "en");
    expect(screen.getByText("No news in this period.")).toBeInTheDocument();
  });
});

describe("GraficoVolume", () => {
  const dias = [
    { data: "2026-11-01", total: 2 },
    { data: "2026-11-02", total: 0 },
    { data: "2026-11-03", total: 5 },
  ];

  it("desenha uma barra por dia com notícia e traz a tabela para leitor de tela", () => {
    const { container } = renderizar(<GraficoVolume dias={dias} />);
    expect(container.querySelectorAll("path")).toHaveLength(2);
    const linhas = within(screen.getByRole("table")).getAllByRole("row");
    expect(linhas).toHaveLength(3);
    expect(linhas[2]).toHaveTextContent("03/11/20265");
  });

  it("mostra o dia e o total ao passar o mouse", () => {
    const { container } = renderizar(<GraficoVolume dias={dias} />);
    fireEvent.mouseEnter(container.querySelectorAll("svg g")[container.querySelectorAll("svg g").length - 1]);
    expect(screen.getByRole("status")).toHaveTextContent("03/11/2026: 5 notícias");
  });
});

describe("ListaNoticias", () => {
  const muitas = Array.from({ length: 23 }, (_, i) => noticia({ id: `lum-${String(i + 1).padStart(3, "0")}` }));

  it("pagina de 10 em 10", async () => {
    const usuario = userEvent.setup();
    renderizar(<ListaNoticias noticias={muitas} />);
    expect(screen.getAllByRole("article")).toHaveLength(POR_PAGINA);
    expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Próxima" }));
    await usuario.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Próxima" })).toBeDisabled();
  });

  it("volta para a primeira página quando a lista muda", async () => {
    const usuario = userEvent.setup();
    const { rerender } = renderizar(<ListaNoticias noticias={muitas} />);
    await usuario.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByText("Página 2 de 3")).toBeInTheDocument();

    rerender(<ListaNoticias noticias={muitas.slice(0, 15)} />);
    expect(await screen.findByText("Página 1 de 2")).toBeInTheDocument();
  });

  it("traduz tema e sentimento", () => {
    renderizar(<ListaNoticias noticias={[noticia({ id: "lum-001", tema: "empregos", sentimento: "negativo" })]} />, "es");
    expect(screen.getByText("Empleo")).toBeInTheDocument();
    expect(screen.getByText("Negativo")).toBeInTheDocument();
  });
});

describe("Chat", () => {
  it("valida a pergunta antes de chamar a API", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const usuario = userEvent.setup();
    renderizar(<Chat empresa="lumeva" />);

    await usuario.click(screen.getByRole("button", { name: "Perguntar" }));
    expect(await screen.findByText("Escreva uma pergunta.")).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("envia a pergunta e mostra a resposta com as fontes", async () => {
    const fetch = vi.fn().mockResolvedValue(
      respostaJson({
        resposta: "Abriu 120 vagas [lum-050].",
        citadas: ["lum-050"],
        fontes: [{ id: "lum-050", titulo: "Lumeva abre 120 vagas", veiculo: "Portal Ponto Norte", data: "2026-10-31" }],
        modo: "simulado",
      }),
    );
    vi.stubGlobal("fetch", fetch);
    const usuario = userEvent.setup();
    renderizar(<Chat empresa="lumeva" />);

    await usuario.type(screen.getByLabelText("Sua pergunta"), "Quantas vagas?");
    await usuario.click(screen.getByRole("button", { name: "Perguntar" }));

    expect(await screen.findByText("Lumeva abre 120 vagas", { exact: false })).toBeInTheDocument();
    expect(screen.getByText(/Modo simulado/)).toBeInTheDocument();
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("/api/chat");
    expect(JSON.parse(init.body)).toEqual({ empresa: "lumeva", idioma: "pt", pergunta: "Quantas vagas?" });
  });

  it("mostra erro quando a API falha", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respostaJson({ error: "falhou" }, 502)));
    const usuario = userEvent.setup();
    renderizar(<Chat empresa="lumeva" />);
    await usuario.type(screen.getByLabelText("Sua pergunta"), "oi");
    await usuario.click(screen.getByRole("button", { name: "Perguntar" }));
    expect(await screen.findByText("Não foi possível responder agora.")).toBeInTheDocument();
  });
});

describe("ResumoPeriodo", () => {
  it("busca o resumo do período escolhido", async () => {
    const fetch = vi.fn().mockResolvedValue(
      respostaJson({
        periodo: "semana",
        inicio: "2026-11-24",
        fim: "2026-11-30",
        texto: "Semana tranquila [lum-070]",
        citadas: ["lum-070"],
        fontes: [{ id: "lum-070", titulo: "Notícia da semana", veiculo: "Blog Tecla Verde", data: "2026-11-30" }],
        total: 1,
        porSentimento: { positivo: 1, neutro: 0, negativo: 0 },
        modo: "simulado",
      }),
    );
    vi.stubGlobal("fetch", fetch);
    const usuario = userEvent.setup();
    renderizar(<ResumoPeriodo empresa="lumeva" />);
    expect(fetch).not.toHaveBeenCalled();

    await usuario.click(screen.getByRole("button", { name: "Semanal" }));

    expect(await screen.findByText("De 24/11/2026 a 30/11/2026")).toBeInTheDocument();
    expect(screen.getByText("Notícia da semana", { exact: false })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Semanal" })).toHaveAttribute("aria-pressed", "true");
    expect(fetch.mock.calls[0][0]).toBe("/api/resumo?empresa=lumeva&idioma=pt&periodo=semana");
  });
});

describe("ExportarBotoes", () => {
  it("fica desabilitado sem notícias", () => {
    renderizar(<ExportarBotoes noticias={[]} empresa="Lumeva Energia" slug="lumeva" />);
    expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled();
  });

  it("baixa o Excel com o nome da empresa", async () => {
    const usuario = userEvent.setup();
    renderizar(<ExportarBotoes noticias={[noticia({ id: "lum-001" })]} empresa="Lumeva Energia" slug="lumeva" />);
    await usuario.click(screen.getByRole("button", { name: "Exportar Excel" }));
    await waitFor(() => expect(baixar).toHaveBeenCalled());
    expect(baixar.mock.calls[0][1]).toBe("noticias-lumeva.xlsx");
  });
});

describe("Painel", () => {
  it("busca com os filtros da URL e mostra total, gráfico e lista", async () => {
    const dados = consultarNoticias("lumeva", { ...FILTROS_VAZIOS, sentimento: "negativo" });
    const fetch = vi.fn().mockResolvedValue(respostaJson(dados));
    vi.stubGlobal("fetch", fetch);
    renderizar(<Painel empresa={{ slug: "lumeva", nome: "Lumeva Energia" }} />);

    expect(await screen.findByText(`${dados.total} notícias encontradas`)).toBeInTheDocument();
    expect(fetch.mock.calls[0][0]).toBe("/api/noticias?sentimento=negativo&empresa=lumeva");
    expect(screen.getByRole("radio", { name: "Negativo" })).toBeChecked();
    expect(screen.getAllByRole("article").length).toBe(Math.min(dados.total, POR_PAGINA));
  });
});
