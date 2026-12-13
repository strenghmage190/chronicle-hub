import {
  ASSIMILACAO_MUTATIONS_CATALOG,
  mutationByCode,
  type AssimilacaoMutationCatalogEntry,
} from "../compendium/assimilacao";
import {
  getAcquiredMutationLevels,
  getAccumulatedMutationPressures,
  type AssimilacaoMutationCategory,
  type AssimilacaoMutationItem,
  type AssimilacaoSheetData,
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
  | { type: "unmark"; code: string; level: number }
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
  // A correção da ficha não gera símbolos nem neutraliza Pressões do teste.
  if (action.type === "unmark") {
    if (!owned || !getAcquiredMutationLevels(owned).includes(action.level)) return sheet;
    const acquiredLevels = getAcquiredMutationLevels(owned).filter(n => n !== action.level);
    return {
      ...sheet,
      mutations: sheet.mutations.map(m => m === owned
        ? { ...m, acquiredLevels, rank: Math.max(0, ...acquiredLevels) }
        : m),
    };
  }
  if (action.type !== "acquire") return sheet;
  const ability = card.levels[action.level - 1];
  const ownedLevels = getAcquiredMutationLevels(owned);
  if (
    !ability ||
    sheet.assimilationLevel < ability.minimum ||
    ownedLevels.includes(action.level)
  )
    return sheet;
  const budget = remainingSymbols(sheet.mutationBudget, ability.cost);
  if (!budget) return sheet;
  const acquiredLevels = [...ownedLevels, action.level].sort(
    (a, b) => a - b,
  );
  const mutation = {
    ...owned,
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

export interface SymbiosisPick {
  code: string;
  level: number;
}

export type SymbolBudget = AssimilacaoSheetData["mutationBudget"];

/**
 * Computes the remaining symbol wallet after applying a list of selected picks.
 */
export function computeWalletAfterPicks(
  initialBudget: SymbolBudget,
  picks: SymbiosisPick[],
): { budget: SymbolBudget; valid: boolean } {
  let budget: SymbolBudget = { ...initialBudget };
  for (const pick of picks) {
    const card = mutationByCode.get(pick.code);
    const ability = card?.levels?.[pick.level - 1];
    if (!ability) return { budget, valid: false };
    const next = remainingSymbols(budget, ability.cost);
    if (!next) return { budget, valid: false };
    budget = next;
  }
  return { budget, valid: true };
}

/**
 * Draws non-completed botanical cards for each positive suit in the wallet.
 */
export function drawSymbiosisCards(
  budget: SymbolBudget,
  pendingSingular: number,
  ownedMutations: AssimilacaoMutationItem[],
  random = Math.random,
): AssimilacaoMutationCatalogEntry[] {
  const counts: Record<AssimilacaoMutationCategory, number> = {
    evolutiva: budget.A,
    adaptativa: budget.B,
    inoportuna: budget.C,
    singular: pendingSingular,
  };
  const drawnCodes = new Set<string>();
  const result: AssimilacaoMutationCatalogEntry[] = [];

  for (const category of categories) {
    const count = counts[category];
    if (count <= 0) continue;
    const pool = ASSIMILACAO_MUTATIONS_CATALOG.filter((card) => {
      if (card.category !== category || drawnCodes.has(card.cardCode)) return false;
      const owned = ownedMutations.find(
        (m) => m.cardCode === card.cardCode && m.name === card.name,
      );
      const ownedCount = getAcquiredMutationLevels(owned).length;
      return ownedCount < card.levels.length;
    });
    for (let i = 0; i < count && pool.length > 0; i++) {
      const [picked] = pool.splice(Math.floor(random() * pool.length), 1);
      drawnCodes.add(picked.cardCode);
      result.push(picked);
    }
  }
  return result;
}

/**
 * Returns true if at least one unowned, unselected level on the table cards
 * can still be bought with the remaining symbol budget and assimilationLevel.
 */
export function hasAffordableOption(
  cardsOnTable: AssimilacaoMutationCatalogEntry[],
  remainingBudget: SymbolBudget,
  assimilationLevel: number,
  ownedMutations: AssimilacaoMutationItem[],
  selectedPicks: SymbiosisPick[],
): boolean {
  if (remainingBudget.A <= 0 && remainingBudget.B <= 0 && remainingBudget.C <= 0) {
    return false;
  }
  const pickedSet = new Set(selectedPicks.map((p) => `${p.code}:${p.level}`));

  for (const card of cardsOnTable) {
    const owned = ownedMutations.find(
      (m) => m.cardCode === card.cardCode && m.name === card.name,
    );
    const ownedLevels = new Set(getAcquiredMutationLevels(owned));
    const levels = card.levels ?? [];
    for (let i = 0; i < levels.length; i++) {
      const levelNum = i + 1;
      if (ownedLevels.has(levelNum) || pickedSet.has(`${card.cardCode}:${levelNum}`)) {
        continue;
      }
      const ability = levels[i];
      if (assimilationLevel < ability.minimum) continue;
      if (remainingSymbols(remainingBudget, ability.cost) !== null) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Applies all selected Symbiosis picks atomically to the sheet data.
 */
export function applySymbiosisCommit(
  sheet: AssimilacaoSheetData,
  initialBudget: SymbolBudget,
  picks: SymbiosisPick[],
  options?: { saveRemainingForRest?: boolean; useClarity?: boolean },
): AssimilacaoSheetData {
  let nextMutations = [...sheet.mutations];

  for (const pick of picks) {
    const card = mutationByCode.get(pick.code);
    const ability = card?.levels?.[pick.level - 1];
    if (!card || !ability) continue;

    const existingIdx = nextMutations.findIndex(
      (m) => m.cardCode === card.cardCode && m.name === card.name,
    );
    const existing = existingIdx >= 0 ? nextMutations[existingIdx] : undefined;
    const ownedLevels = getAcquiredMutationLevels(existing);
    if (ownedLevels.includes(pick.level)) continue;

    const acquiredLevels = [...ownedLevels, pick.level].sort(
      (a, b) => a - b,
    );
    const updated: AssimilacaoMutationItem = {
      ...existing,
      id: existing?.id ?? card.id,
      name: card.name,
      cardCode: card.cardCode,
      category: card.category,
      description: card.description,
      acquiredLevels,
      rank: Math.max(...acquiredLevels),
      pressures:
        (existing?.pressures ?? 0) +
        (card.category === "inoportuna" ? ability.cost.length : 0),
    };
    if (existingIdx >= 0) {
      nextMutations = nextMutations.map((m, idx) => (idx === existingIdx ? updated : m));
    } else {
      nextMutations.push(updated);
    }
  }

  const { budget: remaining } = computeWalletAfterPicks(initialBudget, picks);
  let nextPurposes = sheet.purposes;
  if (options?.useClarity) {
    let marked = false;
    nextPurposes = sheet.purposes.map((p) => {
      if (!marked && p.state === "ativo") {
        marked = true;
        return { ...p, state: "clareza" as const };
      }
      return p;
    });
  }

  const pendingDraws = options?.saveRemainingForRest
    ? {
        evolutiva: (sheet.pendingAssimilationDraws?.evolutiva ?? 0) + remaining.A,
        adaptativa: (sheet.pendingAssimilationDraws?.adaptativa ?? 0) + remaining.B,
        inoportuna: (sheet.pendingAssimilationDraws?.inoportuna ?? 0) + remaining.C,
        singular: sheet.pendingAssimilationDraws?.singular ?? 0,
      }
    : { evolutiva: 0, adaptativa: 0, inoportuna: 0, singular: 0 };

  return {
    ...sheet,
    mutations: nextMutations,
    purposes: nextPurposes,
    pendingAssimilationDraws: pendingDraws,
    mutationBudget: { A: 0, B: 0, C: 0 },
    mutationHand: [],
    passedMutationCards: [],
    lostToAssimilation:
      sheet.lostToAssimilation || getAccumulatedMutationPressures(nextMutations) >= 10,
  };
}
