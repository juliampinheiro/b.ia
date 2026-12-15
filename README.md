# b.IA · Copa do Mundo Feminina 2027

Guia bilíngue (PT/EN) de fã para a Copa do Mundo Feminina 2027 no Brasil: os 64 jogos com filtros por seleção, número do jogo, data, cidade, grupo e fase, visão de calendário, grupos, "Meus jogos" e espaços para anúncio.

- Site estático: `index.html` (sem build).
- Hospedagem: Vercel (Framework preset: **Other**, sem comando de build, diretório de saída `.`).
- Dados: tabela no próprio `index.html`. Horários de Brasília são previstos; confirmar no site oficial.

Site de fã, sem ligação com a FIFA.

## Como atualizar durante a Copa

No `index.html`, procure o bloco `RESULTADOS: atualize aqui durante a Copa`:

- `RESULTS`: placar por número do jogo, ex.: `1: [2, 0]`. Com pênaltis: `49: [1, 1, 4, 3]`.
- `KO_TEAMS`: seleções do mata-mata quando forem definidas, ex.: `49: ["BRA","DEN"]`.
- `FAIRPLAY` e `RANKING`: só se precisar desempatar pelos últimos critérios (art. 13.1 do regulamento).
- `UPDATED`: data da última atualização.
