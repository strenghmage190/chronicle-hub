const root = "/images/beyonders";

const major = [
  ["Fool", "Tolo", "The_Fool", "O Louco", "#b694cf"],
  ["Door", "Porta", "The_Magician", "O Mago", "#76acdf"],
  ["Error", "Erro", "The_Lovers", "Os Enamorados", "#bda76c"],
  ["Visionary", "Visionário", "Justice", "A Justiça", "#dbb981"],
  ["Sun", "Sol", "The_Sun", "O Sol", "#ffd466"],
  ["Tyrant", "Tirano", "The_Chariot", "O Carro", "#639fd2"],
  ["White_Tower", "Torre Branca", "The_Tower", "A Torre", "#d3dee7"],
  ["Hanged_Man", "Enforcado", "The_Hanged_Man", "O Enforcado", "#b65968"],
  ["Darkness", "Trevas", "The_Star", "A Estrela", "#a399de"],
  ["Death", "Morte", "Death", "A Morte", "#9abda7"],
  ["Twilight_Giant", "Gigante do Crepúsculo", "Strength", "A Força", "#d19b68"],
  ["Demoness", "Demônio", "The_High_Priestess", "A Sacerdotisa", "#bd93d2"],
  ["Red_Priest", "Padre Vermelho", "The_World", "O Mundo", "#ef8068"],
  ["Hermit", "Eremita", "The_Hermit", "O Eremita", "#ba96dc"],
  ["Paragon", "Paragon", "The_Hierophant", "O Hierofante", "#d4aa71"],
  ["Mother", "Mãe", "The_Empress", "A Imperatriz", "#94ba7d"],
  ["Moon", "Lua", "The_Moon", "A Lua", "#d492a1"],
  ["Abyss", "Abismo", "The_Devil", "O Diabo", "#dc7779"],
  ["Chained", "Acorrentado", "Temperance", "A Temperança", "#95acb3"],
  ["Justiciar", "Justiceiro", "Judgement", "O Julgamento", "#dbbb7c"],
  ["Black_Emperor", "Imperador Negro", "The_Emperor", "O Imperador", "#9d8cb3"],
  ["Wheel_of_Fortune", "Roda da Fortuna", "Wheel_of_Fortune", "A Roda da Fortuna", "#97c2bf"],
] as const;

const aliases: Record<string, string[]> = {
  Demoness: ["Demonia", "Demônia"], Twilight_Giant: ["Gigante"],
  Red_Priest: ["Caçador", "Hunter"], Darkness: ["Escuridão"],
};

export const BEYONDERS_PATHWAY_SYMBOLS = major.map(([key, name, , , color]) => ({
  key, name, color, aliases: [name, key.replaceAll("_", " "), ...(aliases[key] ?? [])],
  src: `${root}/pathways/${key}_Symbol2.webp`,
}));

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/^caminho d[oa]s? |^caminho de | pathway$/g, "").replace(/[^a-z0-9]/g, "");
}

export function getPathwaySymbol(name: string | undefined | null) {
  const key = normalize(name ?? "");
  return BEYONDERS_PATHWAY_SYMBOLS.find(item => item.aliases.some(alias => normalize(alias) === key));
}

export function getPathwaySymbolSrc(name: string | undefined | null) {
  const key = normalize(name ?? "");
  if (key === "devorador") return root + "/pathways/Tail-Devourer_Symbol2.webp";
  if (key === "patriarca") return root + "/pathways/Patriarch_Symbol2.webp";
  return getPathwaySymbol(name)?.src ?? null;
}

export interface TarotCard {
  id: string;
  name: string;
  arcana: "major" | "minor";
  suit: string | null;
  pathwayKey: string | null;
  src: string;
}

const suits = { Cups: "Copas", Pentacles: "Ouros", Swords: "Espadas", Wands: "Paus" };
const ranks = { Ace: "Ás", Two: "Dois", Three: "Três", Four: "Quatro", Five: "Cinco", Six: "Seis",
  Seven: "Sete", Eight: "Oito", Nine: "Nove", Ten: "Dez", Page: "Pajem", Knight: "Cavaleiro", Queen: "Rainha", King: "Rei" };

export const BEYONDERS_TAROT_DECK: TarotCard[] = [
  ...major.map(([pathwayKey, , id, name]): TarotCard => ({
    id, name, pathwayKey, arcana: "major", suit: null, src: `${root}/tarot/major-arcana/${id}.webp`,
  })),
  ...Object.entries(suits).flatMap(([folder, suit]) => Object.entries(ranks).map(([rank, label]): TarotCard => {
    const id = `${rank}_of_${folder}`;
    return { id, name: `${label} de ${suit}`, arcana: "minor", suit, pathwayKey: null,
      src: `${root}/tarot/minor-arcana/${folder}/${id}.webp` };
  })),
];

export function getPathwayTarotCard(name: string) {
  const key = getPathwaySymbol(name)?.key;
  return BEYONDERS_TAROT_DECK.find(card => card.pathwayKey === key);
}

export interface TarotDraw {
  id: string;
  reversed: boolean;
}

export function drawTarot(count: 1 | 3, majorsOnly: boolean): TarotDraw[] {
  const pool = BEYONDERS_TAROT_DECK.filter(card => !majorsOnly || card.arcana === "major");
  return Array.from({ length: count }, () => {
    const index = Math.floor(Math.random() * pool.length);
    const [card] = pool.splice(index, 1);
    return { id: card.id, reversed: Math.random() < 0.5 };
  });
}

export const BEYONDERS_MAPS = [
  { id: "loen-map", name: "Loen", src: `${root}/maps/loen-map.webp`, width: 1082, height: 1251 },
  { id: "northern-continent", name: "Continente Norte", src: `${root}/maps/northern-continent.webp`, width: 2118, height: 2560 },
  { id: "sonia-sea", name: "Mar de Sonia", src: `${root}/maps/sonia-sea.webp`, width: 2481, height: 2080 },
  { id: "tingen-map", name: "Tingen", src: `${root}/maps/tingen-map.webp`, width: 275, height: 394 },
  { id: "two-continents", name: "Dois continentes", src: `${root}/maps/two-continents.webp`, width: 1580, height: 2560 },
  { id: "world-map", name: "Mapa-múndi", src: `${root}/maps/world-map.webp`, width: 2560, height: 1315 },
];

export const BEYONDERS_ART_GALLERY = [
  { id: "arte-001", src: `${root}/art/arte-001.webp`, width: 1600, height: 789 },
  { id: "arte-002", src: `${root}/art/arte-002.webp`, width: 1600, height: 838 },
  { id: "arte-003", src: `${root}/art/arte-003.webp`, width: 1600, height: 737 },
  { id: "arte-004", src: `${root}/art/arte-004.webp`, width: 1600, height: 1071 },
  { id: "arte-005", src: `${root}/art/arte-005.webp`, width: 1600, height: 756 },
  { id: "arte-006", src: `${root}/art/arte-006.webp`, width: 1600, height: 846 },
  { id: "arte-007", src: `${root}/art/arte-007.webp`, width: 1600, height: 918 },
  { id: "arte-008", src: `${root}/art/arte-008.webp`, width: 1600, height: 865 },
  { id: "arte-009", src: `${root}/art/arte-009.webp`, width: 1600, height: 746 },
  { id: "arte-010", src: `${root}/art/arte-010.webp`, width: 1600, height: 772 },
  { id: "arte-011", src: `${root}/art/arte-011.webp`, width: 1600, height: 1016 },
  { id: "arte-012", src: `${root}/art/arte-012.webp`, width: 1600, height: 846 },
  { id: "arte-013", src: `${root}/art/arte-013.webp`, width: 1600, height: 888 },
  { id: "arte-014", src: `${root}/art/arte-014.webp`, width: 1600, height: 1250 },
  { id: "arte-015", src: `${root}/art/arte-015.webp`, width: 1600, height: 864 },
  { id: "arte-016", src: `${root}/art/arte-016.webp`, width: 1600, height: 829 },
  { id: "arte-017", src: `${root}/art/arte-017.webp`, width: 1600, height: 891 },
  { id: "arte-018", src: `${root}/art/arte-018.webp`, width: 1600, height: 760 },
  { id: "arte-019", src: `${root}/art/arte-019.webp`, width: 1600, height: 1034 },
  { id: "arte-020", src: `${root}/art/arte-020.webp`, width: 1600, height: 1166 },
  { id: "arte-021", src: `${root}/art/arte-021.webp`, width: 1600, height: 898 },
  { id: "arte-022", src: `${root}/art/arte-022.webp`, width: 1600, height: 900 },
  { id: "arte-023", src: `${root}/art/arte-023.webp`, width: 1600, height: 820 },
  { id: "arte-024", src: `${root}/art/arte-024.webp`, width: 1600, height: 906 },
  { id: "arte-025", src: `${root}/art/arte-025.webp`, width: 1600, height: 847 },
  { id: "arte-026", src: `${root}/art/arte-026.webp`, width: 1600, height: 1011 },
  { id: "arte-027", src: `${root}/art/arte-027.webp`, width: 1600, height: 876 },
  { id: "arte-028", src: `${root}/art/arte-028.webp`, width: 1600, height: 989 },
  { id: "arte-029", src: `${root}/art/arte-029.webp`, width: 865, height: 1600 },
  { id: "arte-030", src: `${root}/art/arte-030.webp`, width: 1600, height: 728 },
  { id: "arte-031", src: `${root}/art/arte-031.webp`, width: 1600, height: 919 },
  { id: "arte-032", src: `${root}/art/arte-032.webp`, width: 1600, height: 849 },
  { id: "arte-033", src: `${root}/art/arte-033.webp`, width: 1600, height: 793 },
  { id: "arte-034", src: `${root}/art/arte-034.webp`, width: 1132, height: 1600 },
  { id: "arte-035", src: `${root}/art/arte-035.webp`, width: 1600, height: 721 },
  { id: "arte-036", src: `${root}/art/arte-036.webp`, width: 1600, height: 983 },
  { id: "arte-037", src: `${root}/art/arte-037.webp`, width: 1600, height: 854 },
  { id: "arte-038", src: `${root}/art/arte-038.webp`, width: 1600, height: 740 },
  { id: "arte-039", src: `${root}/art/arte-039.webp`, width: 1600, height: 877 },
  { id: "arte-040", src: `${root}/art/arte-040.webp`, width: 1600, height: 639 },
  { id: "arte-041", src: `${root}/art/arte-041.webp`, width: 1600, height: 815 },
  { id: "arte-042", src: `${root}/art/arte-042.webp`, width: 1600, height: 918 },
  { id: "arte-043", src: `${root}/art/arte-043.webp`, width: 1600, height: 999 },
  { id: "arte-044", src: `${root}/art/arte-044.webp`, width: 1600, height: 775 },
  { id: "arte-045", src: `${root}/art/arte-045.webp`, width: 1600, height: 803 },
  { id: "arte-046", src: `${root}/art/arte-046.webp`, width: 1600, height: 1097 },
  { id: "arte-047", src: `${root}/art/arte-047.webp`, width: 1600, height: 965 },
  { id: "arte-048", src: `${root}/art/arte-048.webp`, width: 1600, height: 799 },
  { id: "arte-049", src: `${root}/art/arte-049.webp`, width: 1600, height: 634 },
  { id: "arte-050", src: `${root}/art/arte-050.webp`, width: 1600, height: 691 },
  { id: "arte-051", src: `${root}/art/arte-051.webp`, width: 1600, height: 964 },
  { id: "arte-052", src: `${root}/art/arte-052.webp`, width: 1600, height: 825 },
  { id: "arte-053", src: `${root}/art/arte-053.webp`, width: 1600, height: 780 },
  { id: "arte-054", src: `${root}/art/arte-054.webp`, width: 1600, height: 977 },
  { id: "arte-055", src: `${root}/art/arte-055.webp`, width: 1600, height: 814 },
  { id: "arte-056", src: `${root}/art/arte-056.webp`, width: 1600, height: 807 },
  { id: "arte-057", src: `${root}/art/arte-057.webp`, width: 1600, height: 931 },
  { id: "arte-058", src: `${root}/art/arte-058.webp`, width: 1600, height: 725 },
  { id: "arte-059", src: `${root}/art/arte-059.webp`, width: 1600, height: 963 },
  { id: "arte-060", src: `${root}/art/arte-060.webp`, width: 1600, height: 757 },
  { id: "arte-061", src: `${root}/art/arte-061.webp`, width: 1600, height: 679 },
  { id: "arte-062", src: `${root}/art/arte-062.webp`, width: 1600, height: 781 },
  { id: "arte-063", src: `${root}/art/arte-063.webp`, width: 1600, height: 1037 },
  { id: "arte-064", src: `${root}/art/arte-064.webp`, width: 1600, height: 890 },
  { id: "arte-065", src: `${root}/art/arte-065.webp`, width: 1600, height: 929 },
  { id: "arte-066", src: `${root}/art/arte-066.webp`, width: 1600, height: 871 },
  { id: "arte-067", src: `${root}/art/arte-067.webp`, width: 1600, height: 740 },
  { id: "arte-068", src: `${root}/art/arte-068.webp`, width: 1600, height: 995 },
  { id: "arte-069", src: `${root}/art/arte-069.webp`, width: 1600, height: 1068 },
  { id: "arte-070", src: `${root}/art/arte-070.webp`, width: 1600, height: 737 },
  { id: "arte-071", src: `${root}/art/arte-071.webp`, width: 1600, height: 753 },
  { id: "arte-072", src: `${root}/art/arte-072.webp`, width: 1600, height: 1217 },
  { id: "arte-073", src: `${root}/art/arte-073.webp`, width: 1600, height: 919 },
  { id: "arte-074", src: `${root}/art/arte-074.webp`, width: 1600, height: 776 },
  { id: "arte-075", src: `${root}/art/arte-075.webp`, width: 1600, height: 1017 },
  { id: "arte-076", src: `${root}/art/arte-076.webp`, width: 1600, height: 816 },
  { id: "arte-077", src: `${root}/art/arte-077.webp`, width: 1600, height: 678 },
  { id: "arte-078", src: `${root}/art/arte-078.webp`, width: 1600, height: 674 },
  { id: "arte-079", src: `${root}/art/arte-079.webp`, width: 1600, height: 1187 },
  { id: "arte-080", src: `${root}/art/arte-080.webp`, width: 1600, height: 929 },
  { id: "arte-081", src: `${root}/art/arte-081.webp`, width: 1600, height: 977 },
  { id: "arte-082", src: `${root}/art/arte-082.webp`, width: 1600, height: 850 },
  { id: "arte-083", src: `${root}/art/arte-083.webp`, width: 1600, height: 764 },
  { id: "arte-084", src: `${root}/art/arte-084.webp`, width: 1600, height: 850 },
  { id: "arte-085", src: `${root}/art/arte-085.webp`, width: 1600, height: 884 },
  { id: "arte-086", src: `${root}/art/arte-086.webp`, width: 1600, height: 827 },
  { id: "arte-087", src: `${root}/art/arte-087.webp`, width: 1600, height: 816 },
  { id: "arte-088", src: `${root}/art/arte-088.webp`, width: 904, height: 1600 },
  { id: "arte-089", src: `${root}/art/arte-089.webp`, width: 1600, height: 945 },
  { id: "arte-090", src: `${root}/art/arte-090.webp`, width: 1600, height: 807 },
  { id: "arte-091", src: `${root}/art/arte-091.webp`, width: 1600, height: 756 },
  { id: "arte-092", src: `${root}/art/arte-092.webp`, width: 1600, height: 822 },
  { id: "arte-093", src: `${root}/art/arte-093.webp`, width: 1600, height: 966 },
  { id: "arte-094", src: `${root}/art/arte-094.webp`, width: 1600, height: 1229 },
  { id: "arte-095", src: `${root}/art/arte-095.webp`, width: 1600, height: 1025 },
  { id: "arte-096", src: `${root}/art/arte-096.webp`, width: 1600, height: 1136 },
  { id: "arte-097", src: `${root}/art/arte-097.webp`, width: 1600, height: 1047 },
  { id: "arte-098", src: `${root}/art/arte-098.webp`, width: 1600, height: 967 },
  { id: "arte-099", src: `${root}/art/arte-099.webp`, width: 1600, height: 1063 },
  { id: "arte-100", src: `${root}/art/arte-100.webp`, width: 1600, height: 995 },
  { id: "arte-101", src: `${root}/art/arte-101.webp`, width: 1600, height: 760 },
  { id: "arte-102", src: `${root}/art/arte-102.webp`, width: 1600, height: 831 },
  { id: "arte-103", src: `${root}/art/arte-103.webp`, width: 1600, height: 930 },
  { id: "arte-104", src: `${root}/art/arte-104.webp`, width: 1600, height: 1109 },
  { id: "arte-105", src: `${root}/art/arte-105.webp`, width: 1600, height: 1191 },
  { id: "arte-106", src: `${root}/art/arte-106.webp`, width: 1600, height: 936 },
];

const factionEmblems: Record<string, string> = {
  noiteeterna: "evernight", combate: "combat", maeterra: "earth-mother", tempestades: "storms",
  conhecimento: "knowledge", sol: "sun", vapor: "steam", moises: "moses-order",
  demoniaca: "demoness-sect", sanguesantificado: "blood-sanctified", aurora: "aurora-order", rose: "rose-school",
};

export function getBeyondersFactionEmblemSrc(idOrName: string) {
  const key = normalize(idOrName);
  const slug = Object.entries(factionEmblems).find(([id, file]) => key.includes(id) || key === normalize(file))?.[1];
  return slug ? `${root}/factions/${slug}.webp` : undefined;
}

export function getBeyondersBloodlineCrestSrc(idOrName: string) {
  const key = normalize(idOrName).replace("antigono", "antigonus").replace("sanguineo", "sanguine");
  const slug = ["augustus", "tudor", "antigonus", "castiya", "medici", "sauron", "einhorn", "sanguine"].find(id => key.includes(id));
  return slug ? `${root}/bloodlines/${slug}.webp` : undefined;
}

const factionPathways: Record<string, string> = {
  "noite-eterna": "Darkness", combate: "Twilight Giant", "mae-terra": "Mother",
  tempestades: "Tyrant", conhecimento: "White Tower", sol: "Sun", vapor: "Paragon",
  moises: "Hermit", demoniaca: "Demoness", "sangue-santificado": "Moon",
  aurora: "Hanged Man", rose: "Chained",
};

const bloodlinePathways: Record<string, string> = {
  augustus: "Black Emperor", tudor: "Red Priest", medici: "Red Priest", sauron: "Red Priest",
  antigono: "Fool", castiya: "Justiciar", einhorn: "Twilight Giant", sanguine: "Moon",
};

export function getCrestMedallion(kind: "faction" | "bloodline", id: string) {
  return getPathwaySymbolSrc((kind === "faction" ? factionPathways : bloodlinePathways)[id]);
}

export function isPortraitSrc(value: string) {
  if (/^\/images\/[\w./%-]+$/.test(value)) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function getOsotArt(id: string) {
  let hash = 0;
  for (const char of id) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return BEYONDERS_ART_GALLERY[hash % BEYONDERS_ART_GALLERY.length].src;
}
