import { existsSync } from "node:fs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_V5_POSTERS: [
      "gravura-morcego.webp", "gravura-mariposa.webp", "fita-isolante.webp", "papel-xerox.webp",
      "gravura-morcego.png", "gravura-mariposa.png", "fita-isolante.png",
      "tijolo-noite.webp", "mesa-zine.webp", "gravura-mao.png", "gravura-mao.webp",
      "gravura-corvo.png", "gravura-corvo.webp", "patch.mp3", "fita.mp3", "erro.mp3", "wipe.mp3",
      "ato-iv.webm", "ato-iv.mp4", "ato-iv.webp", "ato-v.webm", "ato-v.mp4", "ato-v.webp",
      "estacao.webp", "estacao.webm", "estacao.mp4", "carimbo.mp3",
    ]
      .filter(file => existsSync("public/assets/v5/" + file)).join(","),
  },
  distDir: process.env.NEXT_DIST_DIR || ".next",
  devIndicators: { position: "bottom-left" },
  compress: true,
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'" },
      ...(process.env.NODE_ENV === "production"
        ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
        : []),
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@xyflow/react",
      "firebase/firestore",
      "firebase/auth",
    ],
  },
};

export default nextConfig;
