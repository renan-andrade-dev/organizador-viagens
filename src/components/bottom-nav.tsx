import Link from "next/link";
import { IconDiario, IconFotos, IconInicio, IconMais, IconMapa } from "./icons";

type Aba = "inicio" | "diario" | "mapa" | "fotos";

const abas = [
  { id: "inicio", href: "/", label: "Início", Icone: IconInicio },
  { id: "diario", href: "/diario", label: "Diário", Icone: IconDiario },
  { id: "mapa", href: "/mapa", label: "Mapa", Icone: IconMapa },
  { id: "fotos", href: "/fotos", label: "Fotos", Icone: IconFotos },
] as const;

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
      className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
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
