import type { Capa as CapaNome } from "@/lib/types";

// Ilustrações provisórias no lugar das fotos do casal (entram com o Supabase Storage).
const cenas: Record<CapaNome, React.ReactNode> = {
  ilhabela: (
    <>
      <rect width="350" height="250" fill="#8FD3E8" />
      <circle cx="270" cy="60" r="26" fill="#FFD166" />
      <path d="M0 132 L56 86 L100 108 L158 52 L216 112 L260 90 L350 124 V250 H0Z" fill="#2D6A4F" />
      <path d="M0 146 L90 122 L170 138 L250 118 L350 140 V250 H0Z" fill="#40916C" />
      <rect y="154" width="350" height="96" fill="#0A9396" />
      <path d="M0 212 Q175 186 350 216 V250 H0Z" fill="#F1D6A8" />
    </>
  ),
  pinacoteca: (
    <>
      <rect width="350" height="250" fill="#F2E8DA" />
      <path
        d="M70 230 V120 a35 35 0 0 1 70 0 V230 M210 230 V120 a35 35 0 0 1 70 0 V230"
        fill="none"
        stroke="#B5543C"
        strokeWidth="18"
      />
    </>
  ),
  mirante: (
    <>
      <rect width="350" height="250" fill="#FFB4A2" />
      <circle cx="250" cy="90" r="40" fill="#FB8500" />
      <path
        d="M0 250 V170 H50 V130 H100 V180 H150 V110 H200 V190 H250 V150 H300 V180 H350 V250Z"
        fill="#264653"
      />
    </>
  ),
  jericoacoara: (
    <>
      <rect width="350" height="250" fill="#FFD9A0" />
      <circle cx="90" cy="70" r="30" fill="#FFF3C4" />
      <path d="M0 150 Q120 90 230 140 T350 120 V250 H0Z" fill="#E9C46A" />
      <rect y="190" width="350" height="60" fill="#2EC4C6" />
    </>
  ),
  "casa-do-porco": (
    <>
      <rect width="350" height="250" fill="#E9C46A" />
      <rect y="160" width="350" height="90" fill="#8C4A2F" />
      <path d="M135 90 Q175 40 215 90Z" fill="#264653" />
      <ellipse cx="180" cy="180" rx="90" ry="22" fill="#FFFFFF" />
      <ellipse cx="180" cy="175" rx="52" ry="12" fill="#C8693A" />
    </>
  ),
  florianopolis: (
    <>
      <rect width="350" height="250" fill="#64B7C9" />
      <circle cx="260" cy="70" r="28" fill="#FFD166" />
      <path d="M0 170 Q175 120 350 175 V250 H0Z" fill="#F1D6A8" />
    </>
  ),
  rio: (
    <>
      <rect width="350" height="250" fill="#8FD3E8" />
      <path d="M0 180 L80 90 L130 140 L190 60 L250 150 L350 120 V250 H0Z" fill="#2D6A4F" />
      <rect y="200" width="350" height="50" fill="#0A9396" />
    </>
  ),
  prato: (
    <>
      <rect width="350" height="250" fill="#F4A261" />
      <circle cx="175" cy="130" r="80" fill="#FFFFFF" />
      <circle cx="175" cy="130" r="46" fill="#9B2226" />
    </>
  ),
  drinks: (
    <>
      <rect width="350" height="250" fill="#2A9D8F" />
      <rect x="110" y="60" width="44" height="150" rx="12" fill="#E9C46A" />
      <rect x="190" y="80" width="44" height="130" rx="12" fill="#E76F51" />
    </>
  ),
  salvador: (
    <>
      <rect width="350" height="250" fill="#FFD166" />
      <rect x="40" y="90" width="70" height="160" fill="#E76F51" />
      <rect x="120" y="60" width="80" height="190" fill="#2A9D8F" />
      <rect x="210" y="100" width="70" height="150" fill="#F4A261" />
      <rect y="220" width="350" height="30" fill="#0A9396" />
    </>
  ),
  "ouro-preto": (
    <>
      <rect width="350" height="250" fill="#CDE7EC" />
      <path d="M0 250 V150 L120 70 L250 130 L350 90 V250Z" fill="#6E8A5A" />
      <path d="M150 250 V150 L175 120 L200 150 V250Z" fill="#FFFFFF" />
      <path d="M168 120 V100 H182 V120" fill="#FFFFFF" />
    </>
  ),
  "buenos-aires": (
    <>
      <rect width="350" height="250" fill="#A8DADC" />
      <path d="M175 30 L188 210 H162Z" fill="#FFFFFF" />
      <rect y="210" width="350" height="40" fill="#457B9D" />
    </>
  ),
  lisboa: (
    <>
      <rect width="350" height="250" fill="#FFE8D6" />
      <rect x="60" y="150" width="230" height="60" rx="16" fill="#FFB703" />
      <circle cx="110" cy="215" r="14" fill="#264653" />
      <circle cx="240" cy="215" r="14" fill="#264653" />
      <rect x="85" y="165" width="40" height="28" rx="4" fill="#FFF3C4" />
      <rect x="150" y="165" width="40" height="28" rx="4" fill="#FFF3C4" />
      <rect x="215" y="165" width="40" height="28" rx="4" fill="#FFF3C4" />
    </>
  ),
};

export function Capa({ nome, className }: { nome: CapaNome; className?: string }) {
  return (
    <svg viewBox="0 0 350 250" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      {cenas[nome]}
    </svg>
  );
}
