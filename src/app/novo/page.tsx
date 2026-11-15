import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioItem } from "@/components/formulario-item";
import { AppShell } from "@/components/navegacao";
import { criarItem } from "@/lib/itens-acoes";
import type { ItemStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Novo item · Renan & Ingrid" };

const STATUS: ItemStatus[] = ["quero_ir", "planejado", "feito"];

/** ?status= vem dos atalhos das listas vazias da Início e já deixa o status escolhido */
async function FormularioComStatus({ searchParams }: { searchParams: PageProps<"/novo">["searchParams"] }) {
  const { status } = await searchParams;
  const inicial = STATUS.find((s) => s === status);
  return <FormularioItem acao={criarItem} cancelar="/" statusInicial={inicial} />;
}

export default function Page({ searchParams }: PageProps<"/novo">) {
  return (
    <AppShell barraInferior={false}>
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 pt-6 lg:pb-12 lg:pt-10">
        <header className="flex flex-col gap-1">
          <span className="font-hand text-2xl leading-none text-ink-2">mais uma pro diário</span>
          <h1 className="font-display text-[32px] leading-tight">Novo item</h1>
        </header>
        <Suspense fallback={<FormularioItem acao={criarItem} cancelar="/" />}>
          <FormularioComStatus searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
