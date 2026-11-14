import Link from "next/link";
import { contagemRegressiva, periodo, valorCurto } from "@/lib/datas";
import type { Item } from "@/lib/types";
import { CapaItem } from "./capa-item";
import { Numero } from "./numero";

export function ProximaViagem({ viagem, hoje }: { viagem: Item; hoje: string }) {
  const contagem = contagemRegressiva(hoje, viagem.dataInicio!);

  return (
    <Link
      href={`/item/${viagem.id}`}
      aria-label={`Próxima viagem: ${viagem.titulo}`}
      className="mx-5 block overflow-hidden rounded-[26px] bg-surface text-ink no-underline shadow-card transition-transform hover:-translate-y-0.5"
    >
      <div className="relative">
        <CapaItem item={viagem} inicial={false} className="block aspect-[7/5] w-full lg:aspect-[16/7]" />
        <div className="absolute bottom-4 left-[18px] flex flex-col gap-0.5 text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.35)]">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Próxima viagem</span>
          <h2 className="font-display text-[38px] leading-tight lg:text-5xl">{viagem.titulo}</h2>
        </div>
        {viagem.dataInicio && (
          <span className="absolute right-3.5 top-3.5 rounded-full bg-bg px-3 py-2 text-[13px] font-bold">
            {periodo(viagem.dataInicio, viagem.dataFim)}
          </span>
        )}
      </div>
      <div className="grid grid-cols-3 px-1.5 py-3.5">
        <Numero valor={contagem.valor} rotulo={contagem.rotulo} destaque />
        {viagem.mala && <Numero valor={`${viagem.mala.prontos}/${viagem.mala.total}`} rotulo="itens na mala" />}
        {viagem.custoEstimado !== undefined && <Numero valor={valorCurto(viagem.custoEstimado)} rotulo="orçamento" />}
      </div>
    </Link>
  );
}

export function SemProximaViagem() {
  return (
    <section className="mx-5 flex flex-col items-start gap-2 rounded-[26px] bg-surface p-6 shadow-card lg:p-8">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-eyebrow">Próxima viagem</span>
      <p className="font-display text-2xl">Nenhuma viagem marcada ainda.</p>
      <p className="font-hand text-2xl text-ink-2">bora sortear uma?</p>
    </section>
  );
}
