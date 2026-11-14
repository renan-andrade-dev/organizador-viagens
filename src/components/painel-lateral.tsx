import Link from "next/link";
import brasil from "../../public/geo/brasil-uf.json";
import { mesCurto } from "@/lib/datas";
import { CASA } from "@/lib/mapa";
import type { Item } from "@/lib/types";
import { CapaItem } from "./capa-item";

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

function Cartao({ titulo, href, acao, children }: { titulo: string; href: string; acao: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-[26px] bg-surface p-5 shadow-card">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl">{titulo}</h2>
        <Link href={href} className="text-sm font-bold no-underline">
          {acao}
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
    <Cartao titulo="Nosso mapa" href="/mapa" acao="Abrir mapa">
      <svg
        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
        className="w-full"
        role="img"
        aria-label={`Mapa do Brasil com ${visitados.size} ${visitados.size === 1 ? "estado visitado" : "estados visitados"}`}
      >
        {/* No escuro, a cor de terra do mapa quase some sobre o cartão: aqui os estados ficam um tom acima */}
        <g className="fill-map-land stroke-surface dark:fill-line" strokeWidth="0.8">
          {estados.map((e) => (
            <path key={e.uf} d={e.d} className={visitados.has(e.uf) ? "fill-map-visited [filter:drop-shadow(0_0_5px_var(--map-glow))]" : undefined} />
          ))}
        </g>
        <g fill="none" strokeWidth="2" strokeDasharray="2 5" strokeLinecap="round">
          {viagens.map((v) => {
            const [x, y] = projetar(v.coordenadas!);
            // Curva para o lado, como as rotas do mapa completo
            const qx = (cx + x) / 2 - (y - cy) * 0.25;
            const qy = (cy + y) / 2 + (x - cx) * 0.25;
            return <path key={v.id} d={`M${cx} ${cy}Q${qx} ${qy} ${x} ${y}`} className={v.status === "feito" ? "stroke-map-route" : "stroke-accent"} />;
          })}
        </g>
        {viagens.map((v) => {
          const [x, y] = projetar(v.coordenadas!);
          return v.status === "feito" ? (
            <circle key={v.id} cx={x} cy={y} r="5" strokeWidth="2.5" className="fill-map-route stroke-surface" />
          ) : (
            <circle key={v.id} cx={x} cy={y} r="5.5" strokeWidth="3" className="fill-surface stroke-accent" />
          );
        })}
        <circle cx={cx} cy={cy} r="7" strokeWidth="3" className="fill-primary stroke-surface" />
      </svg>
    </Cartao>
  );
}

function quando(item: Item) {
  if (!item.dataInicio) return "";
  const [ano] = item.dataInicio.split("-");
  return `${mesCurto(item.dataInicio)} ${ano}`;
}

export function UltimosFeitos({ itens }: { itens: Item[] }) {
  const feitos = itens
    .filter((i) => i.status === "feito")
    .sort((a, b) => (b.dataInicio ?? "").localeCompare(a.dataInicio ?? ""))
    .slice(0, 4);

  if (feitos.length === 0) return null;

  return (
    <Cartao titulo="Últimos feitos" href="/fotos" acao="Ver fotos">
      <ul className="grid grid-cols-2 gap-3">
        {feitos.map((item) => (
          <li key={item.id}>
            <Link href={`/item/${item.id}`} className="group flex flex-col gap-1.5 text-ink no-underline">
              <CapaItem item={item} className="aspect-square w-full rounded-2xl" />
              <span className="truncate text-sm font-bold group-hover:underline">{item.titulo}</span>
              <span className="-mt-1 text-xs text-ink-2">{quando(item)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Cartao>
  );
}
