"use server";

import { membroAtual } from "./membro";
import { criarClienteServidor } from "./supabase/servidor";
import { categoriasOrcamento, malaBasica, type CategoriaOrcamento } from "./viagem";

type Resultado = { erro?: string; ok?: boolean };

const FALHA: Resultado = { erro: "Não deu para salvar agora. Tente de novo em instantes." };

// ---------------------------------------------------------------------------
// Mala
// ---------------------------------------------------------------------------

export async function malaAdicionar(itemId: string, descricoes: string[]): Promise<Resultado> {
  await membroAtual();
  const novas = descricoes.map((d) => d.trim().slice(0, 80)).filter(Boolean).slice(0, 40);
  if (!novas.length) return { erro: "Escreva o que vai na mala." };

  const supabase = await criarClienteServidor();
  const { data: atuais } = await supabase.from("mala_itens").select("descricao, ordem").eq("item_id", itemId);
  const jaTem = new Set((atuais ?? []).map((a) => a.descricao.toLowerCase()));
  let ordem = Math.max(0, ...(atuais ?? []).map((a) => a.ordem));
  const linhas = novas
    .filter((d) => !jaTem.has(d.toLowerCase()))
    .map((descricao) => ({ item_id: itemId, descricao, ordem: ++ordem }));
  if (!linhas.length) return { ok: true };

  const { error } = await supabase.from("mala_itens").insert(linhas);
  return error ? FALHA : { ok: true };
}

export async function malaBasicaAdicionar(itemId: string): Promise<Resultado> {
  return malaAdicionar(itemId, malaBasica);
}

export async function malaMarcar(id: string, pronto: boolean): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("mala_itens").update({ pronto }).eq("id", id);
  return error ? FALHA : { ok: true };
}

export async function malaRemover(id: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("mala_itens").delete().eq("id", id);
  return error ? FALHA : { ok: true };
}

// ---------------------------------------------------------------------------
// Roteiro
// ---------------------------------------------------------------------------

export async function roteiroAdicionar(itemId: string, dia: number, descricao: string, hora: string): Promise<Resultado> {
  await membroAtual();
  const texto = descricao.trim().slice(0, 300);
  if (!texto) return { erro: "Escreva o que vão fazer." };
  if (!Number.isInteger(dia) || dia < 1 || dia > 60) return { erro: "Dia inválido." };
  if (hora && !/^\d{2}:\d{2}$/.test(hora)) return { erro: "Horário inválido." };

  const supabase = await criarClienteServidor();
  const { data: doDia } = await supabase.from("roteiro").select("ordem").eq("item_id", itemId).eq("dia", dia);
  const ordem = Math.max(0, ...(doDia ?? []).map((r) => r.ordem)) + 1;
  const { error } = await supabase.from("roteiro").insert({ item_id: itemId, dia, descricao: texto, hora: hora || null, ordem });
  return error ? FALHA : { ok: true };
}

export async function roteiroRemover(id: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("roteiro").delete().eq("id", id);
  return error ? FALHA : { ok: true };
}

// ---------------------------------------------------------------------------
// Orçamento
// ---------------------------------------------------------------------------

/** "2.400", "2400,50" → número; vazio → null */
function valor(entrada: string): number | null | "invalido" {
  let s = entrada.trim().replace(/[R$\s]/g, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n < 100_000_000 ? Math.round(n * 100) / 100 : "invalido";
}

/**
 * Salva o orçamento por categoria e atualiza os totais do item (orçamento e gasto real), que são os
 * números que aparecem no resto do site.
 */
export async function orcamentoSalvar(itemId: string, fd: FormData): Promise<Resultado> {
  await membroAtual();
  const linhas: { item_id: string; categoria: CategoriaOrcamento; previsto: number | null; gasto: number | null }[] = [];
  for (const { id, nome } of categoriasOrcamento) {
    const previsto = valor(String(fd.get(`previsto_${id}`) ?? ""));
    const gasto = valor(String(fd.get(`gasto_${id}`) ?? ""));
    if (previsto === "invalido" || gasto === "invalido") return { erro: `Em ${nome}, use só números, como 250 ou 1.200,50.` };
    linhas.push({ item_id: itemId, categoria: id, previsto, gasto });
  }

  const supabase = await criarClienteServidor();
  const { data: antes, error: erroAntes } = await supabase.from("orcamento").select("previsto, gasto").eq("item_id", itemId);
  if (erroAntes) return FALHA;
  const preenchidas = linhas.filter((l) => l.previsto !== null || l.gasto !== null);
  const vazias = linhas.filter((l) => l.previsto === null && l.gasto === null).map((l) => l.categoria);

  if (preenchidas.length) {
    const { error } = await supabase.from("orcamento").upsert(preenchidas, { onConflict: "item_id,categoria" });
    if (error) return FALHA;
  }
  if (vazias.length) {
    const { error } = await supabase.from("orcamento").delete().eq("item_id", itemId).in("categoria", vazias);
    if (error) return FALHA;
  }

  // Totais no item: só mexe no que foi detalhado aqui (categorias vazias não apagam o total digitado à mão;
  // mas se o total vinha daqui e tudo foi limpo, ele sai junto)
  const soma = (campo: "previsto" | "gasto") => {
    const valores = preenchidas.map((l) => l[campo]).filter((v): v is number => v !== null);
    return valores.length ? Math.round(valores.reduce((a, b) => a + b, 0) * 100) / 100 : antes?.some((l) => l[campo] !== null) ? null : undefined;
  };
  const totais = { custo_estimado: soma("previsto"), gasto_real: soma("gasto") };
  if (totais.custo_estimado !== undefined || totais.gasto_real !== undefined) {
    const { error } = await supabase.from("itens").update(totais).eq("id", itemId);
    if (error) return FALHA;
  }
  return { ok: true };
}
