// Fotos dos itens. Os arquivos ficam no bucket privado "fotos" do Supabase, em
// "<id do item>/<id da foto>.jpg", com uma miniatura ao lado ("..._p.jpg").
// Nada é público: quem entrega a imagem é a rota /foto/..., que só responde para o casal logado.

export type Foto = {
  id: string;
  /** Imagem grande (até 1600 px) */
  url: string;
  /** Miniatura (até 480 px), para listas, capas pequenas e pins */
  miniatura: string;
  largura?: number;
  altura?: number;
};

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** Formato aceito do caminho no bucket: "<uuid do item>/<uuid da foto>.jpg" */
export const CAMINHO_FOTO = new RegExp(`^(${UUID})/(${UUID})\\.jpg$`);

export const caminhoMiniatura = (caminho: string) => caminho.replace(/\.jpg$/, "_p.jpg");

/** Endereço da foto dentro do site (sem ".jpg", para a conferência de login valer também aqui) */
export function urlFoto(caminho: string, miniatura = false) {
  return `/foto/${caminho.replace(/\.jpg$/, "")}${miniatura ? "?p=1" : ""}`;
}
