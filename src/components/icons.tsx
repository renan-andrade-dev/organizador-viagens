import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 22, strokeWidth = 1.8, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconInicio = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 11 12 4l9 7v9H3z" />
  </Icon>
);

export const IconDiario = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
    <path d="M5 17a3 3 0 0 1 3-3h11" />
  </Icon>
);

export const IconMapa = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
    <path d="M9 4v14M15 6v14" />
  </Icon>
);

export const IconFotos = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="15" rx="2" />
    <circle cx="9" cy="11" r="2" />
    <path d="m21 17-5-5-9 8" />
  </Icon>
);

export const IconMais = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const IconRoleta = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
  </Icon>
);

export const IconLua = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
  </Icon>
);

export const IconSol = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Icon>
);

export const IconConta = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.2-3.6 4.3-5.5 8-5.5s6.8 1.9 8 5.5" />
  </Icon>
);

export const IconSair = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
    <path d="M10 16l-4-4 4-4M6 12h10" />
  </Icon>
);

// Ícones de traço fino do redesign (desenho 22×22, como nos protótipos)
function Fino({ strokeWidth = 1.5, ...p }: IconProps) {
  return <Icon viewBox="0 0 22 22" strokeWidth={strokeWidth} {...p} />;
}

export const IconCasa = (p: IconProps) => (
  <Fino {...p}>
    <path d="M4 10l7-6 7 6v8H4z" />
  </Fino>
);

export const IconLista = (p: IconProps) => (
  <Fino {...p}>
    <path d="M8 6h10M8 11h10M8 16h10" />
    <circle cx="4.2" cy="6" r=".9" />
    <circle cx="4.2" cy="11" r=".9" />
    <circle cx="4.2" cy="16" r=".9" />
  </Fino>
);

export const IconMapaFino = (p: IconProps) => (
  <Fino {...p}>
    <path d="M3 6l6-2 6 2 5-2v14l-5 2-6-2-6 2z" />
    <path d="M9 4v14M15 6v14" />
  </Fino>
);

export const IconMemorias = (p: IconProps) => (
  <Fino {...p}>
    <rect x="6" y="3" width="13" height="15" rx="2" />
    <path d="M6 13h13" />
    <path d="M3 7v11a3 3 0 0 0 3 3h10" />
  </Fino>
);

export const IconPessoa = (p: IconProps) => (
  <Fino {...p}>
    <circle cx="11" cy="8" r="3.2" />
    <path d="M5 18c1-3.3 3.3-4.8 6-4.8s5 1.5 6 4.8" />
  </Fino>
);

export const IconBusca = (p: IconProps) => (
  <Fino {...p}>
    <circle cx="10" cy="10" r="6" />
    <path d="M15 15l4 4" />
  </Fino>
);

export const IconOrdenar = (p: IconProps) => (
  <Fino {...p}>
    <path d="M7 5v12M4 14l3 3 3-3M15 17V5M12 8l3-3 3 3" />
  </Fino>
);

export const IconSeta = (p: IconProps) => (
  <Fino {...p}>
    <path d="M5 11h12M12 6l5 5-5 5" />
  </Fino>
);

export const IconCheck = (p: IconProps) => (
  <Fino {...p}>
    <path d="M5 11.5l4 4 8-9" />
  </Fino>
);

export const IconViagem = (p: IconProps) => (
  <Fino {...p}>
    <rect x="4" y="7" width="14" height="11" rx="2.5" />
    <path d="M8.5 7V4.5h5V7M4 12h14" />
  </Fino>
);

export const IconRole = (p: IconProps) => (
  <Fino {...p}>
    <path d="M7 3h8l-1 6a3 3 0 0 1-6 0z" />
    <path d="M11 12v6M8 19h6" />
  </Fino>
);

export const IconEvento = (p: IconProps) => (
  <Fino {...p}>
    <path d="M3 7h16v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" />
    <path d="M13.5 7v10" strokeDasharray="1.5 2" />
  </Fino>
);

/** Halter: a raquete de antes parecia uma lupa */
export const IconEsporte = (p: IconProps) => (
  <Fino {...p}>
    <rect x="5" y="5.5" width="3.6" height="11" rx="1.5" />
    <rect x="13.4" y="5.5" width="3.6" height="11" rx="1.5" />
    <path d="M8.6 11h4.8M2.4 8.6v4.8M19.6 8.6v4.8" />
  </Fino>
);

export const IconVoltar = (p: IconProps) => (
  <Fino {...p}>
    <path d="M13 5l-6 6 6 6" />
  </Fino>
);

export const IconEditar = (p: IconProps) => (
  <Fino {...p}>
    <path d="M4 18l1-4L15 4l3 3L8 17z" />
  </Fino>
);

export const IconLixeira = (p: IconProps) => (
  <Fino {...p}>
    <path d="M4 6.5h14M8.5 6.5V4h5v2.5M6 6.5l.8 11.5h8.4L16 6.5M9.5 10v4.5M12.5 10v4.5" />
  </Fino>
);

export const IconFechar = (p: IconProps) => (
  <Fino {...p}>
    <path d="M6 6l10 10M16 6L6 16" />
  </Fino>
);

export const IconLink = (p: IconProps) => (
  <Fino {...p}>
    <path d="M9.5 12.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1" />
    <path d="M12.5 9.5a3.5 3.5 0 0 0-5 0L5 12a3.5 3.5 0 0 0 5 5l1-1" />
  </Fino>
);

/** Ícone de cada tipo de item */
export const IconTipo = {
  viagem: IconViagem,
  role: IconRole,
  evento: IconEvento,
  esporte: IconEsporte,
} as const;
