import Link from "next/link";
import { mesCurto, periodo, preco } from "@/lib/datas";
import { corTipo, nomeStatus, nomeTipo } from "@/lib/tipos";
import type { Item, ItemStatus, ItemTipo } from "@/lib/types";
import { IconTipo } from "./icons";

/** Etiqueta do tipo: ícone + nome, no pastel do tipo */
export function EtiquetaTipo({ tipo, className = "" }: { tipo: ItemTipo; className?: string }) {
  const Icone = IconTipo[tipo];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-extrabold ${corTipo[tipo].fundo} ${corTipo[tipo].texto} ${className}`}
    >
      <Icone size={12} strokeWidth={1.8} />
      {nomeTipo[tipo]}
    </span>
  );
}

const estiloStatus: Record<ItemStatus, string> = {
  feito: "bg-primary text-on-primary",
  planejado: "bg-plan text-on-plan",
  quero_ir: "border border-line text-ink-2",
  descartado: "border border-dashed border-line text-ink-2",
};

const marcaStatus: Record<ItemStatus, string> = { feito: "✓", planejado: "●", quero_ir: "○", descartado: "–" };

export function EtiquetaStatus({ status }: { status: ItemStatus }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-extrabold ${estiloStatus[status]}`}>
      <span aria-hidden="true">{marcaStatus[status]}</span>
      {nomeStatus[status]}
    </span>
  );
}

/** Miniatura quadrada: a capa, ou o ícone do tipo sobre o pastel. `anel` contorna na cor do tipo. */
export function Miniatura({
  item,
  className = "size-14 rounded-[15px]",
  anel = true,
  tamanhoIcone = 24,
}: {
  item: Pick<Item, "tipo" | "capaUrl">;
  className?: string;
  anel?: boolean;
  tamanhoIcone?: number;
}) {
  const cor = corTipo[item.tipo];
  const contorno = anel ? `ring-3 ${cor.anel}` : "";
  if (item.capaUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={item.capaUrl} alt="" loading="lazy" className={`flex-none object-cover ${item.tipo === "evento" ? "object-[50%_22%]" : ""} ${cor.fundo} ${contorno} ${className}`} />;
  }
  const Icone = IconTipo[item.tipo];
  return (
    <span aria-hidden="true" className={`flex flex-none items-center justify-center ${cor.fundo} ${cor.texto} ${contorno} ${className}`}>
      <Icone size={tamanhoIcone} />
    </span>
  );
}

/** "18–26 dez", "jul 2027" ou nada */
export function quandoCurto(item: Pick<Item, "dataInicio" | "dataFim" | "mesEstimado">) {
  if (item.dataInicio) return periodo(item.dataInicio, item.dataFim);
  if (item.mesEstimado) return `${mesCurto(item.mesEstimado)} ${item.mesEstimado.slice(0, 4)}`;
  return undefined;
}

/** Valor da linha: o gasto real de quem já foi, senão o previsto */
export function valorItem(item: Pick<Item, "status" | "gastoReal" | "custoEstimado">) {
  const v = preco(item.status === "feito" && item.gastoReal !== undefined ? item.gastoReal : item.custoEstimado);
  return v && v.charAt(0).toUpperCase() + v.slice(1);
}

/** Linha de item: foto, nome, etiquetas de tipo e status, lugar e data, valor. Usada na Início e na Nossa lista. */
export function LinhaItem({ item, extra }: { item: Item; extra?: string }) {
  const sub = [item.local, quandoCurto(item), extra].filter(Boolean).join(" · ");
  const valor = valorItem(item);

  return (
    <Link
      href={`/item/${item.id}`}
      className="group flex items-center gap-3 rounded-[20px] border border-line-2 bg-surface py-[9px] pl-[9px] pr-3 text-ink no-underline transition-[border-color] duration-150 hover:border-line"
    >
      <Miniatura item={item} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-bold leading-tight group-hover:underline">{item.titulo}</span>
        <span className="mb-[3px] mt-1 flex flex-wrap gap-1.5">
          <EtiquetaTipo tipo={item.tipo} />
          <EtiquetaStatus status={item.status} />
        </span>
        {sub && <span className="truncate text-[13px] text-ink-2">{sub}</span>}
      </div>
      {valor && <span className="mt-[3px] self-start whitespace-nowrap text-[13px] font-bold">{valor}</span>}
    </Link>
  );
}
