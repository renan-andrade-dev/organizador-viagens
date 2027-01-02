import { connection } from "next/server";
import { Suspense } from "react";
import { Inicio } from "@/components/inicio";
import { AppShell } from "@/components/navegacao";
import { dataPorExtenso, hojeSP, sortear } from "@/lib/datas";
import { membroAtual } from "@/lib/membro";
import { listarItens } from "@/lib/dados";
import type { Item } from "@/lib/types";

/** Algo já feito, ao acaso. Prefere o que tem foto e deixa os esportes (que são contínuos) por último. */
function escolherLembranca(itens: Item[]): Item | undefined {
  const feitos = itens.filter((i) => i.status === "feito");
  const passeios = feitos.filter((i) => i.tipo !== "esporte");
  const comFoto = passeios.filter((i) => i.capaUrl);
  return sortear(comFoto.length ? comFoto : passeios.length ? passeios : feitos);
}

async function Conteudo() {
  // A tela depende da data de hoje (contagem regressiva), então renderiza a cada acesso.
  await connection();
  const hoje = hojeSP();
  const [membro, itens] = await Promise.all([membroAtual(), listarItens()]);
  const sugestao = sortear(itens.filter((i) => i.status === "quero_ir"));
  const lembranca = escolherLembranca(itens);

  return <Inicio itens={itens} hoje={hoje} nome={membro.nome} data={dataPorExtenso(hoje)} sugestao={sugestao} lembranca={lembranca} />;
}

function Carregando() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-4 px-5 lg:px-0">
      <div className="h-16 rounded-2xl bg-surface-2" />
      <div className="h-64 rounded-3xl bg-surface-2" />
      <div className="h-16 rounded-[20px] bg-surface-2" />
    </div>
  );
}

export default function Page() {
  return (
    <AppShell ativa="inicio">
      <main className="mx-auto flex max-w-md flex-col pb-32 pt-[max(1.5rem,env(safe-area-inset-top))] md:max-w-xl lg:max-w-6xl lg:px-12 lg:pb-12 lg:pt-12">
        <Suspense fallback={<Carregando />}>
          <Conteudo />
        </Suspense>
      </main>
    </AppShell>
  );
}
