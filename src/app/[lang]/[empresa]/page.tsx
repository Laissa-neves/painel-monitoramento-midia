import { Suspense } from "react";
import { Painel } from "@/components/painel";
import { buscarEmpresa } from "@/empresas";

export default async function PaginaEmpresa({ params }: PageProps<"/[lang]/[empresa]">) {
  const { empresa: slug } = await params;
  const empresa = buscarEmpresa(slug)!;
  return (
    <Suspense>
      <Painel empresa={{ slug: empresa.slug, nome: empresa.nome }} />
    </Suspense>
  );
}
