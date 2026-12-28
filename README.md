# b.IA · Copa do Mundo Feminina 2027

Guia bilíngue (PT/EN) de fã para a Copa do Mundo Feminina 2027 no Brasil: os 64 jogos com filtros por seleção, número do jogo, data, cidade, grupo e fase, visão de calendário, grupos, "Meus jogos" e espaços para anúncio.

- Site estático feito com [Astro](https://astro.build). A Vercel roda `npm run build` e publica a pasta `dist` (configurado em `vercel.json`).
- Para rodar no computador: `npm install` e depois `npm run dev`.
- Horários de Brasília são previstos; confirmar no site oficial.

## Onde fica cada coisa

| Arquivo | O que tem |
|---|---|
| `src/data/results.js` | **Placares e mata-mata: é o arquivo para atualizar durante a Copa** |
| `src/data/matches.js` | Os 64 jogos (data, horário, grupo, cidade) |
| `src/data/teams.js` | Seleções, grupos, cidades e estádios |
| `src/data/i18n.js` | Todos os textos em português e inglês |
| `src/data/history.js` | Linha do tempo e ídolas |
| `src/pages/index.astro` | Estrutura da página inicial |
| `src/styles/global.css` | Visual (cores, fontes, layout) |
| `src/scripts/app.js` | Filtros, calendário, mapa, chat, login |
| `src/scripts/grupos.js` | Área "Meus grupos" (criar, convite, jogos, agenda e cidades) |
| `src/data/i18n-grupos.js` | Textos da área "Meus grupos" |
| `supabase/` | Banco: rode `schema.sql` e depois `grupos.sql` no SQL Editor |
| `public/` | Arquivos servidos como estão (ícone da aba) |

Site de fã, sem ligação com a FIFA.

## Como atualizar durante a Copa

Edite `src/data/results.js` (dá para editar direto no GitHub, pelo lápis):

- `RESULTS`: placar por número do jogo, ex.: `1: [2, 0]`. Com pênaltis: `49: [1, 1, 4, 3]`.
- `KO_TEAMS`: seleções do mata-mata quando forem definidas, ex.: `49: ["BRA","DEN"]`.
- `FAIRPLAY` e `RANKING`: só se precisar desempatar pelos últimos critérios (art. 13.1 do regulamento).
- `UPDATED`: data da última atualização.

Anúncios: para religar, troque `ads = "off"` por `ads = "on"` em `src/layouts/Base.astro`.

## Grupos

Em `localhost` e nos endereços de prévia `*.vercel.app` o login é simulado e a área "Meus grupos" usa pessoas de exemplo, porque o Google não funciona lá. No site oficial ela usa as funções de `supabase/grupos.sql`, que precisa ser rodado **antes** de publicar.
