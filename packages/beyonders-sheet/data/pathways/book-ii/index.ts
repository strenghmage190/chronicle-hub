import type { FormaMitica } from '../../../types';
import path0 from './fool.json';
import path1 from './door.json';
import path2 from './error.json';
import path3 from './visionary.json';
import path4 from './sun.json';
import path5 from './tyrant.json';
import path6 from './white-tower.json';
import path7 from './hanged.json';
import path8 from './darkness.json';
import path9 from './morte.json';
import path10 from './gigante.json';
import path11 from './demonio.json';
import path12 from './padre-vermelho.json';
import path13 from './eremita.json';
import path14 from './paragon.json';
import path15 from './mae.json';
import path16 from './lua.json';
import path17 from './abismo.json';
import path18 from './acorrentado.json';
import path19 from './justiceiro.json';
import path20 from './black-emperor.json';
import path21 from './roda-da-fortuna.json';

export interface BookPower {
  id: string;
  label: string;
  tier: 'base' | 'support' | 'keystone';
  sequence: number;
  page: number;
  description: string;
  peCost?: number;
  parent?: string;
  requires?: string[];
  tablePrerequisite?: boolean;
  legacyIds?: string[];
}

interface BookPath {
  innates: Record<string, [label: string, page: number, description: string]>;
  powers: BookPower[];
  mythic: FormaMitica & { page: number };
}

// JSON records are checked exhaustively in beyondersPathwayBook.test.ts.
export const BOOK_PATHS = {
  'fool': path0,
  'door': path1,
  'error': path2,
  'visionary': path3,
  'sun': path4,
  'tyrant': path5,
  'white-tower': path6,
  'hanged': path7,
  'darkness': path8,
  'morte': path9,
  'gigante': path10,
  'demonio': path11,
  'padre-vermelho': path12,
  'eremita': path13,
  'paragon': path14,
  'mae': path15,
  'lua': path16,
  'abismo': path17,
  'acorrentado': path18,
  'justiceiro': path19,
  'black-emperor': path20,
  'roda-da-fortuna': path21,
} as unknown as Record<string, BookPath | undefined>;

const powerIdsByLegacyId = new Map<string, string>();
const legacyIdsByPowerId = new Map<string, string[]>();
for (const path of Object.values(BOOK_PATHS)) {
  for (const power of path?.powers ?? []) {
    if (!power.legacyIds?.length) continue;
    legacyIdsByPowerId.set(power.id, power.legacyIds);
    for (const legacyId of power.legacyIds) {
      powerIdsByLegacyId.set(legacyId, power.id);
    }
  }
}

export function resolveBookPowerId(id: string): string {
  return powerIdsByLegacyId.get(id) ?? id;
}

export function resolveBookPowerIds(ids: Iterable<string>): Set<string> {
  return new Set(Array.from(ids, resolveBookPowerId));
}

export function getBookPowerReceipt(id: string, paidCosts?: Readonly<Record<string, number>>): number | undefined {
  if (!paidCosts) return undefined;
  const receipt = paidCosts[id];
  if (receipt != null) return receipt;
  return legacyIdsByPowerId.get(id)?.map(legacyId => paidCosts[legacyId]).find(cost => cost != null);
}

/** Keep the ID already stored for an owned power while applying a change to the canonical set. */
export function preserveOwnedBookPowerIds(next: Iterable<string>, previous: Iterable<string>): string[] {
  const existing = new Map<string, string>();
  for (const id of previous) {
    const canonicalId = resolveBookPowerId(id);
    if (id === canonicalId || !existing.has(canonicalId)) existing.set(canonicalId, id);
  }
  return Array.from(resolveBookPowerIds(next), id => existing.get(id) ?? id);
}
