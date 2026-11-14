import { createClient } from "@supabase/supabase-js";
import { connection, type NextRequest } from "next/server";
import { supabaseChave, supabaseUrl } from "@/lib/supabase/config";

/**
 * Keep-alive do Supabase: a Vercel chama esta rota uma vez por dia (vercel.json), e ela faz o banco
 * responder (função `manter_ativo`, que não lê nenhuma tabela). Assim o projeto grátis não pausa
 * quando o casal fica dias sem abrir o site.
 */
export async function GET(request: NextRequest) {
  await connection();

  // Com CRON_SECRET configurado na Vercel, só a própria Vercel consegue chamar
  const segredo = process.env.CRON_SECRET;
  if (segredo && request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const supabase = createClient(supabaseUrl, supabaseChave, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("manter_ativo");
  if (error) {
    console.error("keep-alive falhou:", error.message);
    return Response.json({ ok: false, erro: error.message }, { status: 500 });
  }
  return Response.json({ ok: true, banco: data });
}
