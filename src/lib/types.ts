export type ItemTipo = "viagem" | "role" | "evento";

export type ItemStatus = "quero_ir" | "planejado" | "feito" | "descartado";

export type Capa = "ilhabela" | "pinacoteca" | "mirante" | "jericoacoara" | "casa-do-porco" | "florianopolis" | "rio";

export interface Item {
  id: string;
  tipo: ItemTipo;
  titulo: string;
  status: ItemStatus;
  /** Ex.: "litoral norte", "Luz", "Bela Vista" */
  local: string;
  /** Data exata (AAAA-MM-DD) */
  dataInicio?: string;
  dataFim?: string;
  /** Quando só se sabe o mês (AAAA-MM) */
  mesEstimado?: string;
  custoEstimado?: number;
  capa: Capa;
  /** Só viagens */
  mala?: { total: number; prontos: number };
}
