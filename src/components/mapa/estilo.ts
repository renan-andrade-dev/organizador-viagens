import type { ExpressionSpecification, FilterSpecification, LayerSpecification, Map as MapaLib, StyleSpecification } from "maplibre-gl";
import { CASA } from "@/lib/mapa";

/** Cores do mapa lidas dos tokens CSS (mudam com o tema claro/escuro) */
export function lerCores() {
  const css = getComputedStyle(document.documentElement);
  const v = (nome: string) => css.getPropertyValue(nome).trim();
  return {
    claro: document.documentElement.dataset.theme !== "dark",
    fundo: v("--map-sea") || v("--bg"),
    terra: v("--map-land"),
    vizinhos: v("--map-neighbor"),
    divisa: v("--map-border"),
    fronteira: v("--map-border-neighbor"),
    visitado: v("--map-visited"),
    visitadoPerto: v("--map-visited-near"),
    rota: v("--map-route"),
    brilho: v("--map-glow"),
    destaque: v("--accent"),
    contorno: v("--surface"),
    link: v("--link"),
    flor: v("--map-flor"),
    texto: v("--ink-2"),
    parque: v("--map-park"),
  };
}

type Cores = ReturnType<typeof lerCores>;

/** Rosa firme de longe (o estado precisa saltar no mapa) e leve de perto (quando ocupa a tela toda).
 * No claro, some no zoom das ruas, para os nomes ficarem legíveis. */
const corVisitado = (cores: Cores): ExpressionSpecification => [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  cores.visitado,
  6,
  cores.visitadoPerto,
  9,
  cores.visitadoPerto,
  11,
  cores.claro ? cores.terra : cores.visitadoPerto,
];

const FLOR = "florzinha";
// Ladrilho do padrão, em pixels de tela (MapLibre repete a imagem no mesmo tamanho em qualquer zoom)
const LADO = 22;

/**
 * Florzinhas dos estados visitados, só no tema claro: uma flor pequena de quatro pétalas a cada 22 px, num
 * tom só um pouco acima do rosa do preenchimento (baixo contraste, para ficar delicado). Fundo transparente:
 * o rosa liso vem da camada de baixo. Desenhada em dobro, para telas de alta densidade.
 */
function garantirFlor(mapa: MapaLib, cores: Cores) {
  if (mapa.hasImage(FLOR)) return;
  const px = LADO * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = px;
  const c = canvas.getContext("2d");
  if (!c) return;
  c.scale(2, 2);
  c.fillStyle = cores.flor;
  const m = LADO / 2;
  for (const [dx, dy] of [
    [0, -1.3],
    [0, 1.3],
    [-1.3, 0],
    [1.3, 0],
  ]) {
    c.beginPath();
    c.arc(m + dx, m + dy, 1, 0, Math.PI * 2);
    c.fill();
  }
  mapa.addImage(FLOR, c.getImageData(0, 0, px, px), { pixelRatio: 2 });
}

/** Preenchimento dos visitados: florzinhas no claro, cinza liso no escuro */
function preencherVisitados(mapa: MapaLib, cores: Cores) {
  mapa.setPaintProperty("estados-visitados", "fill-color", corVisitado(cores));
  mapa.setPaintProperty("paises-visitados", "fill-color", cores.visitado);
  if (cores.claro) garantirFlor(mapa, cores);
  const comFlor = cores.claro && mapa.hasImage(FLOR);
  if (comFlor) mapa.setPaintProperty("estados-flores", "fill-pattern", FLOR);
  mapa.setLayoutProperty("estados-flores", "visibility", comFlor ? "visible" : "none");
}

const VAZIO: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

type Visitados = { estados: string[]; paises: string[] };

const SEM_BRASIL: FilterSpecification = ["!=", ["get", "iso2"], "BR"];
const filtroPaises = (v: Visitados) =>
  ["in", ["get", "iso2"], ["literal", v.paises.filter((p) => p !== "BR")]] as FilterSpecification;
const filtroEstados = (v: Visitados) => ["in", ["get", "uf"], ["literal", v.estados]] as FilterSpecification;
const NENHUM: Visitados = { estados: [], paises: [] };

/**
 * Mapa de ruas (OpenFreeMap, grátis e sem chave; dados do OpenStreetMap), desenhado com as cores do
 * site. Só aparece de perto (a partir do zoom ~9,5), então as visões Brasil e Mundo não baixam nada.
 */
function camadasDeRuas(cores: Cores): LayerSpecification[] {
  const nome: ExpressionSpecification = ["coalesce", ["get", "name:pt"], ["get", "name"]];
  const texto = { "text-color": cores.texto, "text-halo-color": cores.terra, "text-halo-width": 1.4 };
  return [
    { id: "ruas-agua", type: "fill", source: "ruas", "source-layer": "water", minzoom: 9, paint: { "fill-color": cores.fundo } },
    { id: "ruas-parques", type: "fill", source: "ruas", "source-layer": "park", minzoom: 10, paint: { "fill-color": cores.parque, "fill-opacity": 0.5 } },
    {
      id: "ruas-menores",
      type: "line",
      source: "ruas",
      "source-layer": "transportation",
      minzoom: 12.5,
      filter: ["in", ["get", "class"], ["literal", ["tertiary", "minor", "service"]]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": cores.fundo, "line-width": ["interpolate", ["linear"], ["zoom"], 12.5, 0.4, 14, 1.4, 16, 5] },
    },
    {
      id: "ruas-principais",
      type: "line",
      source: "ruas",
      "source-layer": "transportation",
      minzoom: 9.5,
      filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary"]]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": cores.fundo, "line-width": ["interpolate", ["linear"], ["zoom"], 9.5, 0.5, 12, 1.6, 14, 3.5, 16, 9] },
    },
    {
      id: "ruas-nomes",
      type: "symbol",
      source: "ruas",
      "source-layer": "transportation_name",
      minzoom: 14,
      layout: { "symbol-placement": "line", "text-field": nome, "text-font": ["Noto Sans Regular"], "text-size": 11 },
      paint: texto,
    },
    {
      id: "ruas-bairros",
      type: "symbol",
      source: "ruas",
      "source-layer": "place",
      minzoom: 11,
      filter: ["in", ["get", "class"], ["literal", ["suburb", "neighbourhood", "quarter"]]],
      layout: { "text-field": nome, "text-font": ["Noto Sans Bold"], "text-size": 11, "text-transform": "uppercase", "text-letter-spacing": 0.12, "text-max-width": 7 },
      paint: texto,
    },
    {
      id: "ruas-cidades",
      type: "symbol",
      source: "ruas",
      "source-layer": "place",
      minzoom: 8.5,
      maxzoom: 13,
      filter: ["in", ["get", "class"], ["literal", ["city", "town"]]],
      layout: { "text-field": nome, "text-font": ["Noto Sans Bold"], "text-size": 13, "text-max-width": 7 },
      paint: texto,
    },
  ];
}

/** Estilo inicial; os visitados entram depois, com aplicarVisitados (os dados podem mudar sem recriar o mapa) */
export function estiloBase(cores: Cores): StyleSpecification {
  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      ruas: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
      mundo: { type: "geojson", data: "/geo/mundo.json" },
      brasil: { type: "geojson", data: "/geo/brasil-uf.json" },
      sp: { type: "geojson", data: "/geo/sp.json" },
      rotas: { type: "geojson", data: VAZIO },
      casa: { type: "geojson", data: { type: "Point", coordinates: CASA } },
    },
    layers: [
      { id: "fundo", type: "background", paint: { "background-color": cores.fundo } },
      // Cor opaca: opacidade parcial deixa emendas visíveis entre os blocos internos do mapa
      // O Brasil fica de fora dos países: quem desenha o Brasil são os estados do IBGE, mais detalhados.
      // (Com o Brasil aqui, as sobras do contorno-múndi no litoral, como a Lagoa dos Patos, apareciam pintadas.)
      { id: "paises", type: "fill", source: "mundo", filter: SEM_BRASIL, paint: { "fill-color": cores.vizinhos } },
      {
        id: "paises-visitados",
        type: "fill",
        source: "mundo",
        filter: filtroPaises(NENHUM),
        paint: { "fill-color": cores.visitado },
      },
      { id: "paises-borda", type: "line", source: "mundo", filter: SEM_BRASIL, paint: { "line-color": cores.fronteira, "line-width": 0.6 } },
      { id: "estados", type: "fill", source: "brasil", paint: { "fill-color": cores.terra } },
      {
        id: "estados-brilho",
        type: "line",
        source: "brasil",
        filter: filtroEstados(NENHUM),
        paint: { "line-color": cores.brilho, "line-width": 10, "line-blur": 10 },
      },
      {
        id: "estados-visitados",
        type: "fill",
        source: "brasil",
        filter: filtroEstados(NENHUM),
        paint: { "fill-color": corVisitado(cores) },
      },
      // Florzinhas por cima do rosa liso (só no claro). De longe (visão Brasil) quase somem; de perto aparecem.
      {
        id: "estados-flores",
        type: "fill",
        source: "brasil",
        filter: filtroEstados(NENHUM),
        layout: { visibility: "none" },
        paint: { "fill-opacity": ["interpolate", ["linear"], ["zoom"], 3.5, 0.35, 6, 1, 9, 1, 10.5, 0] },
      },
      { id: "estados-borda", type: "line", source: "brasil", paint: { "line-color": cores.divisa, "line-width": 1 } },
      ...camadasDeRuas(cores),
      // Cidade de São Paulo: linha fina e discreta, só para orientar onde ficam os rolês
      {
        id: "capital",
        type: "line",
        source: "sp",
        filter: ["==", ["get", "tipo"], "capital"],
        paint: { "line-color": cores.rota, "line-width": 1, "line-opacity": 0.35 },
      },
      // Osasco, onde o casal mora (as rotas saem do centro dela): contorno pontilhado em destaque
      {
        id: "cidade-casa",
        type: "line",
        source: "sp",
        filter: ["==", ["get", "tipo"], "casa"],
        paint: { "line-color": cores.rota, "line-width": 1.5, "line-dasharray": [2, 2] },
      },
      {
        id: "rotas",
        type: "line",
        source: "rotas",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["case", ["==", ["get", "status"], "feito"], cores.rota, cores.destaque],
          "line-width": 2.5,
          "line-dasharray": [0.1, 2.2],
        },
      },
      {
        id: "casa",
        type: "circle",
        source: "casa",
        paint: {
          "circle-radius": 5,
          "circle-color": cores.contorno,
          "circle-stroke-color": cores.link,
          "circle-stroke-width": 2,
        },
      },
    ],
  };
}

/** Pinta os estados e países visitados */
export function aplicarVisitados(mapa: MapaLib, visitados: Visitados) {
  mapa.setFilter("paises-visitados", filtroPaises(visitados));
  mapa.setFilter("estados-brilho", filtroEstados(visitados));
  mapa.setFilter("estados-visitados", filtroEstados(visitados));
  mapa.setFilter("estados-flores", filtroEstados(visitados));
}

/** Reaplica as cores quando o tema muda, sem recarregar o mapa */
export function aplicarCores(mapa: MapaLib, cores: Cores) {
  mapa.setPaintProperty("fundo", "background-color", cores.fundo);
  mapa.setPaintProperty("paises", "fill-color", cores.vizinhos);
  mapa.setPaintProperty("paises-borda", "line-color", cores.fronteira);
  mapa.setPaintProperty("estados", "fill-color", cores.terra);
  mapa.setPaintProperty("estados-brilho", "line-color", cores.brilho);
  preencherVisitados(mapa, cores);
  mapa.setPaintProperty("estados-borda", "line-color", cores.divisa);
  mapa.setPaintProperty("ruas-agua", "fill-color", cores.fundo);
  mapa.setPaintProperty("ruas-parques", "fill-color", cores.parque);
  mapa.setPaintProperty("ruas-menores", "line-color", cores.fundo);
  mapa.setPaintProperty("ruas-principais", "line-color", cores.fundo);
  for (const camada of ["ruas-nomes", "ruas-bairros", "ruas-cidades"]) {
    mapa.setPaintProperty(camada, "text-color", cores.texto);
    mapa.setPaintProperty(camada, "text-halo-color", cores.terra);
  }
  mapa.setPaintProperty("capital", "line-color", cores.rota);
  mapa.setPaintProperty("cidade-casa", "line-color", cores.rota);
  mapa.setPaintProperty("casa", "circle-color", cores.contorno);
  mapa.setPaintProperty("casa", "circle-stroke-color", cores.link);
  mapa.setPaintProperty("rotas", "line-color", ["case", ["==", ["get", "status"], "feito"], cores.rota, cores.destaque]);
}
