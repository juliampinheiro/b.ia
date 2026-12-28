-- ===== Perfil: apelido, seleção, time do peito e avatar =====
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase, depois de grupos.sql.
-- Pode rodar de novo sem perder dados. Se rodar grupos.sql outra vez, rode este em seguida.

alter table public.profiles
  add column if not exists nick text check (char_length(nick) between 1 and 16 and nick !~ '[[:cntrl:]]'),
  add column if not exists team text check (team ~ '^[A-Z]{3}$'),
  add column if not exists club text check (char_length(club) between 1 and 30 and club !~ '[[:cntrl:]]'),
  add column if not exists avatar text check (avatar ~ '^[0-9]{1,2}(\.[0-9]{1,2}){4}$');

-- Meus grupos, agora com o perfil de cada pessoa.
-- Quem tem avatar não mostra mais a foto do Google.
create or replace function public.my_groups() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', g.id, 'name', g.name, 'code', g.code, 'owner', me.is_owner,
      'members', (
        select jsonb_agg(jsonb_build_object(
            'id', m.id, 'me', m.user_id = me.user_id, 'owner', m.is_owner,
            'name', public.fan_name(m.user_id),
            'nick', p.nick, 'team', p.team, 'club', p.club, 'avatar', p.avatar,
            'pic', case when p.avatar is null then
                     coalesce(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture') end,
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

-- O convite mostra o apelido de quem criou o grupo ou, sem apelido, o primeiro nome
create or replace function public.group_invite(invite text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', g.name,
      'by', (select coalesce(p.nick, split_part(public.fan_name(m.user_id), ' ', 1))
               from public.fan_group_members m
               left join public.profiles p on p.user_id = m.user_id
              where m.group_id = g.id and m.is_owner limit 1))
    from public.fan_groups g where g.code = invite
$$;
