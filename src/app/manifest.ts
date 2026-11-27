import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chronicle Hub — Estúdio de Campanhas de RPG",
    short_name: "Chronicle Hub",
    description:
      "Fichas em tempo real, Escudo do Mestre, Mapa de Territórios, Wiki com Névoa de Guerra e rolador de dados para RPG.",
    start_url: "/campaigns",
    display: "standalone",
    background_color: "#111014",
    theme_color: "#111014",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
