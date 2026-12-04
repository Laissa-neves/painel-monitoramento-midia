"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { SENTIMENTOS, TEMAS, VEICULOS } from "@/lib/tipos";
import { FILTROS_VAZIOS, filtrosSchema, type Filtros } from "@/schemas/filtros";
import { useIdioma } from "./i18n";
import { Erro, estiloBotao, estiloBotaoSecundario, estiloCampo } from "./ui";

export function FiltrosForm({ valores, aoAplicar }: { valores: Filtros; aoAplicar: (filtros: Filtros) => void }) {
  const { t } = useIdioma();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Filtros>({ resolver: zodResolver(filtrosSchema), defaultValues: valores });

  // quando a URL muda (voltar do navegador, link colado), o formulário acompanha
  useEffect(() => reset(valores), [valores, reset]);

  const erro = (campo: keyof Filtros) => {
    const chave = errors[campo]?.message as keyof typeof t.filtros.erros | undefined;
    return chave ? (t.filtros.erros[chave] ?? chave) : undefined;
  };

  const limpar = () => {
    reset(FILTROS_VAZIOS);
    aoAplicar(FILTROS_VAZIOS);
  };

  return (
    <form
      aria-label={t.filtros.titulo}
      noValidate
      onSubmit={handleSubmit(aoAplicar)}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
    >
      <div className="lg:col-span-2">
        <label htmlFor="filtro-q" className="mb-1 block text-sm font-medium">
          {t.filtros.busca}
        </label>
        <input
          id="filtro-q"
          type="search"
          placeholder={t.filtros.buscaDica}
          aria-invalid={!!errors.q}
          aria-describedby={errors.q ? "erro-q" : undefined}
          className={estiloCampo}
          {...register("q")}
        />
        <Erro id="erro-q">{erro("q")}</Erro>
      </div>
      <div>
        <label htmlFor="filtro-inicio" className="mb-1 block text-sm font-medium">
          {t.filtros.inicio}
        </label>
        <input
          id="filtro-inicio"
          type="date"
          aria-invalid={!!errors.inicio}
          aria-describedby={errors.inicio ? "erro-inicio" : undefined}
          className={estiloCampo}
          {...register("inicio")}
        />
        <Erro id="erro-inicio">{erro("inicio")}</Erro>
      </div>
      <div>
        <label htmlFor="filtro-fim" className="mb-1 block text-sm font-medium">
          {t.filtros.fim}
        </label>
        <input
          id="filtro-fim"
          type="date"
          aria-invalid={!!errors.fim}
          aria-describedby={errors.fim ? "erro-fim" : undefined}
          className={estiloCampo}
          {...register("fim")}
        />
        <Erro id="erro-fim">{erro("fim")}</Erro>
      </div>
      <div>
        <label htmlFor="filtro-veiculo" className="mb-1 block text-sm font-medium">
          {t.filtros.veiculo}
        </label>
        <select id="filtro-veiculo" className={estiloCampo} {...register("veiculo")}>
          <option value="">{t.filtros.todos}</option>
          {VEICULOS.map((veiculo) => (
            <option key={veiculo} value={veiculo}>
              {veiculo}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filtro-tema" className="mb-1 block text-sm font-medium">
          {t.filtros.tema}
        </label>
        <select id="filtro-tema" className={estiloCampo} {...register("tema")}>
          <option value="">{t.filtros.todos}</option>
          {TEMAS.map((tema) => (
            <option key={tema} value={tema}>
              {t.temas[tema]}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="sm:col-span-2 lg:col-span-4">
        <legend className="mb-1 block text-sm font-medium">{t.filtros.sentimento}</legend>
        <div className="flex flex-wrap gap-2">
          {(["", ...SENTIMENTOS] as const).map((sentimento) => (
            <label
              key={sentimento || "todos"}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-stone-300 px-3 py-1.5 text-sm has-checked:border-marca has-checked:bg-marca-suave"
            >
              <input type="radio" value={sentimento} className="accent-marca" {...register("sentimento")} />
              {sentimento ? t.sentimentos[sentimento] : t.filtros.todos}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex items-end gap-2 sm:col-span-2">
        <button type="submit" className={estiloBotao}>
          {t.filtros.aplicar}
        </button>
        <button type="button" onClick={limpar} className={estiloBotaoSecundario}>
          {t.filtros.limpar}
        </button>
      </div>
    </form>
  );
}
