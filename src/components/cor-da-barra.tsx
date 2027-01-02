"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

// Mesmos valores de --bg em globals.css
const FUNDO = { light: "#fffdf9", dark: "#16151a" };

/**
 * A barra de status do celular segue o tema escolhido no site. As etiquetas do layout só conhecem o tema
 * do aparelho, então quem usa o site claro com o celular no escuro via a barra preta.
 */
export function CorDaBarra() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme !== "light" && resolvedTheme !== "dark") return;
    const cor = FUNDO[resolvedTheme];
    const aplicar = () => {
      for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
        if (meta.content !== cor) meta.content = cor;
      }
    };
    aplicar();
    // O Next pode recriar as etiquetas ao trocar de página
    const observador = new MutationObserver(aplicar);
    observador.observe(document.head, { childList: true });
    return () => observador.disconnect();
  }, [resolvedTheme]);

  return null;
}
