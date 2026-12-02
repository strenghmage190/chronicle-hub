import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import "./SkillTree.css";
import { type Path, type SkillNode, type Keystone, type Sequence, type NodeTier } from "./skillTreeData";
import { ALL_PATHS } from "./skillTreeRegistry";
import { GlossaryInfoButton } from "../../../components/ui/GlossaryInfoButton";
import { GlossaryModal } from "../../../components/ui/GlossaryModal";



// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const CANVAS_W = 7500;
const CANVAS_H = 3500;

// Raio visual de cada tier
const R: Record<string, number> = {
  core:    32,
  base:    22,
  support: 14,
};

const MOBILE_R: Record<string, number> = {
  core: 40,
  base: 28,
  support: 20,
};

// Cor base de cada tier (sobrescrita pela cor do path quando desbloqueado)
const TIER_STROKE_LOCKED = "#2a3350";

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/** Posição absoluta de um node no canvas */
function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return h >>> 0;
}

type PathLayoutProfile = {
  rotationDeg: number;
  baseScale: number;
  supportScale: number;
  branchPushBase: number;
  keystonePushBase: number;
  keystoneTangential: number;
};

const DEFAULT_LAYOUT_PROFILE: PathLayoutProfile = {
  rotationDeg: 0,
  baseScale: 1.35,
  supportScale: 1.70,
  branchPushBase: 95,
  keystonePushBase: 290,
  keystoneTangential: 120,
};

const KEYSTONE_OUTWARD_MULTIPLIER = 1.22;

// Path-specific layout tuning (predictable and editable).
const PATH_LAYOUT_PROFILES: Record<string, PathLayoutProfile> = {
  fool: { rotationDeg: -11, baseScale: 1.22, supportScale: 1.62, branchPushBase: 92, keystonePushBase: 300, keystoneTangential: 120 },
  visionary: { rotationDeg: 8, baseScale: 1.2, supportScale: 1.55, branchPushBase: 88, keystonePushBase: 280, keystoneTangential: 128 },
  porta: { rotationDeg: -7, baseScale: 1.28, supportScale: 1.66, branchPushBase: 98, keystonePushBase: 320, keystoneTangential: 132 },
  erro: { rotationDeg: 12, baseScale: 1.3, supportScale: 1.68, branchPushBase: 100, keystonePushBase: 330, keystoneTangential: 140 },
  sol: { rotationDeg: -5, baseScale: 1.21, supportScale: 1.56, branchPushBase: 86, keystonePushBase: 270, keystoneTangential: 110 },
  tirano: { rotationDeg: 10, baseScale: 1.27, supportScale: 1.64, branchPushBase: 96, keystonePushBase: 310, keystoneTangential: 124 },
  tyrant: { rotationDeg: 10, baseScale: 1.27, supportScale: 1.64, branchPushBase: 96, keystonePushBase: 310, keystoneTangential: 124 },
  enforcado: { rotationDeg: -9, baseScale: 1.26, supportScale: 1.63, branchPushBase: 95, keystonePushBase: 315, keystoneTangential: 126 },
  hanged: { rotationDeg: -9, baseScale: 1.26, supportScale: 1.63, branchPushBase: 95, keystonePushBase: 315, keystoneTangential: 126 },
  "white-tower": { rotationDeg: -5, baseScale: 1.19, supportScale: 1.53, branchPushBase: 82, keystonePushBase: 265, keystoneTangential: 108 },
  darkness: { rotationDeg: -13, baseScale: 1.31, supportScale: 1.7, branchPushBase: 102, keystonePushBase: 340, keystoneTangential: 146 },
  morte: { rotationDeg: 14, baseScale: 1.33, supportScale: 1.72, branchPushBase: 106, keystonePushBase: 350, keystoneTangential: 150 },
  gigante: { rotationDeg: -4, baseScale: 1.23, supportScale: 1.59, branchPushBase: 90, keystonePushBase: 285, keystoneTangential: 116 },
  demonio: { rotationDeg: 15, baseScale: 1.34, supportScale: 1.74, branchPushBase: 108, keystonePushBase: 360, keystoneTangential: 156 },
  "padre-vermelho": { rotationDeg: -15, baseScale: 1.35, supportScale: 1.76, branchPushBase: 112, keystonePushBase: 370, keystoneTangential: 160 },
  eremita: { rotationDeg: 9, baseScale: 1.25, supportScale: 1.61, branchPushBase: 93, keystonePushBase: 295, keystoneTangential: 122 },
  paragon: { rotationDeg: -3, baseScale: 1.18, supportScale: 1.5, branchPushBase: 80, keystonePushBase: 255, keystoneTangential: 104 },
  lua: { rotationDeg: 13, baseScale: 1.29, supportScale: 1.67, branchPushBase: 99, keystonePushBase: 325, keystoneTangential: 136 },
  mae: { rotationDeg: -8, baseScale: 1.26, supportScale: 1.62, branchPushBase: 94, keystonePushBase: 305, keystoneTangential: 118 },
  abismo: { rotationDeg: 11, baseScale: 1.32, supportScale: 1.71, branchPushBase: 104, keystonePushBase: 345, keystoneTangential: 148 },
  acorrentado: { rotationDeg: -10, baseScale: 1.28, supportScale: 1.65, branchPushBase: 97, keystonePushBase: 318, keystoneTangential: 130 },
  "black-emperor": { rotationDeg: 7, baseScale: 1.22, supportScale: 1.57, branchPushBase: 87, keystonePushBase: 275, keystoneTangential: 114 },
  justiceiro: { rotationDeg: -6, baseScale: 1.24, supportScale: 1.6, branchPushBase: 91, keystonePushBase: 290, keystoneTangential: 120 },
  "roda-da-fortuna": { rotationDeg: 5, baseScale: 1.2, supportScale: 1.54, branchPushBase: 84, keystonePushBase: 268, keystoneTangential: 106 },
};

function getPathLayoutProfile(pathId: string) {
  const seed = hashString(pathId || "default");
  const cfg = PATH_LAYOUT_PROFILES[pathId] ?? DEFAULT_LAYOUT_PROFILE;
  return {
    seed,
    rotationRad: (cfg.rotationDeg * Math.PI) / 180,
    baseScale: cfg.baseScale,
    supportScale: cfg.supportScale,
    branchPushBase: cfg.branchPushBase,
    keystonePushBase: cfg.keystonePushBase,
    keystoneTangential: cfg.keystoneTangential,
  };
}

function applyPathLayoutTransform(pathId: string, seq: Sequence, node: SkillNode, rawX: number, rawY: number) {
  const profile = getPathLayoutProfile(pathId);
  const seed = profile.seed;
  const branchId = String((node as any).branchId || "");
  const branchSeed = hashString(`${pathId}|${branchId}`);

  // Rotate each path a bit so all trees don't look like the same stencil.
  const angle = profile.rotationRad;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  // Increase separation differently by tier; support gets stronger spread.
  const tierScale = node.tier === "support"
    ? profile.supportScale * 0.65
    : node.tier === "base"
      ? profile.baseScale * 0.65
      : 1;

  const vx = (rawX - seq.cx) * tierScale;
  const vy = (rawY - seq.cy) * tierScale;

  let tx = vx * cos - vy * sin;
  let ty = vx * sin + vy * cos;

  // Branch fan-out: each branch gets a deterministic push, improving spacing.
  if (branchId && node.tier !== "core") {
    const len = Math.hypot(tx, ty) || 1;
    const nx = tx / len;
    const ny = ty / len;
    const pushBase = node.tier === "support"
      ? (profile.branchPushBase + 18) * 0.6
      : profile.branchPushBase * 0.6;
    const push = pushBase + (branchSeed % 36) * 0.6;
    tx += nx * push;
    ty += ny * push;

    // Tangential offset breaks mirrored/stacked branches from looking identical.
    const tSign = ((branchSeed >> 5) & 1) ? 1 : -1;
    const tangentPush = (branchSeed % 24) * tSign * 0.6;
    tx += -ny * tangentPush;
    ty += nx * tangentPush;
  }

  return { x: seq.cx + tx, y: seq.cy + ty };
}

function nodeAbs(pathId: string, seq: Sequence, node: SkillNode) {
  let rawX = seq.cx + node.dx;
  let rawY = seq.cy + node.dy;

  // Satélites orbitam sua Base-mãe intimamente
  if (node.tier === "support" && node.requires.length > 0) {
    const parentId = node.requires[0];
    const parent = seq.nodes.find((n) => n.id === parentId);
    if (parent) {
      const px = seq.cx + parent.dx;
      const py = seq.cy + parent.dy;
      rawX = px + node.dx;
      rawY = py + node.dy;
    }
  }

  return applyPathLayoutTransform(pathId, seq, node, rawX, rawY);
}

/** Ponto médio entre dois pontos */
function midpoint(ax: number, ay: number, bx: number, by: number) {
  return { x: (ax + bx) / 2, y: (ay + by) / 2 };
}

/** Move point A towards B by `d` pixels (or full B if d >= dist) */
function moveTowards(ax: number, ay: number, bx: number, by: number, d: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist === 0) return { x: ax, y: ay };
  const f = Math.min(1, d / dist);
  return { x: ax + dx * f, y: ay + dy * f };
}

function octagonPointsNumeric(cx: number, cy: number, r: number) {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 - 22.5) * Math.PI / 180;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return pts;
}

function diamondPointsNumeric(cx: number, cy: number, rx: number, ry: number) {
  return [
    { x: cx,       y: cy - ry },
    { x: cx + rx,  y: cy       },
    { x: cx,       y: cy + ry  },
    { x: cx - rx,  y: cy       },
  ];
}

function lineIntersect(p1: {x:number;y:number}, p2: {x:number;y:number}, p3: {x:number;y:number}, p4: {x:number;y:number}) {
  const x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
  const x3 = p3.x, y3 = p3.y, x4 = p4.x, y4 = p4.y;
  const denom = (x1 - x2)*(y3 - y4) - (y1 - y2)*(x3 - x4);
  if (Math.abs(denom) < 1e-6) return null;
  const t = ((x1 - x3)*(y3 - y4) - (y1 - y3)*(x3 - x4)) / denom;
  const u = -((x1 - x2)*(y1 - y3) - (y1 - y2)*(x1 - x3)) / denom;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return { x: x1 + t*(x2 - x1), y: y1 + t*(y2 - y1), t, u };
  }
  return null;
}

function intersectRayPolygon(cx:number, cy:number, poly: {x:number;y:number}[], tx:number, ty:number) {
  const rayA = { x: cx, y: cy };
  const rayB = { x: tx, y: ty };
  let best: {x:number;y:number; t:number} | null = null;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i+1) % poly.length];
    const inter = lineIntersect(rayA, rayB, a, b);
    if (inter && inter.t >= 0) {
      if (!best || inter.t < best.t) best = { x: inter.x, y: inter.y, t: inter.t };
    }
  }
  return best ? { x: best.x, y: best.y } : null;
}

function getBoundaryPoint(cx:number, cy:number, tier:string, r:number, tx:number, ty:number, isKeystone=false) {
  if (isKeystone) {
    const diamond = diamondPointsNumeric(cx, cy, 16, 18);
    const inter = intersectRayPolygon(cx, cy, diamond, tx, ty);
    if (inter) return inter;
    return moveTowards(cx, cy, tx, ty, Math.max(12, r));
  }

  if (tier === 'base') {
    const poly = octagonPointsNumeric(cx, cy, r + 2);
    const inter = intersectRayPolygon(cx, cy, poly, tx, ty);
    if (inter) return inter;
    return moveTowards(cx, cy, tx, ty, r + 2);
  }

  // core/support -> circle
  return moveTowards(cx, cy, tx, ty, r + 2);
}

/**
 * Lê a tag do ramo (ex: -r1-, -r2-) no ID e rotaciona a cor base da classe
 */
function getBranchStyle(nodeId: string): React.CSSProperties {
  // Suporta: -rN- (ab9-r1-1), _rN_ (imp_9_r1_1), _bN (tir_9_b1)
  const match = nodeId.match(/[_-]r(\d+)[_-]/) || nodeId.match(/[_-]b(\d+)\b/);
  if (!match) return {};

  const branchNum = parseInt(match[1], 10);
  switch (branchNum) {
    case 1: return { filter: "hue-rotate(0deg)" };
    case 2: return { filter: "hue-rotate(50deg)" };
    case 3: return { filter: "hue-rotate(-50deg)" };
    case 4: return { filter: "hue-rotate(110deg)" };
    case 5: return { filter: "hue-rotate(-110deg)" };
    default: return {};
  }
}

/** Encontra um node em qualquer sequência do path */
function findNode(path: Path, nodeId: string): { node: SkillNode; seq: Sequence } | undefined {
  for (const seq of path.sequences) {
    if (!seq) continue;
    const node = seq.nodes.find((n) => n.id === nodeId);
    if (node) return { node, seq };
  }
  return undefined;
}

/** Verifica se um node pode ser desbloqueado */
function canUnlock(nodeId: string, path: Path, unlocked: Set<string>): boolean {
  const found = findNode(path, nodeId);
  if (!found) return false;
  return found.node.requires.every((r) => unlocked.has(r));
}

function canUnlockKeystone(k: Keystone, unlocked: Set<string>): boolean {
  return k.requires.every((r) => unlocked.has(r));
}

/** Todos os core ids para um path */
function coreIds(path: Path) {
  return path.sequences
    .map((sequence) => sequence.nodes.find((node) => node.tier === "core")?.id ?? `core-seq-${sequence.seqNum}`)
    .filter((id): id is string => Boolean(id));
}

// ─── TYPES ────────────────────────────────────────────────────────────────────

interface TooltipData {
  label: string;
  tier: string;
  cost: number;
  description: string;
  requires: string[];
  unlocked: boolean;
  pathColor: string;
  screenX: number;
  screenY: number;
}

type InnatePowerLike = {
  seq?: string;
  nome?: string;
  desc?: string;   // fallback
  bonus?: string;  // campo real usado nos dados
  burden?: string;
};

type PathwayDataLike = {
  pathway?: string;
  poderesInatos?: InnatePowerLike[];
};

function parseSequenceNumber(seq: string | undefined) {
  const match = /(\d+)/.exec(String(seq ?? ""));
  return match ? Number(match[1]) : null;
}

function formatInnateDescription(innate?: InnatePowerLike): string {
  if (!innate) return "";
  const bonus = String(innate.bonus ?? "").trim();
  const burden = String(innate.burden ?? "").trim();
  const desc = String(innate.desc ?? "").trim();

  if (bonus && burden) return `BONUS: ${bonus} FARDO: ${burden}`;
  if (bonus) return bonus;
  if (desc) return desc;
  return "";
}

function makeCoreNode(sequence: Sequence, innate?: InnatePowerLike): SkillNode {
  return {
    id: `core-seq-${sequence.seqNum}`,
    label: innate?.nome || "Poder Inato",
    description: formatInnateDescription(innate),
    tier: "core",
    cost: 0,
    requires: [],
    dx: 0,
    dy: 0,
  };
}

function mergePathWithInnates(path: Path, powersInatos?: InnatePowerLike[]): Path {
  const innateBySequence = new Map<number, InnatePowerLike>();

  for (const innate of powersInatos ?? []) {
    const seqNum = parseSequenceNumber(innate.seq);
    if (seqNum !== null && !innateBySequence.has(seqNum)) {
      innateBySequence.set(seqNum, innate);
    }
  }

  return {
    ...path,
    sequences: path.sequences.filter(Boolean).map((sequence) => {
      // Deep clone dos nodes e seus arrays de requires para evitar mutação indesejada
      const clonedNodes = sequence.nodes.map((node) => ({ ...node, requires: [...node.requires] }));
      const innateData = innateBySequence.get(sequence.seqNum);

      let coreId = `core-seq-${sequence.seqNum}`;
      const coreIndex = clonedNodes.findIndex((node) => node.tier === "core");

      // 1. Garante que o Core tenha os dados ricos
      if (coreIndex >= 0) {
        coreId = clonedNodes[coreIndex].id;
        clonedNodes[coreIndex].label = innateData?.nome || clonedNodes[coreIndex].label || "Poder Inato";
        clonedNodes[coreIndex].description = formatInnateDescription(innateData) || clonedNodes[coreIndex].description || "";
      } else {
        clonedNodes.unshift(makeCoreNode(sequence, innateData));
      }

      // 2. AUTO-WIRING: Conecta os Nodos Base soltos ao Núcleo
      for (const node of clonedNodes) {
        if (node.tier === "base" && node.requires.length === 0) {
          node.requires.push(coreId);
        }
      }

      return {
        ...sequence,
        label: innateData?.nome || sequence.label,
        focus: sequence.focus,
        nodes: clonedNodes,
      };
    }),
    keystones: path.keystones.filter(Boolean).map((keystone) => ({ ...keystone, requires: [...keystone.requires] })),
  };
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
interface SkillTreeProps {
  pa?: number;
  onPaChange?: (
    n: number,
    meta?: {
      delta: number;
      reason: "unlock-node" | "refund-node" | "unlock-keystone" | "refund-keystone";
      itemId?: string;
    }
  ) => void;
  unlockedIds?: string[];
  onUnlockedChange?: (ids: string[]) => void;
  freeUnlockedNodeIds?: string[];
  onFreeUnlockedNodeIdsChange?: (ids: string[]) => void;
  sequence?: number;
  onSequenceChange?: (seq: number) => void;
  initialPathId?: string;
  onPathChange?: (pathId: string) => void;
  // Extras used by CharacterSheet
  mode?: 'embedded' | 'fullscreen';
  onBack?: () => void;
  availablePaths?: string[];
  currentPathwayData?: PathwayDataLike | null;
  isMonsterMode?: boolean;
}

export default function SkillTree({ pa: propPa, onPaChange, unlockedIds: propUnlockedIds, onUnlockedChange, freeUnlockedNodeIds, onFreeUnlockedNodeIdsChange, sequence: propSequence, onSequenceChange, initialPathId, onPathChange, mode, onBack, availablePaths, currentPathwayData, isMonsterMode }: SkillTreeProps) {
  const withCoreUnlocked = useCallback((ids: Iterable<string>, p: Path) => {
    return new Set<string>([...ids, ...coreIds(p)]);
  }, []);

  // ── State
  const filteredPaths = useMemo(() => {
    if (!availablePaths || availablePaths.length === 0) return ALL_PATHS;

    const normalizedAvailable = new Set(
      availablePaths.map((p) => normalizePathToken(p)).filter(Boolean)
    );

    const matchedPaths = ALL_PATHS.filter((path) => {
      const normalizedId = normalizePathToken(path.id);
      const normalizedLabel = normalizePathToken(path.label);
      const normalizedGod = normalizePathToken(path.god);

      return normalizedAvailable.has(normalizedId)
        || normalizedAvailable.has(normalizedLabel)
        || normalizedAvailable.has(normalizedGod);
    });

    return matchedPaths.length > 0 ? matchedPaths : ALL_PATHS;
  }, [availablePaths]);

  const [selectedPathId, setSelectedPathId] = useState(() => {
    const normalizedInitial = normalizePathToken(initialPathId ?? '');
    const matchedInitial = filteredPaths.find(p => normalizePathToken(p.id) === normalizedInitial);
    if (matchedInitial) {
      return matchedInitial.id;
    }
    const normalizedCurrent = normalizePathToken(currentPathwayData?.pathway ?? '');
    const matchedCurrent = filteredPaths.find(p => normalizePathToken(p.id) === normalizedCurrent);
    if (matchedCurrent) {
      return matchedCurrent.id;
    }
    return filteredPaths[0]?.id ?? ALL_PATHS[0].id;
  });
  const [unlocked, setUnlocked] = useState<Set<string>>(() => {
    const normalizedInitial = normalizePathToken(initialPathId ?? '');
    const normalizedCurrent = normalizePathToken(currentPathwayData?.pathway ?? '');
    const defaultPath = filteredPaths.find(p => normalizePathToken(p.id) === normalizedInitial)
      ?? filteredPaths.find(p => normalizePathToken(p.id) === normalizedCurrent)
      ?? filteredPaths[0]
      ?? ALL_PATHS[0];
    return withCoreUnlocked(propUnlockedIds ?? [], defaultPath);
  });
  const [localPa, setLocalPa] = useState<number>(() => propPa ?? 0);
  const isPaControlled = propPa !== undefined;
  const [freeUnlockedNodeIdsSet, setFreeUnlockedNodeIdsSet] = useState<Set<string>>(() => new Set(freeUnlockedNodeIds ?? []));
  // Sync controlled props -> local state
  useEffect(() => {
    if (propPa !== undefined) setLocalPa(propPa ?? 0);
  }, [propPa]);
  useEffect(() => {
    if (freeUnlockedNodeIds !== undefined) {
      setFreeUnlockedNodeIdsSet(new Set(freeUnlockedNodeIds));
    }
  }, [freeUnlockedNodeIds]);

  useEffect(() => {
    const bestPathId = (() => {
      const normalizedInitial = normalizePathToken(initialPathId ?? '');
      const matchedInitial = filteredPaths.find(p => normalizePathToken(p.id) === normalizedInitial);
      if (matchedInitial) {
        return matchedInitial.id;
      }
      const normalizedCurrent = normalizePathToken(currentPathwayData?.pathway ?? '');
      const matchedCurrent = filteredPaths.find(p => normalizePathToken(p.id) === normalizedCurrent);
      if (matchedCurrent) {
        return matchedCurrent.id;
      }
      return filteredPaths[0]?.id ?? ALL_PATHS[0].id;
    })();

    setSelectedPathId((prev) => {
      if (isMonsterMode && filteredPaths.some(p => p.id === prev)) {
        return prev;
      }
      if (prev !== bestPathId) {
        return bestPathId;
      }
      return prev;
    });
  }, [initialPathId, filteredPaths, currentPathwayData, isMonsterMode]);
  const pa = isPaControlled ? (propPa ?? 0) : localPa;
  const [viewport, setViewport] = useState({ x: 200, y: 1200, w: 1000, h: 600 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredKeystoneId, setHoveredKeystoneId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<any>(null);
  const [keystoneModalOpen, setKeystoneModalOpen] = useState(false);
  const [glossaryModalDesc, setGlossaryModalDesc] = useState<string | null>(null);

  const [shockwaves, setShockwaves] = useState<Array<{id: string; x: number; y: number}>>([]);
  const shockwaveIdRef = useRef(0);

  const [respecWarnIds, setRespecWarnIds] = useState<Set<string>>(new Set());
  const [holdNodeId, setHoldNodeId] = useState<string | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [vb, setVb]         = useState({ x: 0, y: 0, w: CANVAS_W, h: CANVAS_H });
  // ref mirror for direct DOM updates (avoids React re-renders during pan/zoom)
  const vbRef = useRef({ x: 0, y: 0, w: CANVAS_W, h: CANVAS_H });
  const nebulaBlueRef = useRef<HTMLDivElement>(null);
  const nebulaPurpleRef = useRef<HTMLDivElement>(null);
  const nebulaGoldRef = useRef<HTMLDivElement>(null);
  const rafPendingRef = useRef(false);
  const [screenWidth, setScreenWidth] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 1280));
  const dragging             = useRef(false);
  const lastMouse            = useRef({ x: 0, y: 0 });
  const svgRef               = useRef<SVGSVGElement>(null);
  const initializedPathIdRef = useRef<string | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ distance: number; vb: { x: number; y: number; w: number; h: number } } | null>(null);

  /** Apply vb to DOM directly, bypassing React render */
  const applyVbToDom = useCallback((v: { x: number; y: number; w: number; h: number }) => {
    if (!svgRef.current) return;
    svgRef.current.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
    if (nebulaBlueRef.current) nebulaBlueRef.current.style.transform = `translate(${-v.x * 0.05}px, ${-v.y * 0.05}px)`;
    if (nebulaPurpleRef.current) nebulaPurpleRef.current.style.transform = `translate(${-v.x * 0.08}px, ${-v.y * 0.08}px)`;
    if (nebulaGoldRef.current) nebulaGoldRef.current.style.transform = `translate(${-v.x * 0.03}px, ${-v.y * 0.03}px)`;
  }, []);

  /** Schedule a rAF DOM flush (deduplicated) */
  const scheduleVbFlush = useCallback((v: { x: number; y: number; w: number; h: number }) => {
    vbRef.current = v;
    if (rafPendingRef.current) return;
    rafPendingRef.current = true;
    requestAnimationFrame(() => {
      rafPendingRef.current = false;
      applyVbToDom(vbRef.current);
    });
  }, [applyVbToDom]);

  const isMobile = screenWidth <= 900;

  const getNodeRadius = useCallback((tier: string) => {
    if (!isMobile) return R[tier] ?? 14;
    return MOBILE_R[tier] ?? R[tier] ?? 14;
  }, [isMobile]);

  const mergedPath = useMemo(() => {
    const basePath = filteredPaths.find((p) => p.id === selectedPathId)
      ?? filteredPaths[0]
      ?? ALL_PATHS[0];

    const normalizedDataPath = normalizePathToken(currentPathwayData?.pathway ?? '');
    const normalizedCandidates = [
      normalizePathToken(basePath.id),
      normalizePathToken(basePath.label),
      normalizePathToken(basePath.god),
    ];

    const isMatchingCurrentPath = normalizedDataPath.length > 0
      && normalizedCandidates.includes(normalizedDataPath);

    return mergePathWithInnates(
      basePath,
      isMatchingCurrentPath ? currentPathwayData?.poderesInatos : undefined
    );
  }, [filteredPaths, selectedPathId, currentPathwayData?.pathway, currentPathwayData?.poderesInatos]);
  const path = mergedPath;
  // 🌟 PERF: Refs para dados de hover/lookup (acesso O(1) sem re-render)
  const nodeLookupRef = useRef<Map<string, { seq: Sequence; node: SkillNode }>>(new Map());
  const pathRef = useRef(path);
  pathRef.current = path;
  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;
  const keystonesRef = useRef(path.keystones);
  keystonesRef.current = path.keystones;
  // Sequence level from host: clamp to valid range (1..9).
  // Sequences with seqNum < sequenceLevel are considered "futuras" e não devem ser mostradas.
  const sequenceLevel = Math.max(1, Math.min(9, propSequence ?? 9));
  const currentPathBaseNodeIds = useMemo(() => {
    return new Set(
      path.sequences
        .flatMap((seq) => seq.nodes)
        .filter((node) => node.tier === "base")
        .map((node) => node.id)
    );
  }, [path]);
  const freeBaseUnlocksUsedInCurrentPath = useMemo(() => {
    let used = 0;
    for (const nodeId of freeUnlockedNodeIdsSet) {
      if (!unlocked.has(nodeId)) continue;
      if (currentPathBaseNodeIds.has(nodeId)) used += 1;
    }
    return used;
  }, [freeUnlockedNodeIdsSet, currentPathBaseNodeIds, unlocked]);
  const unlockedConstellationsInPath = useMemo(() => {
    return path.sequences.filter((seq) => !!seq && seq.seqNum >= sequenceLevel).length;
  }, [path, sequenceLevel]);
  const freeBaseUnlocksRemaining = Math.max(0, unlockedConstellationsInPath - freeBaseUnlocksUsedInCurrentPath);

  useEffect(() => {
    if (isMonsterMode) {
      setUnlocked(withCoreUnlocked(freeUnlockedNodeIdsSet, path));
    } else if (propUnlockedIds !== undefined) {
      setUnlocked(withCoreUnlocked(propUnlockedIds, path));
    }
  }, [propUnlockedIds, freeUnlockedNodeIdsSet, isMonsterMode, path, withCoreUnlocked]);

  useEffect(() => {
    const nextSelectedPath = filteredPaths.find((p) => p.id === selectedPathId);
    if (!nextSelectedPath && filteredPaths[0]) {
      setSelectedPathId(filteredPaths[0].id);
    }
  }, [filteredPaths, selectedPathId]);

  // ── Path switching
  function switchPath(p: Path) {
    setSelectedPathId(p.id);
    // Do not mutate unlocks/PA on path switching: host character state is the source of truth.
    setTooltip(null);
    onPathChange?.(p.id);
  }

  // ── Node toggle
  function toggleNode(nodeId: string) {
    const found = findNode(path, nodeId);
    if (!found) return;
    const { node } = found;
    if (node.tier === "core") return;

    if (isMonsterMode) {
      if (freeUnlockedNodeIdsSet.has(nodeId)) {
        // Verifica se algo depende deste node
        const hasDep = [...path.sequences.flatMap((s) => s ? s.nodes : []), ...path.keystones].some((n) => {
          const reqs = "requires" in n ? n.requires : [];
          return reqs.includes(nodeId) && freeUnlockedNodeIdsSet.has(n.id);
        });
        if (hasDep) {
          // 🌟 Respec Tool: pisca nodo e dependentes
          const deps = [...path.sequences.flatMap(s => s ? s.nodes : []), ...path.keystones]
            .filter(n => "requires" in n && n.requires.includes(nodeId) && freeUnlockedNodeIdsSet.has(n.id))
            .map(n => n.id);
          setRespecWarnIds(new Set([nodeId, ...deps]));
          setTimeout(() => setRespecWarnIds(new Set()), 1800);
          return;
        }

        const nextFree = new Set(freeUnlockedNodeIdsSet);
        nextFree.delete(nodeId);
        onFreeUnlockedNodeIdsChange?.(Array.from(nextFree));
        setFreeUnlockedNodeIdsSet(nextFree);
      } else {
        if (!canUnlock(nodeId, path, withCoreUnlocked(freeUnlockedNodeIdsSet, path))) return;

        const nextFree = new Set(freeUnlockedNodeIdsSet);
        nextFree.add(nodeId);
        onFreeUnlockedNodeIdsChange?.(Array.from(nextFree));
        setFreeUnlockedNodeIdsSet(nextFree);

        // 🌟 Shockwave VFX
        const swPos = nodeAbs(path.id, found.seq, found.node);
        const swId = `sw-${++shockwaveIdRef.current}`;
        setShockwaves(prev => [...prev, {id: swId, x: swPos.x, y: swPos.y}]);
        setTimeout(() => setShockwaves(prev => prev.filter(s => s.id !== swId)), 1500);
      }
      return;
    }

    const canUseFreeUnlock = node.tier === "base" && freeBaseUnlocksRemaining > 0;

    if (unlocked.has(nodeId)) {
      // Verifica se algo depende deste node
      const hasDep = [...path.sequences.flatMap((s) => s ? s.nodes : []), ...path.keystones].some((n) => {
        const reqs = "requires" in n ? n.requires : [];
        return reqs.includes(nodeId) && unlocked.has(n.id);
      });
      if (hasDep) {
        // 🌟 Respec Tool: pisca nodo e dependentes
        const deps = [...path.sequences.flatMap(s => s ? s.nodes : []), ...path.keystones]
          .filter(n => "requires" in n && n.requires.includes(nodeId) && unlocked.has(n.id))
          .map(n => n.id);
        setRespecWarnIds(new Set([nodeId, ...deps]));
        setTimeout(() => setRespecWarnIds(new Set()), 1800);
        return;
      }

      const next = new Set(unlocked);
      next.delete(nodeId);
      const nextIds = Array.from(next);
      onUnlockedChange?.(nextIds);
      setUnlocked(new Set(nextIds));
      const wasFreeUnlocked = freeUnlockedNodeIdsSet.has(nodeId);

      if (wasFreeUnlocked) {
        const nextFreeUnlocked = new Set(freeUnlockedNodeIdsSet);
        nextFreeUnlocked.delete(nodeId);
        const nextFreeUnlockedIds = Array.from(nextFreeUnlocked);
        onFreeUnlockedNodeIdsChange?.(nextFreeUnlockedIds);
        setFreeUnlockedNodeIdsSet(nextFreeUnlocked);
      } else {
        const newPa = pa + node.cost;
        const delta = newPa - pa;
        if (onPaChange) onPaChange(newPa, { delta, reason: "refund-node", itemId: nodeId }); else setLocalPa(newPa);
      }
    } else {
      if (!canUseFreeUnlock && !canUnlock(nodeId, path, unlocked)) return;
      if (!canUseFreeUnlock && pa < node.cost) return;

      const next = new Set(unlocked);
      next.add(nodeId);
      const nextIds = Array.from(next);
      onUnlockedChange?.(nextIds);
      setUnlocked(new Set(nextIds));

      // 🌟 Shockwave VFX
      const swPos = nodeAbs(path.id, found.seq, found.node);
      const swId = `sw-${++shockwaveIdRef.current}`;
      setShockwaves(prev => [...prev, {id: swId, x: swPos.x, y: swPos.y}]);
      setTimeout(() => setShockwaves(prev => prev.filter(s => s.id !== swId)), 1500);

      if (canUseFreeUnlock) {
        const nextFreeUnlocked = new Set(freeUnlockedNodeIdsSet);
        nextFreeUnlocked.add(nodeId);
        const nextFreeUnlockedIds = Array.from(nextFreeUnlocked);
        onFreeUnlockedNodeIdsChange?.(nextFreeUnlockedIds);
        setFreeUnlockedNodeIdsSet(nextFreeUnlocked);
      } else {
        const newPa = pa - node.cost;
        const delta = newPa - pa;
        if (onPaChange) onPaChange(newPa, { delta, reason: "unlock-node", itemId: nodeId }); else setLocalPa(newPa);
      }
    }
  }

  function toggleKeystone(k: Keystone) {
    if (isMonsterMode) {
      if (freeUnlockedNodeIdsSet.has(k.id)) {
        const nextFree = new Set(freeUnlockedNodeIdsSet);
        nextFree.delete(k.id);
        onFreeUnlockedNodeIdsChange?.(Array.from(nextFree));
        setFreeUnlockedNodeIdsSet(nextFree);
      } else {
        if (!canUnlockKeystone(k, withCoreUnlocked(freeUnlockedNodeIdsSet, path))) return;

        const nextFree = new Set(freeUnlockedNodeIdsSet);
        nextFree.add(k.id);
        onFreeUnlockedNodeIdsChange?.(Array.from(nextFree));
        setFreeUnlockedNodeIdsSet(nextFree);

        // 🌟 Shockwave VFX
        const swPos = keystonePositions.get(k.id) ?? keystonePos(k, path);
        const swId = `sw-${++shockwaveIdRef.current}`;
        setShockwaves(prev => [...prev, {id: swId, x: swPos.x, y: swPos.y}]);
        setTimeout(() => setShockwaves(prev => prev.filter(s => s.id !== swId)), 1500);
      }
      return;
    }

    if (unlocked.has(k.id)) {
      const next = new Set(unlocked);
      next.delete(k.id);
      const nextIds = Array.from(next);
      onUnlockedChange?.(nextIds);
      setUnlocked(new Set(nextIds));
      const newPa = pa + k.cost;
      const delta = newPa - pa;
      if (onPaChange) onPaChange(newPa, { delta, reason: "refund-keystone", itemId: k.id }); else setLocalPa(newPa);
    } else {
      if (!canUnlockKeystone(k, unlocked)) return;
      if (pa < k.cost) return;

      const next = new Set(unlocked);
      next.add(k.id);
      const nextIds = Array.from(next);
      onUnlockedChange?.(nextIds);
      setUnlocked(new Set(nextIds));

      // 🌟 Shockwave VFX
      const swPos = keystonePositions.get(k.id) ?? keystonePos(k, path);
      const swId = `sw-${++shockwaveIdRef.current}`;
      setShockwaves(prev => [...prev, {id: swId, x: swPos.x, y: swPos.y}]);
      setTimeout(() => setShockwaves(prev => prev.filter(s => s.id !== swId)), 1500);

      const newPa = pa - k.cost;
      const delta = newPa - pa;
      if (onPaChange) onPaChange(newPa, { delta, reason: "unlock-keystone", itemId: k.id }); else setLocalPa(newPa);
    }
  }

  // ── Hold-to-Unlock
  const HOLD_DURATION = 500;

  function startHold(nodeId: string) {
    if (holdTimerRef.current) return;
    setHoldNodeId(nodeId);
    holdTimerRef.current = setTimeout(() => {
      toggleNode(nodeId);
      setHoldNodeId(null);
      holdTimerRef.current = null;
    }, HOLD_DURATION);
  }

  function cancelHold() {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldNodeId(null);
  }

  function startHoldKeystone(k: Keystone) {
    if (holdTimerRef.current) return;
    setHoldNodeId(k.id);
    holdTimerRef.current = setTimeout(() => {
      toggleKeystone(k);
      setHoldNodeId(null);
      holdTimerRef.current = null;
    }, HOLD_DURATION);
  }

  // ─── EFFECTS ──────────────────────────────────────────────────────────────────
  // Initialize view only when the selected path changes.
  // This avoids forced recenter/zoom while unlocking nodes.
  useEffect(() => {
    if (!svgRef.current) return;

    const bcr = svgRef.current.getBoundingClientRect();
    const seq9 = path.sequences[0];
    const zoomFactor = screenWidth <= 600 ? 0.4 : screenWidth <= 900 ? 0.5 : 0.55;
    // Viewbox menor = zoom mais próximo das constelações ao carregar
    const startW = Math.max(600, bcr.width * zoomFactor);
    const startH = Math.max(300, bcr.height * zoomFactor);

    vbRef.current = {
      x: seq9.cx - startW / 2,
      y: seq9.cy - startH / 2,
      w: startW,
      h: startH,
    };
    setVb(vbRef.current);
    applyVbToDom(vbRef.current);
    initializedPathIdRef.current = path.id;
  }, [path.id, screenWidth]);

  useEffect(() => {
    const updateScreen = () => setScreenWidth(window.innerWidth);
    window.addEventListener("resize", updateScreen);
    window.addEventListener("orientationchange", updateScreen);
    return () => {
      window.removeEventListener("resize", updateScreen);
      window.removeEventListener("orientationchange", updateScreen);
    };
  }, []);

  // Helpers para limites de Pan (Trava a visão apenas na classe ativa)
  const getBounds = useCallback((p: Path) => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    p.sequences.forEach(s => {
      minX = Math.min(minX, s.cx);
      maxX = Math.max(maxX, s.cx);
      minY = Math.min(minY, s.cy);
      maxY = Math.max(maxY, s.cy);
    });
    return {
      minX: minX - 1000,
      maxX: maxX + 1000,
      minY: minY - 1000,
      maxY: maxY + 1000
    };
  }, []);

  const clampVb = useCallback((nx: number, ny: number, nw: number, nh: number, p: Path) => {
    const bounds = getBounds(p);
    const cx = Math.max(bounds.minX, Math.min(bounds.maxX, nx + nw / 2));
    const cy = Math.max(bounds.minY, Math.min(bounds.maxY, ny + nh / 2));
    return { x: cx - nw / 2, y: cy - nh / 2, w: nw, h: nh };
  }, [getBounds]);

  // Sistema Universal de Câmera (Fast Travel)
  const panToTarget = useCallback((tx: number, ty: number) => {
    if (!svgRef.current) return;
    const v = vbRef.current;
    scheduleVbFlush(clampVb(tx - v.w / 2, ty - v.h / 2, v.w, v.h, path));
  }, [path, clampVb, scheduleVbFlush]);

  const panToSeq = useCallback((seqId: string) => {
    const seq = path.sequences.find(s => s.id === seqId);
    if (!seq) return;
    panToTarget(seq.cx, seq.cy);
  }, [path, panToTarget]);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();

    // REDIRECIONADOR DE SCROLL PARA O PAINEL (PC)
    // Se o painel estiver aberto e o texto for maior que o container, o scroll desce o texto em vez de dar zoom
    const tooltipEl = document.querySelector('.st-tooltip') as HTMLElement;
    if (tooltipEl && tooltipEl.scrollHeight > tooltipEl.clientHeight) {
      tooltipEl.scrollTop += e.deltaY;
      return;
    }

    if (!svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const mouseXRel = (e.clientX - rect.left) / rect.width;
    const mouseYRel = (e.clientY - rect.top) / rect.height;

    const v = vbRef.current;
    const svgMouseX = v.x + mouseXRel * v.w;
    const svgMouseY = v.y + mouseYRel * v.h;
    const f = e.deltaY > 0 ? 1.15 : 0.85;

    let nw = Math.max(600, Math.min(CANVAS_W * 1.5, v.w * f));
    let nh = Math.max(300, Math.min(CANVAS_H * 1.5, v.h * f));
    const nx = svgMouseX - mouseXRel * nw;
    const ny = svgMouseY - mouseYRel * nh;

    scheduleVbFlush(clampVb(nx, ny, nw, nh, path));
  }, [path, clampVb, scheduleVbFlush]);

  // Adiciona o evento de forma "NÃO passiva" para bloquear o navegador sem warnings
  useEffect(() => {
    const svgElement = svgRef.current;
    if (svgElement) {
      svgElement.addEventListener("wheel", handleWheel, { passive: false });
      return () => {
        svgElement.removeEventListener("wheel", handleWheel);
      };
    }
  }, [handleWheel]);

  const onPointerEnd = useCallback((pointerId?: number) => {
    if (pointerId !== undefined) {
      activePointersRef.current.delete(pointerId);
    }

    if (activePointersRef.current.size === 0) {
      dragging.current = false;
      pinchStartRef.current = null;
    } else if (activePointersRef.current.size === 1) {
      const remaining = Array.from(activePointersRef.current.values())[0];
      lastMouse.current = { x: remaining.x, y: remaining.y };
      dragging.current = true;
      pinchStartRef.current = null;
    }
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;

    // Se tocar no fundo do espaço no celular, fecha o painel
    if (isMobile) {
      setTooltip(null);
    }

    svgRef.current.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      dragging.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      pinchStartRef.current = null;
    } else if (activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const p1 = pts[0];
      const p2 = pts[1];
      const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      pinchStartRef.current = { distance: dist, vb: vbRef.current };
      dragging.current = false;
    }
  }, [isMobile]);

  const onPointerMove = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    if (!activePointersRef.current.has(e.pointerId)) return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size >= 2) {
      const pts = Array.from(activePointersRef.current.values());
      const p1 = pts[0];
      const p2 = pts[1];
      const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      const midpointX = (p1.x + p2.x) / 2;
      const midpointY = (p1.y + p2.y) / 2;

      if (!pinchStartRef.current) {
        pinchStartRef.current = { distance: dist, vb: vbRef.current };
      }

      const rect = svgRef.current.getBoundingClientRect();
      const relX = (midpointX - rect.left) / rect.width;
      const relY = (midpointY - rect.top) / rect.height;
      const start = pinchStartRef.current;
      const scale = start.distance / dist;

      const nw = Math.max(600, Math.min(CANVAS_W * 1.5, start.vb.w * scale));
      const nh = Math.max(300, Math.min(CANVAS_H * 1.5, start.vb.h * scale));
      const anchorX = start.vb.x + relX * start.vb.w;
      const anchorY = start.vb.y + relY * start.vb.h;
      const nx = anchorX - relX * nw;
      const ny = anchorY - relY * nh;

      scheduleVbFlush(clampVb(nx, ny, nw, nh, path));
      return;
    }

    if (!dragging.current) return;
    const dxPx = e.clientX - lastMouse.current.x;
    const dyPx = e.clientY - lastMouse.current.y;
    lastMouse.current = { x: e.clientX, y: e.clientY };

    const v = vbRef.current;
    const dx = dxPx * (v.w / (svgRef.current?.clientWidth || 1));
    const dy = dyPx * (v.h / (svgRef.current?.clientHeight || 1));
    scheduleVbFlush(clampVb(v.x - dx, v.y - dy, v.w, v.h, path));
  }, [path, clampVb, scheduleVbFlush]);

  const onPointerUp = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    cancelHold();
    onPointerEnd(e.pointerId);

    if (svgRef.current?.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId);
    }
  }, [onPointerEnd, cancelHold]);

  const stopPropagation = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
  }, []);

  // 🌟 PERF: Cache de posições de todos os nodos (evita recalcular trigonometria)
  const nodePositions = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    for (const seq of path.sequences) {
      if (!seq || seq.seqNum < sequenceLevel) continue;
      for (const node of seq.nodes) {
        map.set(node.id, nodeAbs(path.id, seq, node));
      }
    }
    return map;
  }, [path, sequenceLevel]);

  // 🌟 PERF: Lookup O(1) de nodos por ID (evita findNode scans)
  const nodeLookup = useMemo(() => {
    const map = new Map<string, { seq: Sequence; node: SkillNode }>();
    for (const seq of path.sequences) {
      if (!seq || seq.seqNum < sequenceLevel) continue;
      for (const node of seq.nodes) {
        map.set(node.id, { seq, node });
      }
    }
    return map;
  }, [path, sequenceLevel]);

  const visibleNodesForKeystoneSpacing = useMemo(() => {
    return path.sequences
      .filter((seq): seq is Sequence => !!seq && seq.seqNum >= sequenceLevel)
      .flatMap((seq) =>
        seq.nodes.map((node) => ({
          id: node.id,
          tier: node.tier,
          pos: nodePositions.get(node.id) ?? nodeAbs(path.id, seq, node),
        }))
      );
  }, [path, sequenceLevel, nodePositions]);

  // ── Edge rendering
  // 🌟 PERF: Geometria das arestas separada do status active (evita recalcular posições ao unlock)
  const intraEdgeGeom = useMemo(() => {
    const edges: { x1:number; y1:number; x2:number; y2:number; r1:number; r2:number; t1:string; t2:string; key:string; fromId:string; toId:string }[] = [];
    for (const seq of path.sequences) {
      if (!seq || seq.seqNum < sequenceLevel) continue;
      for (const node of seq.nodes) {
        for (const reqId of node.requires) {
          const req = seq.nodes.find((n) => n.id === reqId);
          if (!req) continue;
          const a = nodePositions.get(req.id);
          const b = nodePositions.get(node.id);
          if (!a || !b) continue;
          const r1 = isMobile ? (MOBILE_R[req.tier] ?? R[req.tier] ?? 14) : (R[req.tier] ?? 14);
          const r2 = isMobile ? (MOBILE_R[node.tier] ?? R[node.tier] ?? 14) : (R[node.tier] ?? 14);
          edges.push({ x1:a.x, y1:a.y, x2:b.x, y2:b.y, r1, r2, t1: req.tier, t2: node.tier, key:`${reqId}->${node.id}`, fromId: reqId, toId: node.id });
        }
      }
    }
    return edges;
  }, [path, sequenceLevel, isMobile, nodePositions]);

  // 🌟 PERF: Set de arestas ativas (derivado do unlocked, O(n) leve)
  const activeEdgeSet = useMemo(() => {
    const s = new Set<string>();
    for (const e of intraEdgeGeom) {
      if (unlocked.has(e.fromId) && unlocked.has(e.toId)) s.add(e.key);
    }
    return s;
  }, [intraEdgeGeom, unlocked]);

  const visibleKeystones = useMemo(() => {
    return path.keystones.filter((k) => {
      return k.requires.every((reqId) => {
        const found = findNode(path, reqId);
        return !!found && found.seq.seqNum >= sequenceLevel;
      });
    });
  }, [path, sequenceLevel]);

  const keystonePositions = useMemo(() => {
    const positions = new Map<string, { x: number; y: number }>();
    const originPositions = new Map<string, { x: number; y: number }>();

    for (const k of visibleKeystones) {
      const basePos = keystonePos(k, path);
      positions.set(k.id, { ...basePos });
      originPositions.set(k.id, { ...basePos });
    }

    const ksMinDist = 360;
    const ksToCoreMinDist = 400;
    const ksToBaseMinDist = 300;
    const ksToSupportMinDist = 240;
    // 🌟 PERF: reduzido iterações de 18 para 12, usa distância quadrada para early exit
    const relaxIters = 12;
    const springBack = 0.08;
    const maxDisplacement = 400;

    const nodeMinDistance = (tier: NodeTier) => {
      if (tier === "core") return ksToCoreMinDist;
      if (tier === "base") return ksToBaseMinDist;
      return ksToSupportMinDist;
    };

    for (let i = 0; i < relaxIters; i++) {
      for (let a = 0; a < visibleKeystones.length; a++) {
        for (let b = a + 1; b < visibleKeystones.length; b++) {
          const ka = visibleKeystones[a];
          const kb = visibleKeystones[b];
          const pa = positions.get(ka.id);
          const pb = positions.get(kb.id);
          if (!pa || !pb) continue;

          const dx = pa.x - pb.x;
          const dy = pa.y - pb.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 >= ksMinDist * ksMinDist) continue;

          const dist = Math.sqrt(dist2) || 0.0001;
          const overlap = ksMinDist - dist;
          const nx = dx / dist;
          const ny = dy / dist;
          const push = overlap * 0.5;

          pa.x += nx * push;
          pa.y += ny * push;
          pb.x -= nx * push;
          pb.y -= ny * push;
        }
      }

      for (const k of visibleKeystones) {
        const pk = positions.get(k.id);
        if (!pk) continue;

        for (const node of visibleNodesForKeystoneSpacing) {
          const minDist = nodeMinDistance(node.tier);
          const dx = pk.x - node.pos.x;
          const dy = pk.y - node.pos.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 >= minDist * minDist) continue;

          const dist = Math.sqrt(dist2) || 0.0001;
          const overlap = minDist - dist;
          const nx = dx / dist;
          const ny = dy / dist;

          pk.x += nx * overlap * 0.35;
          pk.y += ny * overlap * 0.35;
        }

        const origin = originPositions.get(k.id);
        if (!origin) continue;

        pk.x += (origin.x - pk.x) * springBack;
        pk.y += (origin.y - pk.y) * springBack;

        const fromOriginX = pk.x - origin.x;
        const fromOriginY = pk.y - origin.y;
        const fromOriginDist = Math.hypot(fromOriginX, fromOriginY);
        if (fromOriginDist > maxDisplacement) {
          const scale = maxDisplacement / fromOriginDist;
          pk.x = origin.x + fromOriginX * scale;
          pk.y = origin.y + fromOriginY * scale;
        }
      }
    }

    return positions;
  }, [path.id, sequenceLevel, visibleKeystones, visibleNodesForKeystoneSpacing]);


  // Linhas dos keystones
  const keystoneEdgeGeom = useMemo(() => {
    const keyR = 18;
    return path.keystones.flatMap((k) => {
      const allReqVisible = k.requires.every(reqId => {
        const f = nodeLookup.get(reqId);
        return !!f && f.seq.seqNum >= sequenceLevel;
      });
      if (!allReqVisible) return [];
      const posK = keystonePositions.get(k.id) ?? keystonePos(k, path);
      return k.requires.map((reqId) => {
        const found = nodeLookup.get(reqId);
        if (!found) return null;
        const pos = nodePositions.get(reqId);
        if (!pos) return null;
        return { x1:pos.x, y1:pos.y, x2:posK.x, y2:posK.y, r1: getNodeRadius(found.node.tier), r2: keyR, t1: found.node.tier as NodeTier, t2: 'keystone', key:`k-${reqId}-${k.id}`, reqId, keystoneId: k.id };
      }).filter((x): x is { x1:number; y1:number; x2:number; y2:number; r1:number; r2:number; t1:NodeTier; t2:string; key:string; reqId:string; keystoneId:string } => !!x);
    });
  }, [path, sequenceLevel, keystonePositions, nodePositions, nodeLookup, getNodeRadius, keystonePos]);

  const panToKeystone = useCallback((keystoneId: string) => {
    const pos = keystonePositions.get(keystoneId);
    if (!pos) return;
    panToTarget(pos.x, pos.y);
  }, [keystonePositions, panToTarget]);

  const panToNode = useCallback((nodeId: string) => {
    for (const seq of path.sequences) {
      if (!seq) continue;
      const node = seq.nodes.find(n => n.id === nodeId);
      if (node) {
        const pos = nodeAbs(path.id, seq, node);
        panToTarget(pos.x, pos.y);
        return;
      }
    }
  }, [path, panToTarget]);

  // 🌟 PERF: Mapa de adjacência para hover (O(1) lookup)
  const nodeAdjacency = useMemo(() => {
    const map = new Map<string, { relatedNodeIds: string[]; relatedKeystoneIds: string[] }>();
    for (const seq of path.sequences) {
      if (!seq || seq.seqNum < sequenceLevel) continue;
      for (const node of seq.nodes) {
        let entry = map.get(node.id);
        if (!entry) { entry = { relatedNodeIds: [], relatedKeystoneIds: [] }; map.set(node.id, entry); }
        for (const reqId of node.requires) {
          let reqEntry = map.get(reqId);
          if (!reqEntry) { reqEntry = { relatedNodeIds: [], relatedKeystoneIds: [] }; map.set(reqId, reqEntry); }
          reqEntry.relatedNodeIds.push(node.id);
        }
      }
    }
    for (const k of path.keystones) {
      const allReqVisible = k.requires.every(reqId => !!nodeLookup.get(reqId));
      if (!allReqVisible) continue;
      for (const reqId of k.requires) {
        let entry = map.get(reqId);
        if (!entry) { entry = { relatedNodeIds: [], relatedKeystoneIds: [] }; map.set(reqId, entry); }
        entry.relatedKeystoneIds.push(k.id);
      }
    }
    return map;
  }, [path, sequenceLevel, nodeLookup]);

  // 🌟 PERF: hoveredNodeLinks usa adjacency map (O(grau) em vez de O(todos nodos))
  const hoveredNodeLinks = useMemo(() => {
    const relatedNodeIds = new Set<string>([hoveredNodeId || '']);
    const relatedKeystoneIds = new Set<string>();
    if (!hoveredNodeId) return { relatedNodeIds, relatedKeystoneIds };
    relatedNodeIds.add(hoveredNodeId);
    const entry = nodeAdjacency.get(hoveredNodeId);
    if (entry) {
      for (const id of entry.relatedNodeIds) relatedNodeIds.add(id);
      for (const id of entry.relatedKeystoneIds) relatedKeystoneIds.add(id);
    }
    return { relatedNodeIds, relatedKeystoneIds };
  }, [hoveredNodeId, nodeAdjacency]);

  // 🌟 Pathfinder: corrente de requisitos do nodo hovered até o jogador
  const pathfinderChain = useMemo(() => {
    if (!hoveredNodeId) return [] as string[];
    const chain: string[] = [];
    let currentId: string | null = hoveredNodeId;
    const visited = new Set<string>();
    while (currentId && !visited.has(currentId)) {
      visited.add(currentId);
      chain.push(currentId);
      if (unlocked.has(currentId)) break;
      const found = nodeLookup.get(currentId);
      if (!found) break;
      const nextReq = found.node.requires.find(r => !unlocked.has(r));
      if (!nextReq) break;
      currentId = nextReq;
    }
    return chain;
  }, [hoveredNodeId, nodeLookup, unlocked]);

  const pathfinderPositions = useMemo(() => {
    return pathfinderChain
      .map(id => {
        const pos = nodePositions.get(id);
        return pos ? { id, pos } : null;
      })
      .filter(Boolean) as { id: string; pos: { x: number; y: number } }[];
  }, [pathfinderChain, nodePositions]);

  // ── Unlock count por sequência (para footer)
  const seqProgress = useMemo(() => path.sequences.map((seq) => ({
    seq,
    total: seq.nodes.length,
    done:  seq.nodes.filter((n) => unlocked.has(n.id)).length,
  })), [path, unlocked]);

  // Sync refs para hover effect (executa todo render, barato)
  nodeLookupRef.current = nodeLookup;
  pathRef.current = path;
  unlockedRef.current = unlocked;
  keystonesRef.current = path.keystones;

  // 🌟 PERF: Hover detection via document-level pointermove (sem handlers inline nos nodos)
  const hoveredRef = useRef<string | null>(null);
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (dragging.current) return;
      const target = (e.target as Element)?.closest('[data-st-interactive]');
      const id = target?.getAttribute('data-node-id') || target?.getAttribute('data-keystone-id') || null;
      if (id === hoveredRef.current) return;
      hoveredRef.current = id;
      if (id) {
        const isNode = target?.hasAttribute('data-node-id');
        if (isNode) {
          const meta = nodeLookupRef.current.get(id);
          if (meta) {
            setHoveredNodeId(id);
            setHoveredKeystoneId(null);
            setTooltip({
              label: meta.node.label,
              tier: meta.node.tier,
              cost: meta.node.cost,
              description: meta.node.description,
              requires: meta.node.requires,
              unlocked: unlockedRef.current.has(id),
              pathColor: pathRef.current.color,
              screenX: e.clientX,
              screenY: e.clientY,
            });
          }
        } else {
          const k = keystonesRef.current.find(k => k.id === id);
          if (k) {
            setHoveredNodeId(null);
            setHoveredKeystoneId(id);
            setTooltip({
              label: k.label,
              tier: 'keystone',
              cost: k.cost,
              description: k.description,
              requires: k.requires,
              unlocked: unlockedRef.current.has(id),
              pathColor: pathRef.current.color,
              screenX: e.clientX,
              screenY: e.clientY,
            });
          }
        }
      } else {
        setHoveredNodeId(null);
        setHoveredKeystoneId(null);
        setTooltip(null);
      }
    };
    document.addEventListener('pointermove', onPointerMove);
    return () => document.removeEventListener('pointermove', onPointerMove);
  }, []);

  return (
    <div className={`st-root ${mode === 'fullscreen' ? 'st-root--fullscreen' : 'st-root--embedded'}`}>

      {onBack && (
        <button
          onClick={onBack}
          className="st-back-btn"
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            zIndex: 99999,
            background: 'linear-gradient(135deg, #d4a359 0%, #b27a2a 100%)',
            color: '#000',
            fontWeight: 'bold',
            border: 'none',
            padding: '8px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.4)',
            fontFamily: "'Cinzel', serif",
            fontSize: '0.85rem'
          }}
        >
          ← Confirmar e Voltar
        </button>
      )}

      {isMonsterMode && (
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          zIndex: 99999,
          background: 'rgba(169, 120, 248, 0.2)',
          border: '1px solid rgba(169, 120, 248, 0.5)',
          borderRadius: '6px',
          padding: '6px 14px',
          color: '#c084fc',
          fontSize: '0.85rem',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
          pointerEvents: 'none'
        }}>
          <span>👾 MODO AMEAÇA / MONSTRO (Habilidades Gratuitas)</span>
        </div>
      )}

      {/* ── PATH SELECTOR ─────────────────────────────── */}
      <div className="st-pathbar" style={{ marginTop: (onBack || isMonsterMode) ? '50px' : '0px' }}>
        <span className="st-pathbar-label">CAMINHO</span>
        <div className="st-pathbar-list">
          {filteredPaths.map((p) => (
            <button
              key={p.id}
              className={`st-path-btn ${p.id === selectedPathId ? "active" : ""}`}
              style={{ "--path-color": p.color } as React.CSSProperties}
              onClick={() => switchPath(p)}
            >
              {p.label}
            </button>
          ))}
        </div>
        {isMonsterMode ? (
          <div className="st-pa">
            <span className="st-pa-label" style={{ color: '#c084fc' }}>MODO MONSTRO</span>
            <span className="st-pa-value" style={{ color: '#c084fc' }}>SEM CUSTO</span>
          </div>
        ) : (
          <div className="st-pa">
            <span className="st-pa-label">PA</span>
            <span className="st-pa-value" style={{ color: path.color }}>{pa}</span>
            <span className="st-pa-free" title="1 nodo base grátis por constelação liberada em cada caminho">Base gratis: {freeBaseUnlocksRemaining}/{unlockedConstellationsInPath}</span>
          </div>
        )}
      </div>

      {/* ── HEADER ────────────────────────────────────── */}
      <header className="st-header">
        <div>
          <p className="st-eyebrow" style={{ color: path.color }}>{path.god}</p>
          <h1 className="st-title" style={{ color: path.color }}>{path.label}</h1>
          <p className="st-subtitle">{path.description}</p>
        </div>
        <div className="st-legend">
          {[
            { tier:"core",     label:"Poder Inato" },
            { tier:"base",     label:"Nodo Base" },
            { tier:"support",  label:"Satélite" },
            { tier:"keystone", label:"Pedra Angular" },
          ].map(({ tier, label }) => (
            <div key={tier} className={`st-legend-item legend-${tier}`}>
              <span className="st-legend-dot" />
              <span>{label}</span>
            </div>
          ))}
          <span className="st-legend-hint">Scroll · Arraste</span>
        </div>
      </header>

      {/* ── CANVAS ────────────────────────────────────── */}
      <div className="st-canvas">
        {/* Fundo Nebuloso Absoluto com Parallax suave */}
        <div className="st-space-bg">
        <div className="st-nebula st-nebula-blue" ref={nebulaBlueRef} />
          <div className="st-nebula st-nebula-purple" ref={nebulaPurpleRef} />
          <div className="st-nebula st-nebula-gold" ref={nebulaGoldRef} />
        </div>

        <svg
          ref={svgRef}
          className="st-svg"
          viewBox={`${vbRef.current.x} ${vbRef.current.y} ${vbRef.current.w} ${vbRef.current.h}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => { onPointerEnd(); setTooltip(null); hoveredRef.current = null; setHoveredNodeId(null); setHoveredKeystoneId(null); }}
          style={{ cursor: dragging.current ? "grabbing" : "grab" }}
        >
          <defs>
            {/* Stars pattern */}
            <pattern id="stars" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
              {Array.from({ length: 18 }, (_, i) => (
                <circle
                  key={i}
                  cx={((i * 73 + 13) % 118) + 1}
                  cy={((i * 47 + 31) % 118) + 1}
                  r={i % 4 === 0 ? 1.4 : i % 3 === 0 ? 0.9 : 0.5}
                  fill="#ffffff"
                  opacity={0.12 + (i % 5) * 0.06}
                />
              ))}
            </pattern>
            {/* 🌟 PERF FIX 1: O 'super-glow' foi otimizado!
                Antes ele calculava 3 desfoques gigantes. Agora ele usa apenas 1 camada leve. */}
            <filter id="super-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* 🌟 PERF FIX 2: O filtro "mist-filter" que travava a tela foi DELETADO. */}

            {/* Halo gradients per sequence */}
            {path.sequences.map((seq) => (
              <radialGradient key={seq.id} id={`halo-${seq.id}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%"   stopColor={path.color} stopOpacity="0.10" />
                <stop offset="100%" stopColor={path.color} stopOpacity="0"    />
              </radialGradient>
            ))}
          </defs>

          {/* ── Background: Apenas estrelas; o radial foi substituído pelo css */}
          <rect x="-1000" y="-1000" width={CANVAS_W * 2} height={CANVAS_H * 2} fill="url(#stars)" />

          {/* ── Sequence labels & halos & Mist ── */}
          {path.sequences.map((seq, idx) => {
            if (!seq) return null;
            // hide sequences that are in the future relative to the host sequence
            const visibleByLevel = seq.seqNum >= sequenceLevel;
            if (!visibleByLevel) return null;

            const prevSeq = idx === 0 ? null : path.sequences[idx-1];
            const isPrevUnlocked = !prevSeq || unlocked.has(prevSeq.nodes.find(n => n.tier === 'core')?.id || '');
            const isSeqVisible = isPrevUnlocked;

            return (
              <g key={seq.id}>
                {/* 🌟 PERF FIX 3: Remoção da tag <rect> de névoa animada pesada */}

                {/* Halo glow */}
                <ellipse cx={seq.cx} cy={seq.cy} rx={240} ry={240} fill={`url(#halo-${seq.id})`} />

                {/* Seq number badge */}
                <text x={seq.cx} y={seq.cy - 310} textAnchor="middle"
                  fill={path.color} opacity={isSeqVisible ? "0.4" : "0.1"} fontSize="11"
                  fontFamily="'Cinzel',serif" letterSpacing="4">
                  SEQ {seq.seqNum}
                </text>
                {/* Label */}
                <text x={seq.cx} y={seq.cy - 290} textAnchor="middle"
                  fill={path.color} opacity={isSeqVisible ? "0.9" : "0.2"} fontSize="16"
                  fontFamily="'Cinzel',serif" letterSpacing="2" fontWeight="700">
                  {seq.label.toUpperCase()}
                </text>
                {/* Focus */}
                <text x={seq.cx} y={seq.cy - 270} textAnchor="middle"
                  fill={path.color} opacity={isSeqVisible ? "0.5" : "0.1"} fontSize="11"
                  fontFamily="'Cormorant Garamond',serif" fontStyle="italic">
                  {seq.focus}
                </text>
              </g>
            );
          })}


          {/* ── Intra-sequence edges (constelação interna) */}
          {intraEdgeGeom.map((e) => {
            const isHoverLinked = !!hoveredNodeId && (e.fromId === hoveredNodeId || e.toId === hoveredNodeId);
            const start = getBoundaryPoint(e.x1, e.y1, e.t1, e.r1, e.x2, e.y2, false);
            const end = getBoundaryPoint(e.x2, e.y2, e.t2, e.r2, e.x1, e.y1, e.t2 === 'keystone');

            const isParentUn = unlocked.has(e.fromId);
            const isNodeUn = unlocked.has(e.toId);

            const eActive = isParentUn && isNodeUn;
            const eAvail = isParentUn && !isNodeUn;

            const lineOpacity = isHoverLinked ? 1 : eActive ? 0.9 : eAvail ? 0.5 : 0;
            const strokeDash = isHoverLinked ? "none" : eActive ? "none" : eAvail ? "4 6" : "1 12";
            const strokeColor = isHoverLinked ? "#fff8ea" : eActive ? path.color : eAvail ? path.color : "transparent";

            return (
              <g key={e.key} style={{ ...getBranchStyle(e.toId) }}>
                {isHoverLinked && (
                  <line
                    x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                    stroke={path.color} strokeWidth={8}
                    opacity={0.2} strokeLinecap="round" filter="url(#super-glow)"
                  />
                )}
                {eActive && (
                  <line
                    x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                    stroke={path.color} strokeWidth={5}
                    opacity={0.3} strokeLinecap="round" filter="url(#super-glow)"
                  />
                )}
                <line
                  x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                  stroke={strokeColor}
                  strokeWidth={isHoverLinked ? 3.2 : eActive ? 2 : 1.2}
                  opacity={lineOpacity}
                  strokeDasharray={strokeDash}
                  strokeLinecap="round"
                />
                {eActive && (
                  <line
                    x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                    stroke="#fffde7" strokeWidth={0.8}
                    opacity={0.8} strokeLinecap="round"
                    className="st-energy-flow"
                  />
                )}
              </g>
            );
          })}

          {/* ── Shockwave VFX Rings */}
          {shockwaves.map((sw) => (
            <g key={sw.id} transform={`translate(${sw.x}, ${sw.y})`} className="st-shockwave">
              <circle r={0} fill="none" stroke={path.color} strokeWidth={4} opacity={0.8} />
            </g>
          ))}

          {/* ── Pathfinder Neon Trail */}
          {pathfinderPositions.length > 1 && pathfinderPositions.slice(0, -1).map((curr, i) => {
            const next = pathfinderPositions[i + 1];
            return (
              <g key={`pf-${curr.id}`}>
                <line x1={curr.pos.x} y1={curr.pos.y} x2={next.pos.x} y2={next.pos.y}
                  stroke={path.color} strokeWidth={8} opacity={0.25} strokeLinecap="round"
                  filter="url(#super-glow)" />
                <line x1={curr.pos.x} y1={curr.pos.y} x2={next.pos.x} y2={next.pos.y}
                  stroke="#fffde7" strokeWidth={2.5} opacity={0.9} strokeLinecap="round"
                  className="st-pathfinder-beam" />
                <line x1={curr.pos.x} y1={curr.pos.y} x2={next.pos.x} y2={next.pos.y}
                  stroke="#fffde7" strokeWidth={0.8} opacity={0.6} strokeLinecap="round" />
              </g>
            );
          })}

          {/* ── 3.5 Dynamic Keystone Hover Paths (ARPG Highlight) */}
          {hoveredKeystoneId && path.keystones.find(k => k.id === hoveredKeystoneId)?.requires.map(reqId => {
            const k = path.keystones.find(ki => ki.id === hoveredKeystoneId);
            if (!k) return null;
            const start = keystonePositions.get(k.id) ?? keystonePos(k, path);

            // Localizar o nodo de requisito em qualquer sequência do caminho
            let targetNode = null;
            let targetSeq = null;
            for (const s of path.sequences) {
              if (!s) continue;
              const n = s.nodes.find(node => node.id === reqId);
              if (n) { targetNode = n; targetSeq = s; break; }
            }
            if (!targetNode || !targetSeq) return null;
            const end = nodeAbs(path.id, targetSeq, targetNode);

            return (
              <g key={`dyn-${reqId}`} className="st-dynamic-beam-group">
                <line
                  x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                  stroke={path.color} strokeWidth="12"
                  opacity="0.2" filter="url(#super-glow)"
                />
                <line
                  x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                  stroke={path.color} strokeWidth="2.5"
                  className="st-dynamic-beam"
                />
                <line
                  x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                  stroke="#fffde7" strokeWidth="0.8"
                  opacity="0.8"
                />
              </g>
            );
          })}

          {/* ── Keystone edges (Linhas Roxas para não se perderem no mapa) */}
          {keystoneEdgeGeom.map((e) => {
            const isHoverLinked = !!hoveredNodeId && e.reqId === hoveredNodeId;
            const eActive = unlocked.has(e.reqId) && unlocked.has(e.keystoneId);
            const start = getBoundaryPoint(e.x1, e.y1, e.t1, e.r1, e.x2, e.y2, false);
            const end = getBoundaryPoint(e.x2, e.y2, e.t2, e.r2, e.x1, e.y1, e.t2 === 'keystone');
            return (
              <g key={e.key}>
                {isHoverLinked && (
                  <path
                    d={`M ${start.x} ${start.y} Q ${(start.x + end.x)/2 - (end.y - start.y)*0.25} ${(start.y + end.y)/2 + (end.x - start.x)*0.25} ${end.x} ${end.y}`}
                    fill="none"
                    stroke={path.color} strokeWidth={9}
                    opacity={0.26}
                    strokeLinecap="round"
                    filter="url(#super-glow)"
                  />
                )}
                {/* Ambient energy curve */}
                {eActive && (
                  <path
                    d={`M ${start.x} ${start.y} Q ${(start.x + end.x)/2 - (end.y - start.y)*0.25} ${(start.y + end.y)/2 + (end.x - start.x)*0.25} ${end.x} ${end.y}`}
                    fill="none"
                    stroke="#d070ff" strokeWidth={8}
                    opacity={0.25}
                    strokeLinecap="round"
                    filter="url(#super-glow)"
                  />
                )}
                <path
                  d={`M ${start.x} ${start.y} Q ${(start.x + end.x)/2 - (end.y - start.y)*0.25} ${(start.y + end.y)/2 + (end.x - start.x)*0.25} ${end.x} ${end.y}`}
                  fill="none"
                  stroke={isHoverLinked ? "#fff8ea" : eActive ? "#d070ff" : "rgba(180, 100, 255, 0.4)"}
                  strokeWidth={isHoverLinked ? 3.6 : eActive ? 3 : 1.5}
                  opacity={isHoverLinked ? 1 : eActive ? 1 : 0.7}
                  strokeDasharray={isHoverLinked ? "none" : eActive ? "none" : "4 6"}
                  strokeLinecap="round"
                />
                {/* Central energy core */}
                {eActive && (
                  <path
                    d={`M ${start.x} ${start.y} Q ${(start.x + end.x)/2 - (end.y - start.y)*0.25} ${(start.y + end.y)/2 + (end.x - start.x)*0.25} ${end.x} ${end.y}`}
                    fill="none"
                    stroke="#fffde7" strokeWidth={1}
                    opacity={0.9} strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}

          {/* ── 4. Renderização Física das Keystones como Estrelas Diamantadas */}
          {path.keystones && path.keystones.map((k) => {
            // hide keystones that connect to future sequences
            const allReqVisible = k.requires.every(reqId => {
              const f = findNode(path, reqId);
              return !!f && f.seq.seqNum >= sequenceLevel;
            });
            if (!allReqVisible) return null;

            const isUn = unlocked.has(k.id);
            const canUn = canUnlockKeystone(k, unlocked);
            const isHoverLinked = !!hoveredNodeId && hoveredNodeLinks.relatedKeystoneIds.has(k.id);
            const fallbackPos = keystonePos(k, path);
            const { x: mx, y: my } = keystonePositions.get(k.id) ?? fallbackPos;
            return (
              <g
                key={k.id}
                data-st-interactive="true"
                data-keystone-id={k.id}
                transform={`translate(${mx}, ${my})`}
                className={canUn ? "st-node-unlocked" : "st-node-locked"}
                style={{ cursor: "pointer" }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const isRightClick = e.button === 2 || (e.nativeEvent && (e.nativeEvent.button === 2 || e.nativeEvent.which === 3));
                  if (isRightClick) {
                    e.preventDefault();
                    if (k.description) setGlossaryModalDesc(k.description);
                    return;
                  }
                  toggleKeystone(k);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (k.description) {
                    setGlossaryModalDesc(k.description);
                  }
                }}
              >
                {/* Hold progress ring */}
                {holdNodeId === k.id && (
                  <circle r={30} fill="none" stroke="#fffde7" strokeWidth={2.5} strokeLinecap="round" className="st-hold-ring" />
                )}
                {/* Star shape for Keystone (8-pointed) */}
                <polygon
                  points={star8Points(16, 22)}
                  fill={isUn ? "#fffde7" : "#0d0518"}
                  stroke={isHoverLinked ? "#fff8ea" : isUn ? "#fffde7" : path.color}
                  strokeWidth={isHoverLinked ? 3 : isUn ? 0 : 2}
                  filter={isUn ? "url(#super-glow)" : undefined}
                />

                {/* Orbital Ring Se desbloqueado */}
                {isUn && (
                  <polygon className="st-orbital-layer" points={star8Points(24, 28)} fill="none" stroke="#fffde7" strokeWidth="1" strokeDasharray="4 6" opacity="0.6"/>
                )}

                {/* Keystone Label */}
                <text y={38} textAnchor="middle"
                  fill={isHoverLinked ? "#ffffff" : isUn ? "#fff8ea" : canUn ? "#f0dcff" : "#8b73a6"}
                  fontSize="11.5" fontFamily="'Cinzel',serif" fontWeight="700" letterSpacing="1"
                  opacity={isHoverLinked ? 1 : isUn ? 1 : canUn ? 0.96 : 0.74}
                  stroke="#02040a"
                  strokeWidth="2.2"
                  paintOrder="stroke"
                >
                  {k.label.toUpperCase()}
                </text>
                {!isUn && (
                  <text y={52} textAnchor="middle"
                    fill={canUn ? "#e7c7ff" : "#8b73a6"} fontSize="9.5" opacity="0.9"
                    fontFamily="'Cormorant Garamond',serif"
                    stroke="#02040a"
                    strokeWidth="1.8"
                    paintOrder="stroke">
                    {k.cost} PA
                  </text>
                )}
              </g>
            );
          })}

          {/* ── Nodos Circulares (Core, Base, Support) */}
          {path.sequences.map((seq) => {
            // hide all nodes for sequences that are in the future
            if (seq.seqNum < sequenceLevel) return null;
            return seq.nodes.map((node) => {
              const pos      = nodeAbs(path.id, seq, node);
              const isUn     = unlocked.has(node.id);
              const isFreeUnlockAvailable = node.tier === "base" && freeBaseUnlocksRemaining > 0;
              const canAffordNode = pa >= node.cost;
              const avail    = !isUn && (isFreeUnlockAvailable || canUnlock(node.id, path, unlocked)) && (canAffordNode || isFreeUnlockAvailable);
              const isHoverLinked = !!hoveredNodeId && hoveredNodeLinks.relatedNodeIds.has(node.id);
              const r        = getNodeRadius(node.tier);
              const stroke   = isUn ? path.color : avail ? path.color : TIER_STROKE_LOCKED;

              // Spotlight: ao passar o mouse em algo, escurece o resto
              const isHoveringAny = !!hoveredNodeId || !!hoveredKeystoneId;
              let opacity  = isUn ? 1 : avail ? 0.75 : 0.3;
              if (isHoveringAny) {
                opacity = isHoverLinked ? 1 : 0.1;
              }
              const isRespecWarn = respecWarnIds.has(node.id);
              const hitAreaR = node.tier === "core" ? r : r + (isMobile ? 12 : 6);

              return (
                <g key={node.id}
                  data-st-interactive="true"
                  data-node-id={node.id}
                  data-node-tier={node.tier}
                  transform={`translate(${pos.x},${pos.y})`}
                  className={isRespecWarn ? "st-respec-warn" : ""}
                  style={{ cursor: node.tier === "core" ? "default" : avail || isUn ? "pointer" : "not-allowed", ...getBranchStyle(node.id) }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    const isRightClick = e.button === 2 || (e.nativeEvent && (e.nativeEvent.button === 2 || e.nativeEvent.which === 3));
                    if (isRightClick) {
                      e.preventDefault();
                      if (node.description) setGlossaryModalDesc(node.description);
                      return;
                    }
                    if (node.tier !== 'core') {
                      toggleNode(node.id);
                    }
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (node.description) {
                      setGlossaryModalDesc(node.description);
                    }
                  }}
                >
                  <circle r={hitAreaR} fill="transparent" />
                  {/* 🌟 Hold progress ring */}
                  {holdNodeId === node.id && (
                    <circle r={Math.max(r + 8, 28)} fill="none" stroke="#fffde7" strokeWidth={2.5} strokeLinecap="round" className="st-hold-ring" />
                  )}
                  {/* 🌟 Respec warning overlay */}
                  {isRespecWarn && <circle r={0} fill="none" stroke="#ff3333" strokeWidth={3} className="st-respec-pulse" />}
                  {/* Halos quando desbloqueado */}
                  {isUn && <circle r={r + 18} fill={path.color} opacity="0.05" />}
                  {isUn && <circle r={r + 9}  fill={path.color} opacity="0.10" />}
                  {isHoverLinked && <circle r={r + 16} fill={path.color} opacity="0.15" filter="url(#super-glow)" />}

                  {/* Shape */}
                  {node.tier === "core" ? (
                    <>
                      {/* Anéis Giratórios Constelares (Camadas Múltiplas) */}
                      <g className="st-orbital-layer">
                        <circle r={r + 14} fill="none" stroke={isUn ? path.color : "rgba(50, 100, 150, 0.3)"} strokeWidth="1" strokeDasharray="5 6" />
                        <circle r={r + 22} fill="none" stroke={isUn ? path.color : "rgba(50, 100, 150, 0.15)"} strokeWidth="0.5" strokeDasharray="10 10" opacity="0.4" />
                        {isUn && <circle r={4} cx={r+14} cy="0" fill="#fffde7" filter="url(#super-glow)" />}
                      </g>
                      <g className="st-orbital-layer-reverse" style={{ opacity: 0.6 }}>
                        <circle r={r + 18} fill="none" stroke={isUn ? path.color : "rgba(50, 100, 150, 0.2)"} strokeWidth="0.8" strokeDasharray="3 8" />
                      </g>

                      <circle r={r} fill={isUn ? "#fffde7" : "#02040a"} stroke={path.color} strokeWidth={isUn ? 0 : 2.5}
                        filter={isUn ? "url(#super-glow)" : undefined} opacity={opacity}
                        className={avail ? "node-available" : ""} />

                      {!isUn && <circle r={r * 0.2} fill={path.color} opacity="0.4" />}
                    </>
                  ) : node.tier === "base" ? (
                    <>
                      <g className="st-orbital-layer-reverse">
                        <circle r={r + 10} fill="none" stroke={isUn ? path.color : "rgba(50, 100, 150, 0.3)"} strokeWidth="0.8" strokeDasharray="2 4" />
                        {isUn && <circle r={3} cx={r+10} cy="0" fill="#fffde7" filter="url(#super-glow)" />}
                      </g>

                      <polygon
                        points={hexPoints(r + 2)}
                        fill={isUn ? "#fffde7" : "#02040a"}
                        stroke={isHoverLinked ? "#fff8ea" : stroke}
                        strokeWidth={isHoverLinked ? 2.6 : isUn ? 0 : 1.5}
                        filter={isUn ? "url(#super-glow)" : undefined}
                        opacity={opacity}
                        className={avail ? "node-available" : ""}
                      />
                      {avail && !isUn && <circle r={r * 0.3} fill={path.color} opacity="0.5" />}
                    </>
                  ) : (
                    /* Support: estrela circular pura */
                    <>
                      <circle r={r} fill={isUn ? "#fffde7" : "#02040a"} stroke={stroke} strokeWidth={isUn ? 0 : 1}
                        filter={isUn ? "url(#super-glow)" : undefined}
                        opacity={opacity}
                        className={avail ? "node-available" : ""} />
                      {avail && !isUn && <circle r={r * 0.35} fill={path.color} opacity="0.45" />}
                      {isHoverLinked && <circle r={r + 2.5} fill="none" stroke="#fff8ea" strokeWidth="1.6" opacity="0.95" />}
                    </>
                  )}

                  {/* Label */}
                  <text y={r + 32} textAnchor="middle"
                    fill={isHoverLinked ? "#ffffff" : isUn ? "#fff8ea" : avail ? "#e3efff" : "#9aaecc"}
                    fontSize={node.tier === "core" ? "13" : node.tier === "base" ? "10" : "9.5"}
                    fontFamily="'Cinzel',serif"
                    fontWeight="600"
                    opacity={isHoverLinked ? 1 : isUn ? 1 : avail ? 0.94 : 0.62}
                    stroke="#02040a"
                    strokeWidth="2.4"
                    paintOrder="stroke"
                  >
                    {node.label}
                  </text>
                  {/* Subtitle / Description / Cost */}
                  {(node.tier === "core" || (!isUn && node.cost > 0)) && (
                    <text y={r + 48} textAnchor="middle"
                      fill={isUn ? "#eaf4ff" : avail ? "#d6e7ff" : "#8da2c0"}
                      fontSize={node.tier === "core" ? "9.5" : "10"}
                      opacity={node.tier === "core" ? 0.86 : 0.96}
                      fontFamily={node.tier === "core" ? "var(--ff-title)" : "'Cormorant Garamond',serif"}
                      fontStyle={node.tier === "core" ? "normal" : "italic"}
                      stroke="#02040a"
                      strokeWidth="1.8"
                      paintOrder="stroke">
                      {node.tier === "core"
                        ? (node.description ? (node.description.substring(0, 35) + "...") : "PODER INATO")
                        : `${node.cost} PA`}
                    </text>
                  )}
                </g>
              );
            })
          })}
        </svg>
      </div>

      {/* ── FOOTER — ARPG HUD Navigation ────────────────── */}
      <footer className="st-footer-hud">
        <div className="st-hud-content">
          <div className="st-hud-pa">
           <span className="st-hud-pa-label">PONTOS DE ATUAÇÃO</span>
           <span className="st-hud-pa-value" style={{ color: path.color }}>{pa.toLocaleString()}</span>
         </div>

          <div className="st-hud-seq-nav">
            {path.sequences.map((seq, idx) => {
              if (!seq) return null;
              const prevSeq = idx === 0 ? null : path.sequences[idx-1];
              const prevCoreId = !prevSeq ? null : prevSeq.nodes.find(n => n.tier === 'core')?.id;
              const isFuture = seq.seqNum < sequenceLevel;
              const isLocked = isFuture || (idx > 0 && !unlocked.has(prevCoreId!));

              return (
                <button
                  key={seq.id}
                  className={`st-hud-seq-btn ${isLocked ? 'locked' : ''}`}
                  onClick={() => !isLocked && panToSeq(seq.id)}
                  style={{ "--path-color": path.color } as React.CSSProperties}
                  disabled={isLocked}
                >
                  <span className="st-hud-seq-num">{seq.seqNum}</span>
                  {isLocked && <span className="st-hud-lock-icon">🔒</span>}
                  <div className="st-hud-seq-tooltip">{seq.label}</div>
                </button>
              );
            })}
          </div>

          {/* Botão Sumário de Pedras Angulares */}
          <div className="st-hud-divider" />

          <div className="st-hud-keystone-nav">
            <button
              className="st-hud-keystone-summary-btn"
              onClick={() => setKeystoneModalOpen(true)}
              style={{ "--path-color": path.color } as React.CSSProperties}
            >
              <span className="st-hud-keystone-label">Sumário de Angulares</span>
              <span className="st-hud-keystone-icon">◆</span>
            </button>
          </div>
        </div>
      </footer>

      {/* ── Tooltip (fora do st-canvas para não ser cortado por overflow:hidden) */}
      {tooltip && <Tooltip data={tooltip} />}

      {/* ── Modal de Sumário das Keystones ── */}
      {keystoneModalOpen && (
        <div className="st-keystone-modal-overlay" onClick={() => setKeystoneModalOpen(false)}>
          <div
            className="st-keystone-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ "--path-color": path.color } as React.CSSProperties}
          >
            <div className="st-km-header">
              <h2 className="st-km-title">Sumário de Pedras Angulares</h2>
              <button className="st-km-close" onClick={() => setKeystoneModalOpen(false)}>✕</button>
            </div>

            {/* Área de Conteúdo com Rolagem Garantida */}
            <div className="st-km-content">
              {/* Agrupamento por Sequência (9 até 1) */}
              {Array.from({ length: 9 }, (_, i) => 9 - i).map(num => {
                const seq = path.sequences.find(s => s.seqNum === num);
                if (!seq || seq.seqNum < sequenceLevel) return null;

                // Busca as keystones que pertencem a esta sequência
                const seqKeystones = path.keystones.filter(k => {
                  const reqSeqs = k.requires.map(reqId => findNode(path, reqId)?.seq.seqNum || 9);
                  return Math.min(...reqSeqs) === num;
                });

                // Filtra apenas as que estão visíveis no nível atual
                const visibleKeystones = seqKeystones.filter(k => {
                  return k.requires.every(reqId => {
                    const f = findNode(path, reqId);
                    return !!f && f.seq.seqNum >= sequenceLevel;
                  });
                });

                if (visibleKeystones.length === 0) return null;

                return (
                  <div key={`seq-group-${num}`} className="st-km-section">
                    <div className="st-km-section-header">
                      <span className="st-km-section-num">SEQ. {num}</span>
                      <span className="st-km-section-name">{seq.label}</span>
                    </div>

                    <div className="st-km-grid">
                      {visibleKeystones.map((k) => {
                        const isUn = unlocked.has(k.id);
                        const canUn = canUnlockKeystone(k, unlocked);

                        return (
                          <div key={k.id} className={`st-km-card ${isUn ? 'unlocked' : canUn ? 'available' : 'locked'}`}>

                            {/* Área Principal */}
                            <div
                              className="st-km-card-main"
                              onClick={() => {
                                panToKeystone(k.id);
                                setKeystoneModalOpen(false);
                              }}
                              title="Ir para a Pedra Angular"
                            >
                              <div className="st-km-card-icon">◆</div>
                              <div className="st-km-card-info">
                                <div className="st-km-card-name" title={k.label}>{k.label.toUpperCase()}</div>
                                <div className="st-km-card-cost">{isUn ? 'DESBLOQUEADO' : `${k.cost} PA`}</div>
                              </div>
                            </div>

                            {/* Requisitos (Oculto se já estiver comprada) */}
                            {!isUn && (
                              <div className="st-km-card-reqs">
                                <span className="st-km-reqs-label">Requisitos:</span>
                                <div className="st-km-reqs-list">
                                  {k.requires.map(reqId => {
                                    const reqFound = findNode(path, reqId);
                                    if (!reqFound) return null;
                                    const isReqUn = unlocked.has(reqId);

                                    return (
                                      <button
                                        key={reqId}
                                        className={`st-km-req-btn ${isReqUn ? 'unlocked' : 'locked'}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          panToNode(reqId);
                                          setKeystoneModalOpen(false);
                                        }}
                                        title={reqFound.node.label}
                                      >
                                        <span className="st-km-req-status">{isReqUn ? '✓' : '✕'}</span>
                                        <span className="st-km-req-name">{reqFound.node.label.toUpperCase()}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

      {/* ── Modal de Regras/Glossário (Acionado por Botão Direito) ── */}
      {glossaryModalDesc && (
        <GlossaryModal
          isOpen={Boolean(glossaryModalDesc)}
          onClose={() => setGlossaryModalDesc(null)}
          initialItem={glossaryModalDesc}
        />
      )}
    </div>
  );
}

// ─── TOOLTIP COMPONENT ────────────────────────────────────────────────────────

function Tooltip({ data }: { data: TooltipData }) {
  const tierLabel: Record<string,string> = {
    core:"Poder Inato", base:"Nodo Base", support:"Satélite", keystone:"Pedra Angular"
  };

  return (
    <div className="st-tooltip" style={{ "--path-color": data.pathColor } as React.CSSProperties}>
      <div className={`st-tt-tier tt-${data.tier}`}>{tierLabel[data.tier] ?? data.tier}</div>
      <div className="st-tt-name">{data.label}</div>
      <div className="st-tt-desc">{data.description}</div>
      <GlossaryInfoButton description={data.description} />
      <div style={{ fontSize: '0.72rem', color: '#c5a059', marginTop: '6px', fontStyle: 'italic', opacity: 0.9 }}>
        🖱️ Botão direito no nodo para abrir o Glossário de Regras
      </div>
      <div className="st-tt-bottom">
        {data.unlocked
          ? <span className="st-tt-unlocked">Desbloqueado</span>
          : <span className="st-tt-cost">{data.cost > 0 ? `${data.cost} PA` : "Inato"}</span>
        }
      </div>
    </div>
  );
}

// ─── UTILS ────────────────────────────────────────────────────────────────────

/** Pontos de um octágono de raio r */
function octPoints(r: number): string {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 - 22.5) * Math.PI / 180;
    return `${Math.round(Math.cos(a) * r)},${Math.round(Math.sin(a) * r)}`;
  }).join(" ");
}

/** Pontos de um hexágono de raio r */
function hexPoints(r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (i * 60 - 30) * Math.PI / 180;
    return `${Math.round(Math.cos(a) * r)},${Math.round(Math.sin(a) * r)}`;
  }).join(" ");
}

/** Estrela de 8 pontas (Diamonds/Spikes) */
function star8Points(rInner: number, rOuter: number): string {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    pts.push(`${rOuter * Math.cos(angle)},${rOuter * Math.sin(angle)}`);
    const angleMid = angle + Math.PI / 8;
    pts.push(`${rInner * Math.cos(angleMid)},${rInner * Math.sin(angleMid)}`);
  }
  return pts.join(" ");
}

/** Losango (Diamond) para Nodos de Suporte */
function diamondPoints(r: number): string {
  return `0,${-r * 1.2} ${r},0 0,${r * 1.2} ${-r},0`;
}

  /**
   * Posição Inteligente de Keystone: usa o ponto médio dos dois nodos âncora
   * deslocado pelo vetor PERPENDICULAR à linha de conexão.
   *
   * Vantagens:
   *  - Intra-sequência (bN ↔ bSE): keystone vai para o "ombro" da constelação
   *  - Inter-sequência (S9 ↔ S8):  keystone orbita a Ponte Dourada como satélite
   *  - k.dxOffset != 0 controla o LADO: positivo = esquerda, negativo = direita
   */
  function keystonePos(k: Keystone, path: Path): { x: number; y: number } {
    if (!k.requires || k.requires.length === 0) return { x: 0, y: 0 };

    const foundNodes = k.requires
      .map(id => findNode(path, id))
      .filter(Boolean) as { node: SkillNode; seq: Sequence }[];
    if (foundNodes.length === 0) return { x: 0, y: 0 };

    // Usa o primeiro e o último requires como âncoras (suporta N > 2)
    const p1 = nodeAbs(path.id, foundNodes[0].seq, foundNodes[0].node);
    const p2 = nodeAbs(path.id, foundNodes[foundNodes.length - 1].seq, foundNodes[foundNodes.length - 1].node);

    // Ponto médio entre as âncoras
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;

    // Vetor direcional da linha de conexão
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Fallback se os nodos forem idênticos (caso degenerado)
    if (dist < 5) {
      return { x: p1.x, y: p1.y - 460 };
    }

    const profile = getPathLayoutProfile(path.id);
    const kSeed = hashString(`${path.id}|${k.id}`);
    const kIndex = Math.max(0, path.keystones.findIndex((x) => x.id === k.id));

    const distBoost = dist > 650 ? 60 : dist > 380 ? 35 : 16;
    const pushForce = Math.round((profile.keystonePushBase * 0.65 + distBoost + (kIndex % 4) * 12 + (kSeed % 10)) * KEYSTONE_OUTWARD_MULTIPLIER);

    let perpX = -dy / dist;
    let perpY =  dx / dist;

    const toMidX = midX - foundNodes[0].seq.cx;
    const toMidY = midY - foundNodes[0].seq.cy;

    const dot = perpX * toMidX + perpY * toMidY;
    if (dot < 0) {
      perpX = -perpX;
      perpY = -perpY;
    }

    const sign = (k.dxOffset !== undefined && k.dxOffset !== 0)
      ? Math.sign(k.dxOffset)
      : ((kIndex % 2 === 0) ? 1 : -1);

    const tangentX = dx / dist;
    const tangentY = dy / dist;
    const tangentSign = (kIndex % 2 === 0) ? 1 : -1;
    const tangentPush = (profile.keystoneTangential * 0.65 + (kIndex % 5) * 15 + (kSeed % 7)) * tangentSign;

    return {
      x: midX + perpX * pushForce * sign + tangentX * tangentPush,
      y: midY + perpY * pushForce * sign + tangentY * tangentPush,
    };
  }

  function normalizePathToken(token: string) {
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
