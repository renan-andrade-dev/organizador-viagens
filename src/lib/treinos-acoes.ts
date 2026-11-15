"use server";

import { hojeSP } from "./datas";
import { membroAtual } from "./membro";
import { criarClienteServidor } from "./supabase/servidor";
import type { QuemTreinou } from "./treinos";

type Resultado = { erro?: string; ok?: boolean };

const QUEM: QuemTreinou[] = ["os_dois", "renan", "ingrid"];

/** Registra um treino que já aconteceu. O primeiro treino marca o esporte como feito ("Já fizemos"). */
export async function treinoRegistrar(itemId: string, fd: FormData): Promise<Resultado> {
  await membroAtual();
  const data = String(fd.get("data") ?? "");
  const quem = String(fd.get("quem") ?? "") as QuemTreinou;
  const medida = String(fd.get("medida") ?? "").trim().slice(0, 60) || null;
  const observacao = String(fd.get("observacao") ?? "").trim().slice(0, 300) || null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return { erro: "Escolha o dia do treino." };
  if (data > hojeSP()) return { erro: "Aqui só entra treino que já aconteceu." };
  if (!QUEM.includes(quem)) return { erro: "Escolha quem treinou." };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("treinos").insert({ item_id: itemId, data, quem, medida, observacao });
  if (error) return { erro: "Não deu para salvar agora. Tente de novo em instantes." };

  await supabase.from("itens").update({ status: "feito" }).eq("id", itemId).neq("status", "feito");
  return { ok: true };
}

export async function treinoRemover(id: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("treinos").delete().eq("id", id);
  return error ? { erro: "Não deu para apagar agora. Tente de novo em instantes." } : { ok: true };
}
