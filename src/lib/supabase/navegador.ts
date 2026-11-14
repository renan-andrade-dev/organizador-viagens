import { createBrowserClient } from "@supabase/ssr";
import { supabaseChave, supabaseUrl } from "./config";

/** Cliente do Supabase no navegador (usa a sessão de quem está logado). Hoje só para enviar fotos. */
export function criarClienteNavegador() {
  return createBrowserClient(supabaseUrl, supabaseChave);
}
