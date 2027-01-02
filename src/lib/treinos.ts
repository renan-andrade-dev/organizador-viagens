// Registro de treinos dos esportes. Regra do casal: o site guarda o que aconteceu e nunca cobra
// o que não aconteceu (sem agenda, meta, sequência de dias ou "treino pendente").

export type QuemTreinou = "os_dois" | "renan" | "ingrid";

export type Treino = {
  id: string;
  data: string;
  quem: QuemTreinou;
  /** Duração em minutos */
  duracaoMin?: number;
  distanciaKm?: number;
  observacao?: string;
};

/** Modalidades em que distância não faz sentido: o registro pede só o tempo */
const SEM_DISTANCIA =
  /^(tênis|academia|dança|yoga|ioga)$|tenis|beach|v[ôo]lei|futebol|futsal|basquete|handebol|pilates|boxe|muay|jiu|jud[ôo]|karat|luta|muscula|funcional|crossfit|escalada|gin[áa]stica/i;
export const temDistancia = (modalidade?: string) => !modalidade || !SEM_DISTANCIA.test(modalidade);

/** 90 → "1h30"; 60 → "1h"; 45 → "45 min" */
export function duracao(minutos: number) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

/** 5 → "5 km"; 7.5 → "7,5 km" */
export const distancia = (km: number) => `${km.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} km`;

export const nomeQuem: Record<QuemTreinou, string> = { os_dois: "Os dois", renan: "Renan", ingrid: "Ingrid" };
