import { BOON_BOOKS, getBoonInnates } from '../../../data/pathways/boons';
import { SEQ_X, SEQ_CY } from './skillTreeConstants';
import type { BookPowerSource, Path, Sequence } from './skillTreeData';

export function applyBoonBook(path: Path): Path {
  const id = path.id;
  if (id !== 'devorador' && id !== 'patriarca') return path;
  const book = BOON_BOOKS[id]!;
  const powers = new Map(book.powers.map(power => [power.id, power]));
  const source = (page: number, sequence: number): BookPowerSource => ({ page, sequence, title: book.title });

  const sequences = getBoonInnates(id).map((innate): Sequence => {
    const rank = Number(innate.seq);
    const old = path.sequences.find(sequence => sequence.seqNum === rank);
    const core = old?.nodes.find(node => node.tier === 'core');
    return {
      id: old?.id ?? `s${rank}-${id}`,
      seqNum: rank,
      label: innate.nome,
      focus: old?.focus ?? '',
      cx: SEQ_X[9 - rank],
      cy: SEQ_CY[9 - rank],
      nodes: [
        {
          id: core?.id ?? `${id}-inato-${rank}`,
          label: innate.nome,
          description: [innate.bonus, innate.burden].filter(Boolean).join('\n\n'),
          tier: 'core', cost: 0, requires: [], dx: 0, dy: 0,
          book: source(innate.bookPage!, rank),
        },
        ...(old?.nodes.filter(node => node.tier !== 'core').map(node => {
          const rule = powers.get(node.id)!;
          return {
            ...node,
            label: rule.label, description: rule.description, cost: rule.cost, legacyCost: node.cost,
            requires: rule.parent ? [rule.parent] : node.requires,
            book: source(rule.page, rank),
          };
        }) ?? []),
      ],
    };
  });

  return {
    ...path,
    sequences,
    keystones: path.keystones.map(keystone => {
      const rule = powers.get(keystone.id)!;
      return {
        ...keystone,
        label: rule.label, description: rule.description, cost: rule.cost, legacyCost: keystone.cost,
        requires: rule.requires ?? keystone.requires, requiresAny: rule.requiresAny,
        book: source(rule.page, rule.sequence),
      };
    }),
  };
}
