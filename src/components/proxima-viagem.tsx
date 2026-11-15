import Link from "next/link";
import { ideiaDe } from "@/lib/casal";
import { contagemRegressiva, periodo, valorCurto } from "@/lib/datas";
import { nomeTipo } from "@/lib/tipos";
import type { Item, ItemTipo } from "@/lib/types";
import { CapaItem } from "./capa-item";
import { Numero } from "./numero";

const chamada: Record<ItemTipo, string> = {
  viagem: "Próxima viagem",
  role: "Próximo rolê",
  evento: "Próximo evento",
  esporte: "Próximo esporte",
};

/** Destaque da Início: o próximo compromisso marcado, de qualquer tipo */
export function ProximoCompromisso({ item, hoje }: { item: Item; hoje: string }) {
  const contagem = contagemRegressiva(hoje, item.dataInicio!);
  const numeros = [
    <Numero key="contagem" valor={contagem.valor} rotulo={contagem.rotulo} destaque />,
    item.mala && <Numero key="mala" valor={`${item.mala.prontos}/${item.mala.total}`} rotulo="itens na mala" />,
    item.custoEstimado !== undefined && (
      <Numero
        key="custo"
        valor={item.custoEstimado === 0 ? "grátis" : valorCurto(item.custoEstimado)}
        rotulo={item.tipo === "viagem" ? "orçamento" : item.tipo === "evento" ? "ingresso" : "previsto"}
      />
    ),
  ].filter(Boolean);

  return (
    <Link
      href={`/item/${item.id}`}
      aria-label={`${chamada[item.tipo]}: ${item.titulo}`}
      className="mx-5 block overflow-hidden rounded-[26px] bg-surface text-ink no-underline shadow-card transition-transform hover:-translate-y-0.5"
    >
      <div className="relative">
        <CapaItem item={item} inicial={false} className="block aspect-[7/5] w-full lg:aspect-[16/7]" />
        {/* Escurecido na base: o título continua legível sobre fotos claras ou cheias de detalhe */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-black/65 via-black/25 to-transparent" />
        <div className="absolute inset-x-[18px] bottom-4 flex flex-col gap-0.5 text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.35)]">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em]">{chamada[item.tipo]}</span>
          <h2 className="font-display text-[clamp(28px,8.5vw,38px)] leading-tight text-balance lg:text-5xl">{item.titulo}</h2>
          {item.local && <span className="text-sm font-medium">{item.local}</span>}
        </div>
        <span className="absolute right-3.5 top-3.5 rounded-full bg-bg px-3 py-2 text-[13px] font-bold">
          {periodo(item.dataInicio!, item.dataFim)}
        </span>
      </div>
      <div className="grid px-1.5 py-3.5" style={{ gridTemplateColumns: `repeat(${numeros.length}, minmax(0, 1fr))` }}>
        {numeros}
      </div>
    </Link>
  );
}

export function SemProximoCompromisso() {
  return (
    <section className="mx-5 flex flex-col items-start gap-2 rounded-[26px] bg-surface p-6 shadow-card lg:p-8">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-eyebrow">Próximo compromisso</span>
      <p className="font-display text-2xl">Nada marcado por enquanto.</p>
      <p className="font-hand text-2xl text-ink-2">bora escolher algo da lista?</p>
    </section>
  );
}

/** Um item da lista de desejos em destaque, para a lista não virar depósito (muda a cada visita) */
export function Sugestao({ item }: { item: Item }) {
  const detalhe = [nomeTipo[item.tipo], item.local, ideiaDe(item.sugeridoPor)].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/item/${item.id}`}
      className="group mx-5 flex items-center gap-3.5 rounded-[22px] border-[1.5px] border-dashed border-line p-3 text-ink no-underline transition-colors hover:border-link"
    >
      <CapaItem item={item} className="size-16 flex-none rounded-2xl" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-hand text-xl leading-none text-ink-2">que tal tirar da lista?</span>
        <span className="truncate font-display text-xl leading-tight group-hover:underline">{item.titulo}</span>
        <span className="truncate text-[13px] text-ink-2">{detalhe}</span>
      </span>
    </Link>
  );
}
