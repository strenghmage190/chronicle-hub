export const WOD_CLAN_SYMBOLS = {
  "banu-haqim": "/images/wod/clans/banu-haqim.webp",
  brujah: "/images/wod/clans/brujah.webp",
  caitiff: "/images/wod/clans/caitiff.webp",
  gangrel: "/images/wod/clans/gangrel.webp",
  hecata: "/images/wod/clans/hecata.webp",
  "hecata-classic": "/images/wod/clans/hecata-classic.webp",
  lasombra: "/images/wod/clans/lasombra.webp",
  malkavian: "/images/wod/clans/malkavian.webp",
  nosferatu: "/images/wod/clans/nosferatu.webp",
  ravnos: "/images/wod/clans/ravnos.webp",
  salubri: "/images/wod/clans/salubri.webp",
  ministry: "/images/wod/clans/ministry.webp",
  "thin-blood": "/images/wod/clans/thin-blood.webp",
  toreador: "/images/wod/clans/toreador.webp",
  tremere: "/images/wod/clans/tremere.webp",
  tzimisce: "/images/wod/clans/tzimisce.webp",
  "tzimisce-classic": "/images/wod/clans/tzimisce-classic.webp",
  ventrue: "/images/wod/clans/ventrue.webp",
} as const;

export const WOD_BLOODLINE_SYMBOLS = {
  cappadocian: "/images/wod/bloodlines/cappadocian.webp",
  giovanni: "/images/wod/bloodlines/giovanni.webp",
  "harbingers-of-skulls": "/images/wod/bloodlines/harbingers-of-skulls.webp",
  lamia: "/images/wod/bloodlines/lamia.webp",
  nagaraja: "/images/wod/bloodlines/nagaraja.webp",
  "society-of-st-leopold": "/images/wod/bloodlines/society-of-st-leopold.webp",
} as const;

export const WOD_FACTION_SYMBOLS = {
  anarch: "/images/wod/factions/anarch.webp",
  camarilla: "/images/wod/factions/camarilla.webp",
  sabbat: "/images/wod/factions/sabbat.webp",
} as const;

export const WOD_DISCIPLINE_SYMBOLS = {
  animalism: "/images/wod/disciplines/animalism.webp",
  auspex: "/images/wod/disciplines/auspex.webp",
  celerity: "/images/wod/disciplines/celerity.webp",
  chimerstry: "/images/wod/disciplines/chimerstry.svg",
  dementation: "/images/wod/disciplines/dementation.svg",
  dominate: "/images/wod/disciplines/dominate.webp",
  fortitude: "/images/wod/disciplines/fortitude.webp",
  necromancy: "/images/wod/disciplines/necromancy.svg",
  obfuscate: "/images/wod/disciplines/obfuscate.webp",
  oblivion: "/images/wod/disciplines/oblivion.webp",
  obtenebration: "/images/wod/disciplines/obtenebration.svg",
  potence: "/images/wod/disciplines/potence.webp",
  presence: "/images/wod/disciplines/presence.webp",
  protean: "/images/wod/disciplines/protean.webp",
  quietus: "/images/wod/disciplines/quietus.svg",
  serpentis: "/images/wod/disciplines/serpentis.svg",
  vicissitude: "/images/wod/disciplines/vicissitude.svg",
  "blood-sorcery": "/images/wod/disciplines/blood-sorcery.webp",
  "thin-blood-alchemy": "/images/wod/disciplines/thin-blood-alchemy.webp",
} as const;

export const WOD_DICE_SYMBOLS = {
  bestialFail: "/images/wod/dice-symbols/bestial-fail.webp",
  crit: "/images/wod/dice-symbols/crit.webp",
  messyCrit: "/images/wod/dice-symbols/messy-crit.webp",
  skullTeeth: "/images/wod/dice-symbols/skull-teeth.webp",
  success: "/images/wod/dice-symbols/success.webp",
  teeth: "/images/wod/dice-symbols/teeth.webp",
} as const;

export const WOD_DICE_FACES = {
  hungerBestialFailure: "/images/wod/dice/hunger-bestial-failure.webp",
  hungerFailure: "/images/wod/dice/hunger-failure.webp",
  hungerMessyCritical: "/images/wod/dice/hunger-messy-critical.webp",
  hungerSuccess: "/images/wod/dice/hunger-success.webp",
  regularCritical: "/images/wod/dice/regular-critical.webp",
  regularFailure: "/images/wod/dice/regular-failure.webp",
  regularSuccess: "/images/wod/dice/regular-success.webp",
} as const;

export const WOD_LOGOS = {
  vtmAnkh: "/images/wod/logos/vtm-ankh.webp",
  vtmAnkhWhite: "/images/wod/logos/vtm-ankh-white.webp",
  vtmLogo: "/images/wod/logos/vtm-logo.webp",
  vtmLogoRed: "/images/wod/logos/vtm-logo-red.webp",
  vtmLogoWhite: "/images/wod/logos/vtm-logo-white.webp",
  darkPackColor: "/images/wod/logos/dark-pack-color.webp",
  darkPackBw: "/images/wod/logos/dark-pack-bw.webp",
} as const;

function normalizeKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CLAN_ALIASES: Record<string, string> = {
  assamita: "banu-haqim",
  assamite: "banu-haqim",
  "banu-haqim": "banu-haqim",
  "o-ministerio": "ministry",
  ministerio: "ministry",
  "the-ministry": "ministry",
  "seguidores-de-set": "ministry",
  "followers-of-set": "ministry",
  "sangue-ralo": "thin-blood",
  thinblood: "thin-blood",
  "thin-blood": "thin-blood",
  capadocio: "cappadocian",
  cappadocian: "cappadocian",
  "arautos-dos-cranios": "harbingers-of-skulls",
  "harbingers-of-skulls": "harbingers-of-skulls",
  "sociedade-de-sao-leopoldo": "society-of-st-leopold",
  "society-of-st-leopold": "society-of-st-leopold",
};

const DISCIPLINE_ALIASES: Record<string, keyof typeof WOD_DISCIPLINE_SYMBOLS> = {
  animalismo: "animalism",
  animalism: "animalism",
  auspicios: "auspex",
  auspex: "auspex",
  rapidez: "celerity",
  celeridade: "celerity",
  celerity: "celerity",
  quimerismo: "chimerstry",
  chimerstry: "chimerstry",
  demencia: "dementation",
  dementation: "dementation",
  dominacao: "dominate",
  dominate: "dominate",
  fortitude: "fortitude",
  ofuscacao: "obfuscate",
  obfuscate: "obfuscate",
  oblivio: "oblivion",
  oblivion: "oblivion",
  tenebrosidade: "obtenebration",
  obtenebration: "obtenebration",
  necromancia: "necromancy",
  necromancy: "necromancy",
  potencia: "potence",
  potence: "potence",
  presenca: "presence",
  presence: "presence",
  metamorfose: "protean",
  protean: "protean",
  quietus: "quietus",
  serpentis: "serpentis",
  vicissitude: "vicissitude",
  "feiticaria-de-sangue": "blood-sorcery",
  feiticaria: "blood-sorcery",
  "blood-sorcery": "blood-sorcery",
  taumaturgia: "blood-sorcery",
  thaumaturgy: "blood-sorcery",
  "alquimia-sangue-ralo": "thin-blood-alchemy",
  "alquimia-de-sangue-ralo": "thin-blood-alchemy",
  "sangue-ralo": "thin-blood-alchemy",
  "thin-blood-alchemy": "thin-blood-alchemy",
  "thinblood-alchemy": "thin-blood-alchemy",
};

const FACTION_ALIASES: Record<string, keyof typeof WOD_FACTION_SYMBOLS> = {
  anarch: "anarch",
  anarquista: "anarch",
  anarquistas: "anarch",
  "movimento-anarquista": "anarch",
  camarilla: "camarilla",
  sabbat: "sabbat",
  saba: "sabbat",
};

export function getClanSymbolSrc(clanName?: string | null): string | null {
  if (!clanName) return null;
  const raw = normalizeKey(clanName);
  const key = CLAN_ALIASES[raw] ?? raw;
  if (key in WOD_CLAN_SYMBOLS) {
    return WOD_CLAN_SYMBOLS[key as keyof typeof WOD_CLAN_SYMBOLS];
  }
  if (key in WOD_BLOODLINE_SYMBOLS) {
    return WOD_BLOODLINE_SYMBOLS[key as keyof typeof WOD_BLOODLINE_SYMBOLS];
  }
  return null;
}

export function getDisciplineSymbolSrc(disciplineName?: string | null): string | null {
  if (!disciplineName) return null;
  const raw = normalizeKey(disciplineName);
  const direct = DISCIPLINE_ALIASES[raw];
  if (direct) return WOD_DISCIPLINE_SYMBOLS[direct];

  const withoutParens = normalizeKey(disciplineName.replace(/\([^)]*\)/g, " "));
  const parenKey = DISCIPLINE_ALIASES[withoutParens];
  if (parenKey) return WOD_DISCIPLINE_SYMBOLS[parenKey];

  const prefixMatch = Object.entries(DISCIPLINE_ALIASES).find(([alias]) =>
    raw.startsWith(`${alias}-`)
  );
  return prefixMatch ? WOD_DISCIPLINE_SYMBOLS[prefixMatch[1]] : null;
}

export function getFactionSymbolSrc(factionName?: string | null): string | null {
  if (!factionName) return null;
  const raw = normalizeKey(factionName);
  const key = FACTION_ALIASES[raw];
  return key ? WOD_FACTION_SYMBOLS[key] : null;
}
