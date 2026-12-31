"use client";

import { useActionState } from "react";
import { entrar, type EstadoEntrar } from "@/lib/acesso";
import { EntrarComPasskey } from "./entrar-com-passkey";

const campo =
  "min-h-13 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink placeholder:text-ink-2/60 focus:border-link focus:outline-none";

export function FormularioEntrar({ para }: { para?: string }) {
  const [estado, acao, enviando] = useActionState<EstadoEntrar, FormData>(entrar, {});

  return (
    <div className="flex flex-col gap-4">
    <EntrarComPasskey para={para} />
    <form action={acao} className="flex flex-col gap-4">
      {para && <input type="hidden" name="para" value={para} />}

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink-2">E-mail</span>
        <input
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          required
          defaultValue={estado.email}
          key={estado.email}
          className={campo}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink-2">Senha</span>
        <input name="senha" type="password" autoComplete="current-password" required className={campo} />
      </label>

      <p role="alert" aria-live="polite" className="min-h-5 text-sm font-medium text-dot-evento">
        {estado.erro}
      </p>

      <button
        type="submit"
        disabled={enviando}
        className="flex min-h-13 items-center justify-center rounded-full bg-primary text-base font-bold text-on-primary transition-opacity disabled:opacity-60"
      >
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
    </div>
  );
}
