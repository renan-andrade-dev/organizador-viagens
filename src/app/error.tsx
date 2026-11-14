"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-3 px-6">
      <span className="font-hand text-2xl leading-none text-ink-2">eita, deu ruim</span>
      <h1 className="font-display text-[32px] leading-tight">Não deu para carregar.</h1>
      <p className="text-ink-2">Pode ser a internet ou o banco de dados acordando. Costuma resolver tentando de novo.</p>
      <div className="mt-2 flex flex-wrap gap-2.5">
        <button type="button" onClick={reset} className="min-h-12 rounded-full bg-primary px-5 font-bold text-on-primary">
          Tentar de novo
        </button>
        <Link
          href="/"
          className="flex min-h-12 items-center rounded-full border-[1.5px] border-line px-5 font-bold text-ink no-underline"
        >
          Ir pro início
        </Link>
      </div>
    </main>
  );
}
