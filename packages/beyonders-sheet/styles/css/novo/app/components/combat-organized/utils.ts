import { Attack } from "../../../../../../types";
import { rolarDados, RESULTADOS, TIPO_DADO } from "../../../../../../utils/narrativeDice";
import {
  ARMAS_DISPARO_DUAS_MAOS,
  ARMAS_DISPARO_UMA_MAO,
  ARMAS_ESMAGADORAS,
  ARMAS_EXOTICAS,
  ARMAS_HASTE,
  ARMAS_UMA_MAO,
  LAMINAS_PESADAS,
  type Weapon,
} from "../../../../../../data/equipment";

export const ALL_WEAPONS: Weapon[] = [
  ...ARMAS_UMA_MAO,
  ...ARMAS_HASTE,
  ...LAMINAS_PESADAS,
  ...ARMAS_ESMAGADORAS,
  ...ARMAS_EXOTICAS,
  ...ARMAS_DISPARO_UMA_MAO,
  ...ARMAS_DISPARO_DUAS_MAOS,
];

export const isRanged = (w: Weapon) =>
  w.category === "Arma de Disparo (1 Mão)" || w.category === "Arma de Disparo (2 Mãos)";

export function weaponToAttack(w: Weapon): Omit<Attack, "id"> {
  const quals = [...w.qualidades];
  if (w.tipo) quals.unshift(w.tipo);
  return {
    name: w.name,
    damageFormula: w.dano,
    quality: "Comum",
    skill: "",
    attribute: isRanged(w) ? "destreza" : "forca",
    secondaryAttribute: "",
    bonusAttack: 0,
    range: w.alcance ?? "",
    specialQualities: quals.join(", "),
    enhancements: "",
    ammo: w.municao ?? 0,
    maxAmmo: w.municao ?? 0,
  };
}

export const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

export const qualityBonus = (q: Attack["quality"]) => (q === "Obra-Prima" ? 2 : q === "Superior" ? 1 : 0);

export const normalizeText = (value: string) =>
  (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const ATTR_LEGACY_MAP: Record<string, string> = {
  for: "forca",
  forca: "forca",
  des: "destreza",
  destreza: "destreza",
  vig: "vigor",
  vigor: "vigor",
  car: "carisma",
  carisma: "carisma",
  man: "manipulacao",
  manipulacao: "manipulacao",
  aut: "autocontrole",
  autocontrole: "autocontrole",
  per: "percepcao",
  percepcao: "percepcao",
  int: "inteligencia",
  inteligencia: "inteligencia",
  rac: "raciocinio",
  raciocinio: "raciocinio",
  esp: "espiritualidade",
  espiritualidade: "espiritualidade",
};

export const rollNarrativePool = (pool: number) => {
  const safePool = Number.isFinite(pool) ? Math.max(0, Math.floor(pool)) : 0;
  if (safePool <= 0) {
    return { safePool, successes: 0, corrupcao: 0, atuacao: 0, symbols: "", diceFaces: [] as string[] };
  }

  const dados = rolarDados(TIPO_DADO.INSTINTO, safePool);

  let successes = 0;
  let corrupcao = 0;
  let atuacao = 0;

  for (const dado of dados) {
    for (const s of dado.simbolos) {
      if (s === RESULTADOS.SUCESSO) successes++;
      else if (s === RESULTADOS.CORRUPCAO) corrupcao++;
      else if (s === RESULTADOS.ATUACAO) atuacao++;
    }
  }

  const diceFaces = dados.map((d) => {
      const hasSuc = d.simbolos.includes(RESULTADOS.SUCESSO);
      const hasCor = d.simbolos.includes(RESULTADOS.CORRUPCAO);
      const hasAtu = d.simbolos.includes(RESULTADOS.ATUACAO);

      if (hasSuc) return "✦";
      if (hasCor && hasAtu) return "👁🎭";
      if (hasCor) return "👁";
      if (hasAtu) return "🎭";
      return "∅";
    });

  const symbols = diceFaces.join(" ");

  return { safePool, successes, corrupcao, atuacao, symbols, diceFaces };
};
