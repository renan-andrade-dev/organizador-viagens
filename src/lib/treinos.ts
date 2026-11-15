// Registro de treinos dos esportes. Regra do casal: o site guarda o que aconteceu e nunca cobra
// o que não aconteceu (sem agenda, meta, sequência de dias ou "treino pendente").

export type QuemTreinou = "os_dois" | "renan" | "ingrid";

export type Treino = { id: string; data: string; quem: QuemTreinou; medida?: string; observacao?: string };

export const nomeQuem: Record<QuemTreinou, string> = { os_dois: "Os dois", renan: "Renan", ingrid: "Ingrid" };
