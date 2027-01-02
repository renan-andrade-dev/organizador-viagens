import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BotaoExcluir } from "@/components/botao-excluir";
import { CabecalhoFormulario } from "@/components/cabecalho";
import { FormularioItem } from "@/components/formulario-item";
import { AppShell } from "@/components/navegacao";
import { buscarItem } from "@/lib/dados";
import { atualizarItem, excluirItem } from "@/lib/itens-acoes";

export const metadata: Metadata = { title: "Editar · Renan & Ingrid" };

async function Conteudo({ params }: { params: PageProps<"/item/[id]/editar">["params"] }) {
  const { id } = await params;
  const item = await buscarItem(id);
  if (!item) notFound();

  return (
    <>
      <CabecalhoFormulario titulo="Editar" fechar={`/item/${item.id}`} />
      <FormularioItem
        item={item}
        acao={atualizarItem.bind(null, item.id)}
        cancelar={`/item/${item.id}`}
        rodape={<BotaoExcluir titulo={item.titulo} acao={excluirItem.bind(null, item.id)} />}
      />
    </>
  );
}

export default function Page({ params }: PageProps<"/item/[id]/editar">) {
  return (
    <AppShell barraInferior={false}>
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 pt-6 lg:pb-12 lg:pt-12">
        <Suspense fallback={<div aria-hidden="true" className="h-96 animate-pulse rounded-3xl bg-surface-2" />}>
          <Conteudo params={params} />
        </Suspense>
      </main>
    </AppShell>
  );
}
