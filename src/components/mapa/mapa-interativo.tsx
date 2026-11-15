"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapaLib } from "maplibre-gl";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState } from "react";
import { mesCurto, valorCurto } from "@/lib/datas";
import { arco, CASA, itensDaVisao, visaoDoItem, visoes, type Visao } from "@/lib/mapa";
import type { Item, ItemStatus } from "@/lib/types";
import { CapaItem } from "../capa-item";
import { aplicarCores, aplicarVisitados, estiloBase, lerCores } from "./estilo";
import { Pin } from "./pin";

type Lib = typeof import("maplibre-gl");
type Filtro = "todos" | ItemStatus;

const filtros: { id: Filtro; label: string }[] = [
  { id: "todos", label: "Tudo" },
  { id: "feito", label: "Feitos" },
  { id: "planejado", label: "Planejados" },
  { id: "quero_ir", label: "Quero ir" },
];

const nomeStatus: Record<ItemStatus, string> = {
  quero_ir: "Quero ir",
  planejado: "Planejado",
  feito: "Feito",
  descartado: "Deixamos pra lá",
};

// Zoom ao focar um item: no estado de SP os rolês ficam todos na capital, então aproxima até ver as ruas
const zoomFoco: Record<Visao, number> = { brasil: 5.2, mundo: 3.5, sp: 14 };

const ordemStatus: Record<ItemStatus, number> = { planejado: 0, feito: 1, quero_ir: 2, descartado: 3 };

function telaGrande() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

/** Espaço livre nas bordas do mapa: no celular, a lista de cards cobre a parte de baixo */
function margens() {
  return telaGrande() ? 56 : { top: 24, right: 24, left: 24, bottom: 230 };
}

function quando(item: Item) {
  if (item.dataInicio) return `${mesCurto(item.dataInicio)} ${item.dataInicio.slice(0, 4)}`;
  if (item.mesEstimado) return `${mesCurto(item.mesEstimado)} ${item.mesEstimado.slice(0, 4)}`;
}

function Cartao({
  item,
  selecionado,
  aoSelecionar,
  refItem,
}: {
  item: Item;
  selecionado: boolean;
  aoSelecionar: (id: string) => void;
  refItem: (el: HTMLLIElement | null) => void;
}) {
  const fotos = item.totalFotos;
  const gasto = item.gastoReal ?? item.custoEstimado;
  const info = [fotos > 0 && `${fotos} fotos`, gasto !== undefined && gasto > 0 && `R$ ${valorCurto(gasto)}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <li ref={refItem} className="w-[290px] flex-none snap-center lg:w-auto">
      <div
        className={`flex items-center gap-3 rounded-[22px] bg-surface p-2.5 shadow-card transition-shadow ${
          selecionado ? "outline-2 outline-link" : ""
        }`}
      >
        <button
          type="button"
          onClick={() => aoSelecionar(item.id)}
          aria-label={`Mostrar ${item.titulo} no mapa`}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <CapaItem item={item} className="size-[68px] flex-none rounded-2xl" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[11px] font-bold uppercase tracking-[0.14em] text-eyebrow">
              {[nomeStatus[item.status], quando(item)].filter(Boolean).join(" · ")}
            </span>
            <span className="truncate font-display text-lg leading-tight">{item.titulo}</span>
            <span className="truncate text-[13px] text-ink-2">{info || item.local}</span>
          </span>
        </button>
        <Link
          href={`/item/${item.id}`}
          aria-label={`Abrir ${item.titulo}`}
          className="flex size-11 flex-none items-center justify-center rounded-full bg-surface-2 text-ink dark:bg-line"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </li>
  );
}

export function MapaInterativo({ itens, itemInicial }: { itens: Item[]; itemInicial?: string }) {
  const [inicial] = useState(() => itens.find((i) => i.id === itemInicial && i.coordenadas));
  const [visao, setVisao] = useState<Visao>(inicial ? visaoDoItem(inicial) : "brasil");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [selecionado, setSelecionado] = useState<string | undefined>(inicial?.id);
  const [pronto, setPronto] = useState<{ mapa: MapaLib; lib: Lib } | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const cartoes = useRef(new Map<string, HTMLLIElement>());
  const { resolvedTheme } = useTheme();

  const visitados = useMemo(() => {
    const feitos = itens.filter((i) => i.status === "feito");
    return {
      estados: [...new Set(feitos.map((i) => i.uf).filter((uf): uf is string => !!uf))],
      paises: [...new Set(feitos.map((i) => i.pais))],
    };
  }, [itens]);

  const lista = useMemo(
    () =>
      itensDaVisao(itens, visao)
        .filter((i) => filtro === "todos" || i.status === filtro)
        .sort((a, b) => ordemStatus[a.status] - ordemStatus[b.status] || (b.dataInicio ?? "").localeCompare(a.dataInicio ?? "")),
    [itens, visao, filtro],
  );

  // Cria o mapa uma vez (a biblioteca só carrega no navegador). Nada que venha dos dados entra nas
  // dependências: a lista de itens chega como objeto novo a cada atualização da página, e recriar o
  // mapa deixaria os efeitos abaixo falando com o mapa antigo, já descartado.
  useEffect(() => {
    let cancelado = false;
    let mapa: MapaLib | undefined;

    (async () => {
      const lib = await import("maplibre-gl");
      if (cancelado || !container.current) return;
      lib.setWorkerUrl("/maplibre-gl-worker.mjs");
      const limites = visoes.find((v) => v.id === (inicial ? visaoDoItem(inicial) : "brasil"))!.limites;
      mapa = new lib.Map({
        container: container.current,
        style: estiloBase(lerCores()),
        bounds: limites,
        fitBoundsOptions: { padding: margens() },
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        renderWorldCopies: false,
        minZoom: 0.5,
        // De perto entra o mapa de ruas (ver camadasDeRuas em estilo.ts)
        maxZoom: 16.5,
      });
      // Crédito no alto: embaixo ficam os cards e a barra de navegação. O do mapa de ruas (OpenFreeMap,
      // OpenMapTiles, OpenStreetMap) entra sozinho, vindo da própria fonte dos tiles.
      mapa.addControl(new lib.AttributionControl({ compact: true, customAttribution: "IBGE · Natural Earth" }), "top-right");
      mapa.touchZoomRotate.disableRotation();
      mapa.on("error", (e) => console.error("mapa:", e.error));
      mapa.on("load", () => {
        if (!cancelado) setPronto({ mapa: mapa!, lib });
      });
    })();

    return () => {
      cancelado = true;
      setPronto(null);
      mapa?.remove();
    };
  }, [inicial]);

  // Estados e países visitados
  useEffect(() => {
    if (pronto) aplicarVisitados(pronto.mapa, visitados);
  }, [pronto, visitados]);

  // Tema claro/escuro
  useEffect(() => {
    if (pronto) aplicarCores(pronto.mapa, lerCores());
  }, [pronto, resolvedTheme]);

  // Rotas pontilhadas saindo de casa até cada viagem visível
  useEffect(() => {
    if (!pronto) return;
    const rotas = lista
      .filter((i) => i.tipo === "viagem")
      .map((i) => ({
        type: "Feature" as const,
        properties: { status: i.status },
        geometry: { type: "LineString" as const, coordinates: arco(CASA, i.coordenadas!) },
      }));
    (pronto.mapa.getSource("rotas") as GeoJSONSource).setData({ type: "FeatureCollection", features: rotas });
  }, [pronto, lista]);

  // Troca de visão: voa até a região (o primeiro enquadramento já vem na criação do mapa)
  const primeiraVisao = useRef(true);
  useEffect(() => {
    if (!pronto) return;
    if (primeiraVisao.current) {
      primeiraVisao.current = false;
      return;
    }
    const { limites } = visoes.find((v) => v.id === visao)!;
    pronto.mapa.fitBounds(limites, { padding: margens(), duration: 1800, essential: true });
  }, [pronto, visao]);

  // Item selecionado: aproxima no mapa e rola a lista até o card
  useEffect(() => {
    if (!pronto || !selecionado) return;
    const item = itens.find((i) => i.id === selecionado);
    if (!item?.coordenadas) return;
    pronto.mapa.flyTo({
      center: item.coordenadas,
      // Viagem dentro de SP (uma cidade) não precisa chegar ao nível das ruas
      zoom: Math.max(pronto.mapa.getZoom(), item.tipo === "viagem" && visaoDoItem(item) === "sp" ? 9.5 : zoomFoco[visaoDoItem(item)]),
      padding: margens(),
      duration: 1400,
      essential: true,
    });
    cartoes.current.get(selecionado)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [pronto, selecionado, itens]);

  function trocarVisao(nova: Visao) {
    setSelecionado(undefined);
    setVisao(nova);
  }

  const vazio =
    visao === "mundo" && filtro !== "quero_ir" ? "Nenhuma viagem fora do Brasil por aqui ainda." : "Nada por aqui com esse filtro.";

  return (
    <main
      className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] [grid-template-areas:'cab'_'mapa'] lg:grid-cols-[minmax(0,1fr)_400px] lg:[grid-template-areas:'mapa_cab'_'mapa_lista']"
    >
      <header className="flex flex-col gap-3 px-5 pb-3 pt-6 [grid-area:cab] lg:border-l lg:border-line lg:px-6 lg:pt-10">
        <h1 className="font-display text-[28px] leading-tight">Nosso mapa</h1>
        <div role="tablist" aria-label="Visão do mapa" className="flex gap-1 rounded-full bg-surface-2 p-1">
          {visoes.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={v.id === visao}
              onClick={() => trocarVisao(v.id)}
              className={`min-h-10 flex-1 rounded-full text-sm transition-colors ${
                v.id === visao ? "bg-surface font-bold text-ink shadow-soft dark:bg-line" : "font-semibold text-ink-2 hover:text-ink"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
          {filtros.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={f.id === filtro}
              onClick={() => setFiltro(f.id)}
              className={`min-h-9 flex-none rounded-full border px-3.5 text-[13px] font-semibold transition-colors ${
                f.id === filtro ? "border-primary bg-primary text-on-primary" : "border-line text-ink-2 hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      <div className="relative [grid-area:mapa]">
        {/* O CSS do MapLibre força position: relative no contêiner, então ele fica dentro de um wrapper absoluto */}
        <div className="absolute inset-0">
          <div ref={container} className="size-full" role="region" aria-label="Mapa" />
        </div>
        {pronto &&
          lista.map((item) => (
            <Pin
              key={item.id}
              lib={pronto.lib}
              mapa={pronto.mapa}
              item={item}
              selecionado={item.id === selecionado}
              aoSelecionar={setSelecionado}
            />
          ))}
      </div>

      <section
        aria-label="Lugares no mapa"
        className="pointer-events-none z-10 self-end pb-28 [grid-area:mapa] lg:pointer-events-auto lg:self-stretch lg:overflow-y-auto lg:border-l lg:border-line lg:px-6 lg:pb-8 lg:[grid-area:lista]"
      >
        {lista.length === 0 ? (
          <p className="pointer-events-auto mx-5 rounded-[22px] bg-surface p-4 text-center text-ink-2 shadow-card lg:mx-0">{vazio}</p>
        ) : (
          <ul className="pointer-events-auto flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 py-2 [scrollbar-width:none] lg:flex-col lg:overflow-visible lg:px-0">
            {lista.map((item) => (
              <Cartao
                key={item.id}
                item={item}
                selecionado={item.id === selecionado}
                aoSelecionar={setSelecionado}
                refItem={(el) => {
                  if (el) cartoes.current.set(item.id, el);
                  else cartoes.current.delete(item.id);
                }}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
