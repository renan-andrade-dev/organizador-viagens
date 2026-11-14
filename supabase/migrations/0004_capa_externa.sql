-- Foto do lugar (Wikipedia) como capa de quem ainda não tem foto própria.
-- Guarda só o endereço da imagem (hospedada na Wikimedia) e a página de origem, para o crédito.
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.

alter table public.itens
  add column capa_externa text check (capa_externa ~ '^https://upload\.wikimedia\.org/'),
  add column capa_externa_credito text;
