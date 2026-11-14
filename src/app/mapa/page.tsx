import { Suspense } from "react";
import { MapaInterativo } from "@/components/mapa/mapa-interativo";
import { AppShell } from "@/components/navegacao";
import { listarItens } from "@/lib/dados";

// ?item=<id> abre o mapa já na visão certa e com o item em foco
async function Mapa({ searchParams }: { searchParams: PageProps<"/mapa">["searchParams"] }) {
  const [{ item }, itens] = await Promise.all([searchParams, listarItens()]);
  return <MapaInterativo itens={itens} itemInicial={typeof item === "string" ? item : undefined} />;
}

export default function Page({ searchParams }: PageProps<"/mapa">) {
  return (
    <AppShell ativa="mapa">
      <Suspense fallback={<div className="h-dvh animate-pulse bg-surface-2" aria-hidden="true" />}>
        <Mapa searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}
