import type { Sequence, SkillNode } from '../styles/css/skiltreepa/skillTreeData';

const pathwayCosts = {
    9: { base: 15, support: 10, keystone: 20 },
    5: { base: 30, support: 20, keystone: 40 },
    1: { base: 50, support: 35, keystone: 65 },
} as const;

export function getPathwayNodeCost(sequence: number, tier: keyof typeof pathwayCosts[9]) {
    return pathwayCosts[sequence === 1 ? 1 : sequence <= 5 ? 5 : 9][tier];
}

export function hasFreePathwayNode(
    sequence: Sequence,
    availableSequence: number,
    freeNodes: ReadonlySet<string>,
    unlocked: ReadonlySet<string>,
) {
    return sequence.seqNum >= availableSequence
        && sequence.nodes.some(node => node.tier === 'base' && !node.legacyOnly && !unlocked.has(node.id))
        && !sequence.nodes.some(node => node.tier === 'base' && freeNodes.has(node.id) && unlocked.has(node.id));
}

export function canClaimFreePathwayNode(
    node: SkillNode,
    sequence: Sequence,
    availableSequence: number,
    freeNodes: ReadonlySet<string>,
    unlocked: ReadonlySet<string>,
) {
    return node.tier === 'base' && !node.legacyOnly && !unlocked.has(node.id)
        && sequence.nodes.some(candidate => candidate.id === node.id)
        && node.requires.every(id => unlocked.has(id))
        && hasFreePathwayNode(sequence, availableSequence, freeNodes, unlocked);
}

// A gratuidade altera apenas a compra. Reembolsos usam o recibo da ficha.
export function pathwayPurchaseCost(
    node: SkillNode,
    sequence: Sequence,
    availableSequence: number,
    freeNodes: ReadonlySet<string>,
    unlocked: ReadonlySet<string>,
) {
    if (canClaimFreePathwayNode(node, sequence, availableSequence, freeNodes, unlocked)) return 0;
    return node.tier === 'base' || node.tier === 'support'
        ? getPathwayNodeCost(sequence.seqNum, node.tier)
        : node.cost;
}

export function normalizePathToken(token: string) {
  if (!token) return '';

  let s = String(token).toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, "")
    .trim();

  s = s.replace(/^(caminho\s+)?(d[oa]s?\s+)?(de\s+)?/, '');
  s = s.replace(/^(o\s+|a\s+|os\s+|as\s+)/, '');
  s = s.replace(/[_\s]+/g, '-');

  if (s.includes("cacador") || s.includes("padre-vermelho")) return "padre-vermelho";
  if (s.includes("tolo") || s.includes("vidente")) return "fool";
  if (s.includes("visionario") || s.includes("espectador")) return "visionary";
  if (s.includes("porta") || s.includes("aprendiz")) return "porta";
  if (s.includes("erro") || s.includes("saqueador")) return "erro";
  if (s.includes("sol") || s.includes("bardo")) return "sol";
  if (s.includes("eternal-darkness") || s.includes("river-of-eternal-darkness")) return "eternal-darkness";
  if (s.includes("trevas") || s.includes("insone") || s.includes("darkness") || s.includes("noite")) return "darkness";
  if (s.includes("tirano") || s.includes("tyrant") || s.includes("marinheiro")) return "tyrant";
  if (s.includes("enforcado") || s.includes("hanged") || s.includes("ouvinte")) return "hanged";
  if (s.includes("morte") || s.includes("death")) return "morte";

  if (s.includes("espreitador") || s.includes("misterios") || s.includes("bruxo") || s.includes("arcanista") || s.includes("eremita")) return "eremita";
  if (s.includes("sabio") || s.includes("arqueologo") || s.includes("avaliador") || s.includes("savant") || s.includes("paragon")) return "paragon";
  if (s.includes("boticario") || s.includes("vampiro") || s.includes("domador") || s.includes("domador-de-bestas") || s.includes("professor-de-pocoes") || s.includes("lua")) return "lua";
  if (s.includes("plantador") || s.includes("doutor") || s.includes("sacerdote-da-colheita") || s.includes("sacerdote") || s.includes("biologo") || s.includes("mae")) return "mae";
  if (s.includes("criminoso") || s.includes("assassino") || s.includes("assassino-em-serie") || s.includes("diabo") || s.includes("abismo") || s.includes("indutor-de-crises") || s.includes("agente-da-corrupcao") || s.includes("demonio-do-desejo")) return "abismo";
  if (s.includes("prisioneiro") || s.includes("lunatico") || s.includes("lobisomem") || s.includes("acorrentado")) return "acorrentado";
  if (s.includes("advogado") || s.includes("barbaro") || s.includes("subornador") || s.includes("conselheiro") || s.includes("corregedor") || s.includes("imperador-negro") || s.includes("anarquia") || s.includes("black-emperor")) return "black-emperor";
  if (s.includes("arbitro") || s.includes("xerife") || s.includes("interrogador") || s.includes("juiz") || s.includes("paladino-disciplinar") || s.includes("justica") || s.includes("justiceiro")) return "justiceiro";

  return s;
}

export function pathwayPowerRequirementsMet(
    power: { requires: readonly string[]; requiresAny?: readonly (readonly string[])[] },
    has: (id: string) => boolean,
) {
    return power.requires.every(has) && (power.requiresAny?.every(group => group.some(has)) ?? true);
}

export function isBoonPathway(pathway: string) {
    const id = normalizePathToken(pathway);
    return id === 'devorador' || id === 'patriarca';
}
