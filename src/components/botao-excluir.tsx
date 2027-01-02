"use client";

import { useState, useTransition } from "react";
import type { EstadoFormulario } from "@/lib/itens-acoes";

/** Excluir com confirmação: o item some junto com as opiniões, fotos e mala */
export function BotaoExcluir({ titulo, acao }: { titulo: string; acao: () => Promise<EstadoFormulario> }) {
  const [excluindo, iniciar] = useTransition();
  const [erro, setErro] = useState<string>();

  return (
    <div className="flex flex-col items-center gap-1 border-t border-line pt-6">
      <button
        type="button"
        disabled={excluindo}
        onClick={() => {
          if (!window.confirm(`Excluir "${titulo}"? As opiniões e fotos dele também somem, e não tem como desfazer.`)) return;
          iniciar(async () => setErro((await acao()).erro));
        }}
        className="pressionavel min-h-12 rounded-full px-5 text-sm font-extrabold text-erro transition-opacity disabled:opacity-50"
      >
        {excluindo ? "Excluindo…" : "Excluir item"}
      </button>
      {erro && <p className="text-sm text-ink-2">{erro}</p>}
    </div>
  );
}
