"use client";

import type { Map as MapaLib, Marker } from "maplibre-gl";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Item } from "@/lib/types";
import { CapaItem } from "../capa-item";

type Lib = typeof import("maplibre-gl");

// Rolês, eventos e esportes ganham um anel na cor do tipo; viagens ficam só com a moldura
const anelTipo = { viagem: "", role: "ring-2 ring-borda-role", evento: "ring-2 ring-borda-evento", esporte: "ring-2 ring-borda-esporte" } as const;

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
      className={`group relative flex origin-bottom flex-col items-center transition-transform duration-200 ease-out motion-reduce:transition-none ${
        selecionado ? "scale-[1.18]" : "hover:scale-110"
      }`}
    >
      {/* Moldura redonda: branca para o que já foi feito, rosa (areia no escuro) para o que vem */}
      <span
        className={`block rounded-full border p-[3px] shadow-card ${
          feito ? "border-line bg-surface" : "border-accent bg-accent"
        } ${selecionado ? "outline-2 outline-offset-2 outline-link" : ""}`}
      >
        <CapaItem
          item={item}
          inicial={false}
          className={`block rounded-full ${viagem ? "size-[34px]" : "size-7"} ${anelTipo[item.tipo]}`}
        />
      </span>
      {/* Ponta do pin */}
      <span className={`-mt-px block size-0 border-x-[5px] border-t-[7px] border-x-transparent ${feito ? "border-t-surface" : "border-t-accent"}`} />
      {fotos > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border border-surface bg-primary px-1 text-[10px] font-extrabold text-on-primary">
          {fotos}
        </span>
      )}
    </button>,
    elemento,
  );
}
