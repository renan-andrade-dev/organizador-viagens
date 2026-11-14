// Endereço e chave pública do Supabase (ver .env.example). São públicos por desenho:
// quem protege os dados são as regras de acesso (RLS) do banco.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const supabaseChave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

if (!supabaseUrl || !supabaseChave) {
  throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (copie .env.example para .env.local).");
}
