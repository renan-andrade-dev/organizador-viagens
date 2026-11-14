import type { Metadata } from "next";
import { Suspense } from "react";
import { Capa } from "@/components/capa";
import { ThemeToggle } from "@/components/theme-toggle";
import { FormularioEntrar } from "./formulario";

export const metadata: Metadata = { title: "Entrar · Renan & Ingrid" };

/** Lê o destino (?para=) para voltar à página que a pessoa tentou abrir */
async function FormularioComDestino({ searchParams }: { searchParams: PageProps<"/entrar">["searchParams"] }) {
  const { para } = await searchParams;
  return <FormularioEntrar para={typeof para === "string" ? para : undefined} />;
}

export default function Page(props: PageProps<"/entrar">) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col px-6 pb-10 pt-6">
      <div className="flex justify-end">
        <ThemeToggle />
      </div>

      {/* Duas "polaroids" de lembrança */}
      <div aria-hidden="true" className="relative mx-auto mt-6 h-44 w-64">
        <div className="absolute left-2 top-4 -rotate-6 rounded-md bg-surface p-2 pb-7 shadow-card">
          <Capa nome="jericoacoara" className="block h-28 w-32 rounded-sm" />
        </div>
        <div className="absolute right-2 top-0 rotate-[5deg] rounded-md bg-surface p-2 pb-7 shadow-card">
          <Capa nome="ilhabela" className="block h-28 w-32 rounded-sm" />
          <span className="absolute bottom-1 left-0 right-0 text-center font-hand text-lg leading-none text-ink-2">
            próxima parada
          </span>
        </div>
      </div>

      <header className="mt-8 flex flex-col gap-1 text-center">
        <span className="font-hand text-2xl leading-none text-ink-2">nosso diário</span>
        <h1 className="font-display text-[34px] leading-tight">Renan &amp; Ingrid</h1>
        <p className="mt-1 text-[15px] text-ink-2">Entre para ver as viagens, os rolês e os eventos.</p>
      </header>

      <div className="mt-8">
        <Suspense fallback={<FormularioEntrar />}>
          <FormularioComDestino searchParams={props.searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
