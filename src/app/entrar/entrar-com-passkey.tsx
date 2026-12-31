"use client";

import { useEffect, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/navegador";
import { aceitaPasskey, destinoSeguro, foiCancelado } from "@/lib/passkey";

/** Botão "Entrar com digital ou rosto". Só aparece em aparelhos que aceitam passkey. */
export function EntrarComPasskey({ para }: { para?: string }) {
  const [disponivel, setDisponivel] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    // Só dá para saber no navegador; antes disso o botão fica escondido
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDisponivel(aceitaPasskey());
  }, []);

  if (!disponivel) return null;

  async function entrar() {
    setErro("");
    setEntrando(true);
    const supabase = criarClienteNavegador();
    const { error } = await supabase.auth.signInWithPasskey();
    if (error) {
      setEntrando(false);
      if (!foiCancelado(error)) {
        setErro(
          "Não achei uma entrada com digital ou rosto ativada para este site. Entre com a senha e ative na página Conta.",
        );
      }
      return;
    }
    // Navegação completa: o servidor passa a ver a sessão nova
    window.location.assign(destinoSeguro(para));
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={entrar}
        disabled={entrando}
        className="flex min-h-13 items-center justify-center gap-2.5 rounded-full border-[1.5px] border-line bg-surface text-base font-bold text-ink transition-opacity disabled:opacity-60"
      >
        <IconDigital />
        {entrando ? "Confirmando…" : "Entrar com digital ou rosto"}
      </button>
      {erro ? (
        <p role="alert" className="text-sm font-medium text-dot-evento">
          {erro}
        </p>
      ) : (
        <p className="text-center text-xs text-ink-2">Primeira vez? Entre com a senha e ative em Conta.</p>
      )}
      <div aria-hidden="true" className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-ink-2/70">
        <span className="h-px flex-1 bg-line" />
        ou com a senha
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}

function IconDigital() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <path d="M12 10.5v3.5c0 2.2-.6 4.3-1.7 6" />
      <path d="M8.6 7.3A4.5 4.5 0 0 1 16.5 10.5V13c0 1.7-.2 3.3-.7 4.9" />
      <path d="M5.2 15.5c.5-1.1.8-2.3.8-3.6v-1.4a6 6 0 0 1 1-3.3" />
      <path d="M9.3 4.1A7.5 7.5 0 0 1 19.5 11v1.5" />
      <path d="M13.8 20.6c.4-.8.7-1.7.9-2.6" />
    </svg>
  );
}
