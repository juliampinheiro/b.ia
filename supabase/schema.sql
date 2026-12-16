-- b.IA: perfis e "Meus jogos" sincronizados por usuário (Supabase)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  lang text not null default 'pt' check (lang in ('pt','en')),
  fav_matches smallint[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "ler o próprio perfil" on public.profiles
  for select using (auth.uid() = user_id);
create policy "criar o próprio perfil" on public.profiles
  for insert with check (auth.uid() = user_id);
create policy "atualizar o próprio perfil" on public.profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Necessário se "Grant API access to new tables automatically" estiver desligado
grant select, insert, update on public.profiles to authenticated;

-- ===== Contato para o grupo da b.IA (WhatsApp/Telegram) =====
-- Rode este bloco uma vez no SQL Editor do Supabase.
alter table public.profiles
  add column if not exists name text,
  add column if not exists phone text check (phone ~ '^\+[0-9]{10,15}$'),
  add column if not exists instagram text check (instagram ~ '^[a-z0-9._]{1,30}$'),
  add column if not exists group_optin boolean not null default false,
  add column if not exists optin_at timestamptz,
  add column if not exists contact_asked boolean not null default false;

-- Lista de quem aceitou entrar no grupo (rode no SQL Editor quando quiser consultar):
-- select p.name, u.email, p.phone, p.instagram, p.optin_at
--   from public.profiles p join auth.users u on u.id = p.user_id
--  where p.group_optin order by p.optin_at;
