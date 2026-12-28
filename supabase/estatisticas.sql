-- ===== Estatísticas de seleção e time do peito =====
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase, depois de perfil.sql.
-- Pode rodar de novo sem perder dados. Os números são sempre os do momento da consulta.
--
-- As visões ficam no esquema "stats", que só quem administra o banco enxerga: o site e as
-- pessoas não têm acesso. Mostram só totais, sem nome nem e-mail de ninguém.

create schema if not exists stats;
revoke all on schema stats from public, anon, authenticated;

-- Quantas contas existem e quantas preencheram o perfil
create or replace view stats.resumo as
  select count(*) as contas,
         count(*) filter (where coalesce(nick, team, club, avatar) is not null) as com_perfil,
         count(team) as com_selecao,
         count(club) as com_time
    from public.profiles;

-- Torcida por seleção (% entre quem escolheu uma)
create or replace view stats.selecoes as
  select coalesce(n.nome, p.team) as selecao, count(*) as pessoas,
         round(100.0 * count(*) / sum(count(*)) over (), 1) as porcentagem
    from public.profiles p
    left join (values
    ('BRA','Brasil'), ('NZL','Nova Zelândia'), ('PRK','Coreia do Norte'), ('AUT','Áustria'), ('SLV','El Salvador'),
    ('ENG','Inglaterra'), ('MAR','Marrocos'), ('COL','Colômbia'), ('DEN','Dinamarca'), ('ESP','Espanha'),
    ('AUS','Austrália'), ('MWI','Malawi'), ('ARG','Argentina'), ('CAN','Canadá'), ('CHN','China'),
    ('ITA','Itália'), ('VEN','Venezuela'), ('RSA','África do Sul'), ('GER','Alemanha'), ('HAI','Haiti'),
    ('GHA','Gana'), ('KOR','Coreia do Sul'), ('NOR','Noruega'), ('FRA','França'), ('ISL','Islândia'),
    ('CMR','Camarões'), ('JAM','Jamaica'), ('JPN','Japão'), ('MEX','México'), ('NED','Holanda'),
    ('ALG','Argélia'), ('USA','Estados Unidos'), ('PHI','Filipinas'), ('IRL','Irlanda'), ('SWE','Suécia')
    ) as n(codigo, nome) on n.codigo = p.team
   where p.team is not null
   group by 1 order by pessoas desc, selecao;

-- Torcida por time do peito. O campo é livre, então "Sao Paulo", "são paulo" e "São Paulo"
-- contam juntos, com a grafia mais usada.
create or replace view stats.times as
  select mode() within group (order by club) as time_do_peito, count(*) as pessoas,
         round(100.0 * count(*) / sum(count(*)) over (), 1) as porcentagem
    from public.profiles
   where club is not null
   group by translate(lower(trim(club)), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')
   order by pessoas desc, time_do_peito;

revoke all on all tables in schema stats from public, anon, authenticated;

-- Para consultar, rode uma linha de cada vez:
-- select * from stats.resumo;
-- select * from stats.selecoes;
-- select * from stats.times;
