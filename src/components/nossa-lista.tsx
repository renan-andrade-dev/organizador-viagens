"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { corTipo, nomeStatus, nomeTipoPlural, ordemTipos } from "@/lib/tipos";
import type { Item, ItemStatus, ItemTipo } from "@/lib/types";
import { IconBusca, IconCheck, IconLista, IconMais, IconOrdenar, IconTipo } from "./icons";
import { LinhaItem } from "./linha-item";

export type Ordem = "data" | "recentes" | "nota";

export type Filtros = { tipo?: ItemTipo; status?: ItemStatus; q: string; ordem: Ordem };

const STATUS: ItemStatus[] = ["quero_ir", "planejado", "feito", "descartado"];
const ORDENS: { id: Ordem; nome: string }[] = [
  { id: "data", nome: "Data" },
  { id: "recentes", nome: "Recentes" },
  { id: "nota", nome: "Nota" },
];

const singular: Record<ItemTipo, string> = { viagem: "viagem", role: "rolê", evento: "evento", esporte: "esporte" };

function contagem(n: number, tipo?: ItemTipo) {
  if (!tipo) return `${n} ${n === 1 ? "item" : "itens"}`;
  return `${n} ${n === 1 ? singular[tipo] : nomeTipoPlural[tipo].toLowerCase()}`;
}

/** Sem acento e em minúsculas, para "role" achar "Rolê" */
const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const combina = (i: Item, termo: string) =>
  normalizar([i.titulo, i.local, i.categoria].filter(Boolean).join(" ")).includes(termo);

/** Data: planejados pelo que vem primeiro, depois o que já fizeram (mais recente antes), depois os desejos */
const rankStatus: Record<ItemStatus, number> = { planejado: 0, feito: 1, quero_ir: 2, descartado: 3 };
const chaveData = (i: Item) => i.dataInicio ?? (i.mesEstimado ? `${i.mesEstimado}-99` : undefined);

function porData(a: Item, b: Item) {
  if (a.status !== b.status) return rankStatus[a.status] - rankStatus[b.status];
  const da = chaveData(a);
  const db = chaveData(b);
  if (!da || !db) return da ? -1 : db ? 1 : 0;
  return a.status === "feito" ? db.localeCompare(da) : da.localeCompare(db);
}

function mediaNota(i: Item) {
  const notas = Object.values(i.avaliacoes ?? {}).filter((n): n is number => n !== undefined);
  return notas.length ? notas.reduce((s, n) => s + n, 0) / notas.length : undefined;
}

function endereco({ tipo, status, q, ordem }: Filtros) {
  const p = new URLSearchParams();
  if (tipo) p.set("tipo", tipo);
  if (status) p.set("status", status);
  if (q.trim()) p.set("q", q.trim());
  if (ordem !== "data") p.set("ordem", ordem);
  const s = p.toString();
  return s ? `/lista?${s}` : "/lista";
}

const pilula = (on: boolean) =>
  `pressionavel inline-flex h-10 flex-none items-center whitespace-nowrap rounded-full border px-3.5 text-[13px] font-bold transition-colors ${
    on ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink-2 hover:text-ink"
  }`;

/** Botão grande de um tipo: pastel do tipo, ícone, nome e quantos itens */
function BotaoTipo({
  tipo,
  total,
  on,
  apagado,
  onClick,
}: {
  tipo: ItemTipo;
  total: number;
  on: boolean;
  apagado: boolean;
  onClick: () => void;
}) {
  const Icone = IconTipo[tipo];
  const cor = corTipo[tipo];
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`pressionavel flex h-[62px] items-center gap-2.5 rounded-[20px] border-[1.5px] px-3 text-left transition-opacity dark:border ${cor.fundo} ${cor.texto} ${
        on ? cor.borda : "border-transparent dark:border-line"
      } ${apagado ? "opacity-80" : ""}`}
    >
      <span
        className={`flex size-[38px] flex-none items-center justify-center rounded-full dark:bg-surface-2 ${
          on && tipo === "viagem" ? "bg-anel-viagem" : "bg-white/60"
        }`}
      >
        <Icone size={22} />
      </span>
      <span className="min-w-0">
        <b className="block text-sm leading-tight">{nomeTipoPlural[tipo]}</b>
        <span className="text-xs font-bold opacity-85">{contagem(total)}</span>
      </span>
      {on && <IconCheck size={18} strokeWidth={2} className="ml-auto flex-none" />}
    </button>
  );
}

function CampoBusca({ q, setQ, className = "" }: { q: string; setQ: (q: string) => void; className?: string }) {
  return (
    <div
      className={`flex h-[46px] items-center gap-2.5 rounded-full border bg-surface pl-4 pr-1 text-ink-3 transition-colors focus-within:border-accent ${
        q ? "border-accent" : "border-line"
      } ${className}`}
    >
      <IconBusca size={18} className="flex-none" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar por nome ou lugar"
        aria-label="Buscar por nome ou lugar"
        enterKeyHint="search"
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
      />
      {q && (
        <button
          type="button"
          onClick={() => setQ("")}
          className="flex h-10 flex-none items-center rounded-full px-3 text-[13px] font-bold text-ink-3 hover:text-ink"
        >
          limpar
        </button>
      )}
    </div>
  );
}

export function NossaLista({ itens, inicial }: { itens: Item[]; inicial: Filtros }) {
  const [tipo, setTipo] = useState(inicial.tipo);
  const [status, setStatus] = useState(inicial.status);
  const [q, setQ] = useState(inicial.q);
  const [ordem, setOrdem] = useState<Ordem>(inicial.ordem);

  // Os filtros ficam no endereço (dá para voltar, recarregar e mandar o link)
  useEffect(() => {
    const url = endereco({ tipo, status, q, ordem });
    if (url !== `${location.pathname}${location.search}`) window.history.replaceState(null, "", url);
  }, [tipo, status, q, ordem]);

  // O que "Deixamos pra lá" só aparece quando esse filtro está ligado
  const visiveis = useMemo(() => {
    const termo = normalizar(q.trim());
    return itens.filter(
      (i) =>
        (status ? i.status === status : i.status !== "descartado") &&
        (!termo || combina(i, termo)),
    );
  }, [itens, status, q]);

  // A busca não achou nada com os filtros ligados, mas acharia em outro lugar? (evita cadastrar de novo o que já existe)
  const termo = normalizar(q.trim());
  const achados = termo ? itens.filter((i) => combina(i, termo)) : [];
  const procurarEmTudo = () => {
    setTipo(undefined);
    setStatus(achados.every((i) => i.status === "descartado") ? "descartado" : undefined);
  };

  const guardados = itens.filter((i) => i.status !== "descartado").length;
  const porTipo = (t: ItemTipo) => visiveis.filter((i) => i.tipo === t).length;

  const lista = useMemo(() => {
    const doTipo = visiveis.filter((i) => !tipo || i.tipo === tipo);
    if (ordem === "recentes") return doTipo; // já vêm do banco do mais novo ao mais antigo
    const ordenada = [...doTipo].sort(porData);
    if (ordem === "nota") ordenada.sort((a, b) => (mediaNota(b) ?? -1) - (mediaNota(a) ?? -1));
    return ordenada;
  }, [visiveis, tipo, ordem]);

  const alternarTipo = (t: ItemTipo) => setTipo(tipo === t ? undefined : t);
  const alternarStatus = (s: ItemStatus) => setStatus(status === s ? undefined : s);
  const limpar = () => {
    setTipo(undefined);
    setStatus(undefined);
    setQ("");
  };

  const resumo = [tipo ? nomeTipoPlural[tipo] : "Tudo", status ? nomeStatus[status] : undefined, contagem(lista.length, tipo)]
    .filter(Boolean)
    .join(" · ");

  const botoesTipo = (apagar: boolean) =>
    ordemTipos.map((t) => (
      <BotaoTipo key={t} tipo={t} total={porTipo(t)} on={tipo === t} apagado={apagar && !!tipo && tipo !== t} onClick={() => alternarTipo(t)} />
    ));

  const botoesStatus = STATUS.map((s) => (
    <button key={s} type="button" aria-pressed={status === s} onClick={() => alternarStatus(s)} className={pilula(status === s)}>
      {nomeStatus[s]}
    </button>
  ));

  return (
    <div className="lg:flex lg:min-h-dvh">
      {/* Computador: coluna de filtros fixa à esquerda */}
      <aside
        aria-label="Filtros"
        className="sticky top-0 hidden h-dvh w-[300px] flex-none flex-col overflow-y-auto border-r border-line px-6 py-11 lg:flex"
      >
        <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">Tipo</p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            aria-pressed={!tipo}
            onClick={() => setTipo(undefined)}
            className={`pressionavel flex h-[62px] items-center gap-2.5 rounded-[20px] border bg-surface px-3 text-left text-ink ${
              !tipo ? "border-primary" : "border-line"
            }`}
          >
            <span className="flex size-[38px] flex-none items-center justify-center rounded-full bg-plan text-on-plan">
              <IconLista size={20} />
            </span>
            <span>
              <b className="block text-sm leading-tight">Tudo</b>
              <span className="text-xs font-bold text-ink-2">{contagem(visiveis.length)}</span>
            </span>
            {!tipo && <IconCheck size={18} strokeWidth={2} className="ml-auto" />}
          </button>
          {botoesTipo(true)}
        </div>

        <p className="mb-2.5 mt-6 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">Status</p>
        <div className="flex flex-wrap gap-1.5">{botoesStatus}</div>

        <p className="mb-2.5 mt-6 text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">Ordenar</p>
        <div role="radiogroup" aria-label="Ordenar" className="flex rounded-full border border-line bg-surface p-1">
          {ORDENS.map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={ordem === o.id}
              onClick={() => setOrdem(o.id)}
              className={`h-10 flex-1 rounded-full text-[13px] font-extrabold transition-colors ${
                ordem === o.id ? "bg-primary text-on-primary" : "text-ink-2 hover:text-ink"
              }`}
            >
              {o.nome}
            </button>
          ))}
        </div>
      </aside>

      <main className="mx-auto min-w-0 max-w-md flex-1 pb-32 pt-[max(1.5rem,env(safe-area-inset-top))] md:max-w-xl lg:max-w-none lg:px-10 lg:pb-12 lg:pt-11">
        <header className="flex items-end justify-between gap-3 px-5 lg:px-0">
          <div>
            <h1 className="font-display text-[32px] leading-[1.15] lg:text-[40px]">Nossa lista</h1>
            <p className="text-[13px] text-ink-2 lg:hidden">
              {guardados} {guardados === 1 ? "coisa guardada" : "coisas guardadas"}
            </p>
            <p className="hidden text-[15px] text-ink-2 lg:block" aria-live="polite">
              {resumo}
            </p>
          </div>
          <button type="button" aria-pressed={!tipo} onClick={() => setTipo(undefined)} className={`${pilula(!tipo)} h-11 lg:hidden`}>
            Tudo <small className="ml-1.5 text-xs opacity-70">{visiveis.length}</small>
          </button>
          <CampoBusca q={q} setQ={setQ} className="hidden w-[340px] lg:flex" />
        </header>

        {/* Celular: filtros em cima da lista */}
        <div className="lg:hidden">
          <div className="grid grid-cols-2 gap-2 px-[18px] pt-3.5">{botoesTipo(true)}</div>
          <div className="px-[18px] pt-3">
            <CampoBusca q={q} setQ={setQ} />
          </div>
          <div className="relative mt-2.5 after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-10 after:bg-linear-to-r after:from-transparent after:to-bg">
            <div aria-label="Status" role="group" className="flex gap-1.5 overflow-x-auto px-[18px] pr-10 [scrollbar-width:none]">
              {botoesStatus}
            </div>
          </div>
          <div className="flex items-center justify-between px-5 pb-1.5 pt-2">
            <span className="text-[13px] font-bold text-ink-2" aria-live="polite">
              {contagem(lista.length, tipo)}
            </span>
            <label className="relative flex min-h-11 items-center gap-1.5 text-[13px] font-extrabold text-ink">
              <IconOrdenar size={16} />
              <span className="sr-only">Ordenar por</span>
              <select
                value={ordem}
                onChange={(e) => setOrdem(e.target.value as Ordem)}
                className="cursor-pointer appearance-none bg-transparent pr-1 font-extrabold text-ink outline-none"
              >
                {ORDENS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nome}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="px-[18px] lg:mt-7 lg:px-0">
          {lista.length > 0 ? (
            <ul key={`${tipo}-${status}-${ordem}`} className="surgir grid gap-2 lg:grid-cols-2 lg:gap-3">
              {lista.map((item) => (
                <li key={item.id} className="min-w-0">
                  <LinhaItem item={item} />
                </li>
              ))}
            </ul>
          ) : (
            <Vazio q={q.trim()} tipo={tipo} status={status} semNada={itens.length === 0} limpar={limpar} foraDoFiltro={achados.length} procurarEmTudo={procurarEmTudo} />
          )}
        </div>
      </main>
    </div>
  );
}

function Vazio({
  q,
  tipo,
  status,
  semNada,
  limpar,
  foraDoFiltro,
  procurarEmTudo,
}: {
  q: string;
  tipo?: ItemTipo;
  status?: ItemStatus;
  semNada: boolean;
  limpar: () => void;
  /** Quantos itens a busca acharia sem os filtros */
  foraDoFiltro: number;
  procurarEmTudo: () => void;
}) {
  const botao =
    "pressionavel mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-[15px] font-extrabold text-on-primary no-underline";

  if (q && foraDoFiltro > 0) {
    return (
      <div className="px-6 pt-8 text-center">
        <p className="font-display text-xl text-balance">Nada com “{q}” nesses filtros</p>
        <p className="mt-1 text-[13px] text-ink-2">
          {foraDoFiltro === 1 ? "Mas tem 1 guardado em outro tipo ou status." : `Mas tem ${foraDoFiltro} guardados em outro tipo ou status.`}
        </p>
        <button type="button" onClick={procurarEmTudo} className={pilula(false) + " mt-4 h-11"}>
          Procurar em tudo
        </button>
      </div>
    );
  }

  if (q) {
    const p = new URLSearchParams({ titulo: q });
    if (tipo) p.set("tipo", tipo);
    return (
      <div className="px-6 pt-8 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-sugestao text-on-sugestao">
          <IconBusca size={24} />
        </span>
        <p className="mt-3 font-display text-xl text-balance">Nada com “{q}” ainda</p>
        <p className="mt-1 text-[13px] text-ink-2">Procurei no nome e no lugar de tudo que vocês guardaram.</p>
        <Link href={`/novo?${p}`} className={botao}>
          <IconMais size={18} />
          Guardar “{q}” como ideia
        </Link>
      </div>
    );
  }

  if (semNada) {
    return (
      <div className="px-6 pt-8 text-center">
        <p className="font-display text-xl">A lista ainda está vazia</p>
        <p className="mt-1 text-[13px] text-ink-2">Guarde a primeira ideia: uma viagem, um restaurante, um show.</p>
        <Link href="/novo" className={botao}>
          <IconMais size={18} />
          Guardar uma ideia
        </Link>
      </div>
    );
  }

  return (
    <div className="px-6 pt-8 text-center">
      <p className="font-display text-xl">Nada por aqui com esses filtros</p>
      <p className="mt-1 text-[13px] text-ink-2">
        {status === "descartado" ? "Vocês ainda não deixaram nada pra lá." : "Tente outro tipo ou outro status."}
      </p>
      <button type="button" onClick={limpar} className={pilula(false) + " mt-4 h-11"}>
        Limpar filtros
      </button>
    </div>
  );
}
