"use server";

import { redirect } from "next/navigation";
import { hojeSP } from "./datas";
import { caminhoMiniatura } from "./fotos";
import { membroAtual } from "./membro";
import { fotoParaItem } from "./wikipedia";
import { criarClienteServidor } from "./supabase/servidor";
import type { ItemStatus, ItemTipo } from "./types";

export type EstadoFormulario = { erro?: string; ok?: boolean };

const TIPOS: ItemTipo[] = ["viagem", "role", "evento", "esporte"];
const STATUS: ItemStatus[] = ["quero_ir", "planejado", "feito", "descartado"];

function texto(fd: FormData, nome: string) {
  return String(fd.get(nome) ?? "").trim();
}

/** "2.400", "2400,50", "1.234,56" → número; vazio → null */
function valor(entrada: string): number | null | "invalido" {
  if (!entrada) return null;
  let s = entrada.replace(/[R$\s]/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n < 100_000_000 ? Math.round(n * 100) / 100 : "invalido";
}

/** Aceita "instagram.com/bar" e completa com https:// */
function link(entrada: string): string | null | "invalido" {
  if (!entrada) return null;
  const comProtocolo = /^https?:\/\//i.test(entrada) ? entrada : `https://${entrada}`;
  try {
    const u = new URL(comProtocolo);
    return u.hostname.includes(".") ? u.toString() : "invalido";
  } catch {
    return "invalido";
  }
}

/** Lê e confere o formulário; devolve a linha pronta para o banco ou a mensagem de erro */
function lerFormulario(fd: FormData) {
  const tipo = texto(fd, "tipo") as ItemTipo;
  const status = texto(fd, "status") as ItemStatus;
  const titulo = texto(fd, "titulo");
  if (!TIPOS.includes(tipo)) return { erro: "Escolha se é viagem, rolê ou evento." };
  if (!titulo) return { erro: "Dê um nome para o item." };
  if (titulo.length > 120) return { erro: "O nome ficou longo demais (máximo de 120 letras)." };
  if (!STATUS.includes(status)) return { erro: "Escolha o status." };

  // Lugar: escolhido na busca (com posição no mapa) ou só escrito à mão
  const pais = texto(fd, "pais") || "BR";
  const uf = texto(fd, "uf") || null;
  const longitude = fd.get("longitude") ? Number(fd.get("longitude")) : null;
  const latitude = fd.get("latitude") ? Number(fd.get("latitude")) : null;
  if (!/^[A-Z]{2}$/.test(pais) || (uf && !/^[A-Z]{2}$/.test(uf))) return { erro: "Não entendi o lugar escolhido. Busque de novo." };
  if ((longitude === null) !== (latitude === null) || Number.isNaN(longitude) || Number.isNaN(latitude)) {
    return { erro: "Não entendi o lugar escolhido. Busque de novo." };
  }

  // Quando: data certa, só o mês, ou ainda não se sabe
  const quando = texto(fd, "quando");
  let dataInicio: string | null = null;
  let dataFim: string | null = null;
  let mesEstimado: string | null = null;
  if (quando === "data") {
    dataInicio = texto(fd, "data_inicio") || null;
    dataFim = tipo === "viagem" ? texto(fd, "data_fim") || null : null;
    if (!dataInicio) return { erro: tipo === "viagem" ? "Coloque a data de ida." : "Coloque a data." };
    if (dataFim && dataFim < dataInicio) return { erro: "A volta está antes da ida." };
    if (status === "feito" && dataInicio > hojeSP()) return { erro: "Se já aconteceu, a data não pode ser no futuro." };
  } else if (quando === "mes") {
    mesEstimado = texto(fd, "mes_estimado") || null;
    if (!mesEstimado || !/^\d{4}-\d{2}$/.test(mesEstimado)) return { erro: "Escolha o mês." };
    if (status === "feito" && mesEstimado > hojeSP().slice(0, 7)) return { erro: "Se já aconteceu, o mês não pode ser no futuro." };
  }

  const custo = valor(texto(fd, "custo_estimado"));
  if (custo === "invalido") return { erro: "O valor precisa ser um número, como 250 ou 1.200,50." };
  // Só mexe no gasto se o campo estava na tela: senão, editar uma viagem planejada apagaria o gasto do orçamento
  const gasto = fd.has("gasto_real") ? valor(texto(fd, "gasto_real")) : undefined;
  if (gasto === "invalido") return { erro: "O gasto precisa ser um número, como 250 ou 1.200,50." };

  const url = link(texto(fd, "link"));
  if (url === "invalido") return { erro: "O link não parece um endereço de site." };

  return {
    linha: {
      tipo,
      titulo,
      status,
      local: texto(fd, "local").slice(0, 120),
      pais,
      uf: pais === "BR" ? uf : null,
      longitude,
      latitude,
      data_inicio: dataInicio,
      data_fim: dataFim,
      mes_estimado: mesEstimado,
      custo_estimado: custo,
      ...(gasto !== undefined && { gasto_real: gasto }),
      categoria: tipo === "role" ? texto(fd, "categoria") || null : tipo === "esporte" ? modalidade(fd) : null,
      notas: texto(fd, "notas") || null,
      links: url ? [url] : [],
    },
  };
}

/** Modalidade do esporte; em "Outro", vale o que a pessoa escreveu (se escreveu) */
function modalidade(fd: FormData) {
  const escolhida = texto(fd, "categoria");
  const outra = escolhida === "Outro" ? texto(fd, "modalidade_outra").slice(0, 40).trim() : "";
  return outra ? outra[0].toUpperCase() + outra.slice(1) : escolhida || null;
}

export async function criarItem(_anterior: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const membro = await membroAtual();
  const lido = lerFormulario(fd);
  if (!lido.linha) return { erro: lido.erro };

  // O item já nasce com uma foto da Wikipedia (lugar, artista ou modalidade), só quando há certeza
  const foto = await fotoParaItem(lido.linha);

  const supabase = await criarClienteServidor();
  const linha = { ...lido.linha, sugerido_por: membro.pessoa };
  const inserir = (extra: object) => supabase.from("itens").insert({ ...linha, ...extra }).select("id").single();

  let { data, error } = await inserir(foto ? { capa_externa: foto.url, capa_externa_credito: foto.credito ?? null } : {});
  // A foto do lugar é um enfeite: se o banco recusar o endereço dela, o item é salvo sem foto
  if (error && foto) ({ data, error } = await inserir({}));
  if (error || !data) return { erro: "Não deu para salvar agora. Tente de novo em instantes." };

  redirect(`/item/${data.id}`);
}

export async function atualizarItem(id: string, _anterior: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  await membroAtual();
  const lido = lerFormulario(fd);
  if (!lido.linha) return { erro: lido.erro };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("itens").update(lido.linha).eq("id", id);
  if (error) return { erro: "Não deu para salvar agora. Tente de novo em instantes." };

  redirect(`/item/${id}`);
}

export async function excluirItem(id: string): Promise<EstadoFormulario> {
  await membroAtual();
  const supabase = await criarClienteServidor();

  // Os arquivos das fotos não somem sozinhos com o item: apaga do Storage antes
  const { data: fotos } = await supabase.from("fotos").select("caminho").eq("item_id", id);
  if (fotos?.length) {
    const { error: erroFotos } = await supabase.storage
      .from("fotos")
      .remove(fotos.flatMap((f) => [f.caminho, caminhoMiniatura(f.caminho)]));
    if (erroFotos) return { erro: "Não deu para apagar as fotos do item. Tente de novo em instantes." };
  }

  const { error } = await supabase.from("itens").delete().eq("id", id);
  if (error) return { erro: "Não deu para excluir agora. Tente de novo em instantes." };
  redirect("/");
}

// ---------------------------------------------------------------------------
// Status e opiniões (botões do detalhe do item)
// ---------------------------------------------------------------------------

/**
 * Muda o status pelo botão do detalhe. "Planejar" pode trazer a data; "Marcar como feito" traz quando
 * foram e quanto gastaram (tudo opcional).
 */
export async function mudarStatus(id: string, status: ItemStatus, _anterior: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  await membroAtual();
  if (!STATUS.includes(status)) return { erro: "Status desconhecido." };

  const mudancas: Record<string, unknown> = { status };

  const dataInicio = texto(fd, "data_inicio");
  const dataFim = texto(fd, "data_fim");
  if (dataInicio) {
    if (dataFim && dataFim < dataInicio) return { erro: "A volta está antes da ida." };
    if (status === "feito" && dataInicio > hojeSP()) return { erro: "Se já aconteceu, a data não pode ser no futuro." };
    Object.assign(mudancas, { data_inicio: dataInicio, data_fim: dataFim || null, mes_estimado: null });
  } else if (fd.has("data_inicio")) {
    // Data deixada em branco na janela: vale o branco, não a data antiga
    Object.assign(mudancas, { data_inicio: null, data_fim: null });
  }

  if (status === "feito" && fd.has("gasto_real")) {
    const gasto = valor(texto(fd, "gasto_real"));
    if (gasto === "invalido") return { erro: "O gasto precisa ser um número, como 250 ou 1.200,50." };
    mudancas.gasto_real = gasto;
  }

  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("itens").update(mudancas).eq("id", id);
  if (error) return { erro: "Não deu para salvar agora. Tente de novo em instantes." };
  // Feito antes do mês que estava previsto: o mês futuro não vale mais
  if (status === "feito") await supabase.from("itens").update({ mes_estimado: null }).eq("id", id).gt("mes_estimado", hojeSP().slice(0, 7));
  return { ok: true };
}

/** A opinião de quem está logado: nota (rolês, 0 a 5) e texto. Cada um só mexe na sua (regra do banco). */
export async function salvarOpiniao(itemId: string, _anterior: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const membro = await membroAtual();
  const textoLivre = texto(fd, "texto").slice(0, 5000) || null;
  const notaTexto = texto(fd, "nota");
  const nota = notaTexto ? Number(notaTexto) : null;
  if (nota !== null && (!Number.isFinite(nota) || nota < 0 || nota > 5 || (nota * 2) % 1 !== 0)) {
    return { erro: "A nota vai de 0 a 5, de meio em meio ponto." };
  }

  const supabase = await criarClienteServidor();
  const { error } =
    nota === null && textoLivre === null
      ? await supabase.from("opinioes").delete().eq("item_id", itemId).eq("pessoa", membro.pessoa)
      : await supabase
          .from("opinioes")
          .upsert({ item_id: itemId, pessoa: membro.pessoa, nota, texto: textoLivre }, { onConflict: "item_id,pessoa" });
  if (error) return { erro: "Não deu para salvar agora. Tente de novo em instantes." };
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Busca de lugares, grátis e sem chave (dados do OpenStreetMap). Uso leve: uma busca por clique.
// - Viagens: Nominatim, melhor para cidades, regiões e países.
// - Rolês e eventos: Photon, melhor para restaurantes e bares, com preferência por São Paulo.
// Se um não acha nada (ou cai), tenta o outro.
// ---------------------------------------------------------------------------

export type Lugar = {
  id: string;
  titulo: string;
  detalhe: string;
  /** Sugestão para o campo "local" (ex.: "Ilhabela, SP", "Pinheiros") */
  local: string;
  pais: string;
  uf?: string;
  coordenadas: [number, number];
};

const CABECALHOS = { "User-Agent": "organizador-viagens/1.0 (https://github.com/renan-andrade-dev/organizador-viagens)" };

const UFS: Record<string, string> = {
  acre: "AC", alagoas: "AL", amapa: "AP", amazonas: "AM", bahia: "BA", ceara: "CE", "distrito federal": "DF",
  "espirito santo": "ES", goias: "GO", maranhao: "MA", "mato grosso": "MT", "mato grosso do sul": "MS",
  "minas gerais": "MG", para: "PA", paraiba: "PB", parana: "PR", pernambuco: "PE", piaui: "PI",
  "rio de janeiro": "RJ", "rio grande do norte": "RN", "rio grande do sul": "RS", rondonia: "RO", roraima: "RR",
  "santa catarina": "SC", "sao paulo": "SP", sergipe: "SE", tocantins: "TO",
};

const semAcento = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const arredondar = (n: number) => Math.round(n * 1e5) / 1e5;

/** Monta o "local" que aparece no site a partir das partes do endereço */
function sugerirLocal(tipo: ItemTipo, p: { titulo: string; bairro?: string; cidade?: string; uf?: string; pais: string; nomePais?: string }) {
  if (tipo === "viagem") {
    const base = p.cidade || p.titulo;
    if (p.pais !== "BR") return `${base}, ${p.nomePais ?? p.pais}`;
    return p.uf ? `${base}, ${p.uf}` : base;
  }
  if (p.bairro) return p.cidade && semAcento(p.cidade) !== "sao paulo" ? `${p.bairro}, ${p.cidade}` : p.bairro;
  return p.cidade || p.titulo;
}

type ResultadoNominatim = { place_id: number; lat: string; lon: string; name?: string; display_name: string; address?: Record<string, string> };

async function nominatim(q: string, tipo: ItemTipo): Promise<Lugar[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({ q, format: "jsonv2", addressdetails: "1", limit: "6", "accept-language": "pt-BR" }).toString();
  const r = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(String(r.status));

  return ((await r.json()) as ResultadoNominatim[]).map((res) => {
    const a = res.address ?? {};
    const pais = (a.country_code ?? "br").toUpperCase();
    const uf = pais === "BR" ? a["ISO3166-2-lvl4"]?.split("-")[1] : undefined;
    const partes = res.display_name.split(", ");
    const titulo = res.name || partes[0];
    return {
      id: `n${res.place_id}`,
      titulo,
      // Sem CEP nem as "regiões" administrativas que o OpenStreetMap lista
      detalhe: partes.slice(1).filter((p) => !/^\d|^Região|^Microrregião|^Mesorregião/.test(p)).slice(0, 3).join(", "),
      local: sugerirLocal(tipo, {
        titulo,
        bairro: a.suburb || a.neighbourhood || a.quarter || a.city_district,
        cidade: a.city || a.town || a.village || a.municipality,
        uf,
        pais,
        nomePais: a.country,
      }),
      pais,
      uf,
      coordenadas: [arredondar(Number(res.lon)), arredondar(Number(res.lat))],
    };
  });
}

type ResultadoPhoton = {
  geometry: { coordinates: [number, number] };
  properties: { osm_id: number; name?: string; street?: string; district?: string; locality?: string; city?: string; state?: string; country?: string; countrycode?: string };
};

async function photon(q: string, tipo: ItemTipo): Promise<Lugar[]> {
  const url = new URL("https://photon.komoot.io/api/");
  url.search = new URLSearchParams({ q, limit: "6", lat: "-23.55", lon: "-46.63", location_bias_scale: "0.3" }).toString();
  const r = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(String(r.status));

  return ((await r.json()) as { features: ResultadoPhoton[] }).features
    .filter((f) => f.properties.name)
    .map((f) => {
      const p = f.properties;
      const pais = (p.countrycode ?? "BR").toUpperCase();
      const uf = pais === "BR" && p.state ? UFS[semAcento(p.state)] : undefined;
      const bairro = p.district || p.locality;
      const cidade = p.city && semAcento(p.city) === "sao paulo" ? "São Paulo" : p.city;
      return {
        id: `p${p.osm_id}`,
        titulo: p.name!,
        detalhe: [p.street, bairro, cidade, uf ?? p.country].filter(Boolean).join(", "),
        local: sugerirLocal(tipo, { titulo: p.name!, bairro, cidade, uf, pais, nomePais: p.country }),
        pais,
        uf,
        coordenadas: [arredondar(f.geometry.coordinates[0]), arredondar(f.geometry.coordinates[1])],
      };
    });
}

export async function buscarLugares(busca: string, tipo: ItemTipo): Promise<{ lugares?: Lugar[]; erro?: string }> {
  await membroAtual();
  const q = busca.trim().slice(0, 150);
  if (q.length < 2) return { erro: "Escreva o nome do lugar." };

  const [principal, reserva] = tipo === "viagem" ? [nominatim, photon] : [photon, nominatim];
  let lugares: Lugar[] = [];
  for (const buscar of [principal, reserva]) {
    try {
      lugares = await buscar(q, tipo);
    } catch {
      lugares = [];
    }
    if (lugares.length) break;
  }

  // O OpenStreetMap às vezes repete o mesmo lugar (ex.: a cidade e o município)
  const vistos = new Set<string>();
  lugares = lugares.filter((l) => {
    const chave = `${l.titulo}|${l.detalhe}`;
    return vistos.has(chave) ? false : (vistos.add(chave), true);
  });

  return { lugares: lugares.slice(0, 5) };
}
