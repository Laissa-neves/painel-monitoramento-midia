"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ProvedorIdioma } from "@/components/i18n";
import type { Idioma } from "@/i18n";

export function Providers({ idioma, children }: { idioma: Idioma; children: React.ReactNode }) {
  // um cliente por sessão do navegador, criado uma vez só
  const [cliente] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } } }),
  );
  return (
    <QueryClientProvider client={cliente}>
      <ProvedorIdioma idioma={idioma}>{children}</ProvedorIdioma>
    </QueryClientProvider>
  );
}
