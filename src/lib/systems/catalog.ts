import type { CampaignSystem, CampaignTheme, SystemCatalogEntry, ThemeCatalogEntry } from "./types";

export const CAMPAIGN_SYSTEMS: SystemCatalogEntry[] = [
  {
    id: "vtm_v5",
    name: "Vampiro: A Máscara (V5)",
    shortName: "Vampiro V5",
    tagline: "Fome 0–5, Vitalidade/FdV em 3 estados, Disciplinas, Humanidade e Potência do Sangue.",
    defaultTheme: "gothic_crimson",
    accentLabel: "Horror Pessoal",
    invitePrefix: "NOITE",
    campaignNoun: "Crônica",
    factionLabel: "Facções / Seitas",
    affiliationLabel: "Clã",
    incapacitatedLabel: "Torpor",
  },
  {
    id: "ordem_paranormal",
    name: "Ordem Paranormal RPG",
    shortName: "Ordem Paranormal",
    tagline: "PV, Sanidade, PE, NEX, 5 Atributos, 28 Perícias, Rituais & Elementos do Outro Lado.",
    defaultTheme: "ecdise_terminal",
    accentLabel: "Investigação Paranormal",
    invitePrefix: "ORDO",
    campaignNoun: "Operação",
    factionLabel: "Organizações",
    affiliationLabel: "Origem / Divisão",
    incapacitatedLabel: "Enlouquecido / Morrendo",
  },
  {
    id: "generic",
    name: "Sistema Livre / Customizável",
    shortName: "Sistema Livre",
    tagline: "Crie suas próprias barras de status, atributos, perícias e poderes para qualquer RPG.",
    defaultTheme: "obsidian_neutral",
    accentLabel: "Universal",
    invitePrefix: "MESA",
    campaignNoun: "Campanha",
    factionLabel: "Facções",
    affiliationLabel: "Grupo / Linhagem",
    incapacitatedLabel: "Incapacitado",
  },
];

export const CAMPAIGN_THEMES: ThemeCatalogEntry[] = [
  {
    id: "obsidian_neutral",
    name: "Obsidiana Neutro",
    description: "Visual escuro elegante e neutro, ideal para qualquer cenário de RPG.",
    swatchPrimary: "#4f46e5",
    swatchSecondary: "#a5b4fc",
  },
  {
    id: "gothic_crimson",
    name: "Gótico Carmesim",
    description: "Vermelho sangue e violeta sombrio — clássico de Vampiro: A Máscara.",
    swatchPrimary: "#8a0303",
    swatchSecondary: "#6d28d9",
  },
  {
    id: "ecdise_terminal",
    name: "Terminal Ecdise",
    description: "Aço escuro, ciano tático e âmbar forense — combina com o Arquivo-Ecdise.",
    swatchPrimary: "#0e7490",
    swatchSecondary: "#d97706",
  },
];

export function getSystemMeta(system?: CampaignSystem): SystemCatalogEntry {
  return (
    CAMPAIGN_SYSTEMS.find((s) => s.id === system) ?? CAMPAIGN_SYSTEMS[0]
  );
}

export function getThemeMeta(theme?: CampaignTheme): ThemeCatalogEntry {
  return (
    CAMPAIGN_THEMES.find((t) => t.id === theme) ?? CAMPAIGN_THEMES[0]
  );
}
