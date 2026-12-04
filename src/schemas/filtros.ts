import { z } from "zod";
import { SENTIMENTOS, TEMAS, VEICULOS } from "@/lib/tipos";

// As mensagens são chaves do dicionário (filtros.erros), traduzidas na tela.

const dataIso = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "dataInvalida")
  .refine((valor) => {
    const data = new Date(`${valor}T00:00:00Z`);
    return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor);
  }, "dataInvalida");

const dataOpcional = z.union([z.literal(""), dataIso], { error: "dataInvalida" });

export const campoFiltros = {
  inicio: dataOpcional,
  fim: dataOpcional,
  veiculo: z.enum(["", ...VEICULOS], { error: "opcaoInvalida" }),
  tema: z.enum(["", ...TEMAS], { error: "opcaoInvalida" }),
  sentimento: z.enum(["", ...SENTIMENTOS], { error: "opcaoInvalida" }),
  q: z.string().trim().max(100, "buscaLonga"),
};

export const filtrosSchema = z
  .object(campoFiltros)
  .refine((filtros) => !filtros.inicio || !filtros.fim || filtros.inicio <= filtros.fim, {
    path: ["fim"],
    message: "fimAntesDoInicio",
  });

export type Filtros = z.infer<typeof filtrosSchema>;
export type CampoFiltro = keyof Filtros;

export const FILTROS_VAZIOS: Filtros = { inicio: "", fim: "", veiculo: "", tema: "", sentimento: "", q: "" };
