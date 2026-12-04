"use client";

import { formatar } from "@/i18n";
import { useNoticias } from "@/hooks/consultas";
import { useFiltrosUrl } from "@/hooks/use-filtros-url";
import type { Empresa } from "@/empresas";
import { Chat } from "./chat";
import { ExportarBotoes } from "./exportar-botoes";
import { FiltrosForm } from "./filtros-form";
import { GraficoSentimento } from "./grafico-sentimento";
import { GraficoVolume } from "./grafico-volume";
import { useIdioma } from "./i18n";
import { ListaNoticias } from "./lista-noticias";
import { ResumoPeriodo } from "./resumo-periodo";
import { Cartao } from "./ui";

export function Painel({ empresa }: { empresa: Pick<Empresa, "slug" | "nome"> }) {
  const { t } = useIdioma();
  const { filtros, definirFiltros } = useFiltrosUrl();
  const noticias = useNoticias(empresa.slug, filtros);
  const dados = noticias.data;

  return (
    <div className="grid gap-4">
      <Cartao id="filtros" titulo={t.filtros.titulo}>
        <FiltrosForm valores={filtros} aoAplicar={definirFiltros} />
      </Cartao>

      {noticias.isError && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {t.app.erro}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Cartao id="volume" titulo={t.graficos.volume} className="lg:col-span-2">
          {dados ? <GraficoVolume dias={dados.porDia} /> : <p className="text-sm text-stone-600">{t.app.carregando}</p>}
        </Cartao>
        <Cartao id="sentimento" titulo={t.graficos.sentimento}>
          {dados ? (
            <GraficoSentimento contagem={dados.porSentimento} />
          ) : (
            <p className="text-sm text-stone-600">{t.app.carregando}</p>
          )}
        </Cartao>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Cartao id="resumo" titulo={t.resumo.titulo} descricao={t.resumo.descricao}>
          <ResumoPeriodo empresa={empresa.slug} />
        </Cartao>
        <Cartao id="chat" titulo={t.chat.titulo} descricao={t.chat.descricao}>
          <Chat empresa={empresa.slug} />
        </Cartao>
      </div>

      <Cartao
        id="noticias"
        titulo={t.lista.titulo}
        descricao={dados ? formatar(t.lista.total, { n: dados.total }) : t.app.carregando}
        acoes={<ExportarBotoes noticias={dados?.itens ?? []} empresa={empresa.nome} slug={empresa.slug} />}
      >
        {dados && <ListaNoticias noticias={dados.itens} />}
      </Cartao>
    </div>
  );
}
