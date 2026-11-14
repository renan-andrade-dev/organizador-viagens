import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Pessoa } from "./types";
import { criarClienteServidor } from "./supabase/servidor";

export type Membro = { pessoa: Pessoa; nome: string };

/**
 * Quem do casal está logado. Sem sessão, volta para /entrar. Conta logada fora do casal gera erro
 * (redirecionar daria um ciclo, porque o proxy devolve quem está logado de /entrar para a Início).
 */
export async function membroAtual(): Promise<Membro> {
  await connection();
  const supabase = await criarClienteServidor();
  const { data: sessao } = await supabase.auth.getClaims();
  const userId = sessao?.claims?.sub;
  if (!userId) redirect("/entrar");

  const { data } = await supabase.from("membros").select("pessoa, nome").eq("user_id", userId).maybeSingle();
  if (!data) throw new Error("Esta conta não faz parte do casal (tabela membros).");

  return { pessoa: data.pessoa as Pessoa, nome: data.nome };
}
