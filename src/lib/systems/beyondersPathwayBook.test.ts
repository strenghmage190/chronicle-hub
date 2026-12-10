import { describe, expect, it } from 'vitest';
import PATHWAYS_DATA from '../../../packages/beyonders-sheet/data/pathways';
import { BOOK_PATHS } from '../../../packages/beyonders-sheet/data/pathways/book-ii';
import { getPathwayNodeCost, canClaimFreePathwayNode } from '../../../packages/beyonders-sheet/lib/pathwayRules';
import { ALL_PATHS, getPathwayBaseNodes } from '../../../packages/beyonders-sheet/styles/css/skiltreepa/skillTreeRegistry';

const bookPaths = ALL_PATHS.filter(path => BOOK_PATHS[path.id]);

describe('Poderes do Livro II', () => {
  it('cobre os 22 Caminhos e mantém as Bênçãos fora do catálogo do Livro II', () => {
    expect(bookPaths).toHaveLength(22);
    expect(ALL_PATHS.filter(path => !BOOK_PATHS[path.id]).map(path => path.id).sort())
      .toEqual(['devorador', 'patriarca']);
  });

  it.each(bookPaths.map(path => [path.id, path] as const))('resolve cada poder e suas ligações em %s', (_, path) => {
    const book = BOOK_PATHS[path.id]!;
    expect(path.sequences.map(sequence => sequence.seqNum).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(Object.keys(book.innates)).toHaveLength(9);
    expect(book.mythic.poderes.length).toBeGreaterThanOrEqual(3);

    const powers = [...path.sequences.flatMap(sequence => sequence.nodes), ...path.keystones];
    const byId = new Map(powers.map(power => [power.id, power]));
    expect(byId.size).toBe(powers.length);

    for (const sequence of path.sequences) {
      const core = sequence.nodes.find(node => node.tier === 'core')!;
      expect(core.book).toMatchObject({ sequence: sequence.seqNum });
      expect(sequence.nodes.some(node => node.tier === 'base' && !node.legacyOnly)).toBe(true);
    }

    for (const record of book.powers) {
      const power = byId.get(record.id)!;
      expect(power.label, record.id).toBe(record.label);
      expect(power.legacyOnly).toBeUndefined();
      expect(power.book).toMatchObject({ page: record.page, sequence: record.sequence });
      expect(record.page).toBeGreaterThan(25);
      expect(record.description.length).toBeGreaterThan(10);
      expect(power.description).toBe(record.description);
      expect(power.cost).toBe(getPathwayNodeCost(record.sequence, record.tier));
      if (record.tier === 'support') {
        const parent = byId.get(power.requires[0]);
        expect(parent?.book?.sequence).toBe(record.sequence);
        expect(parent).toMatchObject({ tier: 'base' });
      }
      for (const required of power.requires) {
        expect(byId.has(required), `${power.id} → ${required}`).toBe(true);
      }
    }
  });

  it('atualiza o Tolo pelos IDs salvos com teste, condição, alcance e manutenção do Livro II', () => {
    const rank = bookPaths.find(path => path.id === 'fool')!.sequences.find(sequence => sequence.seqNum === 9)!;
    const vision = rank.nodes.find(node => node.id === 'fool_9_b3')!;
    const aura = rank.nodes.find(node => node.id === 'fool_9_s5')!;
    expect(vision.book).toMatchObject({ peCost: 1, page: 38 });
    expect(vision.description).toMatch(/1 PE por rodada \(sustentado\).*raio de 15 metros/s);
    expect(aura.requires).toEqual([vision.id]);
    expect(aura.description).toMatch(/Enquanto a Visão estiver ativa.*Inteligência \+ Psicologia/s);
    expect(PATHWAYS_DATA['CAMINHO DO TOLO'].poderesInatos?.find(power => Number(power.seq) === 9)?.desc)
      .toContain('Vontade (DT 1)');
    expect(PATHWAYS_DATA['CAMINHO DO TOLO'].formaMitica?.poderes.map(power => power.nome))
      .toContain('Adulterar Memória - Seq. 3');
  });

  it('preserva os identificadores legados ao vedar novas compras de nodos sem correspondência', () => {
    const path = bookPaths.find(entry => entry.id === 'paragon')!;
    const sequence = path.sequences.find(entry => entry.nodes.some(node => node.legacyOnly && node.tier === 'base'))!;
    const oldNode = sequence.nodes.find(node => node.legacyOnly && node.tier === 'base')!;
    expect(oldNode.legacyCost).toBeDefined();
    expect(getPathwayBaseNodes(path.id, sequence.seqNum)).not.toContainEqual(oldNode);
    expect(canClaimFreePathwayNode(oldNode, sequence, sequence.seqNum, new Set(), new Set(oldNode.requires))).toBe(false);
  });
});
