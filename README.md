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
| `src/scripts/login.js` | Ida e volta do login com Google |
| `src/scripts/grupos.js` | Área "Meus grupos" (criar, convite, jogos, agenda e cidades) |
| `src/data/i18n-grupos.js` | Textos da área "Meus grupos" |
| `src/scripts/perfil.js`, `src/data/i18n-perfil.js` | Área "Meu perfil" (apelido, seleção, time do peito, avatar) e seus textos |
| `src/scripts/avatar.js` | Desenho do avatar em SVG |
| `src/data/kits.js` | Cores das camisas 1 e 2 de cada seleção e sugestões de times |
| `supabase/` | Banco: rode `schema.sql`, `grupos.sql` e `perfil.sql`, nesta ordem, no SQL Editor; `estatisticas.sql` é opcional e cria os totais do site (contas, torcida, jogos, cidades e grupos) no esquema `stats`, visível só para quem administra |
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

## Login com Google

O login sai de `https://www.suacopanobrasil.com.br/` direto para o Google e volta para o mesmo endereço; o Supabase só recebe o token (`signInWithIdToken`). Assim a tela do Google mostra o site, não o endereço do Supabase. Para funcionar, `https://www.suacopanobrasil.com.br/` (com a barra no fim) precisa estar em "URIs de redirecionamento autorizados" do cliente OAuth no Google Cloud. "Sair" encerra só o aparelho em uso.

## Perfil

O perfil fica em `profiles` (`nick`, `team`, `club`, `avatar`), criado por `supabase/perfil.sql`, que precisa ser rodado **antes** de publicar. O avatar é guardado como cinco números (`pele.cabelo.cor.detalhes.camisa`), então a ordem das listas em `src/scripts/avatar.js` não pode mudar: opções novas entram no fim. As camisas são desenhos nas cores de cada seleção, sem escudo nem marca.

## Jornada "Monte a sua Copa"

`src/scripts/jornada.js` (textos em `src/data/i18n-jornada.js`) guia a pessoa em três passos: perfil, jogos e grupo. A janela de boas-vindas abre no primeiro login de quem ainda não tem perfil, exceto quando a pessoa chega por um convite. O passo atual fica só no navegador (`bia-jr`). Na prévia, `?novo=1` começa do zero.
