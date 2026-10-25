const FUSO = "America/Sao_Paulo";
const DIA_MS = 86_400_000;

/** Data de hoje em São Paulo, no formato AAAA-MM-DD */
export function hojeSP(agora = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(agora);
}

/** Dias inteiros entre duas datas AAAA-MM-DD */
export function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(ate) - Date.parse(de)) / DIA_MS);
}

function utc(data: string): Date {
  return new Date(`${data}T12:00:00Z`);
}

/** "Sábado, 24 de outubro" */
export function dataPorExtenso(data: string): string {
  const texto = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(utc(data));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** "nov" */
export function mesCurto(data: string): string {
  return new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" })
    .format(utc(data.length === 7 ? `${data}-01` : data))
    .replace(".", "");
}

/** "16–19 nov" ou "16 nov – 2 dez" */
export function periodo(inicio: string, fim?: string): string {
  const [, , d1] = inicio.split("-");
  if (!fim) return `${Number(d1)} ${mesCurto(inicio)}`;
  const [, , d2] = fim.split("-");
  if (mesCurto(inicio) === mesCurto(fim)) return `${Number(d1)}–${Number(d2)} ${mesCurto(fim)}`;
  return `${Number(d1)} ${mesCurto(inicio)} – ${Number(d2)} ${mesCurto(fim)}`;
}

/** 2400 → "2,4k"; 380 → "380" */
export function valorCurto(valor: number): string {
  if (valor < 1000) return String(valor);
  return `${(valor / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k`;
}

/** 30 → "R$ 30"; 0 → "grátis" */
export function preco(valor?: number): string | undefined {
  if (valor === undefined) return undefined;
  if (valor === 0) return "grátis";
  return `R$ ${valor.toLocaleString("pt-BR")}`;
}
