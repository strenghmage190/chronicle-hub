import { rollBeyondersRemorse } from '../../../packages/beyonders-sheet/lib/remorse';
import { describe, expect, it } from 'vitest';
import { BEYONDERS_STARTING_SKILLS, getAwakeningAttributeAllocation } from '../../../packages/beyonders-sheet/lib/creationRules';
import { BASE_PATHWAYS, canonicalPathwayName } from '../../../packages/beyonders-sheet/data/pathwayChoices';
import PATHWAYS_DATA from '../../../packages/beyonders-sheet/data/pathways';
import { getPathwayBaseNodes } from '../../../packages/beyonders-sheet/styles/css/skiltreepa/skillTreeRegistry';
import { canClaimFreePathwayNode, getPathwayNodeCost } from '../../../packages/beyonders-sheet/lib/pathwayRules';
import { getBeyondersPathwayResources, getBeyondersSoulResources } from '../../../packages/beyonders-sheet/utils/calculations';
import { createBeyondersAgent } from '../../../packages/beyonders-sheet/model';
import { potionTransition } from '../../../packages/beyonders-sheet/lib/potionRitual';

describe('Beyonders pelos livros', () => {
  it('separa os orçamentos mundanos e permite distribuir os quatro pontos do Despertar livremente', () => {
    expect(BEYONDERS_STARTING_SKILLS.mundane.budgets).toEqual([10, 7, 3]);
    expect(BEYONDERS_STARTING_SKILLS.awakened.budgets).toEqual([13, 9, 5]);
    const group = (priorityPoints: number, ...ratings: number[]) => ({ priorityPoints, ratings });
    expect(getAwakeningAttributeAllocation([group(4, 5, 5, 1), group(3, 3, 2, 1), group(2, 3, 1, 1)]))
      .toEqual({ remaining: 0, hasMundaneBase: true });
    expect(getAwakeningAttributeAllocation([group(4, 5, 1, 1), group(3, 3, 2, 1), group(2, 3, 1, 1)]).hasMundaneBase).toBe(false);
  });

  it('reproduz os 31 PV do Justiceiro do livro-base', () => {
    expect(getBeyondersPathwayResources(PATHWAYS_DATA['CAMINHO DO JUSTICEIRO'], 3, 2, 6))
      .toEqual({ maxVitality: 31, maxSpirituality: 32 });
  });

  it('separa as reservas da Balança da Alma e preserva gastos', () => {
    expect(getBeyondersSoulResources({ isMundane: true, whisperPoints: 1 })).toEqual({
      humanity: 10, divinity: 0, whisperPoints: 0, willpower: { current: 10, max: 10 },
    });
    expect(getBeyondersSoulResources({ humanity: 7, divinity: 4, willpower: 0 }).willpower.current).toBe(0);
  });

  it('conta todos os d10 da Humanidade no Remorso', () => {
    const rolls = [0.62, 0.62, 0.82];
    expect(rollBeyondersRemorse(3, () => rolls.shift()!)).toMatchObject({ successes: 5, corruption: 1 });
    expect(rollBeyondersRemorse(0).dice).toEqual([]);
  });

  it.each(BASE_PATHWAYS)('tem atributos-chave e um nodo Base elegível na Sequência 9 para %s', pathway => {
    expect(PATHWAYS_DATA[pathway].keyAttributes).toBeTruthy();
    expect(getPathwayBaseNodes(pathway, 9).length).toBeGreaterThan(0);
  });

  it('preserva o alias de Caçador, grava a habilidade gratuita e aplica os custos do Livro II', () => {
    const pathway = canonicalPathwayName('CAMINHO DO CAÇADOR');
    expect(pathway).toBe('CAMINHO DO PADRE VERMELHO');
    const [node, second] = getPathwayBaseNodes(pathway, 9);
    const { patch } = potionTransition(createBeyondersAgent('Marta', 'Mesa'), pathway, undefined, node.id)!;
    expect(patch.character.skillTreeFreeUnlockedIds).toEqual([node.id]);
    const sequence = { id: 'test', label: 'Caçador', seqNum: 9, focus: '', cx: 0, cy: 0, nodes: [node, second] };
    const requirements = new Set(second.requires);
    expect(canClaimFreePathwayNode(second, sequence, 9, new Set(), requirements)).toBe(true);
    expect(canClaimFreePathwayNode(second, sequence, 9, new Set([node.id]), new Set([...requirements, node.id]))).toBe(false);
    expect(canClaimFreePathwayNode(second, sequence, 10, new Set(), requirements)).toBe(false);
    expect([getPathwayNodeCost(9, 'base'), getPathwayNodeCost(5, 'support'), getPathwayNodeCost(1, 'keystone')])
      .toEqual([15, 20, 65]);
  });
});
