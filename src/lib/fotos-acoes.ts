"use server";

import { CAMINHO_FOTO, caminhoMiniatura } from "./fotos";
import { membroAtual } from "./membro";
import { fotoParaItem, outraFotoDaPagina } from "./wikipedia";
import { criarClienteServidor } from "./supabase/servidor";

type Resultado = { erro?: string; ok?: boolean };

/**
 * Registra no banco uma foto que o navegador acabou de enviar ao Storage. Ela só vira capa sozinha
 * se o item não tem capa nenhuma: quem tem a foto do lugar (Wikipedia) continua com ela, e o casal
 * escolhe uma foto própria como capa se quiser.
 */
export async function registrarFoto(itemId: string, foto: { caminho: string; largura: number; altura: number }): Promise<Resultado> {
  await membroAtual();
  const partes = CAMINHO_FOTO.exec(foto.caminho);
  if (!partes || partes[1] !== itemId) return { erro: "Foto com endereço inesperado." };

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("fotos")
    .insert({ item_id: itemId, caminho: foto.caminho, largura: Math.round(foto.largura), altura: Math.round(foto.altura) })
    .select("id")
    .single();
  if (error) return { erro: "A foto subiu, mas não deu para registrar. Tente de novo." };

  // Sem capa nenhuma (nem foto do casal, nem foto do lugar), a primeira foto assume
  await supabase
    .from("itens")
    .update({ capa_foto_id: data.id })
    .eq("id", itemId)
    .is("capa_foto_id", null)
    .is("capa_externa", null);
  return { ok: true };
}

/**
 * Procura na Wikipedia uma foto para a capa: do lugar (viagem, rolê), de quem se apresenta (evento) ou
 * da modalidade (esporte: uma foto de tênis, e não da cidade onde fica a quadra).
 */
export async function buscarFotoDoLugar(itemId: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { data: item } = await supabase.from("itens").select("tipo, titulo, local, categoria, uf, longitude, latitude").eq("id", itemId).maybeSingle();
  if (!item) return { erro: "Item não encontrado." };

  const foto = await fotoParaItem(item);
  if (!foto) {
    const deQue = item.tipo === "esporte" ? "desse esporte" : item.tipo === "evento" ? "desse evento" : "desse lugar";
    return { erro: `Não achei com certeza uma foto ${deQue}. Dá para enviar uma de vocês.` };
  }

  const { error } = await supabase.from("itens").update({ capa_externa: foto.url, capa_externa_credito: foto.credito ?? null }).eq("id", itemId);
  return error ? { erro: "Não deu para salvar a foto do lugar agora." } : { ok: true };
}

/** Troca a foto da Wikipedia pela próxima da mesma página (rodízio) */
export async function trocarFotoDoLugar(itemId: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { data: item } = await supabase.from("itens").select("tipo, capa_externa, capa_externa_credito").eq("id", itemId).maybeSingle();
  if (!item?.capa_externa || !item.capa_externa_credito) return { erro: "Este item não tem foto da Wikipedia para trocar." };

  const foto = await outraFotoDaPagina(item.capa_externa_credito, item.capa_externa, { soComONome: item.tipo === "evento" });
  if (!foto) return { erro: "A página da Wikipedia não tem outra foto boa. Dá para enviar uma de vocês." };

  const { error } = await supabase.from("itens").update({ capa_externa: foto.url }).eq("id", itemId);
  return error ? { erro: "Não deu para trocar a foto agora." } : { ok: true };
}

export async function removerFotoDoLugar(itemId: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("itens").update({ capa_externa: null, capa_externa_credito: null }).eq("id", itemId);
  return error ? { erro: "Não deu para tirar a foto agora." } : { ok: true };
}

export async function definirCapa(itemId: string, fotoId: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  // Confere que a foto é mesmo deste item
  const { data: foto } = await supabase.from("fotos").select("id").eq("id", fotoId).eq("item_id", itemId).maybeSingle();
  if (!foto) return { erro: "Essa foto não é deste item." };

  const { error } = await supabase.from("itens").update({ capa_foto_id: fotoId }).eq("id", itemId);
  return error ? { erro: "Não deu para trocar a capa agora." } : { ok: true };
}

/** Tira a foto do casal da capa: volta a valer a foto do lugar (ou a capa colorida, se não houver) */
export async function removerCapa(itemId: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("itens").update({ capa_foto_id: null }).eq("id", itemId);
  return error ? { erro: "Não deu para trocar a capa agora." } : { ok: true };
}

export async function excluirFoto(fotoId: string): Promise<Resultado> {
  await membroAtual();
  const supabase = await criarClienteServidor();
  const { data: foto } = await supabase.from("fotos").select("id, item_id, caminho").eq("id", fotoId).maybeSingle();
  if (!foto) return { ok: true };

  const { error: erroArquivo } = await supabase.storage.from("fotos").remove([foto.caminho, caminhoMiniatura(foto.caminho)]);
  if (erroArquivo) return { erro: "Não deu para apagar a foto agora." };

  // Se era a capa, o banco esvazia a capa do item sozinho (on delete set null)
  const { error } = await supabase.from("fotos").delete().eq("id", fotoId);
  if (error) return { erro: "Não deu para apagar a foto agora." };

  // ...e a próxima foto do item, se houver, assume (a não ser que exista a foto do lugar para voltar)
  const { data: proxima } = await supabase
    .from("fotos")
    .select("id")
    .eq("item_id", foto.item_id)
    .order("ordem")
    .order("criado_em")
    .limit(1)
    .maybeSingle();
  if (proxima) {
    await supabase
      .from("itens")
      .update({ capa_foto_id: proxima.id })
      .eq("id", foto.item_id)
      .is("capa_foto_id", null)
      .is("capa_externa", null);
  }

  return { ok: true };
}
