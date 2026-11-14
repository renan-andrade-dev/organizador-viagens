import type { Metadata } from "next";
import { FormularioItem } from "@/components/formulario-item";
import { AppShell } from "@/components/navegacao";
import { criarItem } from "@/lib/itens-acoes";

export const metadata: Metadata = { title: "Novo item · Renan & Ingrid" };

export default function Page() {
  return (
    <AppShell barraInferior={false}>
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 pt-6 lg:pb-12 lg:pt-10">
        <header className="flex flex-col gap-1">
          <span className="font-hand text-2xl leading-none text-ink-2">mais uma pro diário</span>
          <h1 className="font-display text-[32px] leading-tight">Novo item</h1>
        </header>
        <FormularioItem acao={criarItem} cancelar="/" />
      </main>
    </AppShell>
  );
}
