import type { Metadata } from "next";
import { Suspense } from "react";
import { CabecalhoFormulario } from "@/components/cabecalho";
import { FormularioItem } from "@/components/formulario-item";
import { AppShell } from "@/components/navegacao";
import { criarItem } from "@/lib/itens-acoes";
import { ordemTipos } from "@/lib/tipos";
import type { ItemStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Novo item · Renan & Ingrid" };

const STATUS: ItemStatus[] = ["quero_ir", "planejado", "feito"];

/** ?status= vem dos atalhos das listas vazias; ?titulo= e ?tipo=, da busca vazia da Nossa lista */
async function FormularioComStatus({ searchParams }: { searchParams: PageProps<"/novo">["searchParams"] }) {
  const { status, titulo, tipo } = await searchParams;
  const inicial = STATUS.find((s) => s === status);
  return (
    <FormularioItem
      acao={criarItem}
      cancelar="/"
      statusInicial={inicial}
      tituloInicial={typeof titulo === "string" ? titulo.slice(0, 120) : undefined}
      tipoInicial={ordemTipos.find((t) => t === tipo)}
    />
  );
}

export default function Page({ searchParams }: PageProps<"/novo">) {
  return (
    <AppShell barraInferior={false}>
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 pt-6 lg:pb-12 lg:pt-12">
        <CabecalhoFormulario titulo="Novo item" fechar="/" />
        <Suspense fallback={<FormularioItem acao={criarItem} cancelar="/" />}>
          <FormularioComStatus searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
