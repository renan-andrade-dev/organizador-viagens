import Link from "next/link";
import { BotaoSair } from "./botao-sair";
import { IconCasa, IconLista, IconMais, IconMapaFino, IconMemorias, IconPessoa } from "./icons";
import { Logo } from "./logo";

export type Aba = "inicio" | "lista" | "mapa" | "memorias" | "conta";

const abas = [
  { id: "inicio", href: "/", label: "Início", Icone: IconCasa },
  { id: "lista", href: "/lista", label: "Nossa lista", Icone: IconLista },
  { id: "mapa", href: "/mapa", label: "Mapa", Icone: IconMapaFino },
  { id: "memorias", href: "/memorias", label: "Memórias", Icone: IconMemorias },
] as const;

/** Barra inferior: celular e tablet. Rótulo em todos os botões. */
export function BottomNav({ ativa }: { ativa?: Aba }) {
  const link = ({ id, href, label, Icone }: (typeof abas)[number]) => {
    const on = id === ativa;
    return (
      <Link
        key={id}
        href={href}
        aria-current={on ? "page" : undefined}
        className={`pressionavel flex min-h-14 w-[68px] flex-col items-center justify-center gap-[3px] text-[11px] font-bold no-underline ${
          on ? "text-link" : "text-ink-3 hover:text-ink"
        }`}
      >
        <Icone size={22} strokeWidth={on ? 1.8 : 1.4} />
        <span className="whitespace-nowrap">{label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md px-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="flex h-[74px] items-center justify-around rounded-full border border-line bg-surface shadow-flutuante">
        {abas.slice(0, 2).map(link)}
        <Link
          href="/novo"
          className="pressionavel flex min-h-14 w-[68px] flex-col items-center justify-center gap-[3px] text-[11px] font-bold text-ink-3 no-underline hover:text-ink"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-accent text-on-accent">
            <IconMais size={20} strokeWidth={2} />
          </span>
          Novo
        </Link>
        {abas.slice(2).map(link)}
      </div>
    </nav>
  );
}

const itemLateral = (on: boolean) =>
  `flex min-h-12 items-center gap-3 rounded-full px-4 font-bold no-underline transition-colors ${
    on ? "bg-plan text-on-plan" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
  }`;

/** Menu lateral: computador */
export function Sidebar({ ativa }: { ativa?: Aba }) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col gap-1.5 border-r border-line bg-bg px-[22px] py-9 lg:flex"
    >
      <Link href="/" className="mb-5 flex items-center gap-2.5 text-ink no-underline">
        <Logo tamanho={46} />
        <span className="whitespace-nowrap font-display text-[19px]">
          Renan <span className="font-hand text-nome">&amp;</span> Ingrid
        </span>
      </Link>

      <Link
        href="/novo"
        className="pressionavel mb-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary font-extrabold text-on-primary no-underline"
      >
        <IconMais size={18} strokeWidth={2} />
        Novo item
      </Link>

      <ul className="flex flex-col gap-1.5">
        {abas.map(({ id, href, label, Icone }) => (
          <li key={id}>
            <Link href={href} aria-current={id === ativa ? "page" : undefined} className={itemLateral(id === ativa)}>
              <Icone size={22} />
              {label}
            </Link>
          </li>
        ))}
        <li>
          <Link href="/conta" aria-current={ativa === "conta" ? "page" : undefined} className={itemLateral(ativa === "conta")}>
            <IconPessoa size={22} />
            Conta
          </Link>
        </li>
      </ul>

      <div className="mt-auto">
        <BotaoSair rotulo className="min-h-12 px-4 font-bold" />
      </div>
    </nav>
  );
}

/** Estrutura comum das páginas: menu lateral (computador) ou barra inferior (celular) */
export function AppShell({
  ativa,
  barraInferior = true,
  children,
}: {
  ativa?: Aba;
  /** Telas de detalhe escondem a barra no celular (têm botão de voltar) */
  barraInferior?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <Sidebar ativa={ativa} />
      <div className="lg:pl-64">{children}</div>
      {barraInferior && <BottomNav ativa={ativa} />}
    </>
  );
}
