import { redirect } from "next/navigation";
import { EMPRESAS } from "@/empresas";

export default async function Inicio({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  redirect(`/${lang}/${EMPRESAS[0].slug}`);
}
