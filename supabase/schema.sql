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
