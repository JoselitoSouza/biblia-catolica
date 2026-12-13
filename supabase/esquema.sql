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

-- Direto na tabela, cada pessoa só envia, vê e apaga os próprios pedidos.
-- Os pedidos de todos chegam à aba Comunidade pela função pedidos_comunidade(), mais abaixo, sem o autor.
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

-- "Rezei por esta intenção": uma linha por pessoa e por pedido.
create table if not exists public.oracoes_pedidos (
  pedido_id uuid not null references public.pedidos_oracao (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (pedido_id, user_id)
);
alter table public.oracoes_pedidos enable row level security;

-- Cada pessoa só marca e desmarca a própria oração; a contagem é entregue pela função abaixo.
drop policy if exists "marcar a propria oracao" on public.oracoes_pedidos;
create policy "marcar a propria oracao" on public.oracoes_pedidos
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "ver a propria oracao" on public.oracoes_pedidos;
create policy "ver a propria oracao" on public.oracoes_pedidos
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "desmarcar a propria oracao" on public.oracoes_pedidos;
create policy "desmarcar a propria oracao" on public.oracoes_pedidos
  for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, delete on public.oracoes_pedidos to authenticated;

-- Aba "Comunidade": entrega os pedidos de todos a quem está logado, de forma anônima.
-- A função devolve só o texto, a data e a contagem de orações; nunca quem enviou o pedido nem quem rezou.
create or replace function public.pedidos_comunidade()
returns table (id uuid, texto text, criado_em timestamptz, rezaram bigint, eu_rezei boolean, meu boolean)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.texto, p.criado_em,
    (select count(*) from public.oracoes_pedidos o where o.pedido_id = p.id),
    exists (select 1 from public.oracoes_pedidos o where o.pedido_id = p.id and o.user_id = (select auth.uid())),
    p.user_id = (select auth.uid())
  from public.pedidos_oracao p
  where (select auth.uid()) is not null
  order by p.criado_em desc
  limit 200;
$$;
revoke all on function public.pedidos_comunidade() from public;
revoke all on function public.pedidos_comunidade() from anon;
grant execute on function public.pedidos_comunidade() to authenticated;

-- A lista separada da equipe de intercessão deixou de existir (a aba Comunidade mostra os pedidos a todos).
-- Se a versão anterior deste script foi rodada, a linha abaixo retira a permissão antiga da equipe.
drop policy if exists "equipe le todos os pedidos" on public.pedidos_oracao;
-- A tabela intercessores, se existir, não é mais usada. Para apagá-la, rode: drop table if exists public.intercessores;
