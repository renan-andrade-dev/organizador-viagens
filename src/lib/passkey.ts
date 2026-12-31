/** Utilitários de passkey (entrar com a digital, o rosto ou o desbloqueio do celular). Só no navegador. */

/** O aparelho sabe lidar com passkeys? (todos os celulares e navegadores atuais sim) */
export function aceitaPasskey() {
  return typeof window !== "undefined" && typeof window.PublicKeyCredential === "function";
}

/** Nome do aparelho para a lista da página Conta ("iPhone", "Android", "Computador") */
export function nomeDoAparelho() {
  const ua = navigator.userAgent;
  if (/iPhone/i.test(ua)) return "iPhone";
  if (/iPad/i.test(ua)) return "iPad";
  if (/Android/i.test(ua)) return "Android";
  if (/Mac/i.test(ua)) return "Mac";
  return "Computador";
}

/** A pessoa fechou a janela da biometria (não é erro, não precisa de aviso) */
export function foiCancelado(erro: unknown) {
  const e = erro as { code?: string; name?: string; cause?: { name?: string } } | null;
  return (
    e?.code === "ERROR_CEREMONY_ABORTED" ||
    e?.name === "NotAllowedError" ||
    e?.name === "AbortError" ||
    e?.cause?.name === "NotAllowedError"
  );
}

export function codigoDoErro(erro: unknown) {
  return (erro as { code?: string } | null)?.code;
}

/** Só aceita caminhos internos (evita mandar para outro site depois do login) */
export function destinoSeguro(para?: string) {
  return para && para.startsWith("/") && !para.startsWith("//") && !para.startsWith("/\\") ? para : "/";
}
