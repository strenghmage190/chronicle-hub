import type {
  CampaignSystem,
  CampaignTheme,
  SystemCatalogEntry,
  ThemeCatalogEntry,
} from "./types";

export const CAMPAIGN_SYSTEMS: SystemCatalogEntry[] = [
  {
    id: "vtm_v5",
    name: "Vampiro: A Máscara (V5)",
    shortName: "Vampiro V5",
    tagline: "Fome 0–5, Vitalidade/FdV em 3 estados, Disciplinas, Humanidade e Potência do Sangue.",
    defaultTheme: "crimson-gothic",
    accentLabel: "Horror Pessoal",
    invitePrefix: "NOITE",
    campaignNoun: "Crônica",
    factionLabel: "Facções / Seitas",
    affiliationLabel: "Clã",
    incapacitatedLabel: "Torpor",
    groupSheetLabel: "Coterie & Domínio",
  },
  {
    id: "vtm_v20",
    name: "Vampiro: A Máscara (V20)",
    shortName: "Vampiro V20",
    tagline: "Parada de Sangue por Geração, 7 Níveis de Vitalidade, Virtudes, 30 Habilidades e 13 Clãs clássicos.",
    defaultTheme: "emerald-codex",
    accentLabel: "Edição 20 Anos",
    invitePrefix: "V20",
    campaignNoun: "Crônica",
    factionLabel: "Seitas / Facções",
    affiliationLabel: "Clã",
    incapacitatedLabel: "Torpor",
    groupSheetLabel: "Coterie & Domínio",
  },
  {
    id: "ordem_paranormal",
    name: "Ordem Paranormal RPG",
    shortName: "Ordem Paranormal",
    tagline: "PV, Sanidade, PE, NEX, 5 Atributos, 28 Perícias, Rituais & Elementos do Outro Lado.",
    defaultTheme: "terminal-ecdise",
    accentLabel: "Investigação Paranormal",
    invitePrefix: "ORDO",
    campaignNoun: "Operação",
    factionLabel: "Organizações",
    affiliationLabel: "Origem / Divisão",
    incapacitatedLabel: "Enlouquecido / Morrendo",
    groupSheetLabel: "Base & Equipe",
  },
  {
    id: "assimilacao",
    name: "Assimilação RPG",
    shortName: "Assimilação",
    tagline: "Instintos (d6), Conhecimentos & Práticas (d10), Cabo de Guerra Determinação/Assimilação, 6 Níveis de Saúde e Mutações.",
    defaultTheme: "assimilacao-overgrown",
    accentLabel: "Sobrevivência & Mutação",
    invitePrefix: "INFEC",
    campaignNoun: "Crônica",
    factionLabel: "Refúgios / Grupos",
    affiliationLabel: "Origem / Geração",
    incapacitatedLabel: "Assimilado / Morto",
    groupSheetLabel: "Refúgio",
  },
  {
    id: "beyonders",
    name: "Beyonders — Lord of the Mysteries",
    shortName: "Beyonders",
    tagline: "Caminhos, Sequências, espiritualidade e dados narrativos.",
    defaultTheme: "victorian-occult",
    accentLabel: "Mistérios",
    invitePrefix: "ARCANO",
    campaignNoun: "Campanha",
    factionLabel: "Organizações",
    affiliationLabel: "Caminho",
    incapacitatedLabel: "Agonia",
    groupSheetLabel: "Organização",
  },
  {
    id: "etmos", name: "Etmos RPG", shortName: "Etmos",
    tagline: "Entre o Mundano e o Fantástico, palavras transformam a realidade.",
    defaultTheme: "etmos-mural", accentLabel: "Brasilis", invitePrefix: "ETMOS",
    campaignNoun: "Campanha", factionLabel: "Escolas", affiliationLabel: "Origem",
    incapacitatedLabel: "Inconsciente", groupSheetLabel: "Santuário",
  },
  {
    id: "generic",
    name: "Sistema Livre / Customizável",
    shortName: "Sistema Livre",
    tagline: "Crie suas próprias barras de status, atributos, perícias e poderes para qualquer RPG.",
    defaultTheme: "obsidian",
    accentLabel: "Universal",
    invitePrefix: "MESA",
    campaignNoun: "Campanha",
    factionLabel: "Facções",
    affiliationLabel: "Grupo / Linhagem",
    incapacitatedLabel: "Incapacitado",
    groupSheetLabel: "Grupo",
  },
];

export const CAMPAIGN_THEMES: ThemeCatalogEntry[] = [
  {
    id: "obsidian",
    name: "Estúdio do Cronista",
    category: "Padrão Editorial",
    description: "Carvão quente e bronze envelhecido com acabamento editorial inspirado em mesas de RPG.",
    swatchBg: "#111014",
    swatchSurface: "#1a171c",
    swatchPrimary: "#d4a359",
    swatchSecondary: "#e6c488",
    fontLabel: "Fraunces",
    defaultBackdrop: "/images/themes/chronicle-obsidian.jpg",
  },
  {
    id: "crimson-gothic",
    name: "Carmesim Gótico",
    category: "Gótico",
    description: "Preto aveludado e carmesim contido com tipografia clássica para horror noturno.",
    swatchBg: "#0b0809",
    swatchSurface: "#141012",
    swatchPrimary: "#9f1239",
    swatchSecondary: "#fda4af",
    fontLabel: "Cinzel",
    defaultBackdrop: "/images/themes/crimson-gothic.jpg",
  },
  {
    id: "emerald-codex",
    name: "Códice Esmeralda",
    category: "Gótico",
    description: "Mármore esmeralda e filigrana de ouro antigo para as crônicas da noite.",
    swatchBg: "#06130f",
    swatchSurface: "#0b2019",
    swatchPrimary: "#c9a66b",
    swatchSecondary: "#e2c283",
    fontLabel: "Cinzel",
    defaultBackdrop: "/images/themes/emerald-codex.svg",
  },
  {
    id: "terminal-ecdise",
    name: "Terminal Ecdise",
    category: "Investigativo",
    description: "Dossiê noturno em ardósia escura, ciano forense e títulos modernos limpos.",
    swatchBg: "#070b0d",
    swatchSurface: "#0e1417",
    swatchPrimary: "#0e7490",
    swatchSecondary: "#67e8f9",
    fontLabel: "Space Grotesk",
    defaultBackdrop: "/images/themes/terminal-ecdise.jpg",
  },
  {
    id: "victorian-occult",
    name: "Oculto Vitoriano",
    category: "Oculto Vitoriano",
    description: "Azul abissal profundo com ouro antigo e serifas editoriais para mistérios arcanos.",
    swatchBg: "#070a12",
    swatchSurface: "#0e1320",
    swatchPrimary: "#c89b3c",
    swatchSecondary: "#e5c470",
    fontLabel: "Cormorant",
    defaultBackdrop: "/images/beyonders/art/arte-013.webp",
  },
  {
    id: "dark-fantasy",
    name: "Fantasia Sombria",
    category: "Fantasia Sombria",
    description: "Carvão quente e bronze envelhecido para crônicas medievais sombrias.",
    swatchBg: "#0d0b09",
    swatchSurface: "#161310",
    swatchPrimary: "#b45309",
    swatchSecondary: "#f5b971",
    fontLabel: "Cinzel",
    defaultBackdrop: "/images/themes/dark-fantasy.jpg",
  },
  {
    id: "assimilacao-overgrown",
    name: "Pós-Colapso",
    category: "Assimilação",
    description: "Musgo, raízes e filamentos azul-petróleo sobre papel de campo escuro.",
    swatchBg: "#090e0b",
    swatchSurface: "#121613",
    swatchPrimary: "#70cbd3",
    swatchSecondary: "#9e2a2b",
    fontLabel: "Cormorant",
    defaultBackdrop: "/images/assimilacao/artes/arte-35.webp",
  },
  {
    id: "etmos-mural", name: "Muro de Brasilis", category: "Etmos",
    description: "Cordel, estêncil e tinta sobre concreto noturno.",
    swatchBg: "#12151c", swatchSurface: "#1b2a4a", swatchPrimary: "#f2b830",
    swatchSecondary: "#2ea873", fontLabel: "Inter", defaultBackdrop: "/images/themes/etmos.svg",
  },
  {
    id: "cyber-noir",
    name: "Cyber-Noir",
    category: "Sci-Fi / Neon",
    description: "Asfalto noturno com ciano elétrico e violeta sintético para cenários futuristas.",
    swatchBg: "#06070c",
    swatchSurface: "#0d101b",
    swatchPrimary: "#22d3ee",
    swatchSecondary: "#c084fc",
    fontLabel: "Space Grotesk",
    defaultBackdrop: "/images/themes/cyber-noir.jpg",
  },
];

const LEGACY_THEME_MAP: Record<string, CampaignTheme> = {
  obsidian_neutral: "obsidian",
  gothic_crimson: "crimson-gothic",
  ecdise_terminal: "terminal-ecdise",
};

const VALID_THEME_SET = new Set<string>(CAMPAIGN_THEMES.map((t) => t.id));

export function normalizeCampaignTheme(raw?: string | null, system?: CampaignSystem): CampaignTheme {
  // Antes do códice, a criação gravava o padrão do V5 também nas crônicas V20.
  if (system === "vtm_v20" && (!raw || raw === "crimson-gothic" || raw === "gothic_crimson")) {
    return "emerald-codex";
  }
  if (!raw) return "obsidian";
  if (VALID_THEME_SET.has(raw)) return raw as CampaignTheme;
  if (raw in LEGACY_THEME_MAP) return LEGACY_THEME_MAP[raw];
  return "obsidian";
}

export function getSystemMeta(system?: CampaignSystem): SystemCatalogEntry {
  return (
    CAMPAIGN_SYSTEMS.find((s) => s.id === system) ?? CAMPAIGN_SYSTEMS[0]
  );
}

export function getThemeMeta(theme?: string | null): ThemeCatalogEntry {
  const normalized = normalizeCampaignTheme(theme);
  return (
    CAMPAIGN_THEMES.find((t) => t.id === normalized) ?? CAMPAIGN_THEMES[0]
  );
}

export interface SystemWikiLabels {
  affiliationLabel: string;
  groupLabel: string;
  locationLabel: string;
  rolePlaceholder: string;
  locationRulesLabel: string;
  incapacitatedLabel: string;
}

export function getSystemWikiLabels(system?: CampaignSystem): SystemWikiLabels {
  if (system === "etmos") return {
    affiliationLabel: "Origem", groupLabel: "Escola", locationLabel: "Santuário",
    rolePlaceholder: "Orador, docente, estudante…", locationRulesLabel: "Portais e encantamentos",
    incapacitatedLabel: "Inconsciente",
  };
  if (system === "ordem_paranormal") {
    return {
      affiliationLabel: "Origem / Divisão / Elemento",
      groupLabel: "Organização",
      locationLabel: "Base / Local de Missão",
      rolePlaceholder: "Ex.: Ocultista, Agente, Delegado...",
      locationRulesLabel: "Protocolos / Anomalias da Área",
      incapacitatedLabel: "Enlouquecido / Morrendo",
    };
  }
  if (system === "assimilacao") {
    return {
      affiliationLabel: "Origem / Refúgio",
      groupLabel: "Refúgio / Comunidade",
      locationLabel: "Bioma / Região",
      rolePlaceholder: "Ex.: Batedor, Curandeiro, Assimilador, Líder...",
      locationRulesLabel: "Perigos & Recursos da Região",
      incapacitatedLabel: "Assimilado / Morto",
    };
  }
  if (system === "vtm_v5" || system === "vtm_v20") {
    return {
      affiliationLabel: "Clã / Linhagem",
      groupLabel: "Seita / Facção",
      locationLabel: "Domínio / Elysium",
      rolePlaceholder: "Ex.: Príncipe, Xerife, Primógeno, Harpia...",
      locationRulesLabel: "Leis do Domínio / Tradições",
      incapacitatedLabel: "Torpor",
    };
  }
  return {
    affiliationLabel: "Grupo / Linhagem",
    groupLabel: "Facção",
    locationLabel: "Local Importante",
    rolePlaceholder: "Ex.: Comandante, Mercador, Guardião...",
    locationRulesLabel: "Regras & Costumes do Local",
    incapacitatedLabel: "Incapacitado",
  };
}

// No V20, o antigo padrão carmesim e o códice representam a mesma escolha.
export function campaignThemeChoices(system?: CampaignSystem) {
  return system === "vtm_v20"
    ? CAMPAIGN_THEMES.filter(theme => theme.id !== "crimson-gothic")
    : CAMPAIGN_THEMES;
}
