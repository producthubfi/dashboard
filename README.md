# HubFi · Gestão Inteligente — Dashboard

Aplicação React + Vite + TypeScript que consome a API da HubFi
(`/api/operations`) através do proxy do Vite com **injeção manual de
cookie de sessão**.

3 páginas:

- **Dashboard** — KPIs de finalizadas, pendências, taxa de conversão,
  gráfico dos últimos 3 meses, etapas
- **Operações** — tabela com filtros por etapa, busca, paginação
- **Gamificação** — pódio top 3, big numbers das etapas, ranking
  expansível por grupo/operador

## Stack

- React 18 + TypeScript + Vite
- TailwindCSS 3
- TanStack Query 5
- Axios (com `withCredentials: true` e interceptor de 401/429)
- Recharts 2
- date-fns (locale pt-BR)
- React Router v6

## Setup

> Pré-requisitos: Node.js 18+ e npm.

### 1. Instalar deps

```bash
npm install
```

### 2. Configurar o cookie de sessão (passo crítico)

**Por que isso é necessário:** cookies de sessão são isolados por
domínio. O navegador **não envia** automaticamente o cookie de
`app.stg.hubfi.com.br` quando você faz request pra `localhost:5173`,
mesmo com `withCredentials: true`. Então o proxy do Vite precisa injetar
o cookie manualmente em toda request pra `/api`.

**Como obter o cookie:**

1. Abra <https://app.stg.hubfi.com.br> e faça login normalmente
2. Abra o DevTools (F12)
3. Vá em **Network**
4. Recarregue a página (F5) — isso gera várias requests
5. Clique em qualquer request pra `app.stg.hubfi.com.br` (qualquer XHR
   ou a request principal serve)
6. Em **Request Headers**, procure pela linha `Cookie:`
7. Selecione e copie **todo** o valor após `Cookie: ` — vai ser uma
   string longa tipo
   `session=abc123; _csrf=xyz789; outroCookie=valor; ...`

**Cole o cookie no `.env.local`:**

```bash
cp .env.example .env.local
# edite .env.local e cole o cookie em HUBFI_SESSION_COOKIE=...
```

`.env.local` é git-ignored — o cookie não vai pra repositório.

### 3. Rodar

```bash
npm run dev
```

Acesse <http://localhost:5173>.

Você deve ver no terminal a mensagem:

```
✅ Cookie de sessão HubFi carregado (124 chars). Requests pra /api serão autenticadas.
```

Se aparecer `⚠️ HUBFI_SESSION_COOKIE não definido`, refaça o passo 2.

### 4. Quando o cookie expirar

Cookies de sessão eventualmente expiram. Quando isso acontecer, você
verá o banner "Sessão expirada". Repita o passo 2 (pega cookie novo) e
o passo 3 (`Ctrl+C` no `npm run dev`, e rode de novo — ele precisa
recarregar o env).

## Critério de aceite

- ✅ Cookie configurado corretamente → dashboard mostra dados reais
- ✅ Cookie expirado → banner de sessão expirada
- ✅ Cookie nunca é logado em console nem versionado no git

## Estrutura

```
src/
├── components/
│   ├── common/         AuthBanner, ErrorState, SkeletonCard
│   ├── dashboard/      KpiOperacoesFinalizadas, PendenciaAssinaturas,
│   │                   TaxaConversaoGauge, OperacoesUltimos3Meses,
│   │                   OperacoesPorEtapas
│   ├── gamificacao/    Podium, EtapasBigNumbers, GrupoRankingCard
│   ├── layout/         HeaderBar, PageHeader
│   └── operacoes/      OperacoesTabs, OperacoesTable
├── contexts/           AuthContext
├── hooks/              useDashboardMetrics, useOperations, useGamification
├── lib/                format (BRL, datas, iniciais)
├── pages/              DashboardPage, OperacoesPage, GamificacaoPage
├── services/           operationsService (axios + interceptor)
├── types/              operation.ts (shape da API)
├── App.tsx
├── main.tsx
└── index.css
```

## Notas técnicas

### Por que não 5 queries paralelas

Versões anteriores usavam `useQueries` com 5 chamadas paralelas (uma por
status). O backend (ou WAF na frente) retornava **429 Too Many
Requests** em ambiente stg. Solução atual:

- 1 só `useQuery` (`operations-all-by-status`) compartilhado entre
  Dashboard, Operações e Gamificação
- Faz as 5 chamadas em **sequência** com 150ms de delay entre elas
- `staleTime` de 5 minutos pra evitar refetch desnecessário

Ver `src/services/operationsService.ts → listAllByStatus`.

### Interceptor de erro

`src/services/operationsService.ts` registra interceptor que classifica
respostas em 4 tipos e propaga `ApiError` enriquecido (com `status`,
`url`, `contentType`, `serverMessage`, `preview`) pra UI:

1. **Sessão expirada** (401, 403, content-type HTML, body começando
   com `<!DOCTYPE`, URL final `/login`) → dispara `AuthBanner`
2. **Rate limit** (429) → mostra mensagem específica, sem retry
3. **Erro de rede** (sem response: CORS, DNS, offline) → mensagem
   específica
4. **Outros 4xx/5xx** → mensagem com status + serverMessage

### Componente `<ErrorState />` com detalhes técnicos

Inclui um collapse "Detalhes técnicos" que mostra HTTP status, URL,
content-type, mensagem do servidor e preview do body. Ajuda a debugar
quando algo dá errado, sem expor nada sensível.

### Gamificação agrupada por função (TODO: por empresa)

O shape atual da API (`operation.user`) traz `name` e `role.name`, mas
não tem campo de empresa. Pra MVP a gamificação agrupa por
`user.role.name`. Quando o backend expuser `user.business.name`, troca
**1 linha** em `useGamification.ts` (campo `grupo`).

## Build de produção

```bash
npm run build
npm run preview
```

⚠️ Em produção o proxy do Vite **não roda**. Quando for fazer deploy:

- Ou serve o front no mesmo domínio que a API (cookie é nativo)
- Ou usa OAuth/JWT em header `Authorization` em vez de cookie
- Ou configura CORS + cookie cross-domain (precisa SameSite=None;
  Secure)
