import { describe, expect, it } from 'vitest';
import { potionDigestion, potionTransition } from '../../../packages/beyonders-sheet/lib/potionRitual';
import { createBeyondersAgent } from '../../../packages/beyonders-sheet/model';

import { BASE_PATHWAYS } from '../../../packages/beyonders-sheet/data/pathwayChoices';

const tolo = 'CAMINHO DO TOLO';
const human = createBeyondersAgent('Helena', 'Mesa');
describe('Ritual da Poção', () => {
  it.each(BASE_PATHWAYS)('oferece as poções do catálogo de %s', pathway => {
    let agent = { ...human };
    for (let sequence = 9; sequence >= 1; sequence--) {
      const result = potionTransition(agent, pathway);
      expect(result?.sequence).toBe(sequence);
      agent = { ...agent, ...result!.patch };
    }
  });
  it('desperta com os recursos do Vidente e suas partículas', () => {
    const result = potionTransition(human, tolo)!;
    expect(result.patch.character).toMatchObject({ sequence: 9, humanity: 9, divinity: 1,
      isMundane: false, maxSpirituality: 25, vitality: 8, paDisponivel: 0 });
    expect(result.patch.learnedParticles.length).toBeGreaterThan(0);
    expect(result.patch.habilidadesBeyonder).toContainEqual(expect.objectContaining({ name: 'Vidente' }));
    expect(human.character).toMatchObject({ isMundane: true });
  });
  it('permite avançar a 65%, conserva poderes e reinicia a digestão', () => {
    const { patch } = potionTransition(human, tolo)!;
    const ch = { ...patch.character, paDisponivel: 70, paTotalGasto: 8 };
    const result = potionTransition({ ...patch, character: ch }, tolo)!;
    expect(result.digestion).toEqual({ percentage: 65, atRisk: true });
    expect(result.patch.character).toMatchObject({ sequence: 8, maxVitality: 11, maxSpirituality: 31, humanity: 8, divinity: 2 });
    expect(potionDigestion(result.patch.character).percentage).toBe(0);
    expect(result.patch.habilidadesBeyonder.map(a => a.name)).toEqual(['Vidente', 'Palhaço']);
    expect(potionDigestion({ ...ch, paTotalGasto: 50 }).atRisk).toBe(false);
    expect(potionTransition({ ...patch, character: { ...ch, sequence: 1 } }, tolo)).toBeNull();
  });
});
