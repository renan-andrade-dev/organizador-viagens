import { diasEntre, periodo, valorCurto } from "@/lib/datas";
import type { Item } from "@/lib/types";
import { Capa } from "./capa";

function Numero({ valor, rotulo, destaque }: { valor: string; rotulo: string; destaque?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-0.5 border-line not-last:border-r">
      <span className={`font-display text-[26px] leading-tight ${destaque ? "text-accent-text" : ""}`}>{valor}</span>
      <span className="text-xs text-ink-2">{rotulo}</span>
    </div>
  );
}

export function ProximaViagem({ viagem, hoje }: { viagem: Item; hoje: string }) {
  const dias = diasEntre(hoje, viagem.dataInicio!);
  const contagem =
    dias > 1 ? { valor: String(dias), rotulo: "dias pra ir" }
    : dias === 1 ? { valor: "1", rotulo: "dia pra ir" }
    : { valor: "hoje", rotulo: dias === 0 ? "é o dia!" : "em viagem" };

  return (
    <section aria-label="Próxima viagem" className="mx-5 overflow-hidden rounded-[26px] bg-surface shadow-card">
      <div className="relative">
        <Capa nome={viagem.capa} className="block aspect-[7/5] w-full lg:aspect-[16/7]" />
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
    </section>
  );
}

export function SemProximaViagem() {
  return (
    <section className="mx-5 flex flex-col items-start gap-2 rounded-[26px] bg-surface p-6 shadow-card">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-eyebrow">Próxima viagem</span>
      <p className="font-display text-2xl">Nenhuma viagem marcada ainda.</p>
      <p className="font-hand text-2xl text-ink-2">bora sortear uma?</p>
    </section>
  );
}
