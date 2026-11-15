import type { Metadata, Viewport } from "next";
import { Caveat, DM_Sans, Young_Serif } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const youngSerif = Young_Serif({
  variable: "--font-young-serif",
  weight: "400",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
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
    { media: "(prefers-color-scheme: light)", color: "#fff9f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${youngSerif.variable} ${dmSans.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
