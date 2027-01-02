import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/navegacao";
import { NossaLista, type Filtros, type Ordem } from "@/components/nossa-lista";
import { listarItens } from "@/lib/dados";
import { ordemTipos } from "@/lib/tipos";
import type { ItemStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Nossa lista · Renan & Ingrid" };

const STATUS: ItemStatus[] = ["quero_ir", "planejado", "feito", "descartado"];
const ORDENS: Ordem[] = ["data", "recentes", "nota"];

const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Filtros vêm do endereço: /lista?tipo=viagem&status=planejado&q=praia&ordem=data */
async function Lista({ searchParams }: { searchParams: PageProps<"/lista">["searchParams"] }) {
  const [params, itens] = await Promise.all([searchParams, listarItens()]);
  const inicial: Filtros = {
    tipo: ordemTipos.find((t) => t === um(params.tipo)),
    status: STATUS.find((s) => s === um(params.status)),
    q: (um(params.q) ?? "").slice(0, 80),
    ordem: ORDENS.find((o) => o === um(params.ordem)) ?? "data",
  };
  // key: ao navegar para outro endereço da lista (ex.: tocar em "Nossa lista" de novo), os filtros recomeçam
  return <NossaLista key={JSON.stringify(inicial)} itens={itens} inicial={inicial} />;
}

function Carregando() {
  return (
    <div aria-hidden="true" className="mx-auto flex max-w-md animate-pulse flex-col gap-3 px-5 pt-14 lg:max-w-none lg:px-10">
      <div className="h-10 w-48 rounded-2xl bg-surface-2" />
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[62px] rounded-[20px] bg-surface-2" />
        ))}
      </div>
      <div className="h-[46px] rounded-full bg-surface-2" />
      <div className="h-20 rounded-[20px] bg-surface-2" />
      <div className="h-20 rounded-[20px] bg-surface-2" />
    </div>
  );
}

export default function Page({ searchParams }: PageProps<"/lista">) {
  return (
    <AppShell ativa="lista">
      <Suspense fallback={<Carregando />}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}
