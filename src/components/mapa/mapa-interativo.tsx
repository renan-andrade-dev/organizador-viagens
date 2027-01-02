"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapaLib } from "maplibre-gl";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState } from "react";
import { mesCurto } from "@/lib/datas";
import { arco, CASA, itensDaVisao, visaoDoItem, visoes, type Visao } from "@/lib/mapa";
import type { Item, ItemStatus } from "@/lib/types";
import { opcaoSegmentada, pilula, segmentado } from "../estilos";
import { IconSeta } from "../icons";
import { EtiquetaStatus, EtiquetaTipo, Miniatura, valorItem } from "../linha-item";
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

// Zoom ao focar um item: no estado de SP os rolês ficam todos na capital, então aproxima até ver as ruas
const zoomFoco: Record<Visao, number> = { brasil: 5.2, mundo: 3.5, sp: 14 };

const ordemStatus: Record<ItemStatus, number> = { planejado: 0, feito: 1, quero_ir: 2, descartado: 3 };

function telaGrande() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

// Ao focar um item no celular, ele fica no meio da parte livre (acima dos cards). É `offset`, e não `padding`:
// o padding do flyTo fica guardado no mapa e somava com o da troca de visão, que abria longe demais.
const deslocamento = (): [number, number] => (telaGrande() ? [0, 0] : [0, -111]);

/** Espaço livre nas bordas do mapa: no celular, a lista de cards cobre a parte de baixo */
function margens() {
  return telaGrande() ? 56 : { top: 28, right: 28, left: 28, bottom: 250 };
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
  const info = [item.local, quando(item), fotos > 0 && `${fotos} ${fotos === 1 ? "foto" : "fotos"}`].filter(Boolean).join(" · ");
  const valor = valorItem(item);

  return (
    <li ref={refItem} className="w-[300px] flex-none snap-center lg:w-auto">
      <div
        className={`flex items-center gap-2 rounded-[20px] border bg-surface py-[9px] pl-[9px] pr-1.5 shadow-card transition-colors lg:shadow-none ${
          selecionado ? "border-accent" : "border-line-2"
        }`}
      >
        <button
          type="button"
          onClick={() => aoSelecionar(item.id)}
          aria-label={`Mostrar ${item.titulo} no mapa`}
          aria-pressed={selecionado}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <Miniatura item={item} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[15px] font-bold leading-tight">{item.titulo}</span>
            <span className="mb-[3px] mt-1 flex gap-1.5">
              <EtiquetaTipo tipo={item.tipo} />
              <EtiquetaStatus status={item.status} />
            </span>
            <span className="truncate text-[13px] text-ink-2">{[info, valor].filter(Boolean).join(" · ")}</span>
          </span>
        </button>
        <Link
          href={`/item/${item.id}`}
          aria-label={`Abrir ${item.titulo}`}
          className="pressionavel flex size-11 flex-none items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <IconSeta size={18} />
        </Link>
      </div>
    </li>
  );
}

export function MapaInterativo({ itens, itemInicial, visaoInicial = "brasil" }: { itens: Item[]; itemInicial?: string; visaoInicial?: Visao }) {
  const [inicial] = useState(() => itens.find((i) => i.id === itemInicial && i.coordenadas));
  const [primeira] = useState<Visao>(inicial ? visaoDoItem(inicial) : visaoInicial);
  const [visao, setVisao] = useState<Visao>(primeira);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [selecionado, setSelecionado] = useState<string | undefined>(inicial?.id);
  // Conta os toques: tocar de novo no mesmo item volta até ele, mesmo depois de arrastar o mapa
  const [toques, setToques] = useState(0);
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
      const limites = visoes.find((v) => v.id === primeira)!.limites;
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
        if (cancelado) return;
        // Reenquadra com o tamanho final do contêiner (na criação, o layout ainda pode não ter assentado,
        // e o Brasil aparecia cortado no celular)
        mapa!.resize();
        mapa!.fitBounds(limites, { padding: margens(), duration: 0 });
        setPronto({ mapa: mapa!, lib });
      });
    })();

    return () => {
      cancelado = true;
      setPronto(null);
      mapa?.remove();
    };
  }, [primeira]);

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
  const focado = useRef<{ mapa: MapaLib; toques: number; id: string }>(undefined);
  useEffect(() => {
    if (!pronto || !selecionado) return;
    // Dados novos (o app se atualiza ao voltar) não puxam o mapa de volta para o item
    const f = focado.current;
    if (f && f.mapa === pronto.mapa && f.toques === toques && f.id === selecionado) return;
    const item = itens.find((i) => i.id === selecionado);
    if (!item?.coordenadas) return;
    focado.current = { mapa: pronto.mapa, toques, id: selecionado };
    pronto.mapa.flyTo({
      center: item.coordenadas,
      // Viagem dentro de SP (uma cidade) não precisa chegar ao nível das ruas
      zoom: Math.max(pronto.mapa.getZoom(), item.tipo === "viagem" && visaoDoItem(item) === "sp" ? 9.5 : zoomFoco[visaoDoItem(item)]),
      offset: deslocamento(),
      duration: 1400,
      essential: true,
    });
    cartoes.current.get(selecionado)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [pronto, selecionado, toques, itens]);

  function selecionar(id: string) {
    setSelecionado(id);
    setToques((n) => n + 1);
  }

  function trocarVisao(nova: Visao) {
    setSelecionado(undefined);
    setVisao(nova);
  }

  const vazio =
    filtro === "todos" ? "Nada marcado no mapa por aqui ainda." : "Nada por aqui com esse filtro.";

  return (
    <main
      className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] [grid-template-areas:'cab'_'mapa'] lg:grid-cols-[minmax(0,1fr)_400px] lg:[grid-template-areas:'mapa_cab'_'mapa_lista']"
    >
      <header className="flex flex-col gap-2.5 px-[18px] pb-3 pt-6 [grid-area:cab] lg:border-l lg:border-line lg:px-6 lg:pt-10">
        <h1 className="px-0.5 font-display text-[32px] leading-[1.15] lg:text-[36px]">Mapa</h1>
        <div role="tablist" aria-label="Visão do mapa" className={segmentado}>
          {visoes.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={v.id === visao}
              onClick={() => trocarVisao(v.id)}
              className={opcaoSegmentada(v.id === visao)}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="-mx-[18px] flex gap-1.5 overflow-x-auto px-[18px] [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
          {filtros.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={f.id === filtro}
              onClick={() => setFiltro(f.id)}
              className={pilula(f.id === filtro)}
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
              aoSelecionar={selecionar}
            />
          ))}
      </div>

      <section
        aria-label="Lugares no mapa"
        className="pointer-events-none z-10 self-end pb-28 [grid-area:mapa] lg:pointer-events-auto lg:self-stretch lg:overflow-y-auto lg:border-l lg:border-line lg:px-6 lg:pb-8 lg:[grid-area:lista]"
      >
        {lista.length === 0 ? (
          <p className="surgir pointer-events-auto mx-[18px] rounded-[20px] border border-line bg-surface p-4 text-center text-sm text-ink-2 shadow-card lg:mx-0 lg:shadow-none">{vazio}</p>
        ) : (
          <ul key={`${visao}-${filtro}`} className="surgir pointer-events-auto flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-[18px] py-2 [scrollbar-width:none] lg:flex-col lg:gap-2 lg:overflow-visible lg:px-0">
            {lista.map((item) => (
              <Cartao
                key={item.id}
                item={item}
                selecionado={item.id === selecionado}
                aoSelecionar={selecionar}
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
