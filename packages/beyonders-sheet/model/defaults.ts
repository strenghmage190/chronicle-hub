import { initialAgentData } from '../constants';

export function createBeyondersAgent(name: string, player: string) {
  const vitality = 5 + initialAgentData.attributes.vigor;
  return {
    ...initialAgentData,
    attributes: { ...initialAgentData.attributes, espiritualidade: 0 },
    character: {
      ...initialAgentData.character, name, player, isMundane: true,
      vitality, maxVitality: vitality, sanity: 10, maxSanity: 10, humanity: 10, divinity: 0,
      willpower: 10, maxWillpower: 10, whisperPoints: 0,
    },
  };
}
