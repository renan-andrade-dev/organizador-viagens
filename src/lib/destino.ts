/**
 * Para onde ir depois do login: só caminhos deste site. O endereço é interpretado como o navegador faria,
 * porque ele ignora tabs e quebras de linha ("/<tab>/outro.com" viraria "//outro.com", que é outro site).
 */
export function destinoSeguro(para: unknown) {
  if (typeof para !== "string" || !para.startsWith("/")) return "/";
  const base = "https://interno.invalid";
  try {
    const url = new URL(para, base);
    const caminho = url.pathname + url.search;
    return url.origin === base && !caminho.startsWith("//") ? caminho : "/";
  } catch {
    return "/";
  }
}
