export type HubSystemSkinId =
  | "etmos"
  | "assimilacao"
  | "ordem"
  | "beyonders"
  | "vampiro"
  | "vampiro-v20"
  | "tokyo-ghoul"
  | "livre";

export const HUB_SYSTEM_SKIN_META: Record<
  HubSystemSkinId,
  { label: string; tagline: string }
> = {
  etmos: {
    label: "Etmos",
    tagline: "Mural urbano, amarelo estêncil e contraste de rua",
  },
  assimilacao: {
    label: "Assimilação",
    tagline: "Carvão de campo, sangue seco e fungo",
  },
  ordem: {
    label: "Ordem Paranormal",
    tagline: "Terminal da Ordo Realitas, sigilo e scanlines CRT",
  },
  beyonders: {
    label: "Beyonders",
    tagline: "Névoa cinza, ouro antigo e traço vitoriano",
  },
  vampiro: {
    label: "Vampiro V5",
    tagline: "Horror pessoal, carmesim noturno e elísio",
  },
  "vampiro-v20": {
    label: "Vampiro V20",
    tagline: "Gótico clássico, ouro e veludo carmesim",
  },
  "tokyo-ghoul": {
    label: "Tokyo Ghoul",
    tagline: "Noir de mangá, kagune carmesim e vidro cortado",
  },
  livre: {
    label: "Sistema Livre",
    tagline: "Estúdio neutro com herança do tema ativo",
  },
};

const SYSTEM_TO_HUB_SKIN: Record<string, HubSystemSkinId> = {
  etmos: "etmos",
  assimilacao: "assimilacao",
  ordem_paranormal: "ordem",
  ordem: "ordem",
  beyonders: "beyonders",
  vtm_v5: "vampiro",
  vampiro: "vampiro",
  vtm_v20: "vampiro-v20",
  "vampiro-v20": "vampiro-v20",
  tokyo_ghoul: "tokyo-ghoul",
  "tokyo-ghoul": "tokyo-ghoul",
  generic: "livre",
  livre: "livre",
};

export function resolveHubSystemSkin(system?: string | null): HubSystemSkinId {
  if (!system) return "livre";
  const normalized = system.trim().toLowerCase();
  return SYSTEM_TO_HUB_SKIN[normalized] ?? "livre";
}
