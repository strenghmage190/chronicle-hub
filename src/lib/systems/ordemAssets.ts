export const ORDEM_ELEMENT_SYMBOLS = {
  Sangue: "/images/ordem/elements/sangue-symbol.webp",
  Morte: "/images/ordem/elements/morte-symbol.webp",
  Conhecimento: "/images/ordem/elements/conhecimento-symbol.webp",
  Medo: "/images/ordem/elements/medo-symbol.webp",
  Energia: "/images/ordem/elements/energia-symbol.webp",
} as const;

export const ORDEM_ELEMENT_TITLES = {
  Sangue: "/images/ordem/elements/sangue-title.webp",
  Morte: "/images/ordem/elements/morte-title.webp",
  Conhecimento: "/images/ordem/elements/conhecimento-title.webp",
  Medo: "/images/ordem/elements/medo-title.webp",
  Energia: "/images/ordem/elements/energia-banner.webp",
  poderesIntencao: "/images/ordem/elements/poderes-intencao-title.webp",
} as const;

export const ORDEM_PAPERS = [
  "/images/ordem/papers/paper-01.webp",
  "/images/ordem/papers/paper-strip-01.webp",
  "/images/ordem/papers/paper-02.webp",
  "/images/ordem/papers/paper-03.webp",
  "/images/ordem/papers/paper-04.webp",
  "/images/ordem/papers/paper-blood-01.webp",
  "/images/ordem/papers/paper-05.webp",
  "/images/ordem/papers/paper-diamond-01.webp",
  "/images/ordem/papers/paper-page-01.webp",
] as const;

export const ORDEM_OVERLAYS = {
  bloodMist: "/images/ordem/overlays/blood-mist.webp",
  tabletopScene: "/images/ordem/overlays/tabletop-scene.webp",
} as const;

const ELEMENT_KEY_MAP: Record<string, keyof typeof ORDEM_ELEMENT_SYMBOLS> = {
  sangue: "Sangue",
  morte: "Morte",
  conhecimento: "Conhecimento",
  medo: "Medo",
  energia: "Energia",
};

export function getOrdemElementSymbolSrc(element?: string | null): string | null {
  if (!element) return null;
  const normalized = element
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  if (!normalized || normalized === "nenhum") return null;
  const key = ELEMENT_KEY_MAP[normalized];
  return key ? ORDEM_ELEMENT_SYMBOLS[key] : null;
}
