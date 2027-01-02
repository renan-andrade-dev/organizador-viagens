import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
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
        <ThemeToggle redondo />
      </div>

      <header className="mt-10 flex flex-col items-center text-center">
        <Logo tamanho={120} />
        <p className="mt-3.5 font-display text-lg italic text-link">nosso diário</p>
        <h1 className="mt-0.5 font-display text-[34px] leading-tight">
          Renan <span className="italic text-nome">&amp;</span> Ingrid
        </h1>
        <p className="mt-1.5 text-[15px] text-ink-2">Entre para ver as viagens, os rolês e os eventos.</p>
      </header>

      <div className="mt-8">
        <Suspense fallback={<FormularioEntrar />}>
          <FormularioComDestino searchParams={props.searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
