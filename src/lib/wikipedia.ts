import "server-only";

// Foto do lugar pela Wikipedia (grátis, sem chave). Guardamos só o endereço da imagem; ela é exibida
// direto dos servidores da Wikimedia. Funciona bem para cidades, praias e pontos turísticos; para
// restaurantes e bares quase nunca há página.

const CABECALHOS = { "User-Agent": "organizador-viagens/1.0 (https://github.com/renan-andrade-dev/organizador-viagens)" };

/**
 * Só imagens hospedadas na Wikimedia (hoje as miniaturas vêm de thumb.wikimedia.org; as originais,
 * de upload.wikimedia.org), em formato de foto. Devolve o endereço limpo, sem os parâmetros de
 * rastreio que a API acrescenta, ou undefined se não servir.
 */
function enderecoValido(endereco: string) {
  try {
    const url = new URL(endereco);
    const daWikimedia = url.protocol === "https:" && /^[a-z]+\.wikimedia\.org$/.test(url.hostname);
    return daWikimedia && /\.jpe?g$/i.test(url.pathname) ? url.origin + url.pathname : undefined;
  } catch {
    return undefined;
  }
}

/** Largura mínima da imagem: fotos de lugar pedem mais; as de esporte na Wikipedia costumam ser menores */
const LARGURA_LUGAR = 500;
const LARGURA_ESPORTE = 400;

function fotoDaPagina(pagina: Pagina | undefined, larguraMinima: number) {
  const endereco = pagina?.thumbnail && pagina.thumbnail.width >= larguraMinima ? enderecoValido(pagina.thumbnail.source) : undefined;
  return endereco ? { url: endereco, credito: pagina!.fullurl } : undefined;
}

type Pagina = { index: number; title: string; fullurl?: string; thumbnail?: { source: string; width: number } };

async function procurar(busca: string) {
  const url = new URL("https://pt.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: busca,
    gsrlimit: "2",
    prop: "pageimages|info",
    piprop: "thumbnail",
    pithumbsize: "1200",
    inprop: "url",
  }).toString();

  const r = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(5000) });
  if (!r.ok) return undefined;
  const paginas = Object.values(((await r.json()) as { query?: { pages?: Record<string, Pagina> } }).query?.pages ?? {});
  // Só os dois primeiros resultados: mais abaixo a busca já foge do assunto
  for (const pagina of paginas.sort((a, b) => a.index - b.index)) {
    const foto = fotoDaPagina(pagina, LARGURA_LUGAR);
    if (foto) return foto;
  }
  return undefined;
}

/** Imagem principal de uma página pelo título exato (seguindo redirecionamentos) */
async function paginaExata(titulo: string) {
  const url = new URL("https://pt.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    titles: titulo,
    redirects: "1",
    prop: "pageimages|info",
    piprop: "thumbnail",
    pithumbsize: "1200",
    inprop: "url",
  }).toString();

  const r = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(5000) });
  if (!r.ok) return undefined;
  const paginas = Object.values(((await r.json()) as { query?: { pages?: Record<string, Pagina> } }).query?.pages ?? {});
  return fotoDaPagina(paginas[0], LARGURA_ESPORTE);
}

/** Nome do arquivo sem o prefixo de tamanho: ".../1280px-Praia.jpg" e ".../Praia.jpg" são a mesma foto */
const arquivoDe = (endereco: string) => decodeURIComponent(endereco.split("/").pop() ?? "").replace(/^\d+px-/, "");

type Arquivo = { title: string; imageinfo?: { thumburl?: string; width: number; height: number; mime: string }[] };

/**
 * Próxima foto da mesma página da Wikipedia (rodízio), para quando o casal não gostar da atual.
 * `credito` é o endereço da página, guardado junto com a foto. Só fotos (JPEG) deitadas e grandes;
 * mapas e bandeiras ficam de fora.
 */
export async function outraFotoDaPagina(credito: string, atual: string): Promise<{ url: string; credito: string } | undefined> {
  let titulo: string;
  try {
    const pagina = new URL(credito);
    if (pagina.hostname !== "pt.wikipedia.org" || !pagina.pathname.startsWith("/wiki/")) return undefined;
    titulo = decodeURIComponent(pagina.pathname.slice("/wiki/".length)).replace(/_/g, " ");
  } catch {
    return undefined;
  }

  const url = new URL("https://pt.wikipedia.org/w/api.php");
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
        return i && i.mime === "image/jpeg" && i.width >= 800 && i.width >= i.height && !/map|mapa|relief|flag|bandeira|logo|locator/i.test(a.title);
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

// Página da Wikipedia com uma boa foto para cada modalidade do site (conferidas em 2026-11-15).
// "Corrida de rua" não tem imagem; "Jogging" tem.
const paginaDaModalidade: Record<string, string> = {
  Corrida: "Jogging",
  Caminhada: "Caminhada",
  Tênis: "Tênis",
  Natação: "Natação",
  Academia: "Academia de ginástica",
  Bike: "Ciclismo",
  Dança: "Dança",
};

/**
 * Foto para um esporte: a da modalidade (genérica, não do lugar onde o casal pratica). Sem
 * modalidade conhecida ("Outro"), tenta a página com o nome do item (ex.: "Vôlei", "Surfe").
 */
export async function fotoDoEsporte(modalidade: string | null, titulo: string): Promise<{ url: string; credito?: string } | undefined> {
  const paginas = [modalidade ? paginaDaModalidade[modalidade] : undefined, limpar(titulo)].filter((p): p is string => Boolean(p));
  try {
    for (const pagina of paginas) {
      const achada = await paginaExata(pagina);
      if (achada) return achada;
    }
  } catch {
    // Sem foto não é erro: o item fica com a capa colorida
  }
  return undefined;
}

/** "Trindade, RJ" → "Trindade" */
const limpar = (texto: string) =>
  texto
    .replace(/,?\s*\b[A-Z]{2}\b/g, "")
    .replace(/[,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Procura uma foto para o item: primeiro com o nome e o local juntos, depois só com o nome */
export async function fotoDoLugar(titulo: string, local: string): Promise<{ url: string; credito?: string } | undefined> {
  const nome = limpar(titulo);
  const onde = limpar(local);
  const buscas = [...new Set([onde && !nome.includes(onde) ? `${nome} ${onde}` : nome, nome])].filter((b) => b.length >= 3);
  try {
    for (const busca of buscas) {
      const achada = await procurar(busca);
      if (achada) return achada;
    }
  } catch {
    // Sem foto do lugar não é erro: o item fica com a capa colorida
  }
  return undefined;
}
