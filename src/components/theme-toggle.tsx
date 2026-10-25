"use client";

import { useTheme } from "next-themes";
import { IconLua, IconSol } from "./icons";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Alternar modo claro e escuro"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="-my-2 -mr-2 flex size-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink"
    >
      {/* Ícone via CSS, para não piscar antes do tema carregar */}
      <IconLua size={20} className="dark:hidden" />
      <IconSol size={20} className="hidden dark:block" />
    </button>
  );
}
