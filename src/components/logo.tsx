// Logo "coração-rota": um coração de linha única que, do lado direito, vira a rota pontilhada de um voo
// e termina no aviãozinho; R&I dentro. Claro: café + "&" terracota. Escuro: areia sobre grafite.
// Abaixo de 60 px o avião sai e os traços engrossam, para continuar legível.

const AVIAO =
  "M11 0 L-3 -2.2 L-7 -9 L-9.5 -9 L-7 -1.8 L-10 -1.4 L-11.5 -4 L-13 -4 L-12 0 L-13 4 L-11.5 4 L-10 1.4 L-7 1.8 L-9.5 9 L-7 9 L-3 2.2 Z";

/** A rota pontilhada da logo, sozinha: enfeite do topo da Início, só no modo claro */
export function RotaDecorativa({ className = "" }: { className?: string }) {
  return (
    <svg width="92" height="31" viewBox="0 0 126 42" aria-hidden="true" className={`pointer-events-none dark:hidden ${className}`}>
      <path d="M4 36C30 8 70 4 104 18" fill="none" stroke="#c98b7a" strokeWidth="2.6" strokeLinecap="round" strokeDasharray=".1 7" opacity=".75" />
      <path d={AVIAO} transform="translate(112 22) rotate(24) scale(.8)" fill="#c98b7a" />
    </svg>
  );
}

export function Logo({ tamanho = 46, className = "", rotulo }: { tamanho?: number; className?: string; rotulo?: string }) {
  const pequeno = tamanho < 60;
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 200 200"
      className={`flex-none ${className}`}
      role={rotulo ? "img" : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
    >
      <path
        d="M100 168 C60 138 28 112 28 76 C28 52 46 36 68 36 C84 36 95 45 100 58 C105 45 116 36 132 36 C150 36 166 48 171 66"
        fill="none"
        strokeWidth={pequeno ? 11 : 7}
        strokeLinecap="round"
        className="stroke-[#4a3a40] dark:stroke-[#d9cbb8]"
      />
      <path
        d="M172 84 C168 116 136 140 100 168"
        fill="none"
        strokeWidth={pequeno ? 10 : 6}
        strokeLinecap="round"
        strokeDasharray={`0.1 ${pequeno ? 20 : 13}`}
        className="stroke-[#c98b7a] dark:stroke-[#d9cbb8]"
      />
      {!pequeno && (
        <g transform="translate(174 74) rotate(64) scale(1.167)">
          <path d={AVIAO} className="fill-[#c98b7a] dark:fill-[#d9cbb8]" />
        </g>
      )}
      <text
        x="100"
        y={pequeno ? 118 : 114}
        textAnchor="middle"
        fontWeight="700"
        fontSize={pequeno ? 58 : 50}
        className="fill-[#4a3a40] font-display dark:fill-[#eceae6]"
        style={{ fontWeight: 700 }}
      >
        R
        <tspan fontStyle="italic" fontWeight="600" className="fill-[#c98b7a] dark:fill-[#d9cbb8]">
          &amp;
        </tspan>
        I
      </text>
    </svg>
  );
}
