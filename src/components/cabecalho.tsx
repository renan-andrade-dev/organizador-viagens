import Link from "next/link";
import { IconFechar, IconPessoa } from "./icons";
import { ThemeToggle } from "./theme-toggle";

/** Topo das telas principais: linha pequena opcional, título em Playfair e, à direita, tema e conta */
export function Cabecalho({
  titulo,
  antes,
  depois,
  enfeite,
}: {
  titulo: React.ReactNode;
  antes?: string;
  depois?: React.ReactNode;
  /** Desenho discreto no canto de cima (Início) */
  enfeite?: React.ReactNode;
}) {
  return (
    <header className="relative flex items-end justify-between gap-3 px-5 lg:px-0">
      {enfeite}
      <div className="flex min-w-0 flex-col">
        {antes && <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-ink-3">{antes}</p>}
        <h1 className="mt-0.5 font-display text-[32px] leading-[1.15] text-balance lg:text-[40px]">{titulo}</h1>
        {depois}
      </div>
      <div className="flex flex-none gap-2">
        <ThemeToggle redondo />
        {/* No computador, "Conta" fica no menu lateral */}
        <Link
          href="/conta"
          aria-label="Minha conta"
          className="pressionavel flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:text-ink lg:hidden"
        >
          <IconPessoa size={20} />
        </Link>
      </div>
    </header>
  );
}

/** Topo das telas de formulário (Novo item, Editar): título e um X para sair sem salvar */
export function CabecalhoFormulario({ titulo, fechar }: { titulo: string; fechar: string }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <h1 className="font-display text-[30px] leading-tight lg:text-[36px]">{titulo}</h1>
      <Link
        href={fechar}
        aria-label="Fechar sem salvar"
        className="pressionavel flex size-11 flex-none items-center justify-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:text-ink"
      >
        <IconFechar size={20} />
      </Link>
    </header>
  );
}
