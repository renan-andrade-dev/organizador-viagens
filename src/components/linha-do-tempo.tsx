"use client";

import Link from "next/link";
import { useState } from "react";
import { ideiaDe } from "@/lib/casal";
import { mesCurto, preco } from "@/lib/datas";
import { nomeTipo } from "@/lib/tipos";
import type { Item, ItemStatus, ItemTipo } from "@/lib/types";
import { CapaItem } from "./capa-item";

const abas: { status: ItemStatus; label: string; vazio: string; convite: string }[] = [
  { status: "planejado", label: "Em breve", vazio: "Nada planejado por enquanto.", convite: "Marcar alguma coisa" },
  { status: "quero_ir", label: "Quero ir", vazio: "A lista de desejos está vazia.", convite: "Guardar uma ideia" },
  { status: "feito", label: "Feitos", vazio: "Ainda não tem nada feito por aqui.", convite: "Registrar algo que já fizeram" },
];

const ordemTipos: ItemTipo[] = ["viagem", "role", "evento", "esporte"];

const corTipo: Record<ItemTipo, string> = {
  viagem: "bg-dot-viagem border-dot-viagem",
  role: "bg-dot-role border-dot-role",
  evento: "bg-dot-evento border-dot-evento",
  esporte: "bg-dot-esporte border-dot-esporte",
};

function chaveData(item: Item) {
  return item.dataInicio ?? `${item.mesEstimado ?? "9999-12"}-99`;
}

function Cartao({ item, subtitulo }: { item: Item; subtitulo: string }) {
  return (
    <Link href={`/item/${item.id}`} className="group flex items-center gap-3 rounded-2xl text-ink no-underline">
      <CapaItem item={item} className="size-14 flex-none rounded-[14px]" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate font-bold group-hover:underline">{item.titulo}</span>
        <span className="truncate text-[13px] text-ink-2">{subtitulo}</span>
      </div>
    </Link>
  );
}

/** Linha com data à esquerda: "Em breve" e "Feitos" */
function LinhaComData({ item, ultima }: { item: Item; ultima: boolean }) {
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
        <span className={`mt-1.5 size-2.5 rounded-full border-2 ${corTipo[item.tipo]} ${semDia ? "bg-transparent!" : ""}`} />
        {!ultima && <span className="w-[1.5px] flex-1 bg-line" />}
      </div>
      <div className="mb-3.5">
        <Cartao item={item} subtitulo={subtitulo} />
      </div>
    </li>
  );
}

/** Desejo não tem data: lista simples, com a cor do tipo e de quem foi a ideia */
function LinhaDesejo({ item }: { item: Item }) {
  const quando = item.mesEstimado && `${mesCurto(item.mesEstimado)} ${item.mesEstimado.slice(0, 4)}`;
  const subtitulo = [item.local, quando, ideiaDe(item.sugeridoPor)].filter(Boolean).join(" · ") || nomeTipo[item.tipo];

  return (
    <li className="flex items-center gap-3 py-2">
      <span className={`size-2.5 flex-none rounded-full ${corTipo[item.tipo]}`} aria-label={nomeTipo[item.tipo]} role="img" />
      <div className="min-w-0 flex-1">
        <Cartao item={item} subtitulo={subtitulo} />
      </div>
    </li>
  );
}

export function LinhaDoTempo({ itens }: { itens: Item[] }) {
  // Abre na primeira aba que tem alguma coisa
  const [aba, setAba] = useState<ItemStatus>(() => abas.find((a) => itens.some((i) => i.status === a.status))?.status ?? "planejado");
  const [tipo, setTipo] = useState<ItemTipo | "todos">("todos");
  const atual = abas.find((a) => a.status === aba);
  const deixados = itens.filter((i) => i.status === "descartado").length;

  const daAba = itens.filter((i) => i.status === aba);
  const tiposDaAba = ordemTipos.filter((t) => daAba.some((i) => i.tipo === t));
  // Se o tipo filtrado não existe nesta aba, mostra tudo
  const filtro = tipo !== "todos" && tiposDaAba.includes(tipo) ? tipo : "todos";

  const lista = daAba.filter((i) => filtro === "todos" || i.tipo === filtro);
  // Desejos: os mais recentes primeiro (ordem em que chegam do banco). O resto: por data.
  if (aba !== "quero_ir") lista.sort((a, b) => (aba === "planejado" ? 1 : -1) * chaveData(a).localeCompare(chaveData(b)));

  return (
    <section className="flex flex-col gap-3.5 px-5 lg:px-0">
      <div role="tablist" aria-label="Filtrar por status" className="flex gap-1.5 rounded-full bg-surface-2 p-1">
        {abas.map((a) => {
          const total = itens.filter((i) => i.status === a.status).length;
          return (
            <button
              key={a.status}
              type="button"
              role="tab"
              id={`aba-${a.status}`}
              aria-selected={a.status === aba}
              aria-controls="painel-linha-do-tempo"
              onClick={() => setAba(a.status)}
              className={`min-h-10 flex-1 rounded-full text-sm transition-colors ${
                a.status === aba ? "bg-surface font-bold text-ink shadow-soft dark:bg-line" : "font-semibold text-ink-2 hover:text-ink"
              }`}
            >
              {a.label}
              {total > 0 && <span className="ml-1.5 text-xs font-semibold text-ink-2">{total}</span>}
            </button>
          );
        })}
      </div>

      {/* Filtro por tipo: só aparece quando a aba mistura mais de um */}
      {tiposDaAba.length > 1 && (
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
          {(["todos", ...tiposDaAba] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === filtro}
              onClick={() => setTipo(t)}
              className={`flex min-h-9 flex-none items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold transition-colors ${
                t === filtro ? "border-primary bg-primary text-on-primary" : "border-line text-ink-2 hover:text-ink"
              }`}
            >
              {t !== "todos" && <span className={`size-2 rounded-full ${corTipo[t]} ${t === filtro ? "border-on-primary! bg-on-primary!" : ""}`} />}
              {t === "todos" ? "Tudo" : nomeTipo[t]}
            </button>
          ))}
        </div>
      )}

      <div
        role="tabpanel"
        id="painel-linha-do-tempo"
        aria-labelledby={atual ? `aba-${aba}` : undefined}
        aria-label={atual ? undefined : "Deixamos pra lá"}
      >
        {lista.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <p className="text-center text-ink-2">{atual?.vazio ?? "Nada por aqui."}</p>
            {/* Só na aba vazia: com itens na lista, o botão + da barra já resolve */}
            {atual && daAba.length === 0 && (
              <Link
                href={`/novo?status=${atual.status}`}
                className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-dashed border-line px-4 text-sm font-bold text-ink no-underline transition-colors hover:border-link"
              >
                <span aria-hidden="true" className="text-lg leading-none text-link">+</span>
                {atual.convite}
              </Link>
            )}
          </div>
        ) : aba === "planejado" || aba === "feito" ? (
          <ol className="flex flex-col">
            {lista.map((item, i) => (
              <LinhaComData key={item.id} item={item} ultima={i === lista.length - 1} />
            ))}
          </ol>
        ) : (
          <ul className="flex flex-col">
            {lista.map((item) => (
              <LinhaDesejo key={item.id} item={item} />
            ))}
          </ul>
        )}
      </div>

      {/* O que deixamos pra lá não tem aba: fica num atalho discreto, só quando existe */}
      {(deixados > 0 || aba === "descartado") && (
        <button
          type="button"
          aria-pressed={aba === "descartado"}
          onClick={() => setAba(aba === "descartado" ? "quero_ir" : "descartado")}
          className="min-h-10 self-center rounded-full px-4 text-sm font-semibold text-ink-2 hover:text-ink"
        >
          {aba === "descartado" ? "Voltar pra lista" : `Ver o que deixamos pra lá (${deixados})`}
        </button>
      )}
    </section>
  );
}
