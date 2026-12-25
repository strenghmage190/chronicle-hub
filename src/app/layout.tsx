import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import "./globals.css";
import "@/components/rpg/system-surface.css";

const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const cinzel = localFont({
  src: "../../node_modules/@fontsource-variable/cinzel/files/cinzel-latin-wght-normal.woff2",
  variable: "--font-cinzel",
  weight: "400 900",
  display: "swap",
});

const cormorant = localFont({
  src: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2",
  variable: "--font-cormorant",
  weight: "300 700",
  preload: false,
  display: "swap",
});

const fraunces = localFont({
  src: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  preload: false,
  display: "swap",
});

const newsreader = localFont({
  src: "../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  preload: false,
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  preload: false,
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  preload: false,
  display: "swap",
});

const specialElite = localFont({
  src: "../../node_modules/@fontsource/special-elite/files/special-elite-latin-400-normal.woff2",
  variable: "--font-typewriter",
  weight: "400",
  preload: false,
  display: "swap",
});

const caveat = localFont({
  src: "../../node_modules/@fontsource/caveat/files/caveat-latin-600-normal.woff2",
  variable: "--font-signature",
  weight: "600",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Chronicle Hub",
  title: {
    default: "Chronicle Hub — Estúdio de Campanhas de RPG",
    template: "%s · Chronicle Hub",
  },
  description:
    "Estúdio em tempo real para campanhas de RPG: fichas, Escudo do Mestre, wiki de mundo, dados e integração com o Arquivo-Ecdise.",
  appleWebApp: {
    capable: true,
    title: "Chronicle Hub",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "darkreader-lock": "true",
  },
};

export const viewport: Viewport = {
  themeColor: "#111014",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

// The CSP middleware issues a fresh script nonce for every document.
export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${cinzel.variable} ${cormorant.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${fraunces.variable} ${newsreader.variable} ${specialElite.variable} ${caveat.variable} dark`}
      suppressHydrationWarning
    >
      <body
        className="app-canvas min-h-screen antialiased selection:bg-[var(--accent-soft)] selection:text-[var(--text-primary)]"
        suppressHydrationWarning
      >
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
