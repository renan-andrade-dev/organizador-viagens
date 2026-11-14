import Link from "next/link";
import { BotaoSair } from "./botao-sair";
import { IconConta, IconDiario, IconFotos, IconInicio, IconMais, IconMapa } from "./icons";

export type Aba = "inicio" | "diario" | "mapa" | "fotos";

const abas = [
  { id: "inicio", href: "/", label: "Início", Icone: IconInicio },
  { id: "diario", href: "/diario", label: "Diário", Icone: IconDiario },
  { id: "mapa", href: "/mapa", label: "Mapa", Icone: IconMapa },
  { id: "fotos", href: "/fotos", label: "Fotos", Icone: IconFotos },
] as const;

/** Barra inferior: celular e tablet */
export function BottomNav({ ativa }: { ativa?: Aba }) {
  const links = abas.map(({ id, href, label, Icone }) => (
    <Link
      key={id}
      href={href}
      aria-label={label}
      aria-current={id === ativa ? "page" : undefined}
      className={`flex size-12 items-center justify-center rounded-full ${
        id === ativa ? "text-link" : "text-ink-2 hover:text-ink"
      }`}
    >
      <Icone />
    </Link>
  ));

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="flex items-center justify-between rounded-full bg-surface px-2.5 py-2 shadow-card">
        {links.slice(0, 2)}
        <Link
          href="/novo"
          aria-label="Adicionar novo item"
          className="flex size-14 items-center justify-center rounded-full bg-primary text-on-primary"
        >
          <IconMais size={24} />
        </Link>
        {links.slice(2)}
      </div>
    </nav>
  );
}

/** Menu lateral: computador */
export function Sidebar({ ativa }: { ativa?: Aba }) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col gap-8 border-r border-line bg-bg px-5 py-8 lg:flex"
    >
      <Link href="/" className="flex flex-col px-3 text-ink no-underline">
        <span className="font-hand text-2xl leading-none text-ink-2">nosso diário</span>
        <span className="font-display text-2xl">Renan &amp; Ingrid</span>
      </Link>

      <Link
        href="/novo"
        className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary font-bold text-on-primary"
      >
        <IconMais size={20} />
        Novo item
      </Link>

      <ul className="flex flex-col gap-1">
        {abas.map(({ id, href, label, Icone }) => (
          <li key={id}>
            <Link
              href={href}
              aria-current={id === ativa ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-2xl px-3 font-semibold transition-colors ${
                id === ativa ? "bg-surface-2 text-link dark:bg-surface" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
              }`}
            >
              <Icone />
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-1">
        <Link
          href="/conta"
          className="flex min-h-12 items-center gap-3 rounded-2xl px-3 font-semibold text-ink-2 no-underline transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <IconConta size={20} />
          Conta
        </Link>
        <BotaoSair rotulo className="min-h-12 px-3 font-semibold" />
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
