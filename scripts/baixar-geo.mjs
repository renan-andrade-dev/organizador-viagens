// Baixa e prepara os contornos usados no mapa (rodar só quando quiser atualizar):
//   node scripts/baixar-geo.mjs
// Fontes: IBGE (malhas do Brasil e de SP) e Natural Earth via world-atlas (países).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import countries from "i18n-iso-countries";
import { feature } from "topojson-client";

const IBGE = "https://servicodados.ibge.gov.br/api";
const SAIDA = new URL("../public/geo/", import.meta.url);

async function json(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} em ${url}`);
  return r.json();
}

// Arredonda coordenadas (3 casas ≈ 100 m) para deixar os arquivos leves
function arredondar(geo) {
  const r = (c) => (typeof c[0] === "number" ? c.map((n) => Math.round(n * 1000) / 1000) : c.map(r));
  for (const f of geo.features) f.geometry.coordinates = r(f.geometry.coordinates);
  return geo;
}

async function salvar(nome, geo) {
  await writeFile(new URL(nome, SAIDA), JSON.stringify(arredondar(geo)));
  console.log(`${nome}: ${geo.features.length} formas`);
}

await mkdir(SAIDA, { recursive: true });

// Estados do Brasil
const estados = await json(`${IBGE}/v1/localidades/estados`);
const porCodigo = new Map(estados.map((e) => [String(e.id), e]));
const ufs = await json(`${IBGE}/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&intrarregiao=UF&qualidade=minima`);
for (const f of ufs.features) {
  const e = porCodigo.get(String(f.properties.codarea));
  f.properties = { uf: e.sigla, nome: e.nome };
}
await salvar("brasil-uf.json", ufs);

// Estado de SP, a cidade de São Paulo (onde ficam os rolês) e Osasco (onde o casal mora)
const malha = (url) => json(`${IBGE}/v3/malhas/${url}?formato=application/vnd.geo%2Bjson&qualidade=intermediaria`);
const [sp, capital, osasco] = await Promise.all([malha("estados/35"), malha("municipios/3550308"), malha("municipios/3534401")]);
sp.features[0].properties = { tipo: "estado", nome: "São Paulo" };
capital.features[0].properties = { tipo: "capital", nome: "São Paulo (capital)" };
osasco.features[0].properties = { tipo: "casa", nome: "Osasco" };
await salvar("sp.json", { type: "FeatureCollection", features: [...sp.features, ...capital.features, ...osasco.features] });

// Países do mundo
const topo = JSON.parse(await readFile(new URL("../node_modules/world-atlas/countries-110m.json", import.meta.url), "utf8"));
const mundo = feature(topo, topo.objects.countries);
// Sem a Antártida, e sem as partes de países que cruzam a linha de data (Rússia, Fiji):
// no mapa plano elas viram linhas retas atravessando o oceano.
const cruzaLinhaDeData = (anel) => anel.some(([x], i) => i > 0 && Math.abs(x - anel[i - 1][0]) > 180);
mundo.features = mundo.features.filter((f) => f.properties.name !== "Antarctica");
for (const f of mundo.features) {
  const g = f.geometry;
  if (g.type === "MultiPolygon") g.coordinates = g.coordinates.filter((p) => !p.some(cruzaLinhaDeData));
  if (g.type === "Polygon" && g.coordinates.some(cruzaLinhaDeData)) g.coordinates = [];
  // iso2: sigla do país (BR, AR, PT), a mesma que o banco guarda em itens.pais
  f.properties = { id: f.id, iso2: countries.numericToAlpha2(f.id) ?? "", nome: f.properties.name };
}
mundo.features = mundo.features.filter((f) => f.geometry.coordinates.length > 0);
await salvar("mundo.json", mundo);
