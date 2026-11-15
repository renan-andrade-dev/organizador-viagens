import type { MetadataRoute } from "next";

// Deixa o site instalável na tela inicial do celular, abrindo sem a barra do navegador.
// Não há modo offline de propósito: tudo é privado e vem do banco a cada acesso.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Renan & Ingrid",
    short_name: "R & I",
    description: "Nossas viagens, rolês, eventos e esportes.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#fff9f4",
    theme_color: "#005f73",
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
