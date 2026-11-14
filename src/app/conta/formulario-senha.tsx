"use client";

import { useActionState } from "react";
import { trocarSenha, type EstadoSenha } from "@/lib/acesso";

const campo =
  "min-h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink placeholder:text-ink-2/60 focus:border-link focus:outline-none";

export function FormularioSenha() {
  const [estado, acao, enviando] = useActionState<EstadoSenha, FormData>(trocarSenha, {});

  if (estado.ok) {
    return (
      <p role="status" className="rounded-2xl bg-surface p-4 font-semibold shadow-soft">
        Senha trocada. Na próxima vez, entre com a nova.
      </p>
    );
  }

  return (
    <form action={acao} className="flex flex-col gap-3.5">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink-2">Senha atual</span>
        <input name="atual" type="password" autoComplete="current-password" required className={campo} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="flex items-baseline justify-between">
          <span className="text-sm font-semibold text-ink-2">Senha nova</span>
          <span className="text-xs text-ink-2/80">mínimo de 10 caracteres</span>
        </span>
        <input name="nova" type="password" autoComplete="new-password" minLength={10} required className={campo} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink-2">Repita a senha nova</span>
        <input name="confirmar" type="password" autoComplete="new-password" minLength={10} required className={campo} />
      </label>
      <p role="alert" aria-live="polite" className="text-sm font-medium text-dot-evento empty:hidden">
        {estado.erro}
      </p>
      <button
        type="submit"
        disabled={enviando}
        className="min-h-[52px] rounded-full bg-primary font-bold text-on-primary transition-opacity disabled:opacity-60"
      >
        {enviando ? "Trocando…" : "Trocar senha"}
      </button>
    </form>
  );
}
