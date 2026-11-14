"use client";

import type { Map as MapaLib, Marker } from "maplibre-gl";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Item } from "@/lib/types";
import { CapaItem } from "../capa-item";

type Lib = typeof import("maplibre-gl");

const anelTipo = { viagem: "", role: "ring-dot-role", evento: "ring-dot-evento", esporte: "ring-dot-esporte" } as const;

/** Pin com foto: um marcador do MapLibre cujo conteúdo é desenhado pelo React */
export function Pin({
  lib,
  mapa,
  item,
  selecionado,
  aoSelecionar,
}: {
  lib: Lib;
  mapa: MapaLib;
  item: Item;
  selecionado: boolean;
  aoSelecionar: (id: string) => void;
}) {
  const [elemento] = useState(() => document.createElement("div"));

  useEffect(() => {
    const marcador: Marker = new lib.Marker({ element: elemento, anchor: "bottom" }).setLngLat(item.coordenadas!).addTo(mapa);
    return () => {
      marcador.remove();
    };
  }, [lib, mapa, elemento, item.coordenadas]);

  const viagem = item.tipo === "viagem";
  const feito = item.status === "feito";
  const fotos = item.totalFotos;

  return createPortal(
    <button
      type="button"
      aria-label={item.titulo}
      aria-pressed={selecionado}
      onClick={() => aoSelecionar(item.id)}
      className={`group relative flex origin-bottom flex-col items-center transition-transform duration-200 ${
        selecionado ? "scale-[1.18]" : "hover:scale-110"
      }`}
    >
      <span
        className={`block rounded-[11px] p-[3px] shadow-card ${feito ? "bg-surface" : "bg-accent"} ${
          viagem ? "" : `ring-2 ${anelTipo[item.tipo]}`
        } ${selecionado ? "outline-2 outline-offset-2 outline-link" : ""}`}
      >
        <CapaItem
          item={item}
          className={`block rounded-[8px] ${viagem ? "h-9 w-[42px]" : "h-7 w-8"} ${feito ? "" : "opacity-80"}`}
        />
      </span>
      {/* Ponta do pin */}
      <span className={`-mt-px block size-0 border-x-[6px] border-t-[8px] border-x-transparent ${feito ? "border-t-surface" : "border-t-accent"}`} />
      {fotos > 0 && (
        <span className="absolute -right-2.5 -top-2.5 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-on-primary">
          {fotos}
        </span>
      )}
    </button>,
    elemento,
  );
}
