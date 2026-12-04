import Anthropic from "@anthropic-ai/sdk";
import { promptChat, promptResumo } from "./prompts";
import type { EntradaChat, EntradaResumo, ProvedorLLM } from "./tipos";

export class ProvedorAnthropic implements ProvedorLLM {
  readonly nome = "anthropic";
  private cliente: Anthropic;

  constructor(
    private modelo: string,
    cliente?: Anthropic,
  ) {
    // sem argumentos, o SDK lê a chave de ANTHROPIC_API_KEY
    this.cliente = cliente ?? new Anthropic();
  }

  private async gerar({ sistema, usuario }: { sistema: string; usuario: string }): Promise<string> {
    const resposta = await this.cliente.beta.messages.create({
      model: this.modelo,
      // o raciocínio do modelo também conta neste limite; folga evita resposta cortada
      max_tokens: 16000,
      system: sistema,
      messages: [{ role: "user", content: usuario }],
      // tarefa curta e com contexto fechado: esforço baixo basta e responde mais rápido
      output_config: { effort: "low" },
      // se o modelo recusar, a própria API tenta de novo com o modelo de reserva
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    if (resposta.stop_reason === "refusal") throw new Error("o modelo recusou a pergunta");
    if (resposta.stop_reason === "max_tokens") throw new Error("a resposta foi cortada pelo limite de tokens");

    return resposta.content
      .filter((bloco): bloco is Anthropic.Beta.BetaTextBlock => bloco.type === "text")
      .map((bloco) => bloco.text)
      .join("\n")
      .trim();
  }

  responder(entrada: EntradaChat): Promise<string> {
    return this.gerar(promptChat(entrada));
  }

  resumir(entrada: EntradaResumo): Promise<string> {
    return this.gerar(promptResumo(entrada));
  }
}
