import type { Item } from "./types";

export type Visao = "brasil" | "mundo" | "sp";

type Limites = [[number, number], [number, number]];

export const visoes: { id: Visao; label: string; limites: Limites }[] = [
  { id: "brasil", label: "Brasil", limites: [[-74, -33.8], [-34.7, 5.3]] },
  { id: "mundo", label: "Mundo", limites: [[-125, -50], [60, 62]] },
  { id: "sp", label: "São Paulo", limites: [[-53.1, -25.3], [-44.2, -19.8]] },
];

/** Ponto de partida das rotas: a casa do casal, em São Paulo */
export const CASA: [number, number] = [-46.633, -23.55];

/** Sigla ISO → código numérico usado no mapa-múndi (Natural Earth) */
export const codigoPais: Record<string, string> = { BR: "076", AR: "032", PT: "620" };

/** Em qual visão o item aparece por padrão */
export function visaoDoItem(item: Item): Visao {
  if (item.pais !== "BR") return "mundo";
  if (item.uf === "SP") return "sp";
  return "brasil";
}

/** Itens que aparecem em cada visão */
export function itensDaVisao(itens: Item[], visao: Visao): Item[] {
  const comPosicao = itens.filter((i) => i.coordenadas && i.status !== "descartado");
  if (visao === "sp") return comPosicao.filter((i) => i.uf === "SP");
  if (visao === "mundo") return comPosicao.filter((i) => i.tipo === "viagem");
  return comPosicao.filter((i) => i.tipo === "viagem" && i.pais === "BR");
}

/** Curva suave entre dois pontos, para desenhar as rotas pontilhadas */
export function arco(de: [number, number], ate: [number, number], passos = 48): [number, number][] {
  const [x1, y1] = de;
  const [x2, y2] = ate;
  const dx = x2 - x1;
  const dy = y2 - y1;
  // Ponto de controle deslocado para o lado, proporcional à distância
  const cx = (x1 + x2) / 2 - dy * 0.25;
  const cy = (y1 + y2) / 2 + dx * 0.25;
  return Array.from({ length: passos + 1 }, (_, i) => {
    const t = i / passos;
    const a = (1 - t) ** 2;
    const b = 2 * (1 - t) * t;
    const c = t ** 2;
    return [a * x1 + b * cx + c * x2, a * y1 + b * cy + c * y2];
  });
}
