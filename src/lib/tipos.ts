import type { ItemStatus, ItemTipo } from "./types";

/** Nome de cada tipo de item, como aparece no site */
export const nomeTipo: Record<ItemTipo, string> = { viagem: "Viagem", role: "Rolê", evento: "Evento", esporte: "Esporte" };

export const nomeTipoPlural: Record<ItemTipo, string> = {
  viagem: "Viagens",
  role: "Rolês",
  evento: "Eventos",
  esporte: "Esportes",
};

export const ordemTipos: ItemTipo[] = ["viagem", "role", "evento", "esporte"];

/** Rótulo curto de cada status (o valor no banco continua o mesmo) */
export const nomeStatus: Record<ItemStatus, string> = {
  quero_ir: "Quero ir",
  planejado: "Planejado",
  feito: "Feito",
  descartado: "Deixamos pra lá",
};

/**
 * Classes de cor de cada tipo (pastel no claro, tons apagados no escuro; tokens em globals.css).
 * Escritas por extenso para o Tailwind encontrá-las.
 */
export const corTipo: Record<ItemTipo, { fundo: string; texto: string; anel: string; borda: string }> = {
  viagem: { fundo: "bg-tipo-viagem", texto: "text-on-tipo-viagem", anel: "ring-anel-viagem", borda: "border-borda-viagem" },
  role: { fundo: "bg-tipo-role", texto: "text-on-tipo-role", anel: "ring-anel-role", borda: "border-borda-role" },
  evento: { fundo: "bg-tipo-evento", texto: "text-on-tipo-evento", anel: "ring-anel-evento", borda: "border-borda-evento" },
  esporte: { fundo: "bg-tipo-esporte", texto: "text-on-tipo-esporte", anel: "ring-anel-esporte", borda: "border-borda-esporte" },
};
