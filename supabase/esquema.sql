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

-- Pedidos de oração enviados pelos usuários.
create table if not exists public.pedidos_oracao (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  texto text not null check (char_length(texto) between 3 and 1000),
  criado_em timestamptz not null default now()
);
create index if not exists pedidos_oracao_user_idx on public.pedidos_oracao (user_id, criado_em desc);

alter table public.pedidos_oracao enable row level security;

-- Pelo aplicativo, cada pessoa só envia, vê e apaga os próprios pedidos.
-- Quem reza pelos pedidos os lê no painel do Supabase (Table Editor), que não passa por estas políticas.
drop policy if exists "enviar os proprios pedidos" on public.pedidos_oracao;
create policy "enviar os proprios pedidos" on public.pedidos_oracao
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "ler os proprios pedidos" on public.pedidos_oracao;
create policy "ler os proprios pedidos" on public.pedidos_oracao
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "apagar os proprios pedidos" on public.pedidos_oracao;
create policy "apagar os proprios pedidos" on public.pedidos_oracao
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, delete on public.pedidos_oracao to authenticated;

-- Equipe de intercessão: quem está nesta tabela vê, dentro do aplicativo, os pedidos de todos (sem o nome de quem pediu).
create table if not exists public.intercessores (
  user_id uuid primary key references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);
alter table public.intercessores enable row level security;

-- Cada pessoa só consegue saber se ela mesma é da equipe. Ninguém entra na equipe pelo aplicativo:
-- a inclusão é feita aqui no SQL Editor (veja o exemplo no fim deste arquivo).
drop policy if exists "saber se sou da equipe" on public.intercessores;
create policy "saber se sou da equipe" on public.intercessores
  for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.intercessores to authenticated;

drop policy if exists "equipe le todos os pedidos" on public.pedidos_oracao;
create policy "equipe le todos os pedidos" on public.pedidos_oracao
  for select to authenticated
  using (exists (select 1 from public.intercessores i where i.user_id = (select auth.uid())));

-- Para incluir alguém na equipe de intercessão (a pessoa precisa já ter criado a conta no aplicativo),
-- troque o e-mail e rode só esta linha, sem os dois traços do começo:
-- insert into public.intercessores (user_id) select id from auth.users where email = 'email-da-pessoa@exemplo.com' on conflict do nothing;
-- Para retirar:
-- delete from public.intercessores where user_id = (select id from auth.users where email = 'email-da-pessoa@exemplo.com');
