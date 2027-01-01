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
      ...["hunt-violent", "hunt-social", "hunt-discreet"].flatMap(name =>
        ["webp", "webm", "mp4", "png", "riv"].map(ext => name + "." + ext)),
      "hunt-hover.mp3", "hunt-slash.mp3", "hunt-flash.mp3", "hunt-shutter.mp3", "hunt-stamp.mp3",
      "attr-burst.mp3", "attr-wave.mp3", "patch-sew.mp3", "tape-slap.mp3", "pin-drop.mp3", "thread-pluck.mp3",
      "estacao.webp", "estacao.webm", "estacao.mp4", "carimbo.mp3",
    ]
      .filter(file => existsSync("public/assets/v5/" + file)).join(","),
  },
  distDir: process.env.NEXT_DIST_DIR || ".next",
  devIndicators: { position: "bottom-left" },
  compress: true,
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      { source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'" },
      ...(process.env.NODE_ENV === "production"
        ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
        : []),
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] },
    // A criação só pode ser incorporada pelo próprio site e roda sem acesso à origem.
    { source: "/vigilia-atos.html", headers: [
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Content-Security-Policy", value: "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; font-src data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'" },
    ] },
    { source: "/travessia/index.html", headers: [
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Content-Security-Policy", value: "sandbox allow-scripts allow-downloads; default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self'; font-src data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'" },
    ] }];
  },
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "firebase/app",
      "firebase/firestore",
      "firebase/auth",
    ],
  },
};

export default nextConfig;
