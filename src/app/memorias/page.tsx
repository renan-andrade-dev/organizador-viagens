import type { Metadata } from "next";
import { Suspense } from "react";
import { Cabecalho } from "@/components/cabecalho";
import { AbasMemorias, Diario, Fotos, type AbaMemorias } from "@/components/memorias";
import { AppShell } from "@/components/navegacao";
import { listarFotos, listarItens } from "@/lib/dados";
import { membroAtual } from "@/lib/membro";

export const metadata: Metadata = { title: "Memórias · Renan & Ingrid" };

async function Conteudo({ searchParams }: { searchParams: PageProps<"/memorias">["searchParams"] }) {
  const { aba: pedida } = await searchParams;
  const aba: AbaMemorias = pedida === "fotos" ? "fotos" : "diario";

  if (aba === "fotos") {
    const grupos = await listarFotos();
    return (
      <>
        <Topo aba={aba} />
        <div className="surgir">
          <Fotos grupos={grupos} />
        </div>
      </>
    );
  }

  const [membro, itens] = await Promise.all([membroAtual(), listarItens()]);
  return (
    <>
      <Topo aba={aba} />
      <div className="surgir">
        <Diario itens={itens} eu={membro.pessoa} />
      </div>
    </>
  );
}

function Topo({ aba }: { aba: AbaMemorias }) {
  return (
    <div className="px-[18px] pt-3.5 lg:px-0">
      <AbasMemorias aba={aba} />
    </div>
  );
}

export default function Page({ searchParams }: PageProps<"/memorias">) {
  return (
    <AppShell ativa="memorias">
      <main className="mx-auto flex max-w-md flex-col pb-32 pt-[max(1.5rem,env(safe-area-inset-top))] md:max-w-xl lg:max-w-3xl lg:pb-12 lg:pt-12">
        <Cabecalho titulo="Memórias" />
        <Suspense
          fallback={
            <div aria-hidden="true" className="mx-[18px] mt-3.5 flex animate-pulse flex-col gap-3 lg:mx-0">
              <div className="h-[50px] rounded-full bg-surface-2" />
              <div className="h-40 rounded-3xl bg-surface-2" />
            </div>
          }
        >
          <Conteudo searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
