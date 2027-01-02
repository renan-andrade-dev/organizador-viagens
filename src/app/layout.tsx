import type { Metadata, Viewport } from "next";
import { Nunito, Playfair_Display } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Suspense } from "react";
import { AtualizarAoVoltar } from "@/components/atualizar-ao-voltar";
import { CorDaBarra } from "@/components/cor-da-barra";
import "./globals.css";

// Playfair Display nos títulos e números (itálico no nome da saudação); Nunito na interface
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Renan & Ingrid",
  description: "Nossas viagens, rolês e eventos.",
  // Site privado: não aparecer no Google
  robots: { index: false, follow: false },
  // iPhone: ao adicionar à tela de início, abre como app (sem a barra do Safari)
  appleWebApp: { capable: true, title: "R & I", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  // Usa a tela inteira no modo app; as margens de segurança (entalhe, barra de gestos) são tratadas no CSS
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffdf9" },
    { media: "(prefers-color-scheme: dark)", color: "#16151a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${playfair.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
          <CorDaBarra />
          {/* Lê o endereço atual, que só existe no acesso: por isso o Suspense */}
          <Suspense>
            <AtualizarAoVoltar />
          </Suspense>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
