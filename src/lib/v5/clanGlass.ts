import type { CSSProperties } from "react";

export type LeadPattern = "diamonds" | "art-deco" | "scales" | "geometric-star" | "shattered" | "ribbed-vault";
export type GlassCondition = "pristine" | "decayed" | "shattered-prism" | "cracked-ember" | "eclipse-mist" | "dawn-light";
export type GlassTheme = [accent: string, secondary: string, lead: LeadPattern, condition: GlassCondition];

export const epithets: Record<string, string> = {
  Brujah: "Rebeldes",
  Gangrel: "Ferais",
  Malkavian: "Oráculos",
  Nosferatu: "Horrores",
  Toreador: "Divas",
  Tremere: "Usurpadores",
  Ventrue: "Sangue Azul",
  Caitiff: "Sem Clã",
  "Sangue-Ralo": "Filhos do Crepúsculo",
  Lasombra: "Magisters",
  Hecata: "Clã da Morte",
  Ministério: "Serpentes",
  "Banu Haqim": "Juízes",
  Ravnos: "Temerários",
  Salubri: "Ciclopes",
  Tzimisce: "Dragões",
};

export const CLAN_GLASS_THEMES: Record<string, GlassTheme> = {
  Brujah: ["#dc4441", "#ea580c", "diamonds", "cracked-ember"],
  Gangrel: ["#d99746", "#166534", "shattered", "decayed"],
  Malkavian: ["#b278e6", "#ec4899", "shattered", "shattered-prism"],
  Nosferatu: ["#708f37", "#1a2e05", "shattered", "decayed"],
  Toreador: ["#de5477", "#f4a7ba", "scales", "pristine"],
  Tremere: ["#ad375a", "#ca8a04", "art-deco", "pristine"],
  Ventrue: ["#dcab48", "#1e3a8a", "art-deco", "pristine"],
  Caitiff: ["#747f90", "#cbd5e1", "shattered", "decayed"],
  "Sangue-Ralo": ["#f3b353", "#fb7185", "diamonds", "dawn-light"],
  Lasombra: ["#7774da", "#120d25", "diamonds", "eclipse-mist"],
  Hecata: ["#69b3c5", "#475569", "ribbed-vault", "eclipse-mist"],
  Ministério: ["#c49b42", "#653a82", "scales", "eclipse-mist"],
  "Banu Haqim": ["#ad76d6", "#971641", "geometric-star", "pristine"],
  Ravnos: ["#de853f", "#0d9488", "geometric-star", "shattered-prism"],
  Salubri: ["#55b19a", "#d5e8dc", "diamonds", "cracked-ember"],
  Tzimisce: ["#a84554", "#ccbcb4", "ribbed-vault", "cracked-ember"],
};

export function glassTheme(name: string): GlassTheme {
  return CLAN_GLASS_THEMES[name] ?? CLAN_GLASS_THEMES.Caitiff;
}

export function clanStyle(name: string): CSSProperties {
  const [accent, secondary] = glassTheme(name);
  return {
    "--clan-accent": accent,
    "--clan-secondary": secondary,
    "--clan-bg-tint": "color-mix(in srgb," + secondary + " 34%,#110d15)",
  } as CSSProperties;
}

export const leadPaths: Record<LeadPattern, string> = {
  diamonds: "M0 24 24 0 48 24 24 48Z",
  "art-deco": "M0 48V16L24 0l24 16v32M8 48V22L24 10l16 12v26M16 48V28l8-7 8 7v20",
  scales: "M-24 0Q0 42 24 0Q48 42 72 0M0 24Q24 66 48 24M0 24Q10 10 24 0Q38 10 48 24",
  "geometric-star": "M12 12h24v24H12ZM24 7 41 24 24 41 7 24ZM0 0 12 12M48 0 36 12M0 48l12-12m36 12L36 36",
  shattered: "M0 8 16 15 29 0M16 15 9 39 0 42M9 39l23-6 16 9M32 33l-5-16L48 8M16 15l11 2 8-17M9 39l5 9",
  "ribbed-vault": "M0 48Q2 18 24 0Q46 18 48 48M8 48Q12 22 24 10Q36 22 40 48M24 0v48",
};
