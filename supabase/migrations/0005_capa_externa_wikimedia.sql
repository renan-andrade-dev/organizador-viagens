-- Corrige a regra do endereço da foto do lugar: a Wikipedia entrega as imagens por
-- thumb.wikimedia.org (e não só upload.wikimedia.org, como a regra de 0004 assumia).
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.

alter table public.itens drop constraint itens_capa_externa_check;
alter table public.itens
  add constraint itens_capa_externa_check check (capa_externa ~ '^https://[a-z]+\.wikimedia\.org/');
