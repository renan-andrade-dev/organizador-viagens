import Link from "next/link";
import { mesCurto } from "@/lib/datas";
import type { Item } from "@/lib/types";
import { Capa } from "./capa";

// Contorno simplificado do Brasil; o mapa de verdade (GeoJSON) entra na tela /mapa.
const BRASIL =
  "M41 43 L70 33 L100 13 L133 1 L142 38 L175 33 L200 31 L224 10 L240 35 L241 58 L260 63 L295 77 L325 82 L355 90 L388 107 L392 124 L383 149 L369 163 L355 183 L350 231 L338 256 L330 273 L308 283 L277 293 L255 313 L254 338 L238 358 L206 390 L204 378 L185 363 L164 355 L183 333 L202 324 L194 309 L197 293 L190 292 L162 274 L158 251 L156 216 L138 204 L137 189 L110 178 L87 163 L75 152 L44 162 L14 151 L1 127 L10 98 L40 95 L46 65 Z";

const VISITADOS = [
  "M280 202 L278 153 L295 143 L320 143 L336 141 L355 143 L365 159 L369 163 L355 183 L350 231 L336 231 L330 213 L300 197 Z",
  "M230 248 L270 213 L280 202 L300 197 L330 213 L336 231 L328 253 L320 263 L298 280 L275 277 L266 254 L240 253 Z",
  "M209 279 L240 253 L266 254 L275 277 L298 280 L292 287 L277 293 L260 305 L247 299 L237 282 L220 279 Z",
  "M298 280 L320 263 L330 266 L330 273 L308 283 L292 287 Z",
  "M202 324 L240 317 L255 313 L254 338 L245 346 L230 334 L212 330 Z",
];

const ROTAS = ["M274 288 Q330 240 355 183", "M274 288 Q292 300 308 283", "M274 288 Q250 300 255 329"];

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

export function MapaPrevia() {
  return (
    <Cartao titulo="Nosso mapa" href="/mapa" acao="Abrir mapa">
      <svg viewBox="0 0 400 395" className="w-full" role="img" aria-label="Prévia do mapa do Brasil com os estados visitados e rotas saindo de São Paulo">
        <path d={BRASIL} className="fill-map-land" />
        <g className="fill-map-visited [filter:drop-shadow(0_0_6px_var(--map-glow))]">
          {VISITADOS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fill="none" strokeWidth="2" strokeDasharray="2 5" strokeLinecap="round" className="stroke-map-route">
          {ROTAS.map((d) => (
            <path key={d} d={d} />
          ))}
          <path d="M274 288 Q260 160 335 81" className="stroke-accent" />
        </g>
        <circle cx="274" cy="288" r="7" strokeWidth="3" className="fill-primary stroke-surface" />
        {[
          [355, 183],
          [308, 283],
          [255, 329],
        ].map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="5" strokeWidth="2.5" className="fill-map-route stroke-surface" />
        ))}
        <circle cx="335" cy="81" r="6" strokeWidth="3" className="fill-surface stroke-accent" />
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
              <Capa nome={item.capa} className="aspect-square w-full rounded-2xl" />
              <span className="truncate text-sm font-bold group-hover:underline">{item.titulo}</span>
              <span className="-mt-1 text-xs text-ink-2">{quando(item)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Cartao>
  );
}
