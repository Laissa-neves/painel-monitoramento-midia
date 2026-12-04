import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { ProvedorIdioma } from "@/components/i18n";
import type { Idioma } from "@/i18n";
import type { Noticia } from "@/lib/tipos";

export function renderizar(ui: React.ReactElement, idioma: Idioma = "pt") {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(ui, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={cliente}>
        <ProvedorIdioma idioma={idioma}>{children}</ProvedorIdioma>
      </QueryClientProvider>
    ),
  });
}

export function noticia(dados: Partial<Noticia> & { id: string }): Noticia {
  return {
    empresa: "lumeva",
    veiculo: "Portal Ponto Norte",
    data: "2026-11-10",
    tema: "resultados",
    sentimento: "neutro",
    titulo: `Título ${dados.id}`,
    trecho: `Trecho ${dados.id}`,
    ...dados,
  };
}

export function respostaJson(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
}
