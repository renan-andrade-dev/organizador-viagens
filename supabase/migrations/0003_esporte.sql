-- Novo tipo de item: "esporte" (correr, tênis, natação...), ao lado de viagem, rolê e evento.
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.

alter table public.itens drop constraint itens_tipo_check;
alter table public.itens add constraint itens_tipo_check check (tipo in ('viagem', 'role', 'evento', 'esporte'));
