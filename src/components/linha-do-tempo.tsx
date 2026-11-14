"use client";

import Link from "next/link";
import { useState } from "react";
import { mesCurto, preco } from "@/lib/datas";
import { nomeTipo } from "@/lib/tipos";
import type { Item, ItemStatus, ItemTipo } from "@/lib/types";
import { CapaItem } from "./capa-item";

const abas: { status: ItemStatus; label: string; vazio: string }[] = [
  { status: "planejado", label: "Em breve", vazio: "Nada planejado por enquanto." },
  { status: "quero_ir", label: "Quero ir", vazio: "A lista de desejos está vazia." },
  { status: "feito", label: "Feitos", vazio: "Ainda não tem nada feito por aqui." },
];

const vazioDescartados = "Nada descartado.";


const corTipo: Record<ItemTipo, string> = {
  viagem: "bg-dot-viagem border-dot-viagem",
  role: "bg-dot-role border-dot-role",
  evento: "bg-dot-evento border-dot-evento",
  esporte: "bg-dot-esporte border-dot-esporte",
};

function chaveData(item: Item) {
  return item.dataInicio ?? `${item.mesEstimado ?? "9999-12"}-99`;
}

function Linha({ item, ultima }: { item: Item; ultima: boolean }) {
  const subtitulo = [nomeTipo[item.tipo], item.local, preco(item.custoEstimado)].filter(Boolean).join(" · ");
  const semDia = !item.dataInicio;
  const mes = item.dataInicio ?? item.mesEstimado;

  return (
    <li className="grid min-h-[86px] grid-cols-[54px_18px_minmax(0,1fr)] items-start">
      <div className="flex flex-col pt-0.5">
        <span className="font-display text-[22px] leading-none">
          {semDia ? (mes ? mesCurto(mes) : "—") : Number(item.dataInicio!.slice(8))}
        </span>
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2">
          {semDia ? "sem dia" : mesCurto(item.dataInicio!)}
        </span>
      </div>
      <div className="flex h-full flex-col items-center">
        <span
          className={`mt-1.5 size-2.5 rounded-full border-2 ${corTipo[item.tipo]} ${semDia ? "bg-transparent!" : ""}`}
        />
        {!ultima && <span className="w-[1.5px] flex-1 bg-line" />}
      </div>
      <Link href={`/item/${item.id}`} className="group mb-3.5 flex items-center gap-3 rounded-2xl text-ink no-underline">
        <CapaItem item={item} className="size-14 flex-none rounded-[14px]" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-bold group-hover:underline">{item.titulo}</span>
          <span className="truncate text-[13px] text-ink-2">{subtitulo}</span>
        </div>
      </Link>
    </li>
  );
}

export function LinhaDoTempo({ itens }: { itens: Item[] }) {
  const [aba, setAba] = useState<ItemStatus>("planejado");
  const atual = abas.find((a) => a.status === aba);
  const descartados = itens.filter((i) => i.status === "descartado").length;

  const lista = itens
    .filter((i) => i.status === aba)
    .sort((a, b) => (aba === "feito" ? -1 : 1) * chaveData(a).localeCompare(chaveData(b)));

  return (
    <section className="flex flex-col gap-3.5 px-5 lg:px-0">
      <div role="tablist" aria-label="Filtrar" className="flex gap-1.5 rounded-full bg-surface-2 p-1">
        {abas.map((a) => (
          <button
            key={a.status}
            type="button"
            role="tab"
            id={`aba-${a.status}`}
            aria-selected={a.status === aba}
            aria-controls="painel-linha-do-tempo"
            onClick={() => setAba(a.status)}
            className={`min-h-10 flex-1 rounded-full text-sm transition-colors ${
              a.status === aba
                ? "bg-surface font-bold text-ink shadow-soft dark:bg-line"
                : "font-semibold text-ink-2 hover:text-ink"
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="painel-linha-do-tempo" aria-labelledby={atual ? `aba-${aba}` : undefined} aria-label={atual ? undefined : "Descartados"}>
        {lista.length === 0 ? (
          <p className="py-6 text-center text-ink-2">{atual?.vazio ?? vazioDescartados}</p>
        ) : (
          <ol className="flex flex-col">
            {lista.map((item, i) => (
              <Linha key={item.id} item={item} ultima={i === lista.length - 1} />
            ))}
          </ol>
        )}
      </div>

      {/* Descartados não têm aba: ficam num atalho discreto, só quando existem */}
      {(descartados > 0 || aba === "descartado") && (
        <button
          type="button"
          aria-pressed={aba === "descartado"}
          onClick={() => setAba(aba === "descartado" ? "planejado" : "descartado")}
          className="min-h-10 self-center rounded-full px-4 text-sm font-semibold text-ink-2 hover:text-ink"
        >
          {aba === "descartado" ? "Voltar pra lista" : `Ver descartados (${descartados})`}
        </button>
      )}
    </section>
  );
}
