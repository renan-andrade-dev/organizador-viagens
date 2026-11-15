-- Registro de treinos dos esportes: só o que já aconteceu (sem agenda, meta ou pendência).
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.

create table public.treinos (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.itens (id) on delete cascade,
  data date not null,
  quem text not null default 'os_dois' check (quem in ('os_dois', 'renan', 'ingrid')),
  -- Os dois opcionais: quanto tempo durou e, onde fizer sentido (corrida, bike...), a distância
  duracao_min smallint check (duracao_min between 1 and 1440),
  distancia_km numeric(6, 2) check (distancia_km > 0),
  observacao text check (length(observacao) <= 300),
  criado_em timestamptz not null default now()
);

create index treinos_item_idx on public.treinos (item_id, data desc);

alter table public.treinos enable row level security;

create policy "membros usam os treinos" on public.treinos
  for all to authenticated using (public.eh_membro()) with check (public.eh_membro());

grant select, insert, update, delete on public.treinos to authenticated;
revoke all on public.treinos from anon;
