import { sair } from "@/lib/acesso";
import { IconSair } from "./icons";

/** Sai da conta. `rotulo` mostra o texto ao lado do ícone (menu lateral) */
export function BotaoSair({ rotulo = false, className = "" }: { rotulo?: boolean; className?: string }) {
  return (
    <form action={sair}>
      <button
        type="submit"
        aria-label={rotulo ? undefined : "Sair"}
        className={`pressionavel flex items-center gap-3 rounded-full text-ink-2 transition-colors hover:text-ink ${className}`}
      >
        <IconSair size={20} />
        {rotulo && "Sair"}
      </button>
    </form>
  );
}
