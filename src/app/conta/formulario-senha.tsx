"use client";

import { useActionState } from "react";
import { trocarSenha, type EstadoSenha } from "@/lib/acesso";
import { botaoPrimario, campo, rotulo } from "@/components/estilos";

export function FormularioSenha() {
  const [estado, acao, enviando] = useActionState<EstadoSenha, FormData>(trocarSenha, {});

  if (estado.ok) {
    return (
      <p role="status" className="rounded-[18px] bg-plan p-4 font-bold text-on-plan">
        Senha trocada. Na próxima vez, entre com a nova.
      </p>
    );
  }

  return (
    <form action={acao} className="flex flex-col gap-3.5">
      <label className="flex flex-col gap-1.5">
        <span className={`px-1 ${rotulo}`}>Senha atual</span>
        <input name="atual" type="password" autoComplete="current-password" required className={campo} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="flex items-baseline justify-between">
          <span className={`px-1 ${rotulo}`}>Senha nova</span>
          <span className="text-xs text-ink-3">mínimo de 10 caracteres</span>
        </span>
        <input name="nova" type="password" autoComplete="new-password" minLength={10} required className={campo} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={`px-1 ${rotulo}`}>Repita a senha nova</span>
        <input name="confirmar" type="password" autoComplete="new-password" minLength={10} required className={campo} />
      </label>
      <p role="alert" aria-live="polite" className="text-sm font-medium text-erro empty:hidden">
        {estado.erro}
      </p>
      <button
        type="submit"
        disabled={enviando}
        className={botaoPrimario}
      >
        {enviando ? "Trocando…" : "Trocar senha"}
      </button>
    </form>
  );
}
