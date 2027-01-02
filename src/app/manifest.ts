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
    // Creme do tema claro (o ícone é a logo coração-rota sobre o mesmo creme)
    background_color: "#fffdf9",
    theme_color: "#fffdf9",
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png" },
      // Com mais margem: o Android recorta o ícone em círculo ou gota
      { src: "/icones/icone-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
