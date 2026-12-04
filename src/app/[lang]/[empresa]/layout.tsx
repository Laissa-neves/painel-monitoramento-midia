import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cabecalho } from "@/components/cabecalho";
import { buscarEmpresa, EMPRESAS } from "@/empresas";

export function generateStaticParams() {
  return EMPRESAS.map((empresa) => ({ empresa: empresa.slug }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]/[empresa]">): Promise<Metadata> {
  const { empresa: slug } = await params;
  const empresa = buscarEmpresa(slug);
  return empresa ? { title: empresa.nome, icons: { icon: empresa.logo } } : {};
}

export default async function LayoutEmpresa({ children, params }: LayoutProps<"/[lang]/[empresa]">) {
  const { empresa: slug } = await params;
  const empresa = buscarEmpresa(slug);
  if (!empresa) notFound();

  const tema = {
    "--marca": empresa.cor,
    "--marca-escura": empresa.corEscura,
    "--marca-suave": empresa.corSuave,
  } as React.CSSProperties;

  return (
    <div style={tema} data-empresa={empresa.slug} className="flex flex-1 flex-col">
      <Cabecalho empresa={empresa} />
      <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
