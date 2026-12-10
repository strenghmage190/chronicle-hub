import { normalizePathToken } from './pathwayRules';
import type { Character } from '../types';

export function getBoonResourceLimit(
    pathway: string,
    attributes: { vigor?: number; inteligencia?: number; manipulacao?: number },
    character: Pick<Character, 'boonSequence' | 'skillTreeUnlocked'>,
): number | undefined {
    const id = normalizePathToken(pathway);
    if (id === 'patriarca') {
        const cofre = character.skillTreeUnlocked?.includes('kpat-key1') ? 2 : 0;
        return (attributes.manipulacao ?? 0) + (attributes.inteligencia ?? 0) + cofre;
    }
    if (id === 'devorador') {
        const sequence = character.boonSequence ?? 9;
        // The Fosso combines Santo/Anjo with Rei in the final tier of Devorador.pdf.
        const factor = sequence >= 8 ? 1 : sequence >= 6 ? 2 : sequence >= 4 ? 3 : 5;
        return (attributes.vigor ?? 0) + factor;
    }
    return undefined;
}

export const BOON_CONTRACT_RULES = [
    'Tributo significativo concede 5 a 10 PH. Parasitagem bem-sucedida concede 2 a 3 PH ao fim da sessão. Atuar voluntariamente como o patrono impõe 1 Mácula.',
    'Barganha do Desespero permite usar um Nodo Base ou Satélite ainda não adquirido durante o turno. A barganha custa 1 Humanidade e soma 1 Divindade permanentemente.',
    'Ascenda quando o patrono conceder a próxima Sequência após o rito, o sacrifício ou a agenda. Cada Sequência libera seu inato.',
    'O Mestre registra Atenção em segredo. Barganha, crítico com poder de Sequência 5 ou superior e tributo massivo somam +1. Em 10, o patrono visita o personagem e exige Vontade DT 3. Uma revogação corta o acesso à Árvore e zera PE, preservando as mutações.',
] as const;
