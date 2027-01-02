import Link from "next/link";
import { ideiaDe } from "@/lib/casal";
import { diaCurto, diasEntre, periodo } from "@/lib/datas";
import { corTipo, nomeTipo } from "@/lib/tipos";
import type { Item, ItemTipo } from "@/lib/types";
import { CapaItem } from "./capa-item";
import { IconTipo } from "./icons";
import { Miniatura, valorItem } from "./linha-item";

const chamada: Record<ItemTipo, string> = {
  viagem: "Próxima viagem",
  role: "Próximo rolê",
  evento: "Próximo evento",
  esporte: "Próximo esporte",
};

/** Selo redondo da contagem: "7 dias", "1 dia", "hoje", "agora" (viagem em andamento) */
function Selo({ hoje, data }: { hoje: string; data: string }) {
  const dias = diasEntre(hoje, data);
  const [numero, rotulo] = dias > 0 ? [String(dias), dias === 1 ? "dia" : "dias"] : [dias === 0 ? "hoje" : "agora", ""];
  return (
    <span
      role="img"
      aria-label={dias > 0 ? `faltam ${numero} ${rotulo}` : dias === 0 ? "é hoje" : "em andamento"}
      className="absolute -bottom-6 right-3.5 flex size-[70px] flex-col items-center justify-center rounded-full border-[3px] border-surface bg-selo text-on-selo"
    >
      <b className={`font-display leading-none ${rotulo ? "text-2xl" : "text-lg"}`}>{numero}</b>
      {rotulo && <span className="mt-0.5 text-[10px] font-extrabold uppercase tracking-[0.05em]">{rotulo}</span>}
    </span>
  );
}

/** Destaque da Início: o próximo compromisso marcado, de qualquer tipo */
export function ProximoCompromisso({ item, hoje }: { item: Item; hoje: string }) {
  const Icone = IconTipo[item.tipo];
  const quando = item.dataFim ? periodo(item.dataInicio!, item.dataFim) : diaCurto(item.dataInicio!);
  const linha = [quando, item.local, valorItem(item)].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/item/${item.id}`}
      aria-label={`${chamada[item.tipo]}: ${item.titulo}`}
      className="group mx-5 block overflow-hidden rounded-3xl border border-line bg-surface text-ink no-underline shadow-card lg:mx-0"
    >
      <div className="relative">
        <CapaItem item={item} inicial={false} className="block h-[146px] w-full lg:h-[230px]" />
        <span
          className={`absolute left-3.5 top-3.5 inline-flex items-center gap-[5px] rounded-full bg-surface px-[11px] py-[5px] text-xs font-extrabold ${corTipo[item.tipo].texto}`}
        >
          <Icone size={13} strokeWidth={1.8} />
          {[nomeTipo[item.tipo], item.categoria].filter(Boolean).join(" · ")}
        </span>
        <Selo hoje={hoje} data={item.dataInicio!} />
      </div>
      <div className="px-[18px] pb-4 pt-3.5">
        <p className="pr-20 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">Próximo compromisso</p>
        <p className="mb-1 mt-[3px] font-display text-[22px] leading-tight text-balance group-hover:underline">{item.titulo}</p>
        <p className="text-sm text-ink-2">{linha}</p>
      </div>
    </Link>
  );
}

export function SemProximoCompromisso() {
  return (
    <section className="mx-5 flex flex-col items-start gap-1 rounded-3xl border border-line bg-surface p-5 shadow-card lg:mx-0 lg:p-7">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">Próximo compromisso</p>
      <p className="font-display text-[22px] leading-tight">Nada marcado por enquanto.</p>
      <Link href="/lista?status=quero_ir" className="mt-1 flex min-h-11 items-center text-[13px] font-extrabold no-underline">
        Escolher algo da nossa lista
      </Link>
    </section>
  );
}

/** Um item da lista de desejos em destaque, para a lista não virar depósito (muda a cada visita) */
export function Sugestao({ item }: { item: Item }) {
  const ideia = ideiaDe(item.sugeridoPor);

  return (
    <div className="mx-5 flex items-center gap-3 rounded-[20px] bg-sugestao p-2.5 lg:mx-0">
      <Miniatura item={item} anel={false} className="size-[46px] rounded-[13px]" tamanhoIcone={20} />
      <p className="min-w-0 text-[13px] leading-[1.3] text-on-sugestao">
        Que tal tirar da lista?
        <Link href={`/item/${item.id}`} className="block truncate text-[15px] font-bold text-ink no-underline hover:underline">
          {item.titulo}
        </Link>
        {ideia ?? nomeTipo[item.tipo]}
      </p>
      <Link
        href={`/item/${item.id}`}
        aria-label={`Planejar ${item.titulo}`}
        className="pressionavel ml-auto flex h-11 flex-none items-center rounded-full border border-line bg-surface px-4 text-[13px] font-extrabold text-ink no-underline"
      >
        Planejar
      </Link>
    </div>
  );
}
