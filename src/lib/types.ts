import type { Foto } from "./fotos";
import type { Treino } from "./treinos";
import type { LinhaOrcamento, MalaItem, RoteiroItem } from "./viagem";

export type ItemTipo = "viagem" | "role" | "evento" | "esporte";

export type ItemStatus = "quero_ir" | "planejado" | "feito" | "descartado";

/** Ilustrações da tela de login (as fotos dos itens entram com o upload) */
export type Capa =
  | "ilhabela"
  | "pinacoteca"
  | "mirante"
  | "jericoacoara"
  | "casa-do-porco"
  | "florianopolis"
  | "rio"
  | "prato"
  | "drinks"
  | "salvador"
  | "ouro-preto"
  | "buenos-aires"
  | "lisboa";

export type Pessoa = "renan" | "ingrid";

export interface Item {
  id: string;
  tipo: ItemTipo;
  titulo: string;
  status: ItemStatus;
  /** Ex.: "litoral norte", "Luz", "Bela Vista" */
  local: string;
  /** País (sigla ISO de 2 letras: "BR", "AR", "PT") */
  pais: string;
  /** Estado, quando no Brasil ("SP", "RJ") */
  uf?: string;
  /** Posição no mapa: [longitude, latitude] */
  coordenadas?: [number, number];
  /** Data exata (AAAA-MM-DD) */
  dataInicio?: string;
  dataFim?: string;
  /** Quando só se sabe o mês (AAAA-MM) */
  mesEstimado?: string;
  custoEstimado?: number;
  /** Capa em miniatura: foto do casal ou, na falta, a foto do lugar (Wikipedia) */
  capaUrl?: string;
  /** A mesma capa em tamanho grande, para o topo do detalhe */
  capaGrandeUrl?: string;
  /** Foto do casal escolhida como capa */
  capaFotoId?: string;
  /** Foto do lugar vinda da Wikipedia (só o endereço; fica como capa enquanto não há foto do casal) */
  capaExterna?: { url: string; credito?: string };
  totalFotos: number;
  /** Fotos do item (só vêm carregadas na tela de detalhe) */
  fotos?: Foto[];
  /** Anotações livres do casal */
  notas?: string;
  /** Rolês: "Restaurante", "Bar", "Parque", "Trilha"... */
  categoria?: string;
  /** Rolês: faixa de preço de 1 a 4 ($ a $$$$) */
  /** Saiu do formulário em 2027-01-01 (repetia o valor); aparece só nos rolês que já tinham */
  faixaPreco?: 1 | 2 | 3 | 4;
  /** Quanto custou de fato, depois de feito */
  gastoReal?: number;
  /** Rolês: nota de cada um, de 0 a 5 */
  avaliacoes?: Partial<Record<Pessoa, number>>;
  /** Texto de cada um: "Diário" nos rolês, "O que achamos" nas viagens */
  impressoes?: Partial<Record<Pessoa, string>>;
  /** Só viagens */
  mala?: { total: number; prontos: number };
  /** Esportes: treinos já feitos, do mais recente ao mais antigo (só na tela de detalhe) */
  treinos?: Treino[];
  /** Planejamento da viagem (só vem carregado na tela de detalhe) */
  malaItens?: MalaItem[];
  roteiro?: RoteiroItem[];
  orcamento?: LinhaOrcamento[];
  /** Instagram, site, ingresso, Google Maps... */
  links: string[];
  sugeridoPor?: Pessoa;
}
