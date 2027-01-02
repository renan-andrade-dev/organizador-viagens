"use client";

import { useActionState } from "react";
import { entrar, type EstadoEntrar } from "@/lib/acesso";
import { botaoPrimario, campo, rotulo } from "@/components/estilos";
import { EntrarComPasskey } from "./entrar-com-passkey";

export function FormularioEntrar({ para }: { para?: string }) {
  const [estado, acao, enviando] = useActionState<EstadoEntrar, FormData>(entrar, {});

  return (
    <div className="flex flex-col gap-4">
      <EntrarComPasskey para={para} />
      <form action={acao} className="flex flex-col gap-3">
        {para && <input type="hidden" name="para" value={para} />}

        <label className="flex flex-col gap-1.5">
          <span className={`px-1.5 ${rotulo}`}>E-mail</span>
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
          <span className={`px-1.5 ${rotulo}`}>Senha</span>
          <input name="senha" type="password" autoComplete="current-password" required className={campo} />
        </label>

        <p role="alert" aria-live="polite" className="min-h-5 text-sm font-medium text-erro">
          {estado.erro}
        </p>

        <button type="submit" disabled={enviando} className={`${botaoPrimario} min-h-13`}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
