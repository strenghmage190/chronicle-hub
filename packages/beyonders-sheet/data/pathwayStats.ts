import type { PathwayData } from "../types";

export type PathwayDerivedStats = Pick<
  PathwayData,
  "pvBase" | "pvPorAvanço" | "peBase" | "pePorAvanço" | "vontadeBonus" | "sanidade"
>;

/**
 * Lightweight lookup table with only the numeric stats needed by computeDerivedFromPrimary.
 * Keeps ~6.8 MB of narrative pathway data and Book II JSONs out of shared bundles.
 */
export const PATHWAY_DERIVED_STATS: Record<string, PathwayDerivedStats> = {
  "CAMINHO DO TOLO": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 20,
    "pePorAvanço": 6,
    "vontadeBonus": 0,
    "sanidade": 6
  },
  "CAMINHO DO ERRO": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 0,
    "sanidade": 6
  },
  "CAMINHO DA PORTA": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 20,
    "pePorAvanço": 6,
    "vontadeBonus": 1,
    "sanidade": 7
  },
  "CAMINHO DO VISIONÁRIO": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 20,
    "pePorAvanço": 6,
    "vontadeBonus": 2,
    "sanidade": 8
  },
  "CAMINHO DO TIRANO": {
    "pvBase": 15,
    "pvPorAvanço": 5,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 1,
    "sanidade": 7
  },
  "CAMINHO DA TORRE BRANCA": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 20,
    "pePorAvanço": 6,
    "vontadeBonus": 2,
    "sanidade": 8
  },
  "CAMINHO DO ENFORCADO": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 20,
    "pePorAvanço": 6,
    "vontadeBonus": 1,
    "sanidade": 6
  },
  "CAMINHO DO SOL": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 2,
    "sanidade": 8
  },
  "CAMINHO DO DEMÔNIO": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 0,
    "sanidade": 6
  },
  "CAMINHO DO JUSTICEIRO": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 10,
    "pePorAvanço": 4,
    "vontadeBonus": 2,
    "sanidade": 8
  },
  "CAMINHO DA MÃE": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 2,
    "sanidade": 8
  },
  "CAMINHO DA LUA": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 1,
    "sanidade": 7
  },
  "CAMINHO DO ACORRENTADO": {
    "pvBase": 15,
    "pvPorAvanço": 5,
    "peBase": 10,
    "pePorAvanço": 4,
    "vontadeBonus": 0,
    "sanidade": 7
  },
  "CAMINHO DO GIGANTE DO CREPÚSCULO": {
    "pvBase": 15,
    "pvPorAvanço": 5,
    "peBase": 10,
    "pePorAvanço": 4,
    "vontadeBonus": 2,
    "sanidade": 7
  },
  "CAMINHO DO ABISMO": {
    "pvBase": 12,
    "pvPorAvanço": 5,
    "peBase": 10,
    "pePorAvanço": 4,
    "vontadeBonus": -1,
    "sanidade": 6
  },
  "CAMINHO DA MORTE": {
    "pvBase": 15,
    "pvPorAvanço": 5,
    "peBase": 20,
    "pePorAvanço": 6,
    "vontadeBonus": 1,
    "sanidade": 7
  },
  "CAMINHO DO IMPERADOR NEGRO": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 1,
    "sanidade": 7
  },
  "CAMINHO DO PADRE VERMELHO": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 10,
    "pePorAvanço": 4,
    "vontadeBonus": 2,
    "sanidade": 7
  },
  "CAMINHO DO PARAGON": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 10,
    "pePorAvanço": 4,
    "vontadeBonus": 1,
    "sanidade": 8
  },
  "CAMINHO DO DEVORADOR": {
    "pvBase": 15,
    "pvPorAvanço": 5,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 0,
    "sanidade": 7
  },
  "CAMINHO DO PATRIARCA": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 15,
    "pePorAvanço": 5,
    "vontadeBonus": 0,
    "sanidade": 8
  },
  "CAMINHO DAS TREVAS": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 20,
    "pePorAvanço": 6,
    "vontadeBonus": 1,
    "sanidade": 7
  },
  "CAMINHO DO EREMITA": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 20,
    "pePorAvanço": 6,
    "vontadeBonus": 3,
    "sanidade": 7
  },
  "CAMINHO DA RODA DA FORTUNA": {
    "pvBase": 5,
    "pvPorAvanço": 3,
    "peBase": 10,
    "pePorAvanço": 4,
    "vontadeBonus": 1,
    "sanidade": 6
  },
  "CAMINHO DO CAÇADOR": {
    "pvBase": 10,
    "pvPorAvanço": 4,
    "peBase": 10,
    "pePorAvanço": 4,
    "vontadeBonus": 2,
    "sanidade": 7
  }
};
