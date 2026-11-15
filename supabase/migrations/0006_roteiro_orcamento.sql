-- Planejamento das viagens: roteiro dia a dia e orçamento por categoria.
-- (A mala já existe desde 0001, na tabela mala_itens.)
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.

-- ---------------------------------------------------------------------------
-- Roteiro: o que fazer em cada dia da viagem
-- ---------------------------------------------------------------------------
create table public.roteiro (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.itens (id) on delete cascade,
  dia smallint not null check (dia between 1 and 60),
  hora time,
  descricao text not null check (length(descricao) between 1 and 300),
  ordem integer not null default 0,
  criado_em timestamptz not null default now()
);

create index roteiro_item_idx on public.roteiro (item_id, dia, ordem);

-- ---------------------------------------------------------------------------
-- Orçamento: previsto e gasto de verdade, por categoria
-- ---------------------------------------------------------------------------
create table public.orcamento (
  item_id uuid not null references public.itens (id) on delete cascade,
  categoria text not null check (categoria in ('transporte', 'hospedagem', 'comida', 'passeios', 'outros')),
  previsto numeric(10, 2) check (previsto >= 0),
  gasto numeric(10, 2) check (gasto >= 0),
  primary key (item_id, categoria)
);

-- ---------------------------------------------------------------------------
-- Regras de acesso: só os membros, como no resto do banco
-- ---------------------------------------------------------------------------
alter table public.roteiro enable row level security;
alter table public.orcamento enable row level security;

create policy "membros usam o roteiro" on public.roteiro
  for all to authenticated using (public.eh_membro()) with check (public.eh_membro());

create policy "membros usam o orcamento" on public.orcamento
  for all to authenticated using (public.eh_membro()) with check (public.eh_membro());

grant select, insert, update, delete on public.roteiro, public.orcamento to authenticated;
revoke all on public.roteiro, public.orcamento from anon;
