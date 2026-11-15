// Planejamento das viagens: mala, roteiro dia a dia e orçamento por categoria.

export type MalaItem = { id: string; descricao: string; pronto: boolean };

export type RoteiroItem = { id: string; dia: number; hora?: string; descricao: string };

export const categoriasOrcamento = [
  { id: "transporte", nome: "Transporte" },
  { id: "hospedagem", nome: "Hospedagem" },
  { id: "comida", nome: "Comida" },
  { id: "passeios", nome: "Passeios" },
  { id: "outros", nome: "Outros" },
] as const;

export type CategoriaOrcamento = (typeof categoriasOrcamento)[number]["id"];

export type LinhaOrcamento = { categoria: CategoriaOrcamento; previsto?: number; gasto?: number };

/** Ponto de partida da mala: o que quase toda viagem pede */
export const malaBasica = [
  "Documentos",
  "Carteira e cartões",
  "Celular e carregador",
  "Remédios",
  "Escova e pasta de dente",
  "Protetor solar",
  "Roupas",
  "Roupa de banho",
  "Chinelo",
  "Casaco",
];
