import { getPathwayNodeCost } from '../../../lib/pathwayRules';
import { BOOK_PATHS, resolveBookPowerId, type BookPower } from '../../../data/pathways/book-ii';
import type { BookPowerSource, Keystone, Path, SkillNode } from './skillTreeData';

function bookSource(power: BookPower, oldPowers: ReadonlyMap<string, SkillNode | Keystone>): BookPowerSource {
  const legacyCosts = power.legacyIds?.length
    ? Object.fromEntries(power.legacyIds.flatMap(id => {
      const oldPower = oldPowers.get(id);
      return oldPower ? [[id, oldPower.cost]] : [];
    }))
    : undefined;
  return {
    page: power.page,
    sequence: power.sequence,
    peCost: power.peCost,
    tablePrerequisite: power.tablePrerequisite,
    legacyCosts,
  };
}

export function applyBookPath(path: Path): Path {
  const book = BOOK_PATHS[path.id];
  if (!book) return path;

  const recorded = new Set(book.powers.flatMap(power => [power.id, ...(power.legacyIds ?? [])]));
  const oldNodes = new Map(path.sequences.flatMap(sequence =>
    sequence?.nodes.filter(Boolean).map(node => [node.id, node] as const) ?? [],
  ));
  const oldKeystones = new Map(path.keystones.map(node => [node.id, node]));

  const sequences = path.sequences.filter(Boolean).map(sequence => {
    const rank = sequence.seqNum;
    const innate = book.innates[rank];
    const previousCore = sequence.nodes.find(node => node.tier === 'core');
    const coreId = previousCore?.id ?? `core-seq-${rank}`;
    const core: SkillNode = {
      id: coreId,
      tier: 'core',
      cost: 0,
      label: innate?.[0] ?? previousCore?.label ?? 'Poder Inato',
      description: innate?.[2] ?? previousCore?.description ?? '',
      requires: [],
      dx: 0,
      dy: 0,
      book: innate ? { page: innate[1], sequence: rank } : undefined,
    };

    const nodes: SkillNode[] = [core];
    for (const power of book.powers) {
      if (power.sequence !== rank || power.tier === 'keystone') continue;
      const previous = oldNodes.get(power.id) ?? oldNodes.get(power.legacyIds?.[0] ?? "");
      nodes.push({
        id: power.id,
        label: power.label,
        tier: power.tier,
        description: power.description,
        cost: getPathwayNodeCost(power.sequence, power.tier),
        legacyCost: previous?.cost,
        dx: previous?.dx ?? 0,
        dy: previous?.dy ?? 0,
        branchId: previous?.branchId,
        requires: [power.parent ?? coreId],
        book: bookSource(power, oldNodes),
      });
    }

    // Keep historical IDs available for sheets and refunds.
    nodes.push(...sequence.nodes
      .filter(node => node.tier !== 'core' && !recorded.has(node.id))
      .map(node => ({ ...node, legacyOnly: true, requires: [...new Set(node.requires.map(resolveBookPowerId))] })));
    return { ...sequence, nodes };
  });

  const availableNodes = new Set(sequences.flatMap(sequence =>
    sequence.nodes.filter(node => !node.legacyOnly).map(node => node.id),
  ));
  const keystones: Keystone[] = book.powers.filter(power => power.tier === 'keystone').map(power => {
    const previous = oldKeystones.get(power.id) ?? oldKeystones.get(power.legacyIds?.[0] ?? "");
    const originalLinks = previous?.requires.map(resolveBookPowerId).filter(id => availableNodes.has(id)) ?? [];
    return {
      id: power.id,
      label: power.label,
      description: power.description,
      cost: getPathwayNodeCost(power.sequence, 'keystone'),
      legacyCost: previous?.cost,
      requires: power.requires ?? originalLinks,
      book: bookSource(power, oldKeystones),
    };
  });
  keystones.push(...path.keystones.filter(node => !recorded.has(node.id))
    .map(node => ({ ...node, legacyOnly: true, requires: [...new Set(node.requires.map(resolveBookPowerId))] })));
  return { ...path, sequences, keystones };
}
