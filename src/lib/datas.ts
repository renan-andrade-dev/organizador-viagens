const FUSO = "America/Sao_Paulo";
const DIA_MS = 86_400_000;

/** Data de hoje em São Paulo, no formato AAAA-MM-DD */
export function hojeSP(agora = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(agora);
}

/** Um elemento ao acaso (usar só em páginas renderizadas a cada acesso) */
export function sortear<T>(lista: T[]): T | undefined {
  return lista[Math.floor(Math.random() * lista.length)];
}

/** Dias inteiros entre duas datas AAAA-MM-DD */
export function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(ate) - Date.parse(de)) / DIA_MS);
}

/** "23 / dias pra ir", "1 / dia pra ir", "hoje / é o dia!" */
export function contagemRegressiva(hoje: string, data: string): { valor: string; rotulo: string } {
  const dias = diasEntre(hoje, data);
  if (dias > 1) return { valor: String(dias), rotulo: "dias pra ir" };
  if (dias === 1) return { valor: "1", rotulo: "dia pra ir" };
  return { valor: "hoje", rotulo: dias === 0 ? "é o dia!" : "em andamento" };
}

/** 4.5 → "4,5" */
export function nota(valor: number): string {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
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

/** "Outubro de 2026" (aceita AAAA-MM-DD e AAAA-MM) */
export function mesPorExtenso(data: string): string {
  const texto = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(utc(`${data.slice(0, 7)}-01`));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** "nov" */
export function mesCurto(data: string): string {
  return new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" })
    .format(utc(data.length === 7 ? `${data}-01` : data))
    .replace(".", "");
}

/** "16–19 nov", "16 nov – 2 dez" ou, virando o ano, "28 dez 2026 – 3 jan 2027" */
export function periodo(inicio: string, fim?: string): string {
  const [, , d1] = inicio.split("-");
  if (!fim || fim === inicio) return `${Number(d1)} ${mesCurto(inicio)}`;
  const [, , d2] = fim.split("-");
  const [a1, a2] = [inicio.slice(0, 4), fim.slice(0, 4)];
  if (a1 !== a2) return `${Number(d1)} ${mesCurto(inicio)} ${a1} – ${Number(d2)} ${mesCurto(fim)} ${a2}`;
  if (mesCurto(inicio) === mesCurto(fim)) return `${Number(d1)}–${Number(d2)} ${mesCurto(fim)}`;
  return `${Number(d1)} ${mesCurto(inicio)} – ${Number(d2)} ${mesCurto(fim)}`;
}

/** 380 → "380"; 49.9 → "49,90" (centavos só quando existem) */
function reais(valor: number) {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: Number.isInteger(valor) ? 0 : 2, maximumFractionDigits: 2 });
}

/** 2400 → "2,4k"; 380 → "380" */
export function valorCurto(valor: number): string {
  if (valor < 1000) return reais(valor);
  return `${(valor / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k`;
}

/** 30 → "R$ 30"; 0 → "grátis" */
export function preco(valor?: number): string | undefined {
  if (valor === undefined) return undefined;
  if (valor === 0) return "grátis";
  return `R$ ${reais(valor)}`;
}

/** "Dom, 22 nov" */
export function diaCurto(data: string): string {
  const semana = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" }).format(utc(data)).replace(".", "");
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)}, ${periodo(data)}`;
}
