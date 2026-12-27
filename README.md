# Pokédex — Coleção e Progresso Pokémon

Aplicação web moderna, rápida e responsiva para acompanhar sua coleção completa da **National Pokédex** (#0001 ao #1025), incluindo **Mega Evoluções**, **Formas Regionais** (Alola, Galar, Hisui e Paldea), **Gigantamax**, **Reversão Primitiva** e **Formas Alternativas** — tudo salvo localmente no navegador, sem necessidade de conta ou login.

## Principais Funcionalidades

- **Catálogo Completo (1.320 Pokémon / 1.025 espécies)**: dados reais sincronizados da [PokéAPI](https://pokeapi.co/), com nomes em português (fallback em inglês), artworks oficiais de alta resolução, fallback inteligente de imagens e lazy loading.
- **Carregamento Instantâneo e Cache Inteligente**: o catálogo principal é servido de forma estática otimizada e armazenado em cache no **IndexedDB**, eliminando requisições repetitivas à API a cada carregamento da página. Detalhes extras (descrição da Pokédex, habilidades, linha evolutiva e som/cry) são carregados sob demanda e salvos em cache local.
- **Gerenciador Pessoal de Coleção**:
  - Marque ou desmarque Pokémon instantaneamente direto nos cards ou no painel de detalhes.
  - Persistência dupla em **IndexedDB + LocalStorage** com versionamento de schema para preservar seu progresso entre sessões e atualizações.
- **Dashboard de Progresso por Pokédex de Referência**:
  - **National Pokédex** (#0001–#1025) selecionada por padrão, com opção de alternar entre **22 Pokédex oficiais** (Kanto, Johto, Hoenn, Sinnoh, Unova, Kalos, Alola, Galar, Hisui, Paldea, versões atualizadas e DLCs) ou **Todas as Formas (1.320)** sem perder nenhum Pokémon da sua coleção.
  - Recálculo automático de registrados, possuídos, restantes, percentual de conclusão e números de entrada regionais oficiais da PokéAPI, com preferência salva no navegador.
- **Pesquisa, Filtros Combinados e Ordenação Independente**:
  - Busca por nome parcial (PT ou EN) ou número da Pokédex (`#0025`, `25`).
  - Filtros simultâneos por status de coleção (**Todos**, **Possuídos**, **Não possuídos**), **Tipo**, **Geração**, **Região**, **Formas Especiais** e pela Pokédex regional selecionada.
  - Ordenação independente: Número da Pokédex (crescente/decrescente), Nome (A–Z / Z–A), Possuídos primeiro e Não possuídos primeiro.
- **Painel de Detalhes com Golpes e Movimentos por Jogo**:
  - **Visão Geral**: alternância de versão **Shiny**, reprodução do som oficial, troca rápida entre formas do mesmo Pokémon, atributos base, habilidades e linha evolutiva clicável.
  - **Golpes e movimentos**: carregamento sob demanda via PokéAPI com **cache local em IndexedDB**, organizados por jogo (Red/Blue até Scarlet/Violet e Legends: Z-A), com filtros dinâmicos por método de aprendizado (Level Up, TM/HM, Egg Moves, Tutor, Move Reminder e métodos oficiais específicos de cada título) e busca por nome do golpe.
- **Exportação e Importação em JSON**:
  - Baixe um backup `.json` da sua coleção e restaure em outro navegador/dispositivo com validação contra arquivos corrompidos e opção de **substituir** ou **mesclar**.
- **Tema Claro e Escuro**: alternância suave com respeito automático à preferência do sistema.

## Tecnologias Utilizadas

- **Next.js** (App Router)
- **React 19 & TypeScript**
- **Tailwind CSS**
- **Lucide React**
- **PokéAPI** (GraphQL v1beta2 + REST v2)
- **IndexedDB & LocalStorage**

## Arquitetura do Projeto

```text
pokedex/
├── public/data/pokedex.json      # Catálogo completo pré-gerado da PokéAPI
├── scripts/sync-pokedex.mjs      # Script para atualizar o catálogo a partir da PokéAPI
└── src/
    ├── app/                      # Layout, estilos globais e página principal (App Router)
    ├── components/               # Componentes de interface (Dashboard, Filtros, Cards, Modais)
    ├── hooks/                    # Gerenciamento de estado da Pokédex e tema
    ├── lib/                      # Persistência (IndexedDB/LocalStorage), filtros, ordenação e JSON I/O
    └── types/                    # Tipagens TypeScript
```

## Como Executar Localmente

Pré-requisitos: **Node.js 20+** e **npm**.

```bash
# 1. Acesse o diretório do projeto
cd pokedex

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

### Scripts Disponíveis

- `npm run dev` — inicia o ambiente de desenvolvimento.
- `npm run build` — gera o build otimizado de produção.
- `npm run start` — executa o build de produção localmente.
- `npm run lint` — executa a verificação de lint.
- `npm run sync-data` — consulta a PokéAPI e atualiza `public/data/pokedex.json` com novos Pokémon ou formas.

## Publicação na Vercel

O projeto não requer banco de dados externo nem variáveis de ambiente secretas.

### Opção 1 — Pelo painel da Vercel (GitHub / GitLab / Bitbucket)

1. Envie a pasta `pokedex` para um repositório Git (ou mantenha como subpasta).
2. Acesse [vercel.com/new](https://vercel.com/new) e importe o repositório.
3. Caso o projeto esteja dentro de uma subpasta, configure **Root Directory** como `pokedex`.
4. Mantenha o Framework Preset como **Next.js** e clique em **Deploy**.

### Opção 2 — Via Vercel CLI

```bash
cd pokedex
npx vercel --prod
```

## Licença e Créditos

Dados e imagens oficiais obtidos da [PokéAPI](https://pokeapi.co/). Pokémon e seus respectivos nomes são marcas registradas da Nintendo, Creatures Inc. e GAME FREAK inc.
