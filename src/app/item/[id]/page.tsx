import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DetalheItem } from "@/components/detalhe-item";
import { AppShell } from "@/components/navegacao";
import { hojeSP } from "@/lib/datas";
import { buscarItem } from "@/lib/dados";
import { membroAtual } from "@/lib/membro";

async function Conteudo({ params }: { params: PageProps<"/item/[id]">["params"] }) {
  const { id } = await params;
  // Contagem regressiva depende da data de hoje
  await connection();

  const [item, membro] = await Promise.all([buscarItem(id), membroAtual()]);
  if (!item) notFound();

  return <DetalheItem item={item} hoje={hojeSP()} eu={membro.pessoa} />;
}

function Carregando() {
  return (
    <div aria-hidden="true" className="mx-auto flex max-w-xl animate-pulse flex-col gap-5 lg:max-w-6xl lg:px-10 lg:py-10">
      <div className="h-[290px] rounded-b-[28px] bg-surface-2 md:h-[340px] lg:rounded-[28px]" />
      <div className="mx-[18px] h-20 rounded-[20px] bg-surface-2" />
    </div>
  );
}

export default function Page({ params }: PageProps<"/item/[id]">) {
  return (
    <AppShell barraInferior={false}>
      <Suspense fallback={<Carregando />}>
        <Conteudo params={params} />
      </Suspense>
    </AppShell>
  );
}
