import PATHWAYS_DATA from '../data/pathways';
import { getPathwayDomainVocabulary } from '../data/pathway-domain-vocabulary';
import { computeDerivedFromPrimary } from '../utils/calculations';
import { paRequirementsBySequence } from '../constants';
import { getDigestaoPercentage, getSequenceReward } from './advancementLogic';
import type { SequenceNumber } from '../types/advancement';
import type { AgentData } from '../types';

type Sheet = Record<string, any>;

export function potionDigestion(ch: Sheet) {
  const points = Math.max(0, (ch.paDisponivel ?? ch.pa ?? 0) + (ch.paTotalGasto ?? 0));
  const percentage = getDigestaoPercentage(points, paRequirementsBySequence[ch.sequence ?? 9]);
  return { percentage, atRisk: percentage < 100 };
}

export function potionTransition(agent: Sheet, pathway: string, allocated = agent.attributes ?? {}) {
  const ch = agent.character;
  const currentPath = ch.pathways?.primary || (Array.isArray(ch.pathway) ? ch.pathway[0] : ch.pathway);
  const awakening = Boolean(ch.isMundane && !currentPath);
  const sequence = awakening ? 9 : (ch.sequence ?? 9) - 1;
  const path = PATHWAYS_DATA[pathway];
  const powers = path?.poderesInatos?.filter(power => parseInt(power.seq, 10) === sequence) ?? [];
  if ((!awakening && currentPath !== pathway) || !powers.length) return null;
  const reward = sequence >= 1 && sequence <= 9 ? getSequenceReward(sequence as SequenceNumber) : undefined;
  const attributes = { ...allocated, espiritualidade: Math.max(allocated.espiritualidade ?? 0, reward?.spiritualityValue ?? 1) };
  const divinity = awakening ? 1 : Math.min(10, (ch.divinity ?? (10 - (ch.sequence ?? 9))) + 1);
  const stats = computeDerivedFromPrimary({ ...agent, attributes, character: { ...ch, sequence } } as AgentData, path);
  const maxVitality = ch.customMaxVitality ?? stats.maxVitality;
  const maxSpirituality = ch.customMaxSpirituality ?? stats.maxSpirituality;
  const previous = computeDerivedFromPrimary({ ...agent, character: ch } as AgentData, path);
  function advancePool(current: number | undefined, previousMax: number, nextMax: number) {
    if (awakening) return nextMax;
    return Math.max(0, Math.min(nextMax, (current ?? previousMax) + nextMax - previousMax));
  }
  const character = { ...ch, pathway, pathways: { ...ch.pathways, primary: pathway }, sequence, isMundane: false,
    humanity: 10 - divinity, divinity, maxVitality, maxSpirituality, maxSanity: stats.maxSanity,
    sanity: Math.min(ch.sanity ?? stats.maxSanity, stats.maxSanity),
    vitality: advancePool(ch.vitality, ch.customMaxVitality ?? previous.maxVitality, maxVitality),
    spirituality: advancePool(ch.spirituality, ch.customMaxSpirituality ?? previous.maxSpirituality, maxSpirituality),
    digestion: { current: 0, sequence, target: paRequirementsBySequence[sequence] },
    paDisponivel: 0, paTotalGasto: 0, pa: 0 };
  const particles = getPathwayDomainVocabulary(pathway).filter(p => p.sequence === sequence);
  const learnedParticles = [...(agent.learnedParticles ?? [])];
  let particleId = Math.ceil(Math.max(0, ...learnedParticles.map(p => Number(p.id) || 0)));
  for (const p of particles) {
    if (!learnedParticles.some(item => item.name === p.name && item.isDomain))
      learnedParticles.push({ id: ++particleId, name: p.name, palavra: p.translation, type: p.type,
        description: p.translation, acquisitionMethod: 'innate', isDomain: true });
  }
  const habilidadesBeyonder = [...(agent.habilidadesBeyonder ?? [])];
  let abilityId = Math.ceil(Math.max(0, ...habilidadesBeyonder.map(a => Number(a.id) || 0)));
  for (const power of powers) {
    if (!habilidadesBeyonder.some(a => a.name === power.nome && (!a.pathway || a.pathway === pathway)))
      habilidadesBeyonder.push({ id: ++abilityId, name: power.nome, sequence, seqName: String(sequence), pathway,
        acquisitionMethod: 'free', isInnate: true, description: [power.desc, power.bonus, power.burden].filter(Boolean).join('\n\n') });
  }
  const digestion = potionDigestion(ch);
  const label = (awakening ? 'Despertou na' : 'Ascendeu à') + ' Sequência ' + sequence + ' — ' + powers[0].nome;
  return { awakening, sequence, powers, particles, digestion, label,
    patch: { attributes, character, habilidadesBeyonder, learnedParticles } };
}
