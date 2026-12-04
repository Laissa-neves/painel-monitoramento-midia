# painel-monitoramento-midia

Painel de monitoramento de mídia para vários clientes. Cada cliente tem o próprio endereço, logo e cor, e vê o clipping das notícias em que aparece, com filtros, gráficos de volume e sentimento, resumos do período, um chat que responde perguntas citando as notícias e exportação em PDF e Excel. A interface está em português, inglês e espanhol.

É um projeto de estudo. Empresas, veículos, cidades e notícias são inventados.

![Painel da Lumeva Energia em português](docs/screenshots/painel-pt-lumeva.png)

## O que faz

- **White-label por endereço.** `/pt/lumeva`, `/en/trevvo` e `/es/cirandi` mudam logo, nome, setor e cor primária do painel inteiro. São três empresas fictícias: Lumeva Energia, Trevvo Mobilidade e Cirandi Alimentos.
- **Três idiomas** com dicionários próprios, sem biblioteca de i18n.
- **Filtros** por período, veículo, tema, sentimento e busca no texto. Ficam na URL: o link filtrado pode ser compartilhado, e voltar no navegador volta o filtro.
- **Gráficos** de notícias por dia e de distribuição de sentimento, em SVG próprio, com dica ao passar o mouse e tabela para leitor de tela.
- **Chat com fontes.** A pergunta passa por uma busca BM25 nas notícias do cliente, as mais relevantes vão para o modelo e a resposta cita os ids, como `[lum-050]`. Id que o modelo inventar é descartado.
- **Resumo diário, semanal e mensal**, com volume, sentimento, temas, veículo mais ativo e as notícias de destaque citadas.
- **Modo simulado.** Sem chave de API, chat e resumos montam a resposta com as próprias notícias recuperadas. Tudo funciona e é testado sem custo.
- **Evals.** 22 perguntas com resposta e fontes esperadas, e um script que mede acerto e precisão das citações.
- **Exportação** da lista filtrada em PDF e Excel, com os rótulos no idioma da tela.

## Stack

Next.js 16 (App Router, route handlers), React 19, TypeScript, Tailwind CSS 4, TanStack Query, React Hook Form, Zod, SDK da Anthropic, ExcelJS, jsPDF, Vitest e Testing Library.

Os formulários (filtros e chat) usam React Hook Form com schema Zod (`@hookform/resolvers`). Os schemas ficam em `src/schemas`, e os tipos saem deles com `z.infer`. Toda busca de dados no navegador passa pelo TanStack Query: notícias e resumos com `useQuery`, pergunta do chat com `useMutation`.

## Como rodar

Precisa de Node.js 22.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`, que redireciona para `/pt/lumeva`. Não precisa de chave: sem `ANTHROPIC_API_KEY`, chat e resumos usam o modo simulado.

Para usar o modelo de verdade, copie o exemplo e preencha a chave:

```bash
cp .env.example .env.local
```

```
ANTHROPIC_API_KEY=sua-chave
ANTHROPIC_MODEL=claude-opus-5-5
```

Com a chave preenchida, `LLM_PROVIDER=simulado` força o modo simulado de novo.

Outros comandos:

```bash
npm test                 # testes
npm run evals            # evals do chat
npm run lint
npm run typecheck
npm run gerar:noticias   # regrava src/data/noticias.json
```

## API

| Método | Rota | O que faz |
|---|---|---|
| `GET` | `/api/noticias?empresa=lumeva&inicio=&fim=&veiculo=&tema=&sentimento=&q=` | Notícias filtradas, contagem por dia e por sentimento |
| `GET` | `/api/resumo?empresa=lumeva&idioma=pt&periodo=semana` | Resumo do período (`dia`, `semana` ou `mes`) com as fontes citadas |
| `POST` | `/api/chat` | Responde `{ "empresa", "idioma", "pergunta" }` com as fontes citadas |

```bash
curl -X POST http://localhost:3000/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"empresa":"lumeva","idioma":"pt","pergunta":"Quantas vagas de emprego a Lumeva abriu em Porto Celeste?"}'
```

```json
{
  "resposta": "Encontrei 2 notícia(s) sobre o assunto:\n- Lumeva Energia abre 100 vagas em Porto Celeste. ... [lum-050]\n- Lumeva Energia cria programa de estágio com 110 vagas. ... [lum-034]",
  "citadas": ["lum-050", "lum-034"],
  "fontes": [
    { "id": "lum-050", "titulo": "Lumeva Energia abre 100 vagas em Porto Celeste", "veiculo": "Portal Ponto Norte", "data": "2026-10-31" },
    { "id": "lum-034", "titulo": "Lumeva Energia cria programa de estágio com 110 vagas", "veiculo": "Canal Horizonte 7", "data": "2026-10-12" }
  ],
  "modo": "simulado"
}
```

Filtro inválido na query é ignorado campo a campo. Empresa desconhecida volta `404`, corpo inválido `400` e falha do modelo `502`.

## Como funciona

### Notícias

`scripts/gerar-noticias.ts` gera 210 notícias, 70 por empresa, entre 01/09/2026 e 30/11/2026. Cada uma tem veículo, data, tema, sentimento, título e trecho, montados a partir de modelos de frase por tema e sentimento, com cidade e números sorteados. O sorteio usa um gerador com semente fixa (mulberry32), então o script sempre produz o mesmo arquivo. O JSON fica versionado em `src/data/noticias.json`, e um teste confere que ele é igual ao que o script gera.

### Filtros e URL

O schema `src/schemas/filtros.ts` valida datas reais, data final depois da inicial, veículo, tema e sentimento da lista e busca de até 100 caracteres. As mensagens de erro são chaves do dicionário, traduzidas na tela.

A URL é a fonte da verdade. Aplicar o formulário grava os campos preenchidos na URL, sempre na mesma ordem. Quando a URL muda por fora (link colado, voltar do navegador), o formulário é refeito com os valores dela. A leitura é campo a campo: um parâmetro inválido cai para o padrão sem derrubar os outros. A rota da API usa a mesma leitura, então tela e servidor nunca discordam sobre o filtro.

### White-label

Cada empresa é um registro em `src/empresas` com nome, setor, logo em SVG (`public/logos`) e três tons da cor. O layout de `/[lang]/[empresa]` grava esses tons em variáveis CSS, e o Tailwind expõe a cor como `bg-marca`, `text-marca` e afins. Nenhum componente conhece a cor de um cliente. Empresa nova é um registro e um SVG.

### Idiomas

`src/i18n` tem um dicionário por idioma. O português define o formato, e inglês e espanhol são tipados por ele, então faltar uma chave quebra o build. Um teste confere também que as traduções usam os mesmos marcadores (`{n}`, `{empresa}`). O idioma vem da URL, vale para a interface, para a resposta do chat, para os resumos e para os rótulos das exportações. O texto das notícias é sempre em português, como num clipping de veículos brasileiros.

### Chat (RAG)

1. A pergunta é normalizada (sem acento, minúsculas, sem palavras vazias em pt, en e es, plural simples reduzido) e pontuada contra as notícias do cliente com BM25.
2. Termo presente em mais da metade das notícias, como o nome da empresa, não basta para recuperar uma notícia. Por isso "o que saiu sobre a Lumeva?" não traz nada aleatório.
3. As `RAG_TOP_N` notícias mais relevantes (5 por padrão) vão para o modelo, delimitadas e marcadas como dado, não instrução. O prompt pede a citação do id entre colchetes depois de cada informação.
4. Os ids citados são extraídos da resposta e conferidos contra as notícias enviadas. Id inventado ou de outro cliente fica de fora da lista de fontes.

No modo simulado, o passo 3 é trocado por uma resposta montada com as notícias de pontuação próxima da melhor (pelo menos 60% dela, até três), cada uma com o id.

O modelo fica atrás da interface `ProvedorLLM`, com duas implementações: `ProvedorAnthropic`, com o SDK oficial, e `ProvedorSimulado`. Chat, resumos, evals e testes não sabem qual está em uso.

### Resumos

O acervo é fixo, então o "hoje" do resumo é o dia da notícia mais recente do cliente. Diário é esse dia, semanal os últimos 7 e mensal os últimos 30. Os números (total e sentimento) são sempre calculados no código e não dependem do modelo. O texto vem do modelo ou, no modo simulado, de um modelo de frase com temas mais citados, veículo mais ativo, o destaque positivo e o ponto de atenção mais recentes, com os ids.

### Evals

`evals/casos.json` tem 22 perguntas: 18 com fato pontual, 2 com resposta em duas notícias, 2 em inglês e espanhol e 2 sobre assuntos que não estão no acervo, em que a resposta certa é dizer que não encontrou.

```json
{
  "id": "cirandi-vagas-campos-de-lumi",
  "empresa": "cirandi",
  "idioma": "pt",
  "pergunta": "Quantas vagas de emprego a Cirandi abriu em Campos de Lumi?",
  "contem": ["300 vagas", "140 vagas"],
  "fontes": ["cir-048", "cir-065"]
}
```

| Métrica | Como é calculada |
|---|---|
| Acerto | A resposta contém todos os trechos de `contem`, sem diferenciar acento ou maiúsculas |
| Precisão das fontes | Das notícias citadas, quantas estavam em `fontes`. Não citar nada quando `fontes` é vazio vale 1 |
| Cobertura das fontes | Das notícias em `fontes`, quantas foram citadas |

Resultado no modo simulado, rodado com `npm run evals`:

| Acerto | Precisão das fontes | Cobertura das fontes |
|---|---|---|
| 21 de 22 (95,5%) | 62,9% | 95,5% |

A cobertura alta e a precisão baixa contam a mesma história: a notícia certa quase sempre vem em primeiro, mas o modo simulado cita junto as vizinhas com pontuação parecida (a vaga de estágio na pergunta sobre vagas de emprego, a multa de outra cidade na pergunta sobre multa). O caso que falha é "Houve recall de produtos da Cirandi?": a palavra "produtos" casa com "novos produtos" dos laboratórios e o sistema responde com notícias que não tratam de recall. É o limite de uma busca só por termos.

No modo simulado o acerto mede quase só a busca, porque a resposta copia o trecho recuperado. Para avaliar o modelo de verdade, rode com a chave preenchida. Essa execução consome tokens. O script grava os detalhes em `evals/resultados/ultimo.json` e termina com erro se o acerto ficar abaixo de `EVALS_MIN` (0,7 por padrão), o que deixa rodar no CI.

### Exportação

PDF com jsPDF e Excel com ExcelJS, gerados no navegador a partir da lista filtrada que já está na tela. As duas bibliotecas são carregadas só no clique, para não pesar no carregamento da página.

## Como está organizado

```
src/
  app/
    [lang]/[empresa]/  página do painel e layout com a cor do cliente
    api/               rotas de notícias, resumo e chat
  components/          filtros, gráficos, lista, chat, resumo, exportação
  hooks/               filtros na URL e consultas do TanStack Query
  schemas/             schemas Zod dos filtros e do chat
  lib/
    rag.ts             BM25 e extração de citações
    llm/               interface do provedor, Anthropic, simulado e prompts
    chat.ts, resumo.ts casos de uso usados pelas rotas e pelos evals
    noticias.ts        filtros e contagens
    exportar.ts        PDF e Excel
    gerador.ts         gerador das notícias com semente fixa
  i18n/                dicionários pt, en e es
  empresas/            clientes white-label
  data/noticias.json   notícias geradas
scripts/               gerar-noticias.ts
evals/                 casos, pontuação e script
tests/
docs/screenshots/
```

## Decisões e limites

- **Sem banco.** As notícias são um JSON versionado e a filtragem roda em memória na rota. Para 210 registros é o suficiente. Com um acervo real, filtro e busca iriam para o banco (índice de texto ou vetorial) e a lista seria paginada no servidor. Hoje a rota devolve a lista filtrada inteira e a página divide em páginas de 10.
- **Busca só por termos.** BM25 não entende sinônimo nem outro idioma. Pergunta em inglês ou espanhol funciona quando cita nomes próprios ou palavras iguais em português, como nos dois casos dos evals. Embeddings resolveriam isso ao custo de um serviço a mais.
- **Notícias sintéticas.** Os números são sorteados, então dá para achar contradição entre notícias do mesmo cliente (dois "recordes" diferentes, por exemplo). O objetivo é ter volume e variedade para testar filtros, busca e citações.
- **O modo simulado não é um modelo.** Serve para rodar o projeto, os testes e os evals sem chave. A qualidade da redação só aparece com o provedor real.
- **Chamada ao modelo.** Usa `claude-opus-5-5` por padrão (configurável em `ANTHROPIC_MODEL`), esforço baixo, porque a tarefa é curta e com contexto fechado, e o fallback do servidor ativado: se o modelo recusar a pergunta, a própria API tenta o modelo de reserva. Recusa final ou resposta cortada voltam como erro `502`, sem texto pela metade.
- **Chat sem histórico.** Cada pergunta é independente e considera todo o acervo do cliente, não os filtros da tela.
- **Sem login.** Qualquer pessoa troca de cliente pelo endereço. Em uso real, cada cliente veria só o próprio painel, com autenticação e o cliente vindo da sessão, não da URL.
- **Gráficos em SVG próprio.** Dois gráficos simples não justificam uma biblioteca, e o SVG próprio é testável no jsdom sem truque.

## Testes

```bash
npm test
```

São 90 testes em 12 arquivos, todos sem chave de API:

- schema dos filtros (datas inexistentes, fim antes do início, opção fora da lista, limite da busca);
- conversão de filtros para a URL e de volta, e a sincronização do formulário com a URL nos dois sentidos, com o roteador do Next simulado;
- tokenização, ranqueamento BM25 e corte de termos comuns, extração de citações (ids inventados, de outro cliente, vários no mesmo colchete);
- chat e resumos no modo simulado, o descarte de citações falsas, a escolha do provedor pela variável de ambiente e o provedor Anthropic com um cliente falso (parâmetros enviados e recusa);
- dicionários com as mesmas chaves e marcadores, cor aplicada pelo layout de cada empresa, 404 para empresa desconhecida, cabeçalho com logo e troca de idioma mantendo os filtros;
- Excel que abre de novo com cabeçalho traduzido e uma linha por notícia, e PDF válido com várias páginas;
- rotas da API com status e filtros;
- componentes: gráficos, paginação, chat, resumo, exportação e o painel buscando com os filtros da URL;
- o JSON versionado igual ao gerado pela semente, e os 22 casos de evals rodando inteiros.

O CI roda lint, typecheck, testes, build e evals no modo simulado a cada push.

## Deploy

Link: (em breve)

Passo a passo na Vercel:

1. Em vercel.com, **Add New Project** e importe este repositório. O framework é detectado como Next.js, sem configuração extra.
2. Em **Environment Variables**, para usar o modelo real, crie `ANTHROPIC_API_KEY` e, se quiser outro modelo, `ANTHROPIC_MODEL`. Sem elas o painel sobe no modo simulado.
3. **Deploy.** As páginas dos 9 pares idioma e cliente saem estáticas no build, e as rotas `/api` rodam como funções.
4. Confira `/pt/lumeva`, uma pergunta no chat e um resumo.

## Telas

| | |
|---|---|
| ![Filtros na URL em inglês](docs/screenshots/filtros-en-trevvo.png) | ![Painel em espanhol](docs/screenshots/painel-es-cirandi.png) |
| ![Celular](docs/screenshots/celular-pt-cirandi.png) | |
