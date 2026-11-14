import "server-only";

// Foto do lugar pela Wikipedia (grátis, sem chave). Guardamos só o endereço da imagem; ela é exibida
// direto dos servidores da Wikimedia. Funciona bem para cidades, praias e pontos turísticos; para
// restaurantes e bares quase nunca há página.

const CABECALHOS = { "User-Agent": "organizador-viagens/1.0 (https://github.com/renan-andrade-dev/organizador-viagens)" };

/** Só imagens hospedadas na Wikimedia, em formato de foto */
export const CAPA_EXTERNA_VALIDA = /^https:\/\/upload\.wikimedia\.org\/.+\.jpe?g$/i;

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
  const achada = paginas
    .sort((a, b) => a.index - b.index)
    .find((p) => p.thumbnail && p.thumbnail.width >= 500 && CAPA_EXTERNA_VALIDA.test(p.thumbnail.source));
  return achada ? { url: achada.thumbnail!.source, credito: achada.fullurl } : undefined;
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
