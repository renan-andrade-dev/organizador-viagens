import type { Item, Pessoa } from "./types";

export const pessoas: { id: Pessoa; nome: string; artigo: "o" | "a"; cor: string }[] = [
  { id: "renan", nome: "Renan", artigo: "o", cor: "bg-dot-viagem" },
  { id: "ingrid", nome: "Ingrid", artigo: "a", cor: "bg-dot-evento" },
];

const pessoa = (id: Pessoa) => pessoas.find((p) => p.id === id)!;

/** "ideia do Renan" / "ideia da Ingrid": quem colocou o item na lista */
export function ideiaDe(id?: Pessoa) {
  return id ? `ideia d${pessoa(id).artigo} ${pessoa(id).nome}` : undefined;
}

/** A pessoa já deixou texto ou nota neste item? */
export function opinou(item: Pick<Item, "impressoes" | "avaliacoes">, id: Pessoa) {
  return Boolean(item.impressoes?.[id]) || item.avaliacoes?.[id] !== undefined;
}

/**
 * Opinião "às cegas": o texto e a nota do outro só aparecem para quem já registrou os seus,
 * para ninguém se deixar levar pela opinião que leu antes (ancoragem).
 */
export function podeVer(item: Pick<Item, "impressoes" | "avaliacoes">, de: Pessoa, eu: Pessoa) {
  return de === eu || opinou(item, eu);
}
