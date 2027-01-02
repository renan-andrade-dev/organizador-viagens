"use client";

import Link from "next/link";
import { botaoPrimario, botaoSecundario, rotulo } from "@/components/estilos";
import { Logo } from "@/components/logo";
import { useEffect } from "react";

export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-2 px-6">
      <Logo tamanho={56} className="mb-3" />
      <p className={rotulo}>eita, deu ruim</p>
      <h1 className="font-display text-[32px] leading-tight text-balance">Não deu para carregar.</h1>
      <p className="text-[15px] text-ink-2">Pode ser a internet ou o banco de dados acordando. Costuma resolver tentando de novo.</p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <button type="button" onClick={reset} className={botaoPrimario}>
          Tentar de novo
        </button>
        <Link href="/" className={botaoSecundario}>
          Ir pro início
        </Link>
      </div>
    </main>
  );
}
