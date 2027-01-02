import Link from "next/link";
import { ideiaDe } from "@/lib/casal";
import { diaCurto, diasEntre, mesPorExtenso, periodo } from "@/lib/datas";
import { corTipo, nomeTipo, ordemTipos } from "@/lib/tipos";
import type { Item } from "@/lib/types";
import { CapaItem } from "./capa-item";
import { IconTipo } from "./icons";
import { Miniatura, valorItem } from "./linha-item";

/** Selo redondo da contagem: "7 dias", "1 dia", "hoje", "agora" (viagem em andamento) */
function Selo({ hoje, data }: { hoje: string; data: string }) {
  const dias = diasEntre(hoje, data);
  const [numero, rotulo] = dias > 0 ? [String(dias), dias === 1 ? "dia" : "dias"] : [dias === 0 ? "hoje" : "agora", ""];
  return (
    <span
      role="img"
      aria-label={dias > 0 ? `faltam ${numero} ${rotulo}` : dias === 0 ? "é hoje" : "em andamento"}
      className="absolute right-4 top-4 flex size-[70px] flex-col items-center justify-center rounded-full border-[3px] border-surface bg-selo text-on-selo"
    >
      <b className={`font-display leading-none ${rotulo ? "text-2xl" : "text-lg"}`}>{numero}</b>
      {rotulo && <span className="mt-0.5 text-[10px] font-extrabold uppercase tracking-[0.05em]">{rotulo}</span>}
    </span>
  );
}

/** Cartão grande da Início: a foto ocupa tudo e o texto vai por cima, sobre um degradê escuro */
function Destaque({
  item,
  chamada,
  linha,
  botao,
  alto = false,
  children,
}: {
  item: Item;
  chamada: string;
  linha: string;
  botao?: string;
  alto?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Link
      href={`/item/${item.id}`}
      aria-label={`${chamada}: ${item.titulo}`}
      className={`pressionavel group relative mx-5 block overflow-hidden rounded-[26px] no-underline shadow-card lg:mx-0 lg:h-[400px] ${alto ? "h-[372px]" : "h-[246px]"}`}
    >
      <CapaItem
        item={{ ...item, capaUrl: item.capaGrandeUrl ?? item.capaUrl }}
        inicial={false}
        className="absolute inset-0 size-full"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-transparent from-30% via-[#2b171f]/60 via-62% to-[#2b171f]/90 dark:via-black/55 dark:to-black/85"
      />
      {children}
      <span className="absolute inset-x-5 bottom-[18px] flex flex-col items-start text-white">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.08em]">{chamada}</span>
        <span className="my-[3px] line-clamp-2 font-display text-[28px] leading-[1.15] text-balance group-hover:underline">{item.titulo}</span>
        {linha && <span className="text-sm">{linha}</span>}
        {botao && (
          <span className="mt-3 flex h-11 items-center rounded-full bg-surface px-[18px] text-sm font-extrabold text-ink">{botao}</span>
        )}
      </span>
    </Link>
  );
}

/** Destaque da Início: o próximo compromisso marcado, de qualquer tipo */
export function ProximoCompromisso({ item, hoje }: { item: Item; hoje: string }) {
  const Icone = IconTipo[item.tipo];
  const quando = item.dataFim ? periodo(item.dataInicio!, item.dataFim) : diaCurto(item.dataInicio!);

  return (
    <Destaque item={item} chamada="Próximo compromisso" linha={[quando, item.local, valorItem(item)].filter(Boolean).join(" · ")}>
      <span
        className={`absolute left-4 top-4 inline-flex items-center gap-[5px] rounded-full bg-surface px-3 py-1.5 text-xs font-extrabold ${corTipo[item.tipo].texto}`}
      >
        <Icone size={13} strokeWidth={1.8} />
        {[nomeTipo[item.tipo], item.categoria].filter(Boolean).join(" · ")}
      </span>
      <Selo hoje={hoje} data={item.dataInicio!} />
    </Destaque>
  );
}

/** Sem nada marcado: uma lembrança do que já fizeram, sorteada a cada visita */
export function Lembranca({ item }: { item: Item }) {
  return (
    <Destaque
      item={item}
      chamada="Uma lembrança de vocês"
      linha={[item.local, item.dataInicio && mesPorExtenso(item.dataInicio)].filter(Boolean).join(" · ")}
      botao="Relembrar"
      alto
    />
  );
}

/** Sem nada marcado e sem nada feito: uma ideia da lista de desejos em destaque */
export function IdeiaEmDestaque({ item }: { item: Item }) {
  return <Destaque item={item} chamada="Que tal tirar da lista?" linha={item.local ?? ""} botao="Planejar" alto />;
}

/** Atalhos coloridos para guardar algo novo, um por tipo */
export function AtalhosTipos({ titulo }: { titulo: string }) {
  return (
    <section className="mt-[22px] px-5 lg:px-0" aria-labelledby="atalhos-tipos">
      <h2 id="atalhos-tipos" className="mb-3 font-display text-xl">
        {titulo}
      </h2>
      <ul className="grid grid-cols-4 gap-2 lg:gap-3">
        {ordemTipos.map((tipo) => {
          const Icone = IconTipo[tipo];
          return (
            <li key={tipo}>
              <Link
                href={`/novo?tipo=${tipo}`}
                aria-label={`Guardar: ${nomeTipo[tipo]}`}
                className={`pressionavel flex flex-col items-center gap-[7px] rounded-[20px] pb-[11px] pt-[13px] text-[13px] font-extrabold no-underline ${corTipo[tipo].fundo} ${corTipo[tipo].texto}`}
              >
                <span className="flex size-[42px] items-center justify-center rounded-full bg-white/70 dark:bg-white/5">
                  <Icone size={22} />
                </span>
                {nomeTipo[tipo]}
              </Link>
            </li>
          );
        })}
      </ul>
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
