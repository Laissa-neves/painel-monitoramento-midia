// @vitest-environment jsdom
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FiltrosForm } from "@/components/filtros-form";
import { useFiltrosUrl } from "@/hooks/use-filtros-url";
import { renderizar } from "./helpers";

// navegação simulada: replace muda a URL e avisa quem está ouvindo, como o roteador do Next
const navegacao = vi.hoisted(() => {
  let query = "";
  const ouvintes = new Set<() => void>();
  return {
    definir(nova: string) {
      query = nova;
      ouvintes.forEach((avisar) => avisar());
    },
    ler: () => query,
    ouvir(avisar: () => void) {
      ouvintes.add(avisar);
      return () => ouvintes.delete(avisar);
    },
    replace: vi.fn(),
  };
});

vi.mock("next/navigation", async () => {
  const { useSyncExternalStore } = await import("react");
  return {
    usePathname: () => "/pt/lumeva",
    useRouter: () => ({ replace: navegacao.replace }),
    useSearchParams: () => {
      const query = useSyncExternalStore(navegacao.ouvir, navegacao.ler);
      return new URLSearchParams(query);
    },
  };
});

function Filtros() {
  const { filtros, definirFiltros } = useFiltrosUrl();
  return <FiltrosForm valores={filtros} aoAplicar={definirFiltros} />;
}

beforeEach(() => {
  navegacao.definir("");
  navegacao.replace.mockReset();
  navegacao.replace.mockImplementation((url: string) => navegacao.definir(url.split("?")[1] ?? ""));
});

describe("sincronização dos filtros com a URL", () => {
  it("preenche o formulário com o que está na URL", () => {
    navegacao.definir("tema=empregos&sentimento=negativo&q=greve&inicio=2026-10-01");
    renderizar(<Filtros />);

    expect(screen.getByLabelText("Tema")).toHaveValue("empregos");
    expect(screen.getByLabelText("Buscar no texto")).toHaveValue("greve");
    expect(screen.getByLabelText("De")).toHaveValue("2026-10-01");
    expect(screen.getByRole("radio", { name: "Negativo" })).toBeChecked();
  });

  it("aplicar grava os filtros na URL", async () => {
    const usuario = userEvent.setup();
    renderizar(<Filtros />);

    await usuario.selectOptions(screen.getByLabelText("Veículo"), "Rádio Maré Alta");
    await usuario.click(screen.getByRole("radio", { name: "Positivo" }));
    await usuario.type(screen.getByLabelText("Buscar no texto"), "usina");
    await usuario.click(screen.getByRole("button", { name: "Aplicar filtros" }));

    await waitFor(() =>
      expect(navegacao.replace).toHaveBeenCalledWith("/pt/lumeva?veiculo=R%C3%A1dio+Mar%C3%A9+Alta&sentimento=positivo&q=usina", {
        scroll: false,
      }),
    );
  });

  it("não grava a URL quando o formulário é inválido e mostra o erro traduzido", async () => {
    const usuario = userEvent.setup();
    renderizar(<Filtros />, "en");

    await usuario.type(screen.getByLabelText("From"), "2026-11-10");
    await usuario.type(screen.getByLabelText("To"), "2026-11-01");
    await usuario.click(screen.getByRole("button", { name: "Apply filters" }));

    expect(await screen.findByText("The end date is before the start date.")).toBeInTheDocument();
    expect(navegacao.replace).not.toHaveBeenCalled();
  });

  it("acompanha a URL quando ela muda por fora (voltar do navegador)", async () => {
    navegacao.definir("tema=empregos");
    renderizar(<Filtros />);
    expect(screen.getByLabelText("Tema")).toHaveValue("empregos");

    act(() => navegacao.definir("tema=regulacao&q=licença"));

    await waitFor(() => expect(screen.getByLabelText("Tema")).toHaveValue("regulacao"));
    expect(screen.getByLabelText("Buscar no texto")).toHaveValue("licença");
  });

  it("limpar zera o formulário e a URL", async () => {
    const usuario = userEvent.setup();
    navegacao.definir("tema=empregos&q=vagas");
    renderizar(<Filtros />);

    await usuario.click(screen.getByRole("button", { name: "Limpar" }));

    expect(navegacao.replace).toHaveBeenCalledWith("/pt/lumeva", { scroll: false });
    await waitFor(() => expect(screen.getByLabelText("Tema")).toHaveValue(""));
    expect(screen.getByLabelText("Buscar no texto")).toHaveValue("");
  });
});
