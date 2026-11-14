import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppShell } from "@/components/navegacao";
import { listarFotos } from "@/lib/dados";
import { mesCurto } from "@/lib/datas";

export const metadata: Metadata = { title: "Fotos · Renan & Ingrid" };

async function Fotos() {
  const grupos = await listarFotos();

  if (grupos.length === 0) {
    return (
      <div className="flex flex-col items-start gap-2 rounded-[26px] bg-surface p-6 shadow-card">
        <p className="font-display text-2xl leading-tight text-balance">Nenhuma foto por aqui ainda.</p>
        <p className="text-ink-2">Abra um item e toque em “Adicionar fotos”. Elas ficam guardadas só para vocês dois.</p>
        <Link href="/" className="mt-1 text-sm font-bold no-underline">
          Ir para o início
        </Link>
      </div>
    );
  }

  return grupos.map((g) => (
    <section key={g.itemId} className="flex flex-col gap-2.5">
      <Link href={`/item/${g.itemId}`} className="group flex items-baseline justify-between gap-3 text-ink no-underline">
        <h2 className="truncate font-display text-xl group-hover:underline">{g.titulo}</h2>
        <span className="flex-none text-sm text-ink-2">
          {g.data ? `${mesCurto(g.data)} ${g.data.slice(0, 4)} · ` : ""}
          {g.fotos.length} {g.fotos.length === 1 ? "foto" : "fotos"}
        </span>
      </Link>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {g.fotos.map((f) => (
          <li key={f.id}>
            <Link href={`/item/${g.itemId}`} aria-label={`Foto de ${g.titulo}`} className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.miniatura} alt="" loading="lazy" className="aspect-square w-full rounded-2xl bg-surface-2 object-cover" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ));
}

export default function Page() {
  return (
    <AppShell ativa="fotos">
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 pb-32 pt-6 lg:max-w-3xl lg:pb-12 lg:pt-10">
        <header className="flex flex-col gap-1">
          <span className="font-hand text-2xl leading-none text-ink-2">só nossas</span>
          <h1 className="font-display text-[32px] leading-tight">Fotos</h1>
        </header>
        <Suspense fallback={<div aria-hidden="true" className="h-64 animate-pulse rounded-[26px] bg-surface-2" />}>
          <Fotos />
        </Suspense>
      </main>
    </AppShell>
  );
}
