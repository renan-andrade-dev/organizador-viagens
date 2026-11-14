import type { Item, ItemTipo } from "@/lib/types";

// Enquanto o item não tem foto: um "cartão" na cor do tipo, com a inicial do nome e um desenho simples.
const paletas: Record<ItemTipo, [string, string][]> = {
  viagem: [
    ["#0A9396", "#005F73"],
    ["#94D2BD", "#0A9396"],
    ["#48CAE4", "#0077B6"],
  ],
  role: [
    ["#FFB703", "#EE9B00"],
    ["#EE9B00", "#CA6702"],
    ["#F4A261", "#E76F51"],
  ],
  evento: [
    ["#E15BC5", "#B5179E"],
    ["#B5179E", "#7209B7"],
    ["#F72585", "#B5179E"],
  ],
  esporte: [
    ["#95C17B", "#4F7A3A"],
    ["#B5D99C", "#5F8A4A"],
    ["#74C69D", "#2D6A4F"],
  ],
};

const desenho: Record<ItemTipo, React.ReactNode> = {
  // Rota pontilhada com um ponto de chegada
  viagem: (
    <g fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round">
      <path d="M-10 210 Q120 120 250 170 T380 60" strokeDasharray="1 16" />
      <circle cx="300" cy="78" r="12" fill="#fff" fillOpacity="0.35" stroke="none" />
    </g>
  ),
  // Círculos, como um prato visto de cima
  role: (
    <g fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="5">
      <circle cx="290" cy="200" r="60" />
      <circle cx="290" cy="200" r="100" />
      <circle cx="290" cy="200" r="140" />
    </g>
  ),
  // Brilhos, como luzes de palco
  evento: (
    <g fill="#fff" fillOpacity="0.32">
      <path d="M285 40 l9 27 27 9 -27 9 -9 27 -9 -27 -27 -9 27 -9z" />
      <path d="M60 175 l6 18 18 6 -18 6 -6 18 -6 -18 -18 -6 18 -6z" />
      <circle cx="310" cy="190" r="6" />
      <circle cx="95" cy="60" r="4" />
    </g>
  ),
  // Raias, como pista de corrida ou piscina
  esporte: (
    <g fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="5" strokeLinecap="round">
      <path d="M-20 200 Q175 110 370 200" />
      <path d="M-20 235 Q175 145 370 235" />
      <path d="M-20 270 Q175 180 370 270" />
    </g>
  ),
};

function variante(id: string, total: number) {
  let soma = 0;
  for (const c of id) soma = (soma * 31 + c.charCodeAt(0)) >>> 0;
  return soma % total;
}

export function CapaItem({
  item,
  className,
  inicial = true,
}: {
  item: Pick<Item, "id" | "tipo" | "titulo" | "capaUrl">;
  className?: string;
  /** Mostrar a inicial do nome (some nas capas com título por cima) */
  inicial?: boolean;
}) {
  if (item.capaUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={item.capaUrl} alt="" className={`object-cover ${className ?? ""}`} />;
  }

  const n = variante(item.id, paletas[item.tipo].length);
  const [claro, escuro] = paletas[item.tipo][n];
  const gradiente = `capa-${item.tipo}-${n}`;
  const letra = item.titulo.trim().charAt(0).toUpperCase();

  return (
    <svg viewBox="0 0 350 250" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradiente} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={claro} />
          <stop offset="1" stopColor={escuro} />
        </linearGradient>
      </defs>
      <rect width="350" height="250" fill={`url(#${gradiente})`} />
      {desenho[item.tipo]}
      {inicial && (
        <text
          x="175"
          y="125"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#fff"
          fillOpacity="0.92"
          fontSize="120"
          className="font-display"
        >
          {letra}
        </text>
      )}
    </svg>
  );
}
