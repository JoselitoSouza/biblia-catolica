-- Rode este script no SQL Editor do Supabase. Pode ser rodado mais de uma vez sem erro.
-- Guarda, por usuário, os favoritos, destaques e a posição de leitura.
create table if not exists public.dados_usuario (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

alter table public.dados_usuario enable row level security;

-- Cada pessoa só enxerga e altera a própria linha.
drop policy if exists "ler os proprios dados" on public.dados_usuario;
create policy "ler os proprios dados" on public.dados_usuario
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "criar os proprios dados" on public.dados_usuario;
create policy "criar os proprios dados" on public.dados_usuario
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "alterar os proprios dados" on public.dados_usuario;
create policy "alterar os proprios dados" on public.dados_usuario
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Permissão de acesso pela API para quem está autenticado (as políticas acima continuam limitando à própria linha).
-- Projetos novos do Supabase não concedem isso automaticamente a tabelas criadas por SQL.
grant select, insert, update on public.dados_usuario to authenticated;
