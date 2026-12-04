import { EMPRESAS, type Empresa } from "@/empresas";
import { SENTIMENTOS, TEMAS, type Noticia, type Sentimento, type Tema } from "./tipos";

// Gera as notícias fictícias do projeto. A mesma semente sempre produz a mesma lista,
// o que mantém o JSON versionado, os testes e os evals estáveis.

export const SEMENTE = 20261203;
export const POR_EMPRESA = 70;
export const PRIMEIRO_DIA = "2026-09-01";
export const ULTIMO_DIA = "2026-11-30";

export const VEICULOS = [
  "Diário Serra Azul",
  "Portal Ponto Norte",
  "Revista Mercado Claro",
  "Rádio Maré Alta",
  "Canal Horizonte 7",
  "Boletim Cidade Viva",
  "Blog Tecla Verde",
  "Jornal Vale Aberto",
];

const CIDADES = [
  "Porto Celeste",
  "Vale do Junco",
  "Nova Brisa",
  "Campos de Lumi",
  "Santa Ilha",
  "Pedra Alva",
  "Rio Sereno",
  "Alto Cedral",
];

const VOCABULARIO: Record<Empresa["setor"], Record<string, string>> = {
  energia: {
    unidade: "usina solar",
    unidades: "usinas solares",
    clientes: "consumidores",
    produto: "assinatura de energia solar",
    metrica: "megawatts instalados",
    insumo: "painéis importados",
    orgao: "agência estadual de energia",
  },
  mobilidade: {
    unidade: "estação de bicicletas",
    unidades: "estações de bicicletas",
    clientes: "usuários",
    produto: "plano mensal de patinetes",
    metrica: "viagens por mês",
    insumo: "baterias",
    orgao: "secretaria de transportes",
  },
  alimentos: {
    unidade: "fábrica",
    unidades: "fábricas",
    clientes: "consumidores",
    produto: "linha de granolas sem açúcar",
    metrica: "toneladas por mês",
    insumo: "aveia",
    orgao: "vigilância sanitária",
  },
};

type Modelo = [titulo: string, trecho: string];

const MODELOS: Record<Tema, Record<Sentimento, Modelo[]>> = {
  resultados: {
    positivo: [
      ["{e} cresce {pct}% no trimestre", "A {e} registrou alta de {pct}% na receita do trimestre, puxada pela {produto}. A diretoria atribui o resultado à demanda em {cidade}."],
      ["{e} bate recorde com {n} {metrica}", "A {e} chegou a {n} {metrica}, o maior número desde a fundação. O avanço veio principalmente das operações em {cidade}."],
    ],
    neutro: [
      ["Receita da {e} fica estável no trimestre", "A receita da {e} variou {pct}% no trimestre, dentro do previsto pela empresa. A companhia manteve as projeções para o ano e citou {cidade} como mercado prioritário."],
      ["{e} divulga balanço sem surpresas", "O balanço da {e} mostrou {n} {metrica}, número próximo ao do período anterior. Analistas ouvidos em {cidade} esperam um ano de ajustes."],
    ],
    negativo: [
      ["Lucro da {e} cai {pct}%", "O lucro da {e} recuou {pct}% no trimestre, pressionado pelo custo de {insumo}. A empresa diz que a operação de {cidade} foi a mais afetada."],
      ["{e} revisa meta para baixo", "A {e} reduziu a meta anual para {n} {metrica} depois de um trimestre fraco. Investidores em {cidade} cobraram explicações sobre o atraso."],
    ],
  },
  sustentabilidade: {
    positivo: [
      ["{e} reduz emissões em {pct}%", "A {e} informou queda de {pct}% nas emissões de carbono em um ano. A {unidade} de {cidade} passou a operar com reaproveitamento de água."],
      ["{e} recebe selo ambiental em {cidade}", "A {unidade} da {e} em {cidade} recebeu um selo de gestão ambiental depois de {d} dias de auditoria. A empresa pretende levar o modelo às outras unidades."],
    ],
    neutro: [
      ["{e} publica relatório de sustentabilidade", "O relatório anual da {e} detalha metas ambientais até 2030 e cita {n} ações em andamento. O documento destaca o programa de reciclagem de {cidade}."],
      ["{e} participa de fórum ambiental em {cidade}", "Representantes da {e} apresentaram em {cidade} o plano de redução de resíduos. A empresa não divulgou números novos durante o evento."],
    ],
    negativo: [
      ["{e} é multada por descarte irregular", "A {e} recebeu multa de R$ {n} mil por descarte irregular de resíduos em {cidade}. A empresa afirma que vai recorrer da decisão."],
      ["Moradores de {cidade} reclamam de ruído da {e}", "Moradores de {cidade} relatam ruído constante na {unidade} da {e}. Um abaixo-assinado com {n} assinaturas foi entregue à prefeitura."],
    ],
  },
  atendimento: {
    positivo: [
      ["{e} reduz tempo de espera no atendimento", "A {e} cortou em {pct}% o tempo médio de espera no atendimento aos {clientes}. A central de {cidade} passou a funcionar também aos domingos."],
      ["{e} lidera ranking de satisfação em {cidade}", "Uma pesquisa com {n} {clientes} de {cidade} colocou a {e} no topo do ranking de satisfação do setor. O atendimento digital foi o item mais bem avaliado."],
    ],
    neutro: [
      ["{e} muda canais de atendimento", "A partir do mês que vem, a {e} concentra o atendimento em aplicativo e chat. O posto presencial de {cidade} continua aberto em horário reduzido."],
      ["{e} amplia horário da central em {cidade}", "A central de atendimento da {e} em {cidade} passa a atender até as 22h. A mudança atende cerca de {n} {clientes} da região."],
    ],
    negativo: [
      ["Reclamações contra a {e} sobem {pct}%", "As reclamações de {clientes} contra a {e} subiram {pct}% no Procon de {cidade}. A maior parte trata de cobranças em duplicidade."],
      ["{clientes} relatam falhas no aplicativo da {e}", "Usuários de {cidade} relataram falhas no aplicativo da {e} por {d} horas seguidas. A empresa diz que o problema já foi corrigido."],
    ],
  },
  inovacao: {
    positivo: [
      ["{e} lança {produto}", "A {e} lançou em {cidade} a {produto}, com previsão de alcançar {n} {clientes} no primeiro ano. O projeto levou dois anos de desenvolvimento."],
      ["{e} abre laboratório de inovação em {cidade}", "O novo laboratório da {e} em {cidade} terá {d} pesquisadores dedicados a novos produtos. A empresa investiu R$ {pct} milhões na estrutura."],
    ],
    neutro: [
      ["{e} testa nova tecnologia em {cidade}", "A {e} iniciou um teste com {n} {clientes} em {cidade} para avaliar um novo sistema de monitoramento. O resultado deve sair em seis meses."],
      ["{e} firma parceria com universidade", "A {e} assinou acordo com uma universidade de {cidade} para pesquisa aplicada. O valor do contrato, de R$ {n} mil, não inclui bolsas."],
    ],
    negativo: [
      ["{e} adia lançamento da {produto}", "A {e} adiou para o próximo ano o lançamento da {produto} em {cidade}. A empresa cita falhas encontradas em {d} testes de campo."],
      ["Projeto piloto da {e} é suspenso em {cidade}", "O projeto piloto da {e} em {cidade} foi suspenso depois de {d} dias. Participantes relataram problemas de funcionamento."],
    ],
  },
  empregos: {
    positivo: [
      ["{e} abre {n} vagas em {cidade}", "A {e} abriu {n} vagas de emprego em {cidade}, a maior parte para a nova {unidade}. As inscrições vão até o fim do mês."],
      ["{e} cria programa de estágio com {n} vagas", "O programa de estágio da {e} terá {n} vagas, com prioridade para estudantes de {cidade}. A bolsa é {pct}% maior que a média da região."],
    ],
    neutro: [
      ["{e} reorganiza equipes em {cidade}", "A {e} anunciou uma reorganização das equipes de {cidade}, sem cortes previstos. Cerca de {n} funcionários mudam de área."],
      ["{e} adota modelo híbrido de trabalho", "A {e} passa a adotar o trabalho híbrido para {n} funcionários administrativos. A sede de {cidade} terá ocupação reduzida."],
    ],
    negativo: [
      ["{e} demite {n} funcionários", "A {e} demitiu {n} funcionários na unidade de {cidade}. O sindicato da categoria convocou assembleia para a próxima semana."],
      ["Funcionários da {e} entram em greve em {cidade}", "Funcionários da {e} em {cidade} cruzaram os braços por reajuste de {pct}%. A empresa diz que a proposta atual é a possível."],
    ],
  },
  regulacao: {
    positivo: [
      ["{e} obtém licença para operar em {cidade}", "A {orgao} concedeu à {e} a licença para operar em {cidade}. A autorização vale por {d} meses e pode ser renovada."],
      ["{e} vence disputa com a {orgao}", "A Justiça deu ganho de causa à {e} em disputa com a {orgao} sobre tarifas em {cidade}. A decisão evita um custo de R$ {n} mil."],
    ],
    neutro: [
      ["{orgao} abre consulta que afeta a {e}", "A {orgao} abriu consulta pública sobre novas regras que podem afetar a {e} em {cidade}. O prazo para contribuições é de {d} dias."],
      ["{e} acompanha mudança de regra em {cidade}", "A {e} diz acompanhar a proposta de mudança de regra em {cidade} e prevê impacto de {pct}% nos custos, sem detalhar valores."],
    ],
    negativo: [
      ["{orgao} abre processo contra a {e}", "A {orgao} abriu processo contra a {e} por irregularidades em {cidade}. A multa pode chegar a R$ {n} mil."],
      ["{e} tem operação interditada em {cidade}", "A {unidade} da {e} em {cidade} foi interditada por {d} dias pela {orgao}. A empresa diz que cumpre as exigências."],
    ],
  },
  expansao: {
    positivo: [
      ["{e} inaugura {unidade} em {cidade}", "A {e} inaugurou uma {unidade} em {cidade}, com investimento de R$ {n} milhões. A unidade deve atender toda a região."],
      ["{e} chega a {d} {unidades}", "Com a abertura em {cidade}, a {e} chegou a {d} {unidades}. A meta é crescer {pct}% até o fim do ano que vem."],
    ],
    neutro: [
      ["{e} estuda expansão para {cidade}", "A {e} avalia levar a operação para {cidade} no ano que vem. Um estudo de viabilidade com {n} entrevistas está em andamento."],
      ["{e} compra terreno em {cidade}", "A {e} comprou um terreno de {n} mil metros quadrados em {cidade}. A empresa ainda não definiu o uso da área."],
    ],
    negativo: [
      ["{e} fecha {unidade} em {cidade}", "A {e} fechou a {unidade} de {cidade} por baixa demanda. Os {n} funcionários serão remanejados para outras unidades."],
      ["Obra da {e} em {cidade} atrasa {d} meses", "A obra da nova {unidade} da {e} em {cidade} está {d} meses atrasada. A prefeitura cobra um novo cronograma."],
    ],
  },
};

// mulberry32: gerador pequeno, rápido e reproduzível a partir de uma semente
export function criarAleatorio(semente: number) {
  let estado = semente >>> 0;
  const proximo = () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    proximo,
    inteiro: (min: number, max: number) => min + Math.floor(proximo() * (max - min + 1)),
    item: <T>(lista: readonly T[]): T => lista[Math.floor(proximo() * lista.length)],
  };
}

const PESOS_SENTIMENTO: Record<string, [number, number, number]> = {
  lumeva: [0.5, 0.3, 0.2],
  trevvo: [0.4, 0.3, 0.3],
  cirandi: [0.35, 0.3, 0.35],
};

function sortearSentimento(valor: number, pesos: [number, number, number]): Sentimento {
  if (valor < pesos[0]) return SENTIMENTOS[0];
  if (valor < pesos[0] + pesos[1]) return SENTIMENTOS[1];
  return SENTIMENTOS[2];
}

function somarDias(iso: string, dias: number): string {
  const data = new Date(`${iso}T12:00:00Z`);
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

function preencher(texto: string, valores: Record<string, string>): string {
  const preenchido = texto.replace(/\{(\w+)\}/g, (_, chave: string) => valores[chave] ?? `{${chave}}`);
  return preenchido.charAt(0).toUpperCase() + preenchido.slice(1);
}

export function gerarNoticias(semente = SEMENTE): Noticia[] {
  const aleatorio = criarAleatorio(semente);
  const totalDias = Math.round((Date.parse(ULTIMO_DIA) - Date.parse(PRIMEIRO_DIA)) / 86_400_000) + 1;
  const noticias: Noticia[] = [];

  for (const empresa of EMPRESAS) {
    const daEmpresa: Omit<Noticia, "id">[] = [];
    for (let i = 0; i < POR_EMPRESA; i++) {
      const tema = aleatorio.item(TEMAS);
      const sentimento = sortearSentimento(aleatorio.proximo(), PESOS_SENTIMENTO[empresa.slug]);
      const [titulo, trecho] = aleatorio.item(MODELOS[tema][sentimento]);
      const valores = {
        ...VOCABULARIO[empresa.setor],
        e: empresa.nome,
        cidade: aleatorio.item(CIDADES),
        n: String(aleatorio.inteiro(3, 48) * 10),
        pct: String(aleatorio.inteiro(3, 35)),
        d: String(aleatorio.inteiro(2, 30)),
      };
      daEmpresa.push({
        empresa: empresa.slug,
        veiculo: aleatorio.item(VEICULOS),
        data: somarDias(PRIMEIRO_DIA, aleatorio.inteiro(0, totalDias - 1)),
        tema,
        sentimento,
        titulo: preencher(titulo, valores),
        trecho: preencher(trecho, valores),
      });
    }
    // ids em ordem cronológica, com o prefixo da empresa
    daEmpresa
      .sort((a, b) => a.data.localeCompare(b.data))
      .forEach((noticia, indice) => {
        noticias.push({ id: `${empresa.slug.slice(0, 3)}-${String(indice + 1).padStart(3, "0")}`, ...noticia });
      });
  }
  return noticias;
}
