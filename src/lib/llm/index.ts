import { ProvedorAnthropic } from "./anthropic";
import { ProvedorSimulado } from "./simulado";
import type { ProvedorLLM } from "./tipos";

export type { ProvedorLLM } from "./tipos";

// Com ANTHROPIC_API_KEY usa o modelo real; sem chave, ou com LLM_PROVIDER=simulado, o modo simulado.
export function criarProvedor(env: Record<string, string | undefined> = process.env): ProvedorLLM {
  const forcarSimulado = env.LLM_PROVIDER === "simulado";
  if (!forcarSimulado && env.ANTHROPIC_API_KEY) {
    return new ProvedorAnthropic(env.ANTHROPIC_MODEL || "claude-opus-5-5");
  }
  return new ProvedorSimulado();
}
