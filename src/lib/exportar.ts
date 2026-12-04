import type { Dicionario, Idioma } from "@/i18n";
import { formatar, formatarData } from "@/i18n";
import type { Noticia } from "./tipos";

export interface OpcoesExportacao {
  noticias: Noticia[];
  empresa: string;
  idioma: Idioma;
  t: Dicionario;
  geradoEm?: Date;
}

function linhas({ noticias, idioma, t }: OpcoesExportacao) {
  return noticias.map((n) => ({
    id: n.id,
    data: formatarData(n.data, idioma),
    veiculo: n.veiculo,
    tema: t.temas[n.tema],
    sentimento: t.sentimentos[n.sentimento],
    titulo: n.titulo,
    trecho: n.trecho,
  }));
}

function rodape(opcoes: OpcoesExportacao) {
  const data = (opcoes.geradoEm ?? new Date()).toISOString().slice(0, 10);
  return formatar(opcoes.t.exportar.gerado, { data: formatarData(data, opcoes.idioma), n: opcoes.noticias.length });
}

export async function gerarExcel(opcoes: OpcoesExportacao): Promise<ArrayBuffer> {
  const { default: ExcelJS } = await import("exceljs");
  const { t } = opcoes;
  const livro = new ExcelJS.Workbook();
  livro.created = opcoes.geradoEm ?? new Date();
  const planilha = livro.addWorksheet(t.lista.titulo);
  const c = t.exportar.colunas;
  planilha.columns = [
    { header: c.id, key: "id", width: 10 },
    { header: c.data, key: "data", width: 12 },
    { header: c.veiculo, key: "veiculo", width: 24 },
    { header: c.tema, key: "tema", width: 18 },
    { header: c.sentimento, key: "sentimento", width: 12 },
    { header: c.titulo, key: "titulo", width: 50 },
    { header: c.trecho, key: "trecho", width: 90 },
  ];
  planilha.getRow(1).font = { bold: true };
  planilha.views = [{ state: "frozen", ySplit: 1 }];
  planilha.addRows(linhas(opcoes));
  planilha.getColumn("trecho").alignment = { wrapText: true, vertical: "top" };
  const buffer = await livro.xlsx.writeBuffer();
  return buffer as ArrayBuffer;
}

export async function gerarPdf(opcoes: OpcoesExportacao): Promise<ArrayBuffer> {
  const { jsPDF } = await import("jspdf");
  const { t } = opcoes;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margem = 40;
  const largura = doc.internal.pageSize.getWidth() - margem * 2;
  const alturaPagina = doc.internal.pageSize.getHeight();
  let y = margem;

  const garantirEspaco = (altura: number) => {
    if (y + altura > alturaPagina - margem) {
      doc.addPage();
      y = margem;
    }
  };

  doc.setFont("helvetica", "bold").setFontSize(16);
  doc.text(formatar(t.exportar.titulo, { empresa: opcoes.empresa }), margem, y);
  y += 18;
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(90);
  doc.text(rodape(opcoes), margem, y);
  y += 20;

  for (const linha of linhas(opcoes)) {
    const titulo = doc.setFont("helvetica", "bold").setFontSize(11).splitTextToSize(linha.titulo, largura) as string[];
    const trecho = doc.setFont("helvetica", "normal").setFontSize(9).splitTextToSize(linha.trecho, largura) as string[];
    garantirEspaco(titulo.length * 13 + trecho.length * 11 + 30);

    doc.setTextColor(90).setFontSize(8);
    doc.text(`${linha.id}  |  ${linha.data}  |  ${linha.veiculo}  |  ${linha.tema}  |  ${linha.sentimento}`, margem, y);
    y += 12;
    doc.setTextColor(20).setFont("helvetica", "bold").setFontSize(11);
    doc.text(titulo, margem, y);
    y += titulo.length * 13;
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(50);
    doc.text(trecho, margem, y);
    y += trecho.length * 11 + 12;
  }

  return doc.output("arraybuffer");
}

export function baixar(conteudo: ArrayBuffer, nome: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}
