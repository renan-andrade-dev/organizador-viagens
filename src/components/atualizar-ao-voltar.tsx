"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { hojeSP } from "@/lib/datas";

/** Saídas mais curtas que isso (copiar um link, responder uma mensagem) não recarregam a tela */
const AUSENCIA_MS = 30_000;

/** Telas de preencher: atualizar ali não ajuda e poderia apagar o que está sendo escrito */
const TELA_DE_FORMULARIO = /^\/(entrar|novo|conta)$|\/editar$/;

/** Tem alguém escrevendo, uma janela aberta ou fotos subindo? */
function ocupado() {
  const visivel = (e: Element) => e.getClientRects().length > 0;
  return (
    Boolean(document.querySelector("dialog[open], [data-enviando]")) ||
    Boolean(document.activeElement?.matches("input, textarea, select")) ||
    [...document.querySelectorAll("textarea, form input:not([type=hidden])")].some((e) => visivel(e) && Boolean((e as HTMLInputElement).value))
  );
}

/**
 * O celular guarda o app como estava: ao reabrir, aparecia a data de ontem, a contagem antiga e a lista sem o
 * que o outro acrescentou. Ao voltar depois de um tempo, ou quando o dia vira com o app aberto, pede tudo de novo.
 */
export function AtualizarAoVoltar() {
  const router = useRouter();
  const pathname = usePathname();
  // Guardado entre as telas: quem saiu do app no meio de um cadastro atualiza assim que voltar para outra tela
  const memoria = useRef<{ dia?: string; saiuEm?: number; pendente: boolean }>({ pendente: false });

  useEffect(() => {
    const m = memoria.current;
    m.dia ??= hojeSP();
    const pausado = TELA_DE_FORMULARIO.test(pathname);
    let tentando = false;
    let ativo = true;

    async function tentar() {
      if (hojeSP() !== m.dia) m.pendente = true;
      if (pausado || !m.pendente || tentando || document.visibilityState !== "visible" || ocupado()) return;
      tentando = true;
      try {
        // Sem internet, o Next trocaria a tela por uma página de erro: só atualiza se o site responder
        const r = await fetch("/manifest.webmanifest", { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(8000) });
        if (ativo && r.ok && !ocupado()) {
          m.pendente = false;
          m.dia = hojeSP();
          router.refresh();
        }
      } catch {
        // Continua pendente: tenta de novo quando a internet voltar ou no próximo minuto
      } finally {
        tentando = false;
      }
    }

    function aoMudarVisibilidade() {
      if (document.visibilityState === "hidden") {
        m.saiuEm = Date.now();
        return;
      }
      if (m.saiuEm !== undefined && Date.now() - m.saiuEm >= AUSENCIA_MS) m.pendente = true;
      m.saiuEm = undefined;
      void tentar();
    }

    void tentar();
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    window.addEventListener("online", tentar);
    const relogio = setInterval(tentar, 60_000);
    return () => {
      ativo = false;
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
      window.removeEventListener("online", tentar);
      clearInterval(relogio);
    };
  }, [router, pathname]);

  return null;
}
