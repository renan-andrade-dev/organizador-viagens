import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseChave, supabaseUrl } from "@/lib/supabase/config";

/**
 * Roda antes de cada página: renova a sessão do Supabase (cookies) e manda para /entrar
 * quem não está logado. O site inteiro é só do casal.
 */
export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseChave, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesParaGravar, cabecalhos) {
        cookiesParaGravar.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        cookiesParaGravar.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
        Object.entries(cabecalhos).forEach(([nome, valor]) => resposta.headers.set(nome, valor));
      },
    },
  });

  // Não colocar nada entre a criação do cliente e esta chamada: é ela que renova a sessão.
  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims);
  const { pathname, search } = request.nextUrl;
  const naTelaDeEntrar = pathname === "/entrar";

  if (!logado && !naTelaDeEntrar) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = pathname === "/" ? "" : `?para=${encodeURIComponent(pathname + search)}`;
    return redirecionar(url, resposta);
  }

  if (logado && naTelaDeEntrar) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return redirecionar(url, resposta);
  }

  return resposta;
}

/** Redireciona levando junto os cookies de sessão renovados */
function redirecionar(url: URL, resposta: NextResponse) {
  const redirect = NextResponse.redirect(url);
  resposta.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  matcher: [
    // Tudo, menos arquivos estáticos (JS/CSS, imagens, contornos do mapa e o worker do MapLibre)
    // o keep-alive do Supabase, que a Vercel chama sem login, e o manifesto do app (o navegador o busca sem sessão)
    "/((?!_next/static|_next/image|favicon.ico|geo/|maplibre-gl-worker.mjs|api/manter-ativo|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
