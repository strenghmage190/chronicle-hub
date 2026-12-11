import {
  ASSIMILACAO_MUTATIONS_CATALOG,
  mutationByCode,
} from "../compendium/assimilacao";
import type {
  AssimilacaoMutationCategory,
  AssimilacaoSheetData,
} from "./assimilacao";

const categories = [
  "evolutiva",
  "adaptativa",
  "inoportuna",
  "singular",
] as const;
const symbols = { evolutiva: "A", adaptativa: "B", inoportuna: "C" } as const;
export type ManifestationAction =
  | { type: "draw"; category?: AssimilacaoMutationCategory }
  | { type: "grant" }
  | { type: "pass" | "restore"; code: string }
  | { type: "acquire"; code: string; level: number };

export function remainingSymbols(
  budget: AssimilacaoSheetData["mutationBudget"],
  cost: string,
) {
  const result = { ...budget };
  for (const symbol of cost) result[symbol as keyof typeof budget]--;
  return Object.values(result).some((value) => value < 0) ? null : result;
}

export function resolveManifestation(
  sheet: AssimilacaoSheetData,
  action: ManifestationAction,
  random = Math.random,
) {
  const pending = { ...sheet.pendingAssimilationDraws };
  if (action.type === "grant") {
    pending.singular++;
    return { ...sheet, pendingAssimilationDraws: pending };
  }
  if (action.type === "draw") {
    const hand = new Set(sheet.mutationHand);
    const budget = { ...sheet.mutationBudget };
    for (const category of action.category ? [action.category] : categories) {
      const count = pending[category];
      const available = ASSIMILACAO_MUTATIONS_CATALOG.filter(
        (c) => c.category === category && !hand.has(c.cardCode),
      );
      for (let i = 0; i < count && available.length; i++) {
        const [card] = available.splice(
          Math.floor(random() * available.length),
          1,
        );
        hand.add(card.cardCode);
      }
      if (category !== "singular") budget[symbols[category]] += count;
      pending[category] = 0;
    }
    return {
      ...sheet,
      mutationHand: [...hand],
      mutationBudget: budget,
      pendingAssimilationDraws: pending,
    };
  }
  const card = mutationByCode.get(action.code);
  const owned = sheet.mutations.find(
    (m) => m.cardCode === action.code && m.name === card?.name,
  );
  if (!card || (!sheet.mutationHand.includes(action.code) && !owned))
    return sheet;
  if (action.type === "pass" || action.type === "restore") {
    const passed = sheet.passedMutationCards.filter(
      (code) => code !== action.code,
    );
    if (action.type === "pass") passed.push(action.code);
    return { ...sheet, passedMutationCards: passed };
  }
  if (action.type !== "acquire") return sheet;
  const ability = card.levels[action.level - 1];
  if (
    !ability ||
    sheet.assimilationLevel < ability.minimum ||
    owned?.acquiredLevels?.includes(action.level)
  )
    return sheet;
  const budget = remainingSymbols(sheet.mutationBudget, ability.cost);
  if (!budget) return sheet;
  const acquiredLevels = [...(owned?.acquiredLevels ?? []), action.level].sort(
    (a, b) => a - b,
  );
  const mutation = {
    id: owned?.id ?? card.id,
    name: card.name,
    cardCode: card.cardCode,
    category: card.category,
    description: card.description,
    acquiredLevels,
    rank: Math.max(...acquiredLevels),
    pressures:
      (owned?.pressures ?? 0) +
      (card.category === "inoportuna" ? ability.cost.length : 0),
  };
  const done =
    Object.values(budget).every((value) => value === 0) &&
    !Object.values(pending).some(Boolean);
  return {
    ...sheet,
    mutationBudget: budget,
    mutationHand: done ? [] : sheet.mutationHand,
    passedMutationCards: done ? [] : sheet.passedMutationCards,
    mutations: owned
      ? sheet.mutations.map((m) => (m === owned ? mutation : m))
      : [...sheet.mutations, mutation],
  };
}
