// minúsculas e sem acento, para comparar texto em português, inglês e espanhol
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
