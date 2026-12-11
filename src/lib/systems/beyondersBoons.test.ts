import { describe, expect, it } from 'vitest';
import { BOON_BOOKS } from '../../../packages/beyonders-sheet/data/pathways/boons';
import PATHWAYS_DATA from '../../../packages/beyonders-sheet/data/pathways';
import { getBoonResourceLimit } from '../../../packages/beyonders-sheet/lib/boonRules';
import { isBoonPathway, pathwayPowerRequirementsMet } from '../../../packages/beyonders-sheet/lib/pathwayRules';
import { getPathwayPowerSource } from '../../../packages/beyonders-sheet/lib/pathwayPowerSource';
import { ALL_PATHS } from '../../../packages/beyonders-sheet/styles/css/skiltreepa/skillTreeRegistry';

describe('Bênçãos do Patriarca e Devorador pelos PDFs', () => {
  it.each([['patriarca', 71], ['devorador', 65]] as const)(
    'usa cada poder publicado de %s, preserva os IDs e libera nove níveis de inatos',
    (id, count) => {
      const path = ALL_PATHS.find(entry => entry.id === id)!;
      const book = BOON_BOOKS[id]!;
      expect(isBoonPathway(path.label)).toBe(true);
      expect(book.powers).toHaveLength(count);
      expect(path.sequences.map(sequence => sequence.seqNum)).toEqual([9, 8, 7, 6, 5, 4, 3, 2, 1]);
      const powers = [...path.sequences.flatMap(sequence => sequence.nodes), ...path.keystones];
      const byId = new Map(powers.map(power => [power.id, power]));
      expect(byId.size).toBe(count + 9);
      for (const power of book.powers) {
        const entry = byId.get(power.id)!;
        expect(entry, power.id).toMatchObject({ label: power.label, description: power.description, cost: power.cost });
        expect(getPathwayPowerSource(entry)).toBe(`${book.title} · p. ${power.page}`);
        expect(entry.cost).toBe({ base: 15, support: 10, keystone: 20 }[power.tier]);
        for (const id of [...entry.requires, ...('requiresAny' in entry ? entry.requiresAny?.flat() ?? [] : [])]) {
          expect(byId.has(id), `${power.id} → ${id}`).toBe(true);
        }
      }
      const sheet = PATHWAYS_DATA[path.label.toUpperCase()];
      for (const sequence of path.sequences) {
        const [core] = sequence.nodes;
        const innate = sheet.poderesInatos?.find(record => Number(record.seq) === sequence.seqNum);
        if (!innate) throw new Error(`Poder inato ausente em ${path.label}, sequência ${sequence.seqNum}`);
        expect(core.book).toMatchObject({ title: book.title, sequence: sequence.seqNum });
        expect(core.label).toBe(innate.nome);
        expect(core.description).toContain(innate.burden);
        if (sequence.seqNum <= 6) expect(sequence.nodes).toHaveLength(1);
      }
    },
  );

  it('exige uma evolução no Monopólio e as Angulares anteriores nas sinergias do Ator', () => {
    const path = ALL_PATHS.find(entry => entry.id === 'patriarca')!;
    const byId = new Map(path.keystones.map(keystone => [keystone.id, keystone]));
    const monopoly = byId.get('kpat-key3')!;
    const allows = (owned: string[]) => pathwayPowerRequirementsMet(monopoly, id => owned.includes(id));
    expect(allows(['pat9-r1-1', 'pat9-r2-1'])).toBe(false);
    expect(allows(['pat9-r1-1', 'pat9-r2-2b'])).toBe(true);
    expect(allows(['pat9-r2-2b'])).toBe(false);
    expect(byId.get('kpat-key8')?.requires).toEqual(['pat7-r1-1', 'kpat-key3']);
    expect(byId.get('kpat-key11')?.requires).toEqual(['pat7-r3-1', 'kpat-key5']);
  });

  it('calcula Murmúrios e slots com a Sequência da Bênção e os bônus adquiridos', () => {
    expect(getBoonResourceLimit('Patriarca', { manipulacao: 3, inteligencia: 2 }, {})).toBe(5);
    expect(getBoonResourceLimit('Patriarca', { manipulacao: 3, inteligencia: 2 }, { skillTreeUnlocked: ['kpat-key1'] })).toBe(7);
    const maxFosso = (boonSequence: number) => getBoonResourceLimit('Devorador', { vigor: 3 }, { boonSequence });
    expect([9, 8, 7, 6, 5, 4, 3, 2, 1].map(maxFosso)).toEqual([4, 4, 5, 5, 6, 6, 8, 8, 8]);
  });
});
