import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Painel } from "@/components/painel";
import { buscarEmpresa } from "@/empresas";

export default async function PaginaEmpresa({ params }: PageProps<"/[lang]/[empresa]">) {
  const { empresa: slug } = await params;
  // a página renderiza junto com o layout, então também precisa checar a empresa
  const empresa = buscarEmpresa(slug);
  if (!empresa) notFound();
  return (
    <Suspense>
      <Painel empresa={{ slug: empresa.slug, nome: empresa.nome }} />
    </Suspense>
  );
}
