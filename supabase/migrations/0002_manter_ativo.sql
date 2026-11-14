-- Keep-alive: o plano grátis do Supabase pausa o projeto depois de ~7 dias sem uso.
-- Uma rotina diária da Vercel (vercel.json → /api/manter-ativo) chama esta função para o banco nunca ficar parado.
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.
--
-- Não lê nenhuma tabela: só faz o banco responder. Por isso pode ser chamada sem login.

create function public.manter_ativo()
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select now();
$$;

revoke execute on function public.manter_ativo() from public;
grant execute on function public.manter_ativo() to anon, authenticated;
