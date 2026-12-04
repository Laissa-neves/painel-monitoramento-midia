# painel-monitoramento-midia

Painel de monitoramento de mídia para vários clientes. Cada cliente tem endereço, logo e cor próprios e vê o clipping das notícias em que aparece, com filtros, gráficos de volume e sentimento, resumos do período, um chat que responde citando as notícias e exportação em PDF e Excel. Interface em português, inglês e espanhol.

Projeto de estudo. Empresas, veículos, cidades e notícias são inventados.

![Painel da Lumeva Energia em português](docs/screenshots/painel-pt-lumeva.png)

## Stack

Next.js 16 (App Router e route handlers), React 19, TypeScript, Tailwind CSS 4, TanStack Query, React Hook Form com Zod, SDK da Anthropic, ExcelJS, jsPDF, Vitest e Testing Library.

## Como rodar

Precisa de Node.js 22.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`, que redireciona para `/pt/lumeva`. Sem `ANTHROPIC_API_KEY`, chat e resumos usam o modo simulado, que monta a resposta com as próprias notícias recuperadas, sem custo. Para usar o modelo, copie `.env.example` para `.env.local` e preencha a chave. O modelo padrão é `claude-opus-5-5` (troca em `ANTHROPIC_MODEL`), e `LLM_PROVIDER=simulado` força o modo simulado mesmo com chave.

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
| `GET` | `/api/resumo?empresa=lumeva&idioma=pt&periodo=semana` | Resumo de `dia`, `semana` ou `mes` com as fontes citadas |
| `POST` | `/api/chat` | Responde `{ "empresa", "idioma", "pergunta" }` com as fontes citadas |

Filtro inválido na query é ignorado campo a campo (data final antes da inicial descarta a final). Empresa desconhecida volta `404`, corpo inválido `400` e falha do modelo `502`. Nas páginas, idioma ou empresa desconhecidos dão `404`.

## Como funciona

- **Notícias.** `scripts/gerar-noticias.ts` gera 210 notícias, 70 por empresa, entre 01/09/2026 e 30/11/2026, com semente fixa (mulberry32). O JSON fica versionado em `src/data/noticias.json` e um teste confere que é igual ao gerado.
- **Filtros na URL.** O schema `src/schemas/filtros.ts` valida datas reais, fim depois do início, opções das listas e busca de até 100 caracteres. A URL é a fonte da verdade: aplicar o formulário grava a URL, e mudar a URL (link colado, voltar do navegador) refaz o formulário. A rota da API lê a URL com a mesma função, então tela e servidor concordam sobre o filtro.
- **White-label.** Cada empresa é um registro em `src/empresas` com nome, setor, logo SVG e três tons de cor. O layout de `/[lang]/[empresa]` grava os tons em variáveis CSS usadas pelo Tailwind (`bg-marca`, `text-marca`). As 9 combinações de idioma e cliente saem estáticas no build.
- **Idiomas.** Um dicionário por idioma em `src/i18n`, sem biblioteca. Inglês e espanhol são tipados pelo português, então chave faltando quebra o build. O texto das notícias é sempre em português.
- **Chat (RAG).** A pergunta é normalizada (sem acento, sem palavras vazias em pt, en e es, plural simples reduzido) e pontuada com BM25 nas notícias do cliente. Termo presente em mais da metade das notícias, como o nome da empresa, não basta para recuperar. As `RAG_TOP_N` mais relevantes (5 por padrão) vão para o modelo, marcadas como dado e não instrução, e a resposta cita os ids entre colchetes, como `[lum-050]`. Id que não estava entre as notícias enviadas é descartado.
- **Resumos.** O "hoje" é o dia da notícia mais recente do cliente. Totais e sentimento são calculados no código; o modelo só escreve o texto.
- **Modelo.** Fica atrás da interface `ProvedorLLM`, com `ProvedorAnthropic` e `ProvedorSimulado`. A chamada usa esforço baixo e o fallback do servidor (`fallbacks: "default"`): se o modelo recusar, a própria API tenta outro. Recusa final ou resposta cortada viram `502`, sem texto pela metade.
- **Exportação.** PDF e Excel gerados no navegador a partir da lista filtrada, com rótulos no idioma da tela. As bibliotecas carregam só no clique.

## Evals

`evals/casos.json` tem 22 perguntas: 16 com um fato pontual, 2 com resposta em duas notícias, 2 em inglês e espanhol e 2 sobre assuntos fora do acervo, em que o certo é dizer que não encontrou.

| Métrica | Como é calculada |
|---|---|
| Acerto | A resposta contém todos os trechos esperados, sem diferenciar acento ou maiúsculas |
| Precisão das fontes | Das notícias citadas, quantas eram esperadas |
| Cobertura das fontes | Das notícias esperadas, quantas foram citadas |

Resultado no modo simulado:

| Acerto | Precisão das fontes | Cobertura das fontes |
|---|---|---|
| 21 de 22 (95,5%) | 62,9% | 95,5% |

A notícia certa quase sempre vem, mas o modo simulado cita junto vizinhas com pontuação parecida, o que derruba a precisão. O caso que falha é "Houve recall de produtos da Cirandi?": "produtos" casa com outras notícias e o sistema responde em vez de dizer que não encontrou. É o limite de uma busca só por termos. No modo simulado o acerto mede quase só a busca; com a chave preenchida o mesmo script avalia o modelo (e consome tokens). O script termina com erro se o acerto ficar abaixo de `EVALS_MIN` (0,7 por padrão).

## Testes

91 testes em 12 arquivos, sem chave de API: schema e URL dos filtros, sincronização do formulário com a URL, BM25 e citações, chat, resumos e provedores, dicionários e tema por empresa, rotas da API, exportação, componentes, dados gerados e os 22 casos de evals. O CI roda lint, typecheck, testes, build e evals a cada push.

## Decisões e limites

- **Sem banco.** 210 notícias em JSON, filtradas em memória. Com acervo real, filtro e busca iriam para o banco e a paginação para o servidor.
- **Busca só por termos.** BM25 não entende sinônimo nem tradução; pergunta em outro idioma funciona quando usa nomes próprios.
- **Chat sem histórico.** Cada pergunta é independente e considera todo o acervo do cliente, não os filtros da tela.
- **Sem login.** O cliente vem da URL. Em uso real viria da sessão.

## Telas

| | |
|---|---|
| ![Filtros na URL em inglês](docs/screenshots/filtros-en-trevvo.png) | ![Painel em espanhol](docs/screenshots/painel-es-cirandi.png) |
| ![Celular](docs/screenshots/celular-pt-cirandi.png) | |
