import { notFound, redirect } from "next/navigation";
import { EMPRESAS } from "@/empresas";
import { ehIdioma } from "@/i18n";

export default async function Inicio({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!ehIdioma(lang)) notFound();
  redirect(`/${lang}/${EMPRESAS[0].slug}`);
}
