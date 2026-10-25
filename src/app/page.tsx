import { connection } from "next/server";
import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { IconRoleta } from "@/components/icons";
import { LinhaDoTempo } from "@/components/linha-do-tempo";
import { ProximaViagem, SemProximaViagem } from "@/components/proxima-viagem";
import { ThemeToggle } from "@/components/theme-toggle";
import { dataPorExtenso, hojeSP } from "@/lib/datas";
import { itens } from "@/lib/sample-data";

async function Inicio() {
  // A tela depende da data de hoje (contagem regressiva), então renderiza a cada acesso.
  await connection();
  const hoje = hojeSP();

  const proxima = itens
    .filter((i) => i.tipo === "viagem" && i.status === "planejado" && i.dataInicio && (i.dataFim ?? i.dataInicio) >= hoje)
    .sort((a, b) => a.dataInicio!.localeCompare(b.dataInicio!))[0];

  return (
    <>
      <header className="flex flex-col gap-1 px-5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-ink-2">{dataPorExtenso(hoje)}</span>
          <ThemeToggle />
        </div>
        <div className="flex items-end justify-between gap-3">
          <h1 className="font-display text-[clamp(26px,7.6vw,30px)] leading-[1.1] text-balance">Oi, Renan &amp; Ingrid</h1>
          <button
            type="button"
            aria-label="Girar a roleta"
            className="flex size-12 flex-none items-center justify-center rounded-full bg-accent text-on-accent"
          >
            <IconRoleta />
          </button>
        </div>
      </header>

      {proxima ? <ProximaViagem viagem={proxima} hoje={hoje} /> : <SemProximaViagem />}

      <LinhaDoTempo itens={itens} />
    </>
  );
}

function Carregando() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-5 px-5">
      <div className="h-16 rounded-2xl bg-surface-2" />
      <div className="h-80 rounded-[26px] bg-surface-2" />
      <div className="h-11 rounded-full bg-surface-2" />
    </div>
  );
}

export default function Page() {
  return (
    <>
      <main className="mx-auto flex max-w-md flex-col gap-5 pb-32 pt-6">
        <Suspense fallback={<Carregando />}>
          <Inicio />
        </Suspense>
      </main>
      <BottomNav ativa="inicio" />
    </>
  );
}
