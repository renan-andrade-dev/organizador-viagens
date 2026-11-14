import "server-only";
import { connection } from "next/server";
import { urlFoto, type Foto } from "./fotos";
import type { Item, ItemStatus, ItemTipo, Pessoa } from "./types";
import { criarClienteServidor } from "./supabase/servidor";

// Leitura dos itens no Supabase. Quem garante que só o casal lê são as regras do banco (RLS).

// "fotos!fotos_item_id_fkey": há duas ligações entre itens e fotos (fotos do item e a foto de capa); aqui são as fotos do item
const CAMPOS = "*, opinioes(pessoa, nota, texto), mala_itens(pronto), fotos!fotos_item_id_fkey(count), capa:fotos!itens_capa_fk(caminho)";
// No detalhe vêm também as fotos em si
const CAMPOS_DETALHE = `${CAMPOS}, galeria:fotos!fotos_item_id_fkey(id, caminho, largura, altura, ordem, criado_em)`;

type Linha = {
  id: string;
  tipo: ItemTipo;
  titulo: string;
  status: ItemStatus;
  local: string;
  pais: string;
  uf: string | null;
  longitude: number | null;
  latitude: number | null;
  data_inicio: string | null;
  data_fim: string | null;
  mes_estimado: string | null;
  custo_estimado: number | null;
  gasto_real: number | null;
  categoria: string | null;
  faixa_preco: number | null;
  notas: string | null;
  links: string[];
  sugerido_por: Pessoa | null;
  opinioes: { pessoa: Pessoa; nota: number | null; texto: string | null }[];
  mala_itens: { pronto: boolean }[];
  fotos: { count: number }[];
  capa_foto_id: string | null;
  capa: { caminho: string } | null;
  capa_externa: string | null;
  capa_externa_credito: string | null;
  galeria?: { id: string; caminho: string; largura: number | null; altura: number | null; ordem: number; criado_em: string }[];
};

const opcional = <T,>(v: T | null) => v ?? undefined;

function paraItem(l: Linha): Item {
  const avaliacoes: Item["avaliacoes"] = {};
  const impressoes: Item["impressoes"] = {};
  for (const o of l.opinioes) {
    if (o.nota !== null) avaliacoes[o.pessoa] = Number(o.nota);
    if (o.texto) impressoes[o.pessoa] = o.texto;
  }

  return {
    id: l.id,
    tipo: l.tipo,
    titulo: l.titulo,
    status: l.status,
    local: l.local,
    pais: l.pais,
    uf: opcional(l.uf),
    coordenadas: l.longitude !== null && l.latitude !== null ? [l.longitude, l.latitude] : undefined,
    dataInicio: opcional(l.data_inicio),
    dataFim: opcional(l.data_fim),
    mesEstimado: opcional(l.mes_estimado),
    custoEstimado: l.custo_estimado !== null ? Number(l.custo_estimado) : undefined,
    gastoReal: l.gasto_real !== null ? Number(l.gasto_real) : undefined,
    categoria: opcional(l.categoria),
    faixaPreco: opcional(l.faixa_preco) as Item["faixaPreco"],
    notas: opcional(l.notas),
    links: l.links,
    sugeridoPor: opcional(l.sugerido_por),
    totalFotos: l.fotos[0]?.count ?? 0,
    // Foto do casal tem prioridade; sem ela, vale a foto do lugar
    capaUrl: l.capa ? urlFoto(l.capa.caminho, true) : opcional(l.capa_externa),
    capaGrandeUrl: l.capa ? urlFoto(l.capa.caminho) : opcional(l.capa_externa),
    capaFotoId: opcional(l.capa_foto_id),
    capaExterna: l.capa_externa ? { url: l.capa_externa, credito: opcional(l.capa_externa_credito) } : undefined,
    fotos: l.galeria
      ?.sort((a, b) => a.ordem - b.ordem || a.criado_em.localeCompare(b.criado_em))
      .map((f) => ({
        id: f.id,
        url: urlFoto(f.caminho),
        miniatura: urlFoto(f.caminho, true),
        largura: opcional(f.largura),
        altura: opcional(f.altura),
      })),
    avaliacoes: Object.keys(avaliacoes).length ? avaliacoes : undefined,
    impressoes: Object.keys(impressoes).length ? impressoes : undefined,
    mala: l.mala_itens.length
      ? { total: l.mala_itens.length, prontos: l.mala_itens.filter((m) => m.pronto).length }
      : undefined,
  };
}

export async function listarItens(): Promise<Item[]> {
  // Dados do banco mudam a cada acesso (e o cliente do Supabase consulta o relógio): nunca pré-renderizar
  await connection();
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.from("itens").select(CAMPOS).order("criado_em", { ascending: false });
  if (error) throw new Error(`Não deu para carregar os itens: ${error.message}`);
  return (data as unknown as Linha[]).map(paraItem);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Um item pelo id; undefined se não existir (ou se o id nem tiver o formato certo) */
export async function buscarItem(id: string): Promise<Item | undefined> {
  if (!UUID.test(id)) return undefined;
  await connection();
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.from("itens").select(CAMPOS_DETALHE).eq("id", id).maybeSingle();
  if (error) throw new Error(`Não deu para carregar o item: ${error.message}`);
  return data ? paraItem(data as unknown as Linha) : undefined;
}

export type GrupoDeFotos = { itemId: string; titulo: string; data?: string; fotos: Foto[] };

/** Todas as fotos, agrupadas por item (os itens com data mais recente primeiro) */
export async function listarFotos(): Promise<GrupoDeFotos[]> {
  await connection();
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("fotos")
    .select("id, caminho, largura, altura, ordem, criado_em, item:itens!fotos_item_id_fkey(id, titulo, data_inicio)")
    .order("ordem")
    .order("criado_em");
  if (error) throw new Error(`Não deu para carregar as fotos: ${error.message}`);

  type LinhaFoto = {
    id: string;
    caminho: string;
    largura: number | null;
    altura: number | null;
    item: { id: string; titulo: string; data_inicio: string | null };
  };
  const grupos = new Map<string, GrupoDeFotos>();
  for (const f of data as unknown as LinhaFoto[]) {
    const grupo = grupos.get(f.item.id) ?? { itemId: f.item.id, titulo: f.item.titulo, data: opcional(f.item.data_inicio), fotos: [] };
    grupo.fotos.push({ id: f.id, url: urlFoto(f.caminho), miniatura: urlFoto(f.caminho, true), largura: opcional(f.largura), altura: opcional(f.altura) });
    grupos.set(f.item.id, grupo);
  }
  return [...grupos.values()].sort((a, b) => (b.data ?? "").localeCompare(a.data ?? ""));
}
