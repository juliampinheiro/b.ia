-- ===== Estatísticas do site: contas, perfis, torcida, jogos, cidades e grupos =====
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
         count(club) as com_time,
         count(avatar) as com_avatar,
         count(*) filter (where cardinality(fav_matches) > 0) as salvaram_jogos,
         count(*) filter (where cardinality(going_matches) > 0) as vao_ao_estadio,
         count(*) filter (where group_optin) as aceitaram_contato,
         count(*) filter (where lang = 'en') as usam_em_ingles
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

-- Contas novas por dia (horário de Brasília) e o total acumulado
create or replace view stats.contas_por_dia as
  select dia, count(*) as novas, sum(count(*)) over (order by dia) as total
    from (select (created_at at time zone 'America/Sao_Paulo')::date as dia from auth.users) u
   group by dia order by dia;

-- Tabela da Copa, só para as estatísticas mostrarem nome, data e cidade dos jogos
create or replace view stats.tabela as
  select * from (values
    (1, date '2027-06-24', '16:00', 'Rio de Janeiro', 'Brasil × Nova Zelândia'),
    (2, date '2027-06-25', '20:00', 'Salvador', 'Coreia do Norte × Áustria / El Salvador'),
    (3, date '2027-06-25', '13:00', 'Brasília', 'Colômbia × Dinamarca'),
    (4, date '2027-06-25', '16:00', 'São Paulo', 'Inglaterra × Marrocos'),
    (5, date '2027-06-26', '15:00', 'Belo Horizonte', 'Espanha × Austrália'),
    (6, date '2027-06-26', '18:00', 'Porto Alegre', 'Malawi × Argentina'),
    (7, date '2027-06-26', '12:30', 'Fortaleza', 'Itália × Venezuela / África do Sul'),
    (8, date '2027-06-26', '21:00', 'Rio de Janeiro', 'Canadá × China'),
    (9, date '2027-06-27', '12:30', 'Recife', 'Alemanha × Haiti / Gana'),
    (10, date '2027-06-27', '21:00', 'Brasília', 'Coreia do Sul × Noruega'),
    (11, date '2027-06-27', '15:30', 'Salvador', 'França × Islândia'),
    (12, date '2027-06-27', '18:00', 'São Paulo', 'Camarões × Jamaica'),
    (13, date '2027-06-28', '15:00', 'Fortaleza', 'Holanda × Argélia'),
    (14, date '2027-06-28', '18:00', 'Belo Horizonte', 'Japão × México'),
    (15, date '2027-06-28', '21:00', 'Porto Alegre', 'Estados Unidos × Filipinas'),
    (16, date '2027-06-29', '16:00', 'Salvador', 'Irlanda × Suécia'),
    (17, date '2027-06-29', '13:00', 'Recife', 'Áustria / El Salvador × Nova Zelândia'),
    (18, date '2027-06-29', '20:00', 'São Paulo', 'Brasil × Coreia do Norte'),
    (19, date '2027-06-30', '18:00', 'Belo Horizonte', 'Inglaterra × Colômbia'),
    (20, date '2027-06-30', '15:00', 'Porto Alegre', 'Dinamarca × Marrocos'),
    (21, date '2027-06-30', '21:00', 'Rio de Janeiro', 'Argentina × Austrália'),
    (22, date '2027-07-01', '14:00', 'Brasília', 'Espanha × Malawi'),
    (23, date '2027-07-01', '20:00', 'Recife', 'Venezuela / África do Sul × China'),
    (24, date '2027-07-01', '17:00', 'São Paulo', 'Canadá × Itália'),
    (25, date '2027-07-02', '16:00', 'Fortaleza', 'Alemanha × Coreia do Sul'),
    (26, date '2027-07-02', '19:00', 'Salvador', 'Noruega × Haiti / Gana'),
    (27, date '2027-07-02', '13:00', 'Belo Horizonte', 'Jamaica × Islândia'),
    (28, date '2027-07-03', '16:00', 'Porto Alegre', 'França × Camarões'),
    (29, date '2027-07-03', '13:00', 'Recife', 'Argélia × México'),
    (30, date '2027-07-03', '20:00', 'Rio de Janeiro', 'Japão × Holanda'),
    (31, date '2027-07-04', '13:00', 'Fortaleza', 'Suécia × Filipinas'),
    (32, date '2027-07-04', '16:00', 'São Paulo', 'Estados Unidos × Irlanda'),
    (33, date '2027-07-04', '19:00', 'Salvador', 'Nova Zelândia × Coreia do Norte'),
    (34, date '2027-07-04', '19:00', 'Brasília', 'Áustria / El Salvador × Brasil'),
    (35, date '2027-07-05', '16:00', 'Recife', 'Marrocos × Colômbia'),
    (36, date '2027-07-05', '16:00', 'Rio de Janeiro', 'Dinamarca × Inglaterra'),
    (37, date '2027-07-05', '19:00', 'Belo Horizonte', 'Argentina × Espanha'),
    (38, date '2027-07-05', '19:00', 'Porto Alegre', 'Austrália × Malawi'),
    (39, date '2027-07-06', '20:00', 'Fortaleza', 'Venezuela / África do Sul × Canadá'),
    (40, date '2027-07-06', '20:00', 'Brasília', 'China × Itália'),
    (41, date '2027-07-07', '14:00', 'Recife', 'Haiti / Gana × Coreia do Sul'),
    (42, date '2027-07-07', '14:00', 'Belo Horizonte', 'Noruega × Alemanha'),
    (43, date '2027-07-07', '17:00', 'Salvador', 'Islândia × Camarões'),
    (44, date '2027-07-07', '17:00', 'Rio de Janeiro', 'Jamaica × França'),
    (45, date '2027-07-08', '16:00', 'Fortaleza', 'México × Holanda'),
    (46, date '2027-07-08', '16:00', 'São Paulo', 'Argélia × Japão'),
    (47, date '2027-07-08', '21:00', 'Brasília', 'Suécia × Estados Unidos'),
    (48, date '2027-07-08', '21:00', 'Porto Alegre', 'Filipinas × Irlanda'),
    (49, date '2027-07-10', '20:00', 'Fortaleza', 'Oitavas de final'),
    (50, date '2027-07-10', '16:00', 'Recife', 'Oitavas de final'),
    (51, date '2027-07-11', '13:00', 'Belo Horizonte', 'Oitavas de final'),
    (52, date '2027-07-11', '17:00', 'São Paulo', 'Oitavas de final'),
    (53, date '2027-07-12', '16:00', 'Porto Alegre', 'Oitavas de final'),
    (54, date '2027-07-12', '20:00', 'Salvador', 'Oitavas de final'),
    (55, date '2027-07-13', '14:00', 'Fortaleza', 'Oitavas de final'),
    (56, date '2027-07-13', '18:00', 'Brasília', 'Oitavas de final'),
    (57, date '2027-07-16', '20:00', 'Belo Horizonte', 'Quartas de final'),
    (58, date '2027-07-16', '16:00', 'Rio de Janeiro', 'Quartas de final'),
    (59, date '2027-07-17', '17:00', 'Fortaleza', 'Quartas de final'),
    (60, date '2027-07-17', '13:00', 'São Paulo', 'Quartas de final'),
    (61, date '2027-07-20', '16:00', 'São Paulo', 'Semifinal'),
    (62, date '2027-07-21', '16:00', 'Rio de Janeiro', 'Semifinal'),
    (63, date '2027-07-24', '16:00', 'São Paulo', 'Disputa de 3º lugar'),
    (64, date '2027-07-25', '16:00', 'Rio de Janeiro', 'Final')
  ) as t(jogo, dia, hora, cidade, partida);

-- Quantas pessoas salvaram cada jogo e quantas vão ao estádio
create or replace view stats.jogos as
  select t.jogo, t.partida, t.dia, t.hora, t.cidade,
         (select count(*) from public.profiles p where t.jogo = any (p.going_matches)) as vao_ao_estadio,
         (select count(*) from public.profiles p where t.jogo = any (p.fav_matches)) as salvaram
    from stats.tabela t
   order by vao_ao_estadio desc, salvaram desc, t.jogo;

-- Quantas pessoas diferentes vão a pelo menos um jogo em cada cidade
create or replace view stats.cidades as
  select t.cidade, count(distinct p.user_id) as pessoas, count(p.user_id) as presencas
    from stats.tabela t
    left join public.profiles p on t.jogo = any (p.going_matches)
   group by t.cidade order by pessoas desc, presencas desc, t.cidade;

-- Uso dos grupos (sem nome de grupo nem de pessoa)
create or replace view stats.grupos as
  select count(*) as grupos, count(*) filter (where n > 1) as com_duas_ou_mais,
         coalesce(max(n), 0) as maior_grupo, coalesce(round(avg(n), 1), 0) as media_de_pessoas,
         (select count(distinct user_id) from public.fan_group_members) as pessoas_em_grupos
    from (select g.id, count(m.id) as n from public.fan_groups g
            left join public.fan_group_members m on m.group_id = g.id group by g.id) x;

-- Tudo junto em uma linha, para o painel
create or replace view stats.painel as
  select jsonb_build_object(
    'resumo', (select to_jsonb(r) from stats.resumo r),
    'grupos', (select to_jsonb(g) from stats.grupos g),
    'contas_por_dia', (select coalesce(jsonb_agg(to_jsonb(c) order by c.dia), '[]') from stats.contas_por_dia c),
    'selecoes', (select coalesce(jsonb_agg(to_jsonb(s) order by s.pessoas desc, s.selecao), '[]') from stats.selecoes s),
    'times', (select coalesce(jsonb_agg(to_jsonb(t) order by t.pessoas desc, t.time_do_peito), '[]') from stats.times t),
    'cidades', (select jsonb_agg(to_jsonb(c) order by c.pessoas desc, c.cidade) from stats.cidades c),
    'jogos', (select coalesce(jsonb_agg(to_jsonb(j) order by j.vao_ao_estadio desc, j.salvaram desc, j.jogo), '[]')
                from stats.jogos j where j.vao_ao_estadio + j.salvaram > 0)) as dados;

revoke all on all tables in schema stats from public, anon, authenticated;

-- Para consultar, rode uma linha de cada vez:
-- select * from stats.resumo;
-- select * from stats.selecoes;
-- select * from stats.times;
-- select * from stats.contas_por_dia;
-- select * from stats.jogos;
-- select * from stats.cidades;
-- select * from stats.grupos;
