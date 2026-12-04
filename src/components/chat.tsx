"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { usePergunta } from "@/hooks/consultas";
import { perguntaSchema, type PerguntaForm } from "@/schemas/chat";
import { useIdioma } from "./i18n";
import { ListaFontes, TextoCitado } from "./texto-citado";
import { Erro, estiloBotao, estiloCampo } from "./ui";

export function Chat({ empresa }: { empresa: string }) {
  const { t, idioma } = useIdioma();
  const pergunta = usePergunta(empresa, idioma);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PerguntaForm>({ resolver: zodResolver(perguntaSchema), defaultValues: { pergunta: "" } });

  const chaveErro = errors.pergunta?.message as "vazia" | "longa" | undefined;

  return (
    <div>
      <form noValidate onSubmit={handleSubmit(({ pergunta: texto }) => pergunta.mutate(texto))} className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="flex-1">
          <label htmlFor="chat-pergunta" className="sr-only">
            {t.chat.pergunta}
          </label>
          <input
            id="chat-pergunta"
            placeholder={t.chat.exemplo}
            aria-invalid={!!errors.pergunta}
            aria-describedby={errors.pergunta ? "erro-pergunta" : undefined}
            className={estiloCampo}
            {...register("pergunta")}
          />
          <Erro id="erro-pergunta">{chaveErro && t.chat[chaveErro]}</Erro>
        </div>
        <button type="submit" className={estiloBotao} disabled={pergunta.isPending}>
          {t.chat.enviar}
        </button>
      </form>
      <div className="mt-3" aria-live="polite">
        {pergunta.isPending && <p className="text-sm text-stone-600">{t.chat.pensando}</p>}
        {pergunta.isError && <p className="text-sm text-red-700">{t.chat.erro}</p>}
        {pergunta.data && !pergunta.isPending && (
          <div className="rounded-lg bg-stone-50 p-3">
            <TextoCitado texto={pergunta.data.resposta} />
            <ListaFontes fontes={pergunta.data.fontes} titulo={t.chat.fontes} idioma={idioma} />
            {pergunta.data.modo === "simulado" && <p className="mt-2 text-xs text-stone-500">{t.chat.simulado}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
