import Link from "next/link";
import brasil from "../../public/geo/brasil-uf.json";
import { CASA } from "@/lib/mapa";
import type { Item } from "@/lib/types";
import { IconSeta } from "./icons";
import { LinhaItem } from "./linha-item";

// Prévia do mapa do Brasil desenhada no servidor a partir dos contornos do IBGE (o mapa completo fica em /mapa).
const LIMITES = { oeste: -74.2, leste: -34.6, norte: 5.4, sul: -33.9 };
const ESCALA = 10;
const COS = Math.cos((14 * Math.PI) / 180); // corrige o "achatamento" perto da latitude média do Brasil
const LARGURA = Math.round((LIMITES.leste - LIMITES.oeste) * COS * ESCALA);
const ALTURA = Math.round((LIMITES.norte - LIMITES.sul) * ESCALA);

function projetar([lon, lat]: number[]): [number, number] {
  return [
    Math.round((lon - LIMITES.oeste) * COS * ESCALA * 10) / 10,
    Math.round((LIMITES.norte - lat) * ESCALA * 10) / 10,
  ];
}

type Geometria = { type: "Polygon"; coordinates: number[][][] } | { type: "MultiPolygon"; coordinates: number[][][][] };

function caminho(g: Geometria) {
  const poligonos = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  return poligonos
    .flatMap((aneis) =>
      aneis.map((anel) => {
        let anterior = "";
        const pontos = anel
          .map(projetar)
          .map(([x, y]) => `${x} ${y}`)
          .filter((p) => (p === anterior ? false : ((anterior = p), true)));
        return `M${pontos.join("L")}Z`;
      }),
    )
    .join("");
}

const estados = (brasil.features as { properties: { uf: string }; geometry: Geometria }[]).map((f) => ({
  uf: f.properties.uf,
  d: caminho(f.geometry),
}));

function Secao({ titulo, href, acao, children }: { titulo: string; href: string; acao: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl">{titulo}</h2>
        <Link href={href} className="flex min-h-11 items-center gap-1 text-[13px] font-extrabold no-underline">
          {acao}
          <IconSeta size={14} strokeWidth={1.8} />
        </Link>
      </div>
      {children}
    </section>
  );
}

export function MapaPrevia({ itens }: { itens: Item[] }) {
  const viagens = itens.filter((i) => i.tipo === "viagem" && i.pais === "BR" && i.coordenadas && i.status !== "descartado");
  const visitados = new Set(itens.filter((i) => i.status === "feito" && i.pais === "BR" && i.uf).map((i) => i.uf));
  const [cx, cy] = projetar(CASA);

  return (
    <Secao titulo="Mapa" href="/mapa" acao="Abrir mapa">
      <div className="overflow-hidden rounded-3xl border border-line bg-(--map-sea) p-4 shadow-card">
        <svg
          viewBox={`0 0 ${LARGURA} ${ALTURA}`}
          className="w-full"
          role="img"
          aria-label={`Mapa do Brasil com ${visitados.size} ${visitados.size === 1 ? "estado visitado" : "estados visitados"}`}
        >
          {/* Florzinhas nos estados visitados, só no claro (no escuro, cinza liso) */}
          <defs>
            <pattern id="flores-previa" width="14" height="14" patternUnits="userSpaceOnUse">
              <rect width="14" height="14" fill="var(--map-flor-fundo)" />
              <g fill="var(--map-flor)">
                <circle cx="7" cy="6.1" r=".7" />
                <circle cx="7" cy="7.9" r=".7" />
                <circle cx="6.1" cy="7" r=".7" />
                <circle cx="7.9" cy="7" r=".7" />
              </g>
            </pattern>
          </defs>
          <g className="fill-map-land stroke-map-border dark:stroke-line" strokeWidth="0.8">
            {estados.map((e) => (
              <path
                key={e.uf}
                d={e.d}
                className={visitados.has(e.uf) ? "fill-[url(#flores-previa)] stroke-map-route dark:fill-map-visited" : undefined}
              />
            ))}
          </g>
          <g fill="none" strokeWidth="1.6" strokeDasharray="2 5" strokeLinecap="round" className="stroke-map-route">
            {viagens.map((v) => {
              const [x, y] = projetar(v.coordenadas!);
              // Curva para o lado, como as rotas do mapa completo
              const qx = (cx + x) / 2 - (y - cy) * 0.25;
              const qy = (cy + y) / 2 + (x - cx) * 0.25;
              return <path key={v.id} d={`M${cx} ${cy}Q${qx} ${qy} ${x} ${y}`} />;
            })}
          </g>
          {viagens.map((v) => {
            const [x, y] = projetar(v.coordenadas!);
            return (
              <circle
                key={v.id}
                cx={x}
                cy={y}
                r="5.5"
                strokeWidth="2.5"
                className={v.status === "feito" ? "fill-map-route stroke-surface" : "fill-surface stroke-map-route"}
              />
            );
          })}
          <circle cx={cx} cy={cy} r="6" strokeWidth="2.5" className="fill-surface stroke-link" />
        </svg>
      </div>
    </Secao>
  );
}

export function UltimosFeitos({ itens }: { itens: Item[] }) {
  const feitos = itens
    .filter((i) => i.status === "feito")
    .sort((a, b) => (b.dataInicio ?? "").localeCompare(a.dataInicio ?? ""))
    .slice(0, 3);

  if (feitos.length === 0) return null;

  return (
    <Secao titulo="Últimos feitos" href="/memorias" acao="Memórias">
      <ul className="flex flex-col gap-2">
        {feitos.map((item) => (
          <li key={item.id}>
            <LinhaItem item={item} />
          </li>
        ))}
      </ul>
    </Secao>
  );
}
