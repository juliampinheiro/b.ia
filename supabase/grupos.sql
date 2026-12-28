-- ===== Grupos: combinar jogos com amigas =====
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase, depois do schema.sql.
-- Pode rodar de novo sem perder dados.
--
-- As tabelas ficam fechadas: ninguém lê nem escreve direto nelas.
-- Tudo passa pelas funções abaixo, que conferem quem está pedindo.

-- Jogos em que a pessoa vai ao estádio (a estrela continua em fav_matches)
alter table public.profiles
  add column if not exists going_matches smallint[] not null default '{}';

create table if not exists public.fan_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 20),
  created_at timestamptz not null default now()
);

create table if not exists public.fan_group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.fan_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  is_owner boolean not null default false,
  joined_at timestamptz not null default clock_timestamp(),
  unique (group_id, user_id)
);
create index if not exists fan_group_members_user on public.fan_group_members(user_id);

alter table public.fan_groups enable row level security;
alter table public.fan_group_members enable row level security;
revoke all on public.fan_groups, public.fan_group_members from anon, authenticated;

-- Nome que aparece no grupo: o do Google, nunca o e-mail
create or replace function public.fan_name(uid uuid) returns text
language sql stable security definer set search_path = '' as $$
  select left(coalesce(nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
                       nullif(trim(u.raw_user_meta_data->>'name'), ''), ''), 60)
    from auth.users u where u.id = uid
$$;

-- Meus grupos, com as pessoas e os jogos de cada uma
create or replace function public.my_groups() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', g.id, 'name', g.name, 'code', g.code, 'owner', me.is_owner,
      'members', (
        select jsonb_agg(jsonb_build_object(
            'id', m.id, 'me', m.user_id = me.user_id, 'owner', m.is_owner,
            'name', public.fan_name(m.user_id),
            'pic', coalesce(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture'),
            'fav', coalesce(p.fav_matches, '{}'), 'going', coalesce(p.going_matches, '{}'))
          order by (m.user_id = me.user_id) desc, m.joined_at)
        from public.fan_group_members m
        join auth.users u on u.id = m.user_id
        left join public.profiles p on p.user_id = m.user_id
        where m.group_id = g.id)
    ) order by me.joined_at), '[]'::jsonb)
  from public.fan_group_members me
  join public.fan_groups g on g.id = me.group_id
  where me.user_id = auth.uid()
$$;

-- O que o convite mostra antes de entrar: só o nome do grupo e quem criou
create or replace function public.group_invite(invite text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', g.name,
      'by', split_part((select public.fan_name(m.user_id) from public.fan_group_members m
                         where m.group_id = g.id and m.is_owner limit 1), ' ', 1))
    from public.fan_groups g where g.code = invite
$$;

create or replace function public.group_create(group_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare gid uuid; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 0));
  if (select count(*) from public.fan_group_members where user_id = uid) >= 10 then raise exception 'too_many_groups'; end if;
  insert into public.fan_groups(name) values (trim(group_name)) returning id into gid;
  insert into public.fan_group_members(group_id, user_id, is_owner) values (gid, uid, true);
  return gid;
end $$;

create or replace function public.group_join(invite text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare gid uuid; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login'; end if;
  -- a trava no grupo impede passar do limite com duas entradas ao mesmo tempo
  select id into gid from public.fan_groups where code = invite for update;
  if gid is null then raise exception 'bad_invite'; end if;
  if exists (select 1 from public.fan_group_members where group_id = gid and user_id = uid) then return gid; end if;
  if (select count(*) from public.fan_group_members where group_id = gid) >= 30 then raise exception 'group_full'; end if;
  if (select count(*) from public.fan_group_members where user_id = uid) >= 10 then raise exception 'too_many_groups'; end if;
  insert into public.fan_group_members(group_id, user_id) values (gid, uid);
  return gid;
end $$;

-- Sair (própria pessoa) ou remover alguém (só quem criou).
-- Se quem criou sai, a pessoa mais antiga assume. Sem ninguém, o grupo é apagado.
create or replace function public.group_remove(member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.fan_group_members; uid uuid := auth.uid();
begin
  select * into r from public.fan_group_members where id = member;
  if uid is null or r.id is null then raise exception 'not_allowed'; end if;
  perform 1 from public.fan_groups where id = r.group_id for update;
  if r.user_id <> uid and not exists (select 1 from public.fan_group_members
      where group_id = r.group_id and user_id = uid and is_owner) then raise exception 'not_allowed'; end if;
  delete from public.fan_group_members where id = member;
  -- quem foi removido não pode voltar com o link antigo
  if r.user_id <> uid then
    update public.fan_groups set code = substr(replace(gen_random_uuid()::text, '-', ''), 1, 20) where id = r.group_id;
  end if;
  if not exists (select 1 from public.fan_group_members where group_id = r.group_id) then
    delete from public.fan_groups where id = r.group_id;
  elsif not exists (select 1 from public.fan_group_members where group_id = r.group_id and is_owner) then
    update public.fan_group_members set is_owner = true where id =
      (select id from public.fan_group_members where group_id = r.group_id order by joined_at limit 1);
  end if;
end $$;

-- Trocar o link: o convite antigo para de funcionar (só quem criou)
create or replace function public.group_new_link(gid uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if not exists (select 1 from public.fan_group_members
      where group_id = gid and user_id = auth.uid() and is_owner) then raise exception 'not_allowed'; end if;
  update public.fan_groups set code = substr(replace(gen_random_uuid()::text, '-', ''), 1, 20)
    where id = gid returning code into c;
  return c;
end $$;

revoke all on function public.fan_name(uuid), public.my_groups(), public.group_invite(text), public.group_create(text),
  public.group_join(text), public.group_remove(uuid), public.group_new_link(uuid) from public, anon, authenticated;
grant execute on function public.group_invite(text) to anon, authenticated;
grant execute on function public.my_groups(), public.group_create(text), public.group_join(text),
  public.group_remove(uuid), public.group_new_link(uuid) to authenticated;
