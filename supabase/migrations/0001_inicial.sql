-- Organizador de Viagens: estrutura inicial do banco
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.
--
-- Segurança: só os dois membros do casal (tabela `membros`) leem ou escrevem qualquer coisa.
-- Além disso, o cadastro público fica desligado no painel (Authentication > Sign In / Providers).

-- ---------------------------------------------------------------------------
-- Membros do casal
-- ---------------------------------------------------------------------------
create table public.membros (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pessoa text not null unique check (pessoa in ('renan', 'ingrid')),
  nome text not null
);

-- Usado em todas as regras de acesso
create function public.eh_membro()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.membros where user_id = auth.uid());
$$;

-- Qual pessoa do casal está logada ('renan' ou 'ingrid')
create function public.pessoa_atual()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select pessoa from public.membros where user_id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Itens: viagens, rolês e eventos
-- ---------------------------------------------------------------------------
create table public.itens (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('viagem', 'role', 'evento')),
  titulo text not null check (length(titulo) between 1 and 120),
  status text not null default 'quero_ir' check (status in ('quero_ir', 'planejado', 'feito', 'descartado')),
  local text not null default '',
  pais text not null default 'BR' check (pais ~ '^[A-Z]{2}$'),
  uf text check (uf ~ '^[A-Z]{2}$'),
  longitude double precision check (longitude between -180 and 180),
  latitude double precision check (latitude between -90 and 90),
  data_inicio date,
  data_fim date,
  mes_estimado text check (mes_estimado ~ '^\d{4}-\d{2}$'),
  custo_estimado numeric(10, 2) check (custo_estimado >= 0),
  gasto_real numeric(10, 2) check (gasto_real >= 0),
  categoria text,
  faixa_preco smallint check (faixa_preco between 1 and 4),
  notas text,
  tags text[] not null default '{}',
  links text[] not null default '{}',
  sugerido_por text check (sugerido_por in ('renan', 'ingrid')),
  capa_foto_id uuid,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  check (data_fim is null or data_inicio is null or data_fim >= data_inicio),
  check ((longitude is null) = (latitude is null))
);

create index itens_status_idx on public.itens (status);
create index itens_data_idx on public.itens (data_inicio);

-- ---------------------------------------------------------------------------
-- Opinião de cada um: nota (rolês) e texto ("Diário" / "O que achamos")
-- ---------------------------------------------------------------------------
create table public.opinioes (
  item_id uuid not null references public.itens (id) on delete cascade,
  pessoa text not null check (pessoa in ('renan', 'ingrid')),
  nota numeric(2, 1) check (nota between 0 and 5),
  texto text,
  atualizado_em timestamptz not null default now(),
  primary key (item_id, pessoa)
);

-- ---------------------------------------------------------------------------
-- Fotos (arquivo no Storage, bucket "fotos"; aqui só os dados)
-- ---------------------------------------------------------------------------
create table public.fotos (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.itens (id) on delete cascade,
  caminho text not null unique,
  largura integer,
  altura integer,
  legenda text,
  ordem integer not null default 0,
  criado_em timestamptz not null default now()
);

create index fotos_item_idx on public.fotos (item_id, ordem);

alter table public.itens
  add constraint itens_capa_fk foreign key (capa_foto_id) references public.fotos (id) on delete set null;

-- ---------------------------------------------------------------------------
-- Checklist da mala (viagens)
-- ---------------------------------------------------------------------------
create table public.mala_itens (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.itens (id) on delete cascade,
  descricao text not null,
  pronto boolean not null default false,
  ordem integer not null default 0
);

create index mala_item_idx on public.mala_itens (item_id, ordem);

-- ---------------------------------------------------------------------------
-- "atualizado_em" sempre em dia
-- ---------------------------------------------------------------------------
create function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

create trigger itens_atualizado before update on public.itens
  for each row execute function public.tocar_atualizado_em();
create trigger opinioes_atualizado before update on public.opinioes
  for each row execute function public.tocar_atualizado_em();

-- ---------------------------------------------------------------------------
-- Regras de acesso (RLS): tudo só para os membros
-- ---------------------------------------------------------------------------
alter table public.membros enable row level security;
alter table public.itens enable row level security;
alter table public.opinioes enable row level security;
alter table public.fotos enable row level security;
alter table public.mala_itens enable row level security;

create policy "membros veem o casal" on public.membros
  for select to authenticated using (public.eh_membro());

create policy "membros usam itens" on public.itens
  for all to authenticated using (public.eh_membro()) with check (public.eh_membro());

create policy "membros usam fotos" on public.fotos
  for all to authenticated using (public.eh_membro()) with check (public.eh_membro());

create policy "membros usam a mala" on public.mala_itens
  for all to authenticated using (public.eh_membro()) with check (public.eh_membro());

-- Cada um lê as duas opiniões, mas só escreve a sua
create policy "membros leem opinioes" on public.opinioes
  for select to authenticated using (public.eh_membro());
create policy "cada um escreve a sua opiniao" on public.opinioes
  for insert to authenticated with check (pessoa = public.pessoa_atual());
create policy "cada um edita a sua opiniao" on public.opinioes
  for update to authenticated using (pessoa = public.pessoa_atual()) with check (pessoa = public.pessoa_atual());
create policy "cada um apaga a sua opiniao" on public.opinioes
  for delete to authenticated using (pessoa = public.pessoa_atual());

grant select on public.membros to authenticated;
grant select, insert, update, delete on public.itens, public.opinioes, public.fotos, public.mala_itens to authenticated;
revoke all on public.membros, public.itens, public.opinioes, public.fotos, public.mala_itens from anon;
revoke execute on function public.eh_membro(), public.pessoa_atual() from anon, public;
grant execute on function public.eh_membro(), public.pessoa_atual() to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: bucket privado "fotos"
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "membros veem fotos" on storage.objects
  for select to authenticated using (bucket_id = 'fotos' and public.eh_membro());
create policy "membros enviam fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'fotos' and public.eh_membro());
create policy "membros apagam fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'fotos' and public.eh_membro());
