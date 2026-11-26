export type CampaignSystem = "vtm_v5" | "ordem_paranormal" | "generic";

export type CampaignTheme =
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
}

export interface ThemeCatalogEntry {
  id: CampaignTheme;
  name: string;
  description: string;
  swatchPrimary: string;
  swatchSecondary: string;
}
