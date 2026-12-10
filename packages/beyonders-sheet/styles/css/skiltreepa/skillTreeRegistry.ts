import { getPathwayNodeCost, normalizePathToken } from '../../../lib/pathwayRules';
import { applyBoonBook } from './applyBoonBook';
import { applyBookPath } from './applyBookPath';
import { type Path } from './skillTreeData';
import { VISIONARY_PATH } from '../../../data/pathways/visionario';
import { FOOL_PATH } from '../../../data/pathways/tolo';
import { DOOR_PATH } from '../../../data/pathways/porta';
import { ERROR_PATH } from '../../../data/pathways/erro';
import { SOL_PATH } from '../../../data/pathways/sol';
import { TYRANT_PATH } from '../../../data/pathways/tirano';
import { HANGED_MAN_PATH } from '../../../data/pathways/enforcado';
import { WHITE_TOWER_PATH } from '../../../data/pathways/torre-branca';
import { TREVAS_PATH } from '../../../data/pathways/trevas';
import { MORTE_PATH } from '../../../data/pathways/morte';
import { GIGANTE_PATH } from '../../../data/pathways/gigante';
import { DEMONIA_PATH } from '../../../data/pathways/demonia';
import { CACADOR_PATH } from '../../../data/pathways/padre-vermelho';
import { EREMITA_PATH } from '../../../data/pathways/eremita';
import { PARAGON_PATH } from '../../../data/pathways/paragon';
import { LUA_PATH } from '../../../data/pathways/lua';
import { MAE_PATH } from '../../../data/pathways/mae';
import { ABISMO_PATH } from '../../../data/pathways/abismo';
import { ACORRENTADO_PATH } from '../../../data/pathways/acorrentado';
import { IMPERADOR_NEGRO_PATH } from '../../../data/pathways/imperador-negro';
import { JUSTICEIRO_PATH } from '../../../data/pathways/justiceiro';
import { RODA_DA_FORTUNA_PATH } from '../../../data/pathways/roda-da-fortuna';
import { PATRIARCA_PATH } from '../../../data/pathways/patriarca';
import { DEVORADOR_PATH } from '../../../data/pathways/devorador';

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return hash >>> 0;
}

function seededRandom(seedKey: string): number {
  const hash = hashString(seedKey);
  const x = Math.sin(hash) * 10000;
  return x - Math.floor(x);
}

function randomBetween(seedKey: string, min: number, max: number): number {
  return min + seededRandom(seedKey) * (max - min);
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Calcula um layout orgânico determinístico para uma sequência.
 *
 * Matemática radial:
 * - Nodos Base: distribuídos em torno do core usando ângulo + raio (polar -> cartesiano).
 * - Satélites: distribuídos em um arco apontado para fora do núcleo da sequência,
 *   mantendo dx/dy relativos ao nodo base (como esperado pelo renderer SVG).
 * - Core: sempre fixo em (0, 0).
 */
export function applyOrganicLayout(sequence: import('./skillTreeData').Sequence): import('./skillTreeData').Sequence {
  const nodes = sequence.nodes.map((node) => ({
    ...node,
    requires: [...node.requires],
    dx: 0,
    dy: 0,
  }));

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const core = nodes.find((node) => node.tier === 'core');
  if (core) {
    core.dx = 0;
    core.dy = 0;
  }

  // 🌟 FIX: CAMPO DE FORÇA DO TÍTULO (Evita sobreposição no Texto da Sequência)
  const textForceY = -290;
  const textForceR = 170;

  const repelFromText = (n: { dx: number, dy: number }, parentDx = 0, parentDy = 0) => {
    const absX = parentDx + n.dx;
    const absY = parentDy + n.dy;
    if (absX === 0 && absY === 0) return;
    const dx = absX - 0;
    const dy = absY - textForceY;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist < textForceR) {
      const overlap = textForceR - dist;
      n.dx += (dx / dist) * overlap;
      n.dy += (dy / dist) * overlap;
    }
  };

  const baseNodes = nodes.filter((node) => node.tier === 'base');
  const orderedBases = [...baseNodes].sort((a, b) => a.id.localeCompare(b.id));
  const baseCount = orderedBases.length;
  const baseAngles = new Map<string, number>();

  if (baseCount > 0) {
    const stepDeg = 360 / baseCount;
    const minRadius = Math.max(160, baseCount * 35);

    for (let i = 0; i < orderedBases.length; i++) {
      const base = orderedBases[i];
      const baseAngleDeg = -90 + i * stepDeg;

      const maxJitter = Math.min(15, stepDeg * 0.3);
      const jitterDeg = randomBetween(`${sequence.id}|${base.id}|base-jitter`, -maxJitter, maxJitter);
      const angle = degToRad(baseAngleDeg + jitterDeg);

      const radius = randomBetween(`${sequence.id}|${base.id}|base-radius`, minRadius, minRadius + 60);

      base.dx = Math.cos(angle) * radius;
      base.dy = Math.sin(angle) * radius;
      baseAngles.set(base.id, angle);
    }

    // Relaxamento + Repulsão do Texto
    for (let iter = 0; iter < 10; iter++) {
      for (let i = 0; i < orderedBases.length; i++) {

        repelFromText(orderedBases[i]);

        for (let j = i + 1; j < orderedBases.length; j++) {
          const ni = orderedBases[i];
          const nj = orderedBases[j];
          const dx = ni.dx - nj.dx;
          const dy = ni.dy - nj.dy;
          const dist = Math.hypot(dx, dy) || 1;

          if (dist < 180) {
            const overlap = 180 - dist;
            const pushX = (dx / dist) * overlap * 0.5;
            const pushY = (dy / dist) * overlap * 0.5;
            ni.dx += pushX;
            ni.dy += pushY;
            nj.dx -= pushX;
            nj.dy -= pushY;
          }
        }
      }
    }

    for (const base of orderedBases) {
      baseAngles.set(base.id, Math.atan2(base.dy, base.dx));
    }
  }

  for (const base of orderedBases) {
    const supports = nodes
      .filter((node) => node.tier === 'support' && node.requires.includes(base.id))
      .sort((a, b) => a.id.localeCompare(b.id));

    if (supports.length === 0) continue;

    const outwardAngle = baseAngles.get(base.id) ?? Math.atan2(base.dy, base.dx);
    const baseArc = Math.max(90, supports.length * 45);
    const arcSpanDeg = randomBetween(`${sequence.id}|${base.id}|arc-span`, baseArc - 10, baseArc + 15);
    const arcStart = outwardAngle - degToRad(arcSpanDeg / 2);
    const arcEnd = outwardAngle + degToRad(arcSpanDeg / 2);

    const count = supports.length;
    for (let i = 0; i < count; i++) {
      const support = supports[i];
      const t = count === 1 ? 0.5 : i / (count - 1);
      const baseArcAngle = arcStart + (arcEnd - arcStart) * t;
      const jitter = degToRad(randomBetween(`${sequence.id}|${support.id}|support-jitter`, -5, 5));
      const angle = baseArcAngle + jitter;

      const zigZagOffset = (i % 2 !== 0 && count > 1) ? 40 : 0;
      const radius = randomBetween(`${sequence.id}|${support.id}|support-radius`, 90, 115) + zigZagOffset;

      support.dx = Math.cos(angle) * radius;
      support.dy = Math.sin(angle) * radius;
    }

    for (let iter = 0; iter < 8; iter++) {
      for (let i = 0; i < supports.length; i++) {

        repelFromText(supports[i], base.dx, base.dy);

        for (let j = i + 1; j < supports.length; j++) {
          const ni = supports[i];
          const nj = supports[j];
          const dx = ni.dx - nj.dx;
          const dy = ni.dy - nj.dy;
          const dist = Math.hypot(dx, dy) || 1;

          if (dist < 100) {
            const overlap = 100 - dist;
            const pushX = (dx / dist) * overlap * 0.5;
            const pushY = (dy / dist) * overlap * 0.5;
            ni.dx += pushX;
            ni.dy += pushY;
            nj.dx -= pushX;
            nj.dy -= pushY;
          }
        }
      }
    }
  }

  // Nodos remotos (caso especial)
  const fallbackOrbitNodes = nodes
    .filter((node) => node.tier !== 'core' && node.tier !== 'base' && node.tier !== 'support');

  for (let i = 0; i < fallbackOrbitNodes.length; i++) {
    const node = fallbackOrbitNodes[i];
    const angle = degToRad(randomBetween(`${sequence.id}|${node.id}|fallback-angle`, 0, 360));
    const radius = randomBetween(`${sequence.id}|${node.id}|fallback-radius`, 280, 340);
    node.dx = Math.cos(angle) * radius;
    node.dy = Math.sin(angle) * radius;

    repelFromText(node);
  }

  // Satélites Órfãos
  for (const node of nodes) {
    if (node.tier !== 'support') continue;
    const hasBaseParent = node.requires.some((reqId) => byId.get(reqId)?.tier === 'base');
    if (hasBaseParent) continue;

    const fallbackParent = node.requires.map((reqId) => byId.get(reqId)).find((parent) => !!parent);
    if (!fallbackParent) continue;

    const angle = degToRad(randomBetween(`${sequence.id}|${node.id}|orphan-angle`, 0, 360));
    const radius = randomBetween(`${sequence.id}|${node.id}|orphan-radius`, 110, 140);
    node.dx = Math.cos(angle) * radius;
    node.dy = Math.sin(angle) * radius;

    repelFromText(node, fallbackParent.dx, fallbackParent.dy);
  }

  return {
    ...sequence,
    nodes,
  };
}

function ensureCoreAnchors(path: Path): Path {
  const isBookPath = path.id !== DEVORADOR_PATH.id && path.id !== PATRIARCA_PATH.id;
  const sequenceByNode = new Map(path.sequences.filter(Boolean).flatMap(sequence =>
    sequence.nodes.filter(Boolean).map(node => [node.id, sequence.seqNum] as const),
  ));
  return {
    ...path,
    sequences: path.sequences.filter(Boolean).map((sequence) => {
      const nodes = sequence.nodes.filter(Boolean).map((node) => {
        if (!isBookPath || (node.tier !== 'base' && node.tier !== 'support')) return { ...node };
        return { ...node, legacyCost: node.legacyCost ?? (node.book ? undefined : node.cost), cost: getPathwayNodeCost(sequence.seqNum, node.tier) };
      });
      const hasCore = nodes.some((node) => node.tier === 'core');

      if (!hasCore) {
        nodes.unshift({
          id: `core-seq-${sequence.seqNum}`,
          label: 'Poder Inato',
          description: '',
          tier: 'core',
          cost: 0,
          requires: [],
          dx: 0,
          dy: 0,
        });
      }

      // 🌟 MAGIA DO LAYOUT ORGÂNICO MACRO (A Forma da Galáxia) 🌟
      const originalCx = sequence.cx;
      const originalCy = sequence.cy;
      const centerCy = 1500; // Ponto de ancoragem central original

      // 1. Espaçamento Horizontal (Afastar as sequências)
      const adjustedCx = originalCx * 1.55;

      // 2. Amplificação Vertical Extrema (Mata a aparência de linha reta)
      const yDeviation = originalCy - centerCy;
      let adjustedCy = centerCy + (yDeviation * 3.4);

      // 3. Onda Cósmica (Faz a constelação inteira curvar como um rio ou um "S" no espaço)
      const macroCurve = Math.sin(sequence.seqNum * 1.25) * 900;
      adjustedCy += macroCurve;

      // 4. Caos Estelar (Jitter determinístico)
      const jitterY = randomBetween(`${path.id}-${sequence.id}-macro-y`, -400, 400);
      adjustedCy += jitterY;

      const withCore = {
        ...sequence,
        cx: adjustedCx,
        cy: adjustedCy,
        nodes,
      };

      return applyOrganicLayout(withCore);
    }),
    keystones: path.keystones.map((keystone) => {
      const requires = [...keystone.requires];
      const rank = keystone.book?.sequence ?? Math.min(9, ...requires.map(id => sequenceByNode.get(id) ?? 9));
      return isBookPath
        ? { ...keystone, requires, legacyCost: keystone.legacyCost ?? (keystone.book ? undefined : keystone.cost), cost: getPathwayNodeCost(rank, 'keystone') }
        : { ...keystone, requires };
    }),
  };
}


// ════════════════════════════════════════════════════════════════════════════
//  REGISTRO DE CAMINHOS
// ════════════════════════════════════════════════════════════════════════════

const RAW_PATHS: Path[] = [
  FOOL_PATH,
  VISIONARY_PATH,
  DOOR_PATH,
  ERROR_PATH,
  SOL_PATH,
  TYRANT_PATH,
  HANGED_MAN_PATH,
  WHITE_TOWER_PATH,
  TREVAS_PATH,
  MORTE_PATH,
  GIGANTE_PATH,
  DEMONIA_PATH,
  CACADOR_PATH,
  EREMITA_PATH,
  PARAGON_PATH,
  DEVORADOR_PATH,
  PATRIARCA_PATH,
  LUA_PATH,
  MAE_PATH,
  ABISMO_PATH,
  ACORRENTADO_PATH,
  IMPERADOR_NEGRO_PATH,
  JUSTICEIRO_PATH,
  RODA_DA_FORTUNA_PATH,
];

export const ALL_PATHS = RAW_PATHS.map(path => ensureCoreAnchors(applyBoonBook(applyBookPath(path))));

export function getPathwayBaseNodes(pathway: string, rank: number) {
  const token = normalizePathToken(pathway);
  const path = ALL_PATHS.find(entry => [entry.id, entry.label].some(key => normalizePathToken(key) === token));
  const sequence = path?.sequences.find(entry => entry?.seqNum === rank);
  const coreIds = new Set(sequence?.nodes.filter(node => node.tier === 'core').map(node => node.id));
  return sequence?.nodes.filter(node =>
    node.tier === 'base' && !node.legacyOnly && node.requires.every(id => coreIds.has(id)),
  ) ?? [];
}
