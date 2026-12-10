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
  Sangue: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Sangue em Preto.png"),
  Morte: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Morte em Preto.png"),
  Conhecimento: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Conhecimento em Preto.png"),
  Medo: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Medo em Preto.png"),
  Energia: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Energia em Preto.png"),
} as const;

export const ORDEM_ELEMENT_CUTOUT_SYMBOLS = {
  Sangue: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Sangue.png"),
  Morte: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Morte.png"),
  Conhecimento: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Conhecimento.png"),
  Medo: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Medo.png"),
  Energia: encodeURI("/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Geral/Energia.png"),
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

const RITUAL_BASE_DIR = "/images/ordem/Simbolos Ocultistas - Ordem Paranormal/Rituais/";

export const ORDEM_RITUAL_SYMBOL_FILES: Record<string, { dark: string; light: string }> = {
  "alterar memoria": { dark: "Alterar Memória.png", light: "Alterar Memória em Preto.png" },
  "amaldicoar arma com morte": { dark: "Amaldiçoar Arma com Morte.png", light: "Amaldiçoar Arma com Morte em Preto.png" },
  "amaldicoar arma com sangue": { dark: "Amaldiçoar Arma com Sangue.png", light: "Amaldiçoar Arma com Sangue em Preto.png" },
  "amaldicoar tecnologia": { dark: "Amaldiçoar Tecnologia.png", light: "Amaldiçoar Tecnologia em Preto.png" },
  "ancora temporal": { dark: "Âncora Temporal.png", light: "Âncora Temporal em Preto.png" },
  "aprimoramento mental": { dark: "Aprimoramento Mental.png", light: "Aprimoramento Mental em Preto.png" },
  "armadura de sangue": { dark: "Armadura de Sangue.png", light: "Armadura de Sangue em Preto.png" },
  "chamas do caos": { dark: "Chamas do Caos.png", light: "Chamas do Caos em Preto.png" },
  "cicatrizacao": { dark: "Cicatrização.png", light: "Cicatrização em Preto.png" },
  "cineraria": { dark: "Cinerária.png", light: "Cinerária em Preto.png" },
  "coincidencia forcada": { dark: "Coincidência Forçada.png", light: "Coincidência Forçada em Preto.png" },
  "compreensao paranormal": { dark: "Compreensão Paranormal.png", light: "Compreensão Paranormal em Preto.png" },
  "consumir manacial": { dark: "Consumir Manacial.png", light: "Consumir Manacial em Preto.png" },
  "contato paranormal": { dark: "Contato Paranormal.png", light: "Contato Paranormal em Preto.png" },
  "controle mental (absorcao)": { dark: "Controle Mental (Absorção).png", light: "Controle Mental (Absorção) em Preto.png" },
  "controle mental (emissao)": { dark: "Controle Mental (Emissão).png", light: "Controle Mental (Emissão) em Preto.png" },
  "controle mental absorcao": { dark: "Controle mental absorção.png", light: "Controle mental absorção em Preto.png" },
  "controle mental emissao": { dark: "Controle Mental emissão.png", light: "Controle Mental emissão em Preto.png" },
  "convocacao instantanea": { dark: "Convocação Instantânea.png", light: "Convocação Instantânea em Preto.png" },
  "corpo adaptado": { dark: "Corpo Adaptado.png", light: "Corpo Adaptado em Preto.png" },
  "decadencia": { dark: "Decadência.png", light: "Decadência em Preto.png" },
  "definhar": { dark: "Definhar.png", light: "Definhar em Preto.png" },
  "desacelerar impacto": { dark: "Desacelerar Impacto.png", light: "Desacelerar Impacto em Preto.png" },
  "descarnar": { dark: "Descarnar.png", light: "Descarnar em Preto.png" },
  "distorcao temporal": { dark: "Distorção Temporal.png", light: "Distorção Temporal em Preto.png" },
  "distorcer aparencia": { dark: "Distorcer Aparência.png", light: "Distorcer Aparência em Preto.png" },
  "eco espiral": { dark: "Eco Espiral.png", light: "Eco Espiral em Preto.png" },
  "eletrocussao": { dark: "Eletrocussão.png", light: "Eletrocussão em Preto.png" },
  "enfeiticar": { dark: "Enfeitiçar.png", light: "Enfeitiçar em Preto.png" },
  "esconder dos olhos": { dark: "Esconder dos Olhos.png", light: "Esconder dos Olhos em Preto.png" },
  "espirais da perdicao": { dark: "Espirais da Perdição.png", light: "Espirais da Perdição em Preto.png" },
  "fisico aprimorado": { dark: "Físico Aprimorado.png", light: "Físico Aprimorado em Preto.png" },
  "forma monstruosa": { dark: "Forma Monstruosa.png", light: "Forma Monstruosa em Preto.png" },
  "fortalecimento sensorial": { dark: "Fortalecimento Sensorial.png", light: "Fortalecimento Sensorial em Preto.png" },
  "hemofagia": { dark: "Hemofagia.png", light: "Hemofagia em Preto.png" },
  "inexistir": { dark: "Inexistir.png", light: "Inexistir em Preto.png" },
  "involucro de carne": { dark: "Invólucro de Carne.png", light: "Invólucro de Carne em Preto.png" },
  "ligacao telepatica (absorcao)": { dark: "Ligação Telepática (Absorção).png", light: "Ligação Telepática (Absorção) em Preto.png" },
  "ligacao telepatica (emissao)": { dark: "Ligação Telepática (Emissão).png", light: "Ligação Telepática (Emissão) em Preto.png" },
  "localizacao": { dark: "Localização.png", light: "Localização em Preto.png" },
  "luz": { dark: "Luz.png", light: "Luz em Preto.png" },
  "mergulho mental": { dark: "Mergulho Mental.png", light: "Mergulho Mental em Preto.png" },
  "miasma entropico": { dark: "Miasma Entrópico.png", light: "Miasma Entrópico em Preto.png" },
  "nuvem de cinzas": { dark: "Nuvem de Cinzas.png", light: "Nuvem de Cinzas em Preto.png" },
  "odio incontrolavel": { dark: "Ódio Incontrolável.png", light: "Ódio Incontrolável em Preto.png" },
  "ouvir os surrurros": { dark: "Ouvir os Surrurros.png", light: "Ouvir os Surrurros em Preto.png" },
  "paradoxo": { dark: "Paradoxo.png", light: "Paradoxo em Preto.png" },
  "polarizacao caotica": { dark: "Polarização Caótica.png", light: "Polarização Caótica em Preto.png" },
  "possessao": { dark: "Possessão.png", light: "Possessão em Preto.png" },
  "rejeitar nevoa": { dark: "Rejeitar Névoa.png", light: "Rejeitar Névoa em Preto.png" },
  "salto fantasma": { dark: "Salto Fantasma.png", light: "Salto Fantasma em Preto.png" },
  "sopro do caos": { dark: "Sopro do Caos.png", light: "Sopro do Caos em Preto.png" },
  "tela de ruido": { dark: "Tela de Ruído.png", light: "Tela de Ruído em Preto.png" },
  "teletransporte": { dark: "Teletransporte.png", light: "Teletransporte em Preto.png" },
  "terceiro olho": { dark: "Terceiro Olho.png", light: "Terceiro Olho em Preto.png" },
  "transfigurar agua": { dark: "Transfigurar Água.png", light: "Transfigurar Água em Preto.png" },
  "transfusao vital": { dark: "Transfusão Vital.png", light: "Transfusão Vital em Preto.png" },
  "velocidade mortal": { dark: "Velocidade Mortal.png", light: "Velocidade Mortal em Preto.png" },
  "vinculo de sangue 1": { dark: "Vínculo de Sangue 1.png", light: "Vínculo de Sangue 1 em Preto.png" },
  "vinculo de sangue 2": { dark: "Vínculo de Sangue 2.png", light: "Vínculo de Sangue 2 em Preto.png" },
  "vomitar pestes": { dark: "Vomitar Pestes.png", light: "Vomitar Pestes em Preto.png" },
  "zerar entropia": { dark: "Zerar Entropia.png", light: "Zerar Entropia em Preto.png" },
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
      return encodeURI(`${RITUAL_BASE_DIR}${entry[variant]}`);
    }
  }

  return getOrdemElementCutoutSrc(element, variant);
}
