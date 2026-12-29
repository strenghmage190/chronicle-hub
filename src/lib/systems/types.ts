export type CampaignSystem =
  | "vtm_v5"
  | "vtm_v20"
  | "ordem_paranormal"
  | "assimilacao"
  | "beyonders"
  | "etmos"
  | "generic";

export type CampaignTheme =
  | "obsidian"
  | "crimson-gothic"
  | "emerald-codex"
  | "terminal-ecdise"
  | "victorian-occult"
  | "assimilacao-overgrown"
  | "dark-fantasy"
  | "etmos-mural"
  | "cyber-noir";

export type LegacyCampaignTheme =
  | "obsidian_neutral"
  | "gothic_crimson"
  | "ecdise_terminal";

export interface SystemCatalogEntry {
  id: CampaignSystem;
  name: string;
  shortName: string;
  tagline: string;
  defaultTheme: CampaignTheme;
  accentLabel: string;
  invitePrefix: string;
  campaignNoun: string;
  factionLabel: string;
  affiliationLabel: string;
  incapacitatedLabel: string;
  groupSheetLabel: string;
}

export interface ThemeCatalogEntry {
  id: CampaignTheme;
  name: string;
  category: string;
  description: string;
  swatchBg: string;
  swatchSurface: string;
  swatchPrimary: string;
  swatchSecondary: string;
  fontLabel: string;
  defaultBackdrop: string;
}
