import "server-only";
import type { ItemTipo } from "./types";

// Foto do lugar pela Wikipedia (grátis, sem chave). Guardamos só o endereço da imagem; ela é exibida
// direto dos servidores da Wikimedia. Funciona bem para cidades, praias e pontos turísticos; para
// restaurantes e bares quase nunca há página.

const CABECALHOS = { "User-Agent": "organizador-viagens/1.0 (https://github.com/renan-andrade-dev/organizador-viagens)" };

/**
 * Só imagens hospedadas na Wikimedia (hoje as miniaturas vêm de thumb.wikimedia.org; as originais,
 * de upload.wikimedia.org), em formato de foto. Devolve o endereço limpo, sem os parâmetros de
 * rastreio que a API acrescenta, ou undefined se não servir.
 */
function enderecoValido(endereco: string, { png = false }: { png?: boolean } = {}) {
  try {
    const url = new URL(endereco);
    const daWikimedia = url.protocol === "https:" && /^[a-z]+\.wikimedia\.org$/.test(url.hostname);
    // Nas páginas de lugar, PNG quase sempre é mapa ou bandeira; nas de artista, pode ser foto (logos ficam de fora)
    const foto = /\.jpe?g$/i.test(url.pathname) || (png && /\.png$/i.test(url.pathname) && !/\.svg|logo/i.test(url.pathname));
    return daWikimedia && foto ? url.origin + url.pathname : undefined;
  } catch {
    return undefined;
  }
}

/** Largura mínima da imagem: fotos de lugar pedem mais; as de esporte e de artistas costumam ser menores */
const LARGURA_LUGAR = 500;
const LARGURA_ESPORTE = 400;
const LARGURA_EVENTO = 400;

export type FotoExterna = { url: string; credito?: string };

type Pagina = {
  title: string;
  missing?: boolean;
  fullurl?: string;
  /** Descrição curta ("cantor e compositor brasileiro"): é a prova de que a página é do que procuramos */
  description?: string;
  thumbnail?: { source: string; width: number };
  coordinates?: { lat: number; lon: number }[];
  pageprops?: { disambiguation?: string; wikibase_item?: string };
};
type Resposta = { query?: { pages?: Pagina[]; redirects?: Troca[]; normalized?: Troca[] } };
type Troca = { from: string; to: string };

function fotoDaPagina(pagina: Pagina | undefined, larguraMinima: number, opcoes?: { png?: boolean }): FotoExterna | undefined {
  const endereco = pagina?.thumbnail && pagina.thumbnail.width >= larguraMinima ? enderecoValido(pagina.thumbnail.source, opcoes) : undefined;
  return endereco ? { url: endereco, credito: pagina!.fullurl } : undefined;
}

async function consultar(idioma: "pt" | "en", parametros: Record<string, string>): Promise<Resposta> {
  const url = new URL(`https://${idioma}.wikipedia.org/w/api.php`);
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "pageimages|info|description|pageprops|coordinates",
    ppprop: "disambiguation|wikibase_item",
    piprop: "thumbnail",
    pilimit: "50",
    pithumbsize: "1200",
    colimit: "max",
    inprop: "url",
    ...parametros,
  }).toString();
  const r = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(4000) });
  return r.ok ? ((await r.json()) as Resposta) : {};
}

/** Várias páginas pelo título exato, numa consulta só. Devolve uma função que acha a página de cada título pedido. */
async function paginasExatas(idioma: "pt" | "en", titulos: string[]) {
  const { query } = await consultar(idioma, { titles: titulos.slice(0, 50).join("|") });
  const trocas = new Map([...(query?.normalized ?? []), ...(query?.redirects ?? [])].map((t) => [t.from, t.to]));
  return (titulo: string) => {
    let nome = titulo;
    for (let i = 0; i < 4 && trocas.has(nome); i++) nome = trocas.get(nome)!;
    const pagina = query?.pages?.find((p) => p.title === nome);
    return pagina && !pagina.missing ? pagina : undefined;
  };
}

/** Nome do arquivo sem o prefixo de tamanho: ".../1280px-Praia.jpg" e ".../Praia.jpg" são a mesma foto */
const arquivoDe = (endereco: string) => decodeURIComponent(endereco.split("/").pop() ?? "").replace(/^\d+px-/, "");

type Arquivo = { title: string; imageinfo?: { thumburl?: string; width: number; height: number; mime: string }[] };

/**
 * Próxima foto da mesma página da Wikipedia (rodízio), para quando o casal não gostar da atual.
 * `credito` é o endereço da página, guardado junto com a foto. Só fotos (JPEG) deitadas e grandes;
 * mapas e bandeiras ficam de fora. `soComONome` (eventos): só as fotos da própria pessoa ou banda.
 */
export async function outraFotoDaPagina(
  credito: string,
  atual: string,
  { soComONome = false }: { soComONome?: boolean } = {},
): Promise<{ url: string; credito: string } | undefined> {
  let titulo: string;
  let servidor: string;
  try {
    const pagina = new URL(credito);
    if (!/^(pt|en)\.wikipedia\.org$/.test(pagina.hostname) || !pagina.pathname.startsWith("/wiki/")) return undefined;
    servidor = pagina.hostname;
    titulo = decodeURIComponent(pagina.pathname.slice("/wiki/".length)).replace(/_/g, " ");
  } catch {
    return undefined;
  }

  const url = new URL(`https://${servidor}/w/api.php`);
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    titles: titulo,
    redirects: "1",
    generator: "images",
    gimlimit: "50",
    prop: "imageinfo",
    iiprop: "url|size|mime",
    iiurlwidth: "1200",
  }).toString();

  try {
    const r = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return undefined;
    const arquivos = Object.values(((await r.json()) as { query?: { pages?: Record<string, Arquivo> } }).query?.pages ?? {});
    const fotos = arquivos
      .filter((a) => {
        const i = a.imageinfo?.[0];
        // Página de artista também tem fotos de outras pessoas: só valem as que trazem o nome no arquivo
        if (soComONome && !normal(a.title).includes(normal(semParenteses(titulo)))) return false;
        return i && i.mime === "image/jpeg" && i.width >= 800 && (soComONome || i.width >= i.height) && !/map|mapa|relief|flag|bandeira|logo|locator/i.test(a.title);
      })
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((a) => enderecoValido(a.imageinfo![0].thumburl ?? ""))
      .filter((e): e is string => Boolean(e));

    const outras = fotos.filter((f) => arquivoDe(f) !== arquivoDe(atual));
    if (!outras.length) return undefined;
    // A seguinte à atual na ordem alfabética; no fim da lista, volta ao começo
    const posicao = fotos.findIndex((f) => arquivoDe(f) === arquivoDe(atual));
    const proxima = posicao === -1 ? outras[0] : fotos[(posicao + 1) % fotos.length];
    return { url: proxima, credito };
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Regra geral: sem prova de que a foto é do que o casal escreveu, não há foto (o item fica com a capa
// colorida). Foto errada é pior do que nenhuma. Nada aqui "adivinha": só vale página com o nome exato e
// com a descrição ou a posição no mapa conferindo.
// ---------------------------------------------------------------------------

/** Minúsculas, sem acento e sem pontuação, para comparar nomes */
const normal = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** "Trindade (Paraty)" → "Trindade" */
const semParenteses = (titulo: string) => titulo.replace(/\s*\(.*?\)\s*/g, " ").trim();

/** "ana castela" → "Ana Castela" (os títulos da Wikipedia diferenciam maiúsculas) */
const comMaiusculas = (texto: string) =>
  texto.replace(/(^|\s)(\p{L})(\p{L}*)/gu, (tudo, espaco: string, letra: string, resto: string) =>
    espaco && /^(de|da|do|das|dos|e)$/i.test(letra + resto) ? tudo : espaco + letra.toUpperCase() + resto,
  );

/** O "|" separa títulos na consulta; os outros são proibidos em títulos */
const tituloSeguro = (texto: string) => texto.replace(/[|#<>[\]{}]/g, " ").replace(/\s+/g, " ").trim();

const unicos = (lista: string[]) => [...new Set(lista.map(tituloSeguro))].filter((t) => t.length >= 2 && t.length <= 100);

// --- Esportes ---------------------------------------------------------------

// Página da Wikipedia com uma boa foto para cada modalidade (conferidas em 2026-11-15 e 2027-01-01).
// "Corrida de rua" não tem imagem; "Jogging" tem. Chaves normalizadas (sem acento, minúsculas).
const paginaDaModalidade: Record<string, string> = {
  corrida: "Jogging",
  caminhada: "Caminhada",
  tenis: "Tênis",
  natacao: "Natação",
  academia: "Academia de ginástica",
  musculacao: "Academia de ginástica",
  bike: "Ciclismo",
  danca: "Dança",
  volei: "Voleibol",
  yoga: "Ioga",
  pilates: "Pilates",
  "beach tennis": "Tênis de praia",
};

const E_ESPORTE = /esport|desport|arte marcial|artes marciais|luta|dança|exercício|atividade física|jogo de (bola|raquete)|modalidade/i;

/**
 * Foto para um esporte: a da modalidade (genérica, não do lugar onde o casal pratica). Para o que não
 * está na lista ("Surfe", "Boxe"), só vale a página que se descreve como esporte.
 */
export async function fotoDoEsporte(modalidade: string | null, titulo: string): Promise<FotoExterna | undefined> {
  const nomes = unicos([modalidade && modalidade !== "Outro" ? modalidade : "", limpar(titulo)]);
  const conhecidas = nomes.map((n) => paginaDaModalidade[normal(n)]).filter(Boolean);
  try {
    const pagina = await paginasExatas("pt", [...conhecidas, ...nomes]);
    for (const nome of conhecidas) {
      const foto = fotoDaPagina(pagina(nome), LARGURA_ESPORTE);
      if (foto) return foto;
    }
    for (const nome of nomes) {
      const p = pagina(nome);
      const foto = p && E_ESPORTE.test(p.description ?? "") ? fotoDaPagina(p, LARGURA_ESPORTE) : undefined;
      if (foto) return foto;
    }
  } catch {
    // Sem foto não é erro: o item fica com a capa colorida
  }
  return undefined;
}

// --- Eventos ----------------------------------------------------------------

// O que a descrição da página precisa dizer, conforme a palavra que abre o título ("Show do...", "Peça...")
const MUSICA = /cantor|músic|musical|banda|rapper|compositor|\bDJ\b|dupla|sambista|pianista|violonista|guitarrista|violinista|orquestra|singer|musician|\bband\b|songwriter|\bduo\b|orchestra/i;
const PALCO = /\bpeça|musical|tragédia|ópera|\bbalé|ballet|espetáculo|companhia de (teatro|dança)|\bcirco|\bplay\b|opera/i;
const ARTE = /pintor|escultor|fotógraf|artista|museu|gravurista|painter|sculptor|photographer|\bartist\b|museum/i;
const HUMOR = /humorista|comediante|comedian/i;
// "Filme de 1994", "álbum de..." não são o evento, mesmo citando música ou peça
const NAO_E_EVENTO = /^(um |uma )?(filme|série|telenovela|novela|álbum|canção|livro|romance|episódio|single)|\b(film|album|song|novel)\b/i;

const ABERTURAS: [RegExp, RegExp][] = [
  [/^(shows?|concerto|turnê|tour)\b/i, MUSICA],
  [/^(peça|teatro|musical|espetáculo|ópera|balé|ballet|circo)(?!\p{L})/iu, PALCO],
  [/^(exposição|expo|mostra)(?!\p{L})/iu, ARTE],
  [/^stand[- ]?up\b/i, HUMOR],
];
const QUALQUER = new RegExp([MUSICA, PALCO, ARTE, HUMOR].map((r) => r.source).join("|"), "i");

// Quando o nome sozinho é ambíguo, a Wikipedia usa estes complementos: "Fulano (cantor)"
const COMPLEMENTOS = ["cantor", "cantora", "banda", "músico", "rapper", "dupla"];

/**
 * Foto do artista, da banda, da peça ou do museu de um evento ("Show do Djavan" → Djavan). A página
 * precisa ter exatamente aquele nome E se descrever como algo do ramo: "Show da Luma" não pega a planta
 * Luma. Nome ambíguo só vale se houver um único artista com ele.
 */
export async function fotoDoEvento(titulo: string): Promise<FotoExterna | undefined> {
  const inteiro = titulo.trim();
  const abertura = ABERTURAS.find(([palavra]) => palavra.test(inteiro));
  const ramo = abertura?.[1] ?? QUALQUER;
  const resto = abertura ? inteiro.replace(abertura[0], "").trim() : inteiro;
  const semLigacao = resto.replace(/^(do|da|de|dos|das|com|no|na)\s+/i, "");
  // "Djavan no Allianz Parque", "Djavan - Turnê 2027" → "Djavan"
  const cortado = semLigacao.replace(/\s*[-–—:(@,].*$|\s+(no|na|em|ao vivo|turnê|tour|20\d\d)(\s.*)?$/i, "");
  const nomes = unicos([semLigacao, comMaiusculas(semLigacao), cortado, comMaiusculas(cortado)]);
  if (!nomes.length) return undefined;

  const serve = (p: Pagina | undefined) =>
    Boolean(p && !p.pageprops?.disambiguation && p.description && ramo.test(p.description) && !NAO_E_EVENTO.test(p.description));

  try {
    const musical = ramo === MUSICA || ramo === QUALQUER;
    const complementos = musical ? nomes.flatMap((n) => COMPLEMENTOS.map((c) => `${n} (${c})`)) : [];
    const pagina = await paginasExatas("pt", [...nomes, ...complementos]);

    for (const nome of nomes) {
      const exata = pagina(nome);
      if (serve(exata)) return fotoDaPagina(exata, LARGURA_EVENTO, { png: true }) ?? (await fotoEmIngles(nome, exata, serve));
      const comComplemento = new Map(
        COMPLEMENTOS.map((c) => pagina(`${nome} (${c})`))
          .filter(serve)
          .map((p) => [p!.title, p!]),
      );
      if (comComplemento.size === 1) return fotoDaPagina([...comComplemento.values()][0], LARGURA_EVENTO, { png: true });
      if (comComplemento.size > 1) return undefined;
      // Página em português sem descrição, ou que não existe: a inglesa pode confirmar quem é
      if (abertura && !exata?.pageprops?.disambiguation && !exata?.description) {
        const foto = await fotoEmIngles(nome, exata, serve);
        if (foto) return foto;
      }
    }
  } catch {
    // Sem foto não é erro: o item fica com a capa colorida
  }
  return undefined;
}

/** A mesma página na Wikipedia em inglês. Se existe a portuguesa, as duas têm de ser do mesmo assunto. */
async function fotoEmIngles(nome: string, emPortugues: Pagina | undefined, serve: (p: Pagina | undefined) => boolean) {
  const p = (await paginasExatas("en", [nome]))(nome);
  if (!serve(p)) return undefined;
  const assunto = emPortugues?.pageprops?.wikibase_item;
  return !emPortugues || (assunto && assunto === p!.pageprops?.wikibase_item) ? fotoDaPagina(p, LARGURA_EVENTO, { png: true }) : undefined;
}

// --- Lugares ----------------------------------------------------------------

/** "Trindade, RJ" → "Trindade" */
function limpar(texto: string) {
  return texto
    .replace(/,?\s*\b[A-Z]{2}\b/g, "")
    .replace(/[,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Distância em km entre dois pontos [longitude, latitude] */
function distanciaKm([lon1, lat1]: [number, number], [lon2, lat2]: [number, number]) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const ESTADOS: Record<string, string> = {
  AC: "Acre", AL: "Alagoas", AP: "Amapá", AM: "Amazonas", BA: "Bahia", CE: "Ceará", DF: "Distrito Federal",
  ES: "Espírito Santo", GO: "Goiás", MA: "Maranhão", MT: "Mato Grosso", MS: "Mato Grosso do Sul", MG: "Minas Gerais",
  PA: "Pará", PB: "Paraíba", PR: "Paraná", PE: "Pernambuco", PI: "Piauí", RJ: "Rio de Janeiro", RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul", RO: "Rondônia", RR: "Roraima", SC: "Santa Catarina", SP: "São Paulo", SE: "Sergipe", TO: "Tocantins",
};

/** Coordenadas do Wikidata (a base de dados da Wikipedia) para a página que não traz as dela */
async function comPosicao(p: Pagina): Promise<Pagina> {
  const assunto = p.pageprops?.wikibase_item;
  if (p.coordinates?.length || p.pageprops?.disambiguation || !assunto) return p;
  const url = new URL("https://www.wikidata.org/w/api.php");
  url.search = new URLSearchParams({ action: "wbgetclaims", format: "json", entity: assunto, property: "P625" }).toString();
  const r = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(4000) });
  if (!r.ok) return p;
  type Claims = { claims?: { P625?: { mainsnak: { datavalue?: { value: { latitude: number; longitude: number } } } }[] } };
  const ponto = ((await r.json()) as Claims).claims?.P625?.[0]?.mainsnak.datavalue?.value;
  return ponto ? { ...p, coordinates: [{ lat: ponto.latitude, lon: ponto.longitude }] } : p;
}

/**
 * Foto de um lugar. A página precisa ter o nome procurado e ser mesmo de um lugar, ou seja, ter posição
 * no mapa (a descrição não basta: a da lenda do Eldorado fala em "cidade"). Quando o item tem posição, ela
 * também precisa estar perto: a Trindade de Paraty não pega a foto da de Goiás. Sem posição, só vale o nome exato e sem ambiguidade.
 */
export async function fotoDoLugar(
  titulo: string,
  local: string,
  posicao?: [number, number],
  { viagem = true, uf }: { viagem?: boolean; uf?: string | null } = {},
): Promise<FotoExterna | undefined> {
  // "Viagem para Gramado", "Fim de semana em Ilhabela" → só o lugar
  const nome = limpar(titulo).replace(/^(viagem|férias|feriado|feriadão|fim de semana|fds|lua de mel|passeio|ir|conhecer)\s+((para|pra|pro|a|ao|à|em|no|na|o)\s+)?/i, "");
  const cortado = nome.replace(/\s*[-–—:(].*$|\s+(no|na|em)\s.*$/i, "");
  const onde = limpar(local.split(",")[0]);
  const nomes = unicos([nome, comMaiusculas(nome), cortado, comMaiusculas(cortado)]).filter((n) => n.length >= 3);

  const eLugar = (p: Pagina) => Boolean(p.coordinates?.length && !p.pageprops?.disambiguation);
  /** Distância até o lugar escolhido (zero quando o item não tem posição para comparar) */
  const distancia = (p: Pagina) => (posicao ? distanciaKm(posicao, [p.coordinates![0].lon, p.coordinates![0].lat]) : 0);

  const porNomeExato = async (candidatos: string[], raio: number) => {
    const pagina = await paginasExatas("pt", candidatos);
    for (const n of candidatos) {
      const achada = pagina(n);
      const p = achada && (await comPosicao(achada));
      if (!p || !eLugar(p)) continue;
      // País: a posição é o centro (ou a capital), longe de quase tudo; e a imagem principal é a bandeira
      if (/^país\b/i.test(p.description ?? "")) {
        const turismo = ["em", "no", "na", "nos", "nas"].map((em) => `Turismo ${em} ${p.title}`);
        const paginaDeTurismo = await paginasExatas("pt", turismo);
        const foto = turismo.map((t) => fotoDaPagina(paginaDeTurismo(t), LARGURA_LUGAR)).find(Boolean);
        if (foto) return foto;
        continue;
      }
      if (distancia(p) > raio) continue;
      const foto = fotoDaPagina(p, LARGURA_LUGAR);
      if (foto) return foto;
    }
    return undefined;
  };

  // Nome repetido, a Wikipedia diz de onde é: "Bonito (Mato Grosso do Sul)", "Santiago (Chile)"
  const siglaNoTitulo = /\b([A-Z]{2})\b\s*$/.exec(titulo)?.[1];
  const deOnde = [...local.split(",").map(limpar), ESTADOS[uf ?? ""], ESTADOS[siglaNoTitulo ?? ""]].filter(Boolean);
  const comOrigem = unicos(nomes.flatMap((n) => deOnde.map((d) => `${n} (${d})`)));

  try {
    // 1. Primeiro o nome com a origem; depois o nome sozinho (estados têm o centro longe da cidade escolhida: a folga é maior nas viagens)
    const exata = nomes.length ? await porNomeExato([...comOrigem, ...nomes], viagem ? 300 : 5) : undefined;
    if (exata || !posicao) return exata;

    // 2. Nome ambíguo: procura, e fica com a mais próxima da posição escolhida que tenha esse nome
    for (const n of unicos([nome, cortado]).filter((n) => n.length >= 3)) {
      const { query } = await consultar("pt", {
        generator: "search",
        gsrsearch: onde && !normal(n).includes(normal(onde)) ? `${n} ${onde}` : n,
        gsrlimit: "6",
      });
      const comONome = (query?.pages ?? []).filter((p) => ` ${normal(semParenteses(p.title))} `.includes(` ${normal(n)} `));
      const perto = (await Promise.all(comONome.map(comPosicao)))
        .filter((p) => eLugar(p) && distancia(p) <= (viagem ? 60 : 5))
        .sort((a, b) => distancia(a) - distancia(b));
      for (const p of perto) {
        const foto = fotoDaPagina(p, LARGURA_LUGAR);
        if (foto) return foto;
      }
    }

    // 3. O título pode ser um apelido ("Aniversário de namoro"): numa viagem, vale a cidade escolhida no mapa
    return viagem && onde.length >= 3 ? await porNomeExato(unicos([...deOnde.map((d) => `${onde} (${d})`), onde]), 60) : undefined;
  } catch {
    // Sem foto do lugar não é erro: o item fica com a capa colorida
    return undefined;
  }
}

// --- Porta de entrada -------------------------------------------------------

type DadosDaFoto = { tipo: ItemTipo; titulo: string; local: string; categoria: string | null; uf?: string | null; longitude: number | null; latitude: number | null };

/** Salvar o item não pode ficar esperando a Wikipedia: passou disso, fica sem foto */
const ESPERA_MAXIMA = 6000;

/** A foto de capa certa para cada tipo de item, ou nenhuma se não houver certeza */
export async function fotoParaItem(i: DadosDaFoto): Promise<FotoExterna | undefined> {
  let relogio: ReturnType<typeof setTimeout> | undefined;
  const limite = new Promise<undefined>((pronto) => (relogio = setTimeout(() => pronto(undefined), ESPERA_MAXIMA)));
  try {
    return await Promise.race([procurarPorTipo(i), limite]);
  } finally {
    clearTimeout(relogio);
  }
}

async function procurarPorTipo(i: DadosDaFoto): Promise<FotoExterna | undefined> {
  if (i.tipo === "esporte") return fotoDoEsporte(i.categoria, i.titulo);
  if (i.tipo === "evento") return fotoDoEvento(i.titulo);
  const posicao: [number, number] | undefined = i.longitude !== null && i.latitude !== null ? [i.longitude, i.latitude] : undefined;
  // Rolê tem nome de qualquer coisa (a pizzaria "Veneza"): sem a posição para conferir, não há certeza
  if (i.tipo === "role" && !posicao) return undefined;
  return fotoDoLugar(i.titulo, i.local, posicao, { viagem: i.tipo === "viagem", uf: i.uf });
}
