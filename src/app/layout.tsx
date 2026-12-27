import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Pokédex — Coleção e Progresso Pokémon",
  description:
    "Gerencie sua coleção da National Pokédex, Pokédex regionais, Mega Evoluções, Formas Regionais (Alola, Galar, Hisui e Paldea) e golpes por jogo. Salvo localmente no navegador.",
  keywords: [
    "Pokédex",
    "Pokémon",
    "Pokémon GO",
    "Pokémon HOME",
    "Coleção Pokémon",
    "National Pokédex",
    "Mega Evolução",
    "Formas Regionais",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef2f8" },
    { media: "(prefers-color-scheme: dark)", color: "#080e1c" },
  ],
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('pokedex_theme_v1');
    var dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${outfit.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col selection:bg-red-500/20 selection:text-red-700 dark:selection:text-red-300">
        {children}
      </body>
    </html>
  );
}
