// Classes que se repetem nas telas (botões, campos, cartões, rótulos). Escritas por extenso para o
// Tailwind encontrá-las. Seguem os protótipos do redesign: pílulas, bordas de 1px, sombra rosada só no claro.

/** Botão principal: café no claro, claro no escuro */
export const botaoPrimario =
  "pressionavel flex min-h-12 items-center justify-center gap-2 rounded-full border border-primary bg-primary px-5 text-[15px] font-extrabold text-on-primary no-underline transition-opacity disabled:opacity-60";

/** Botão secundário: superfície com borda fina */
export const botaoSecundario =
  "pressionavel flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-[15px] font-extrabold text-ink no-underline transition-colors hover:border-accent disabled:opacity-60";

/** Botão pequeno (ações dentro de uma seção) */
export const botaoPequeno =
  "pressionavel flex min-h-11 items-center justify-center gap-1.5 self-start rounded-full border border-line bg-surface px-4 text-sm font-extrabold text-ink transition-colors hover:border-accent disabled:opacity-60";

/** Link de ação em rosa (claro) / areia (escuro), com alvo de toque de 44 px */
export const linkAcao = "flex min-h-11 items-center gap-1 text-[13px] font-extrabold text-link no-underline";

/** Campo de texto */
export const campo =
  "min-h-12 w-full rounded-[18px] border border-line bg-surface px-4 text-base text-ink transition-colors placeholder:text-ink-3 focus:border-accent focus:outline-none";

/** Cartão com sombra suave (só no claro) */
export const cartao = "rounded-3xl border border-line bg-surface shadow-card";

/** Cartão sem sombra, para blocos de conteúdo dentro de uma tela */
export const cartaoLeve = "rounded-[20px] border border-line bg-surface";

/** Rótulo pequeno em maiúsculas */
export const rotulo = "text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3";

/** Seletor de opções em pílula (segmentado): o contêiner e cada opção */
export const segmentado = "flex rounded-full border border-line bg-surface p-1";
export const opcaoSegmentada = (on: boolean) =>
  `pressionavel flex min-h-10 flex-1 items-center justify-center rounded-full px-3 text-sm font-extrabold transition-colors ${
    on ? "bg-primary text-on-primary" : "text-ink-2 hover:text-ink"
  }`;

/** Filtro em pílula */
export const pilula = (on: boolean) =>
  `pressionavel inline-flex h-10 flex-none items-center whitespace-nowrap rounded-full border px-3.5 text-[13px] font-bold transition-colors ${
    on ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink-2 hover:text-ink"
  }`;
