import { corTipo } from "@/lib/tipos";
import type { Item, ItemTipo } from "@/lib/types";

// Enquanto o item não tem foto: um "cartão" no pastel do tipo (tokens de globals.css; tons apagados no escuro),
// com a inicial do nome e um desenho simples no tom escuro do mesmo tipo.
const desenho: Record<ItemTipo, React.ReactNode> = {
  // Rota pontilhada com um ponto de chegada
  viagem: (
    <g fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="5" strokeLinecap="round">
      <path d="M-10 210 Q120 120 250 170 T380 60" strokeDasharray="1 16" />
      <circle cx="300" cy="78" r="12" fill="currentColor" fillOpacity="0.35" stroke="none" />
    </g>
  ),
  // Círculos, como um prato visto de cima
  role: (
    <g fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="5">
      <circle cx="290" cy="200" r="60" />
      <circle cx="290" cy="200" r="100" />
      <circle cx="290" cy="200" r="140" />
    </g>
  ),
  // Brilhos, como luzes de palco
  evento: (
    <g fill="currentColor" fillOpacity="0.3">
      <path d="M285 40 l9 27 27 9 -27 9 -9 27 -9 -27 -27 -9 27 -9z" />
      <path d="M60 175 l6 18 18 6 -18 6 -6 18 -6 -18 -18 -6 18 -6z" />
      <circle cx="310" cy="190" r="6" />
      <circle cx="95" cy="60" r="4" />
    </g>
  ),
  // Raias, como pista de corrida ou piscina
  esporte: (
    <g fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="5" strokeLinecap="round">
      <path d="M-20 200 Q175 110 370 200" />
      <path d="M-20 235 Q175 145 370 235" />
      <path d="M-20 270 Q175 180 370 270" />
    </g>
  ),
};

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
    return <img src={item.capaUrl} alt="" className={`object-cover ${item.tipo === "evento" ? "object-[50%_22%]" : ""} ${className ?? ""}`} />;
  }

  const letra = item.titulo.trim().charAt(0).toUpperCase();

  return (
    <svg
      viewBox="0 0 350 250"
      preserveAspectRatio="xMidYMid slice"
      className={`${corTipo[item.tipo].fundo} ${corTipo[item.tipo].texto} ${className ?? ""}`}
      aria-hidden="true"
    >
      {desenho[item.tipo]}
      {inicial && (
        <text
          x="175"
          y="125"
          textAnchor="middle"
          dominantBaseline="central"
          fill="currentColor"
          fillOpacity="0.85"
          fontSize="120"
          className="font-display"
        >
          {letra}
        </text>
      )}
    </svg>
  );
}
