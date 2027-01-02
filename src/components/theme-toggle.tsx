"use client";

import { useTheme } from "next-themes";
import { IconLua, IconSol } from "./icons";

/** `redondo`: botão de 44 px com borda, como no topo das telas novas */
export function ThemeToggle({ redondo = false }: { redondo?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Alternar modo claro e escuro"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={
        redondo
          ? "pressionavel flex size-11 flex-none items-center justify-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:text-ink"
          : "-my-2 -mr-2 flex size-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink"
      }
    >
      {/* Ícone via CSS, para não piscar antes do tema carregar */}
      <IconLua size={20} strokeWidth={1.5} className="dark:hidden" />
      <IconSol size={20} strokeWidth={1.5} className="hidden dark:block" />
    </button>
  );
}
