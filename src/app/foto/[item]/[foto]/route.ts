import type { NextRequest } from "next/server";
import { CAMINHO_FOTO, caminhoMiniatura } from "@/lib/fotos";
import { criarClienteServidor } from "@/lib/supabase/servidor";

/**
 * Entrega uma foto do bucket privado. Só funciona com a sessão do casal: o proxy barra quem não
 * está logado, e o próprio banco (regras do Storage) recusa quem não é membro. `?p=1` pede a miniatura.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ item: string; foto: string }> }) {
  const { item, foto } = await params;
  const caminho = `${item}/${foto}.jpg`;
  if (!CAMINHO_FOTO.test(caminho)) return new Response(null, { status: 404 });

  const supabase = await criarClienteServidor();
  const miniatura = request.nextUrl.searchParams.has("p");
  const { data, error } = await supabase.storage.from("fotos").download(miniatura ? caminhoMiniatura(caminho) : caminho);
  if (error || !data) return new Response(null, { status: 404 });

  return new Response(data, {
    headers: {
      "Content-Type": "image/jpeg",
      // "private": só o navegador de quem está logado guarda; a foto nunca muda (cada envio tem um id novo)
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
