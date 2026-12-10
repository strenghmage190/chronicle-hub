export const ORDEM_BRAND_ASSETS = {
  ordoLogo: "/images/ordem/op-logo.png",
  occultistSeal: "/images/ordem/S_mbolo_Maior_ocultista.webp",
  thumb: "/images/ordem/op-thumb.png",
} as const;

export const ORDEM_SCENES = {
  desk: "/images/ordem/scenes/ordo-desk.webp",
  manilaPaper: "/images/ordem/scenes/manila-dossier-paper.webp",
  affinitySangue: "/images/ordem/scenes/affinity-sangue.webp",
  affinityMorte: "/images/ordem/scenes/affinity-morte.webp",
  affinityConhecimento: "/images/ordem/scenes/affinity-conhecimento.webp",
  affinityEnergia: "/images/ordem/scenes/affinity-energia.webp",
} as const;

export const ORDEM_ELEMENT_SYMBOLS = {
  Sangue: "/images/ordem/elements/sangue-symbol.webp",
  Morte: "/images/ordem/elements/morte-symbol.webp",
  Conhecimento: "/images/ordem/elements/conhecimento-symbol.webp",
  Medo: "/images/ordem/elements/medo-symbol.webp",
  Energia: "/images/ordem/elements/energia-symbol.webp",
} as const;

export const ORDEM_ELEMENT_INK_SYMBOLS = {
  Sangue: "/images/ordem/elements-cutout/sangue-light.webp",
  Morte: "/images/ordem/elements-cutout/morte-light.webp",
  Conhecimento: "/images/ordem/elements-cutout/conhecimento-light.webp",
  Medo: "/images/ordem/elements-cutout/medo-light.webp",
  Energia: "/images/ordem/elements-cutout/energia-light.webp",
} as const;

export const ORDEM_ELEMENT_CUTOUT_SYMBOLS = {
  Sangue: "/images/ordem/elements-cutout/sangue-dark.webp",
  Morte: "/images/ordem/elements-cutout/morte-dark.webp",
  Conhecimento: "/images/ordem/elements-cutout/conhecimento-dark.webp",
  Medo: "/images/ordem/elements-cutout/medo-dark.webp",
  Energia: "/images/ordem/elements-cutout/energia-dark.webp",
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

function normalizeAssetKey(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function getOrdemElementSymbolSrc(
  element?: string | null,
  variant: "dark" | "light" = "dark"
): string | null {
  if (!element) return null;
  const normalized = normalizeAssetKey(element);
  if (!normalized || normalized === "nenhum") return null;
  const key = ELEMENT_KEY_MAP[normalized];
  if (!key) return null;
  return variant === "light" ? ORDEM_ELEMENT_INK_SYMBOLS[key] : ORDEM_ELEMENT_SYMBOLS[key];
}

export function getOrdemElementCutoutSrc(
  element?: string | null,
  variant: "dark" | "light" = "dark"
): string | null {
  if (!element) return null;
  const normalized = normalizeAssetKey(element);
  if (!normalized || normalized === "nenhum") return null;
  const key = ELEMENT_KEY_MAP[normalized];
  if (!key) return null;
  return variant === "light" ? ORDEM_ELEMENT_INK_SYMBOLS[key] : ORDEM_ELEMENT_CUTOUT_SYMBOLS[key];
}

const RITUAL_BASE_DIR = "/images/ordem/rituals/";

export const ORDEM_RITUAL_SYMBOL_FILES: Record<string, { dark: string; light: string }> = {
  "alterar memoria": { dark: "alterar-memoria-dark.webp", light: "alterar-memoria-light.webp" },
  "amaldicoar arma com morte": { dark: "amaldicoar-arma-com-morte-dark.webp", light: "amaldicoar-arma-com-morte-light.webp" },
  "amaldicoar arma com sangue": { dark: "amaldicoar-arma-com-sangue-dark.webp", light: "amaldicoar-arma-com-sangue-light.webp" },
  "amaldicoar tecnologia": { dark: "amaldicoar-tecnologia-dark.webp", light: "amaldicoar-tecnologia-light.webp" },
  "ancora temporal": { dark: "ancora-temporal-dark.webp", light: "ancora-temporal-light.webp" },
  "aprimoramento mental": { dark: "aprimoramento-mental-dark.webp", light: "aprimoramento-mental-light.webp" },
  "armadura de sangue": { dark: "armadura-de-sangue-dark.webp", light: "armadura-de-sangue-light.webp" },
  "chamas do caos": { dark: "chamas-do-caos-dark.webp", light: "chamas-do-caos-light.webp" },
  "cicatrizacao": { dark: "cicatrizacao-dark.webp", light: "cicatrizacao-light.webp" },
  "cineraria": { dark: "cineraria-dark.webp", light: "cineraria-light.webp" },
  "coincidencia forcada": { dark: "coincidencia-forcada-dark.webp", light: "coincidencia-forcada-light.webp" },
  "compreensao paranormal": { dark: "compreensao-paranormal-dark.webp", light: "compreensao-paranormal-light.webp" },
  "consumir manacial": { dark: "consumir-manacial-dark.webp", light: "consumir-manacial-light.webp" },
  "contato paranormal": { dark: "contato-paranormal-dark.webp", light: "contato-paranormal-light.webp" },
  "controle mental (absorcao)": { dark: "controle-mental-absorcao-dark.webp", light: "controle-mental-absorcao-light.webp" },
  "controle mental (emissao)": { dark: "controle-mental-emissao-dark.webp", light: "controle-mental-emissao-light.webp" },
  "controle mental absorcao": { dark: "controle-mental-absorcao-dark.webp", light: "controle-mental-absorcao-light.webp" },
  "controle mental emissao": { dark: "controle-mental-emissao-dark.webp", light: "controle-mental-emissao-light.webp" },
  "convocacao instantanea": { dark: "convocacao-instantanea-dark.webp", light: "convocacao-instantanea-light.webp" },
  "corpo adaptado": { dark: "corpo-adaptado-dark.webp", light: "corpo-adaptado-light.webp" },
  "decadencia": { dark: "decadencia-dark.webp", light: "decadencia-light.webp" },
  "definhar": { dark: "definhar-dark.webp", light: "definhar-light.webp" },
  "desacelerar impacto": { dark: "desacelerar-impacto-dark.webp", light: "desacelerar-impacto-light.webp" },
  "descarnar": { dark: "descarnar-dark.webp", light: "descarnar-light.webp" },
  "distorcao temporal": { dark: "distorcao-temporal-dark.webp", light: "distorcao-temporal-light.webp" },
  "distorcer aparencia": { dark: "distorcer-aparencia-dark.webp", light: "distorcer-aparencia-light.webp" },
  "eco espiral": { dark: "eco-espiral-dark.webp", light: "eco-espiral-light.webp" },
  "eletrocussao": { dark: "eletrocussao-dark.webp", light: "eletrocussao-light.webp" },
  "enfeiticar": { dark: "enfeiticar-dark.webp", light: "enfeiticar-light.webp" },
  "esconder dos olhos": { dark: "esconder-dos-olhos-dark.webp", light: "esconder-dos-olhos-light.webp" },
  "espirais da perdicao": { dark: "espirais-da-perdicao-dark.webp", light: "espirais-da-perdicao-light.webp" },
  "fisico aprimorado": { dark: "fisico-aprimorado-dark.webp", light: "fisico-aprimorado-light.webp" },
  "forma monstruosa": { dark: "forma-monstruosa-dark.webp", light: "forma-monstruosa-light.webp" },
  "fortalecimento sensorial": { dark: "fortalecimento-sensorial-dark.webp", light: "fortalecimento-sensorial-light.webp" },
  "hemofagia": { dark: "hemofagia-dark.webp", light: "hemofagia-light.webp" },
  "inexistir": { dark: "inexistir-dark.webp", light: "inexistir-light.webp" },
  "involucro de carne": { dark: "involucro-de-carne-dark.webp", light: "involucro-de-carne-light.webp" },
  "ligacao telepatica (absorcao)": { dark: "ligacao-telepatica-absorcao-dark.webp", light: "ligacao-telepatica-absorcao-light.webp" },
  "ligacao telepatica (emissao)": { dark: "ligacao-telepatica-emissao-dark.webp", light: "ligacao-telepatica-emissao-light.webp" },
  "localizacao": { dark: "localizacao-dark.webp", light: "localizacao-light.webp" },
  "luz": { dark: "luz-dark.webp", light: "luz-light.webp" },
  "mergulho mental": { dark: "mergulho-mental-dark.webp", light: "mergulho-mental-light.webp" },
  "miasma entropico": { dark: "miasma-entropico-dark.webp", light: "miasma-entropico-light.webp" },
  "nuvem de cinzas": { dark: "nuvem-de-cinzas-dark.webp", light: "nuvem-de-cinzas-light.webp" },
  "odio incontrolavel": { dark: "odio-incontrolavel-dark.webp", light: "odio-incontrolavel-light.webp" },
  "ouvir os surrurros": { dark: "ouvir-os-surrurros-dark.webp", light: "ouvir-os-surrurros-light.webp" },
  "paradoxo": { dark: "paradoxo-dark.webp", light: "paradoxo-light.webp" },
  "polarizacao caotica": { dark: "polarizacao-caotica-dark.webp", light: "polarizacao-caotica-light.webp" },
  "possessao": { dark: "possessao-dark.webp", light: "possessao-light.webp" },
  "rejeitar nevoa": { dark: "rejeitar-nevoa-dark.webp", light: "rejeitar-nevoa-light.webp" },
  "salto fantasma": { dark: "salto-fantasma-dark.webp", light: "salto-fantasma-light.webp" },
  "sopro do caos": { dark: "sopro-do-caos-dark.webp", light: "sopro-do-caos-light.webp" },
  "tela de ruido": { dark: "tela-de-ruido-dark.webp", light: "tela-de-ruido-light.webp" },
  "teletransporte": { dark: "teletransporte-dark.webp", light: "teletransporte-light.webp" },
  "terceiro olho": { dark: "terceiro-olho-dark.webp", light: "terceiro-olho-light.webp" },
  "transfigurar agua": { dark: "transfigurar-agua-dark.webp", light: "transfigurar-agua-light.webp" },
  "transfusao vital": { dark: "transfusao-vital-dark.webp", light: "transfusao-vital-light.webp" },
  "velocidade mortal": { dark: "velocidade-mortal-dark.webp", light: "velocidade-mortal-light.webp" },
  "vinculo de sangue 1": { dark: "vinculo-de-sangue-1-dark.webp", light: "vinculo-de-sangue-1-light.webp" },
  "vinculo de sangue 2": { dark: "vinculo-de-sangue-2-dark.webp", light: "vinculo-de-sangue-2-light.webp" },
  "vomitar pestes": { dark: "vomitar-pestes-dark.webp", light: "vomitar-pestes-light.webp" },
  "zerar entropia": { dark: "zerar-entropia-dark.webp", light: "zerar-entropia-light.webp" },
};

const RITUAL_ALIASES: Record<string, string> = {
  "consumir manancial": "consumir manacial",
  "ouvir os sussurros": "ouvir os surrurros",
  "vinculo de sangue": "vinculo de sangue 1",
  "controle mental": "controle mental (emissao)",
  "ligacao telepatica": "ligacao telepatica (emissao)",
};

export function getOrdemRitualSymbolSrc(
  ritualName?: string | null,
  element?: string | null,
  variant: "dark" | "light" = "dark"
): string | null {
  if (ritualName) {
    const normalized = normalizeAssetKey(ritualName);
    let key = RITUAL_ALIASES[normalized] ?? normalized;

    if (key.startsWith("amaldicoar arma")) {
      const elemFromName = (["morte", "sangue", "energia", "conhecimento", "medo"] as const).find(
        (el) => key.includes(el)
      );
      const elem = elemFromName ?? normalizeAssetKey(element ?? "");
      if (elem === "morte") key = "amaldicoar arma com morte";
      else if (elem === "sangue") key = "amaldicoar arma com sangue";
      else if (elem && elem !== "nenhum") return getOrdemElementCutoutSrc(elem, variant);
    }

    const entry = ORDEM_RITUAL_SYMBOL_FILES[key];
    if (entry) {
      return `${RITUAL_BASE_DIR}${entry[variant]}`;
    }
  }

  return getOrdemElementCutoutSrc(element, variant);
}
