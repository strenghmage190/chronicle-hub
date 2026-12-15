import { useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  Activity,
  AlertTriangle,
  Amphora,
  Antenna,
  Apple,
  Atom,
  AudioWaveform,
  Bird,
  Bone,
  Brain,
  Bug,
  Cat,
  CircuitBoard,
  CloudFog,
  Clover,
  Compass,
  Droplet,
  Ear,
  Eye,
  Feather,
  Fingerprint,
  Fish,
  Flame,
  Flower,
  Footprints,
  Hand,
  Heart,
  HeartPulse,
  Leaf,
  Mountain,
  Network,
  PawPrint,
  Plus,
  Projector,
  Rabbit,
  Radar,
  ScanEye,
  Shell,
  Shield,
  Shrub,
  Skull,
  Snowflake,
  Sparkles,
  Sprout,
  Squirrel,
  Sun,
  Thermometer,
  Tornado,
  TreeDeciduous,
  Trees,
  Turtle,
  UserRound,
  Waves,
  Wheat,
  Wind,
  Worm,
} from "lucide-react";
import {
  ASSIMILACAO_APPEARANCE_NOTE_MAX_LENGTH,
  getAccumulatedMutationPressures,
  getAcquiredMutationLevels,
  type AnatomicalZoneId,
  type AssimilacaoAnatomyBody,
  type AssimilacaoMutationItem,
} from "@/lib/systems/assimilacao";
import { ASSIMILACAO_MUTATIONS_CATALOG, mutationByCode } from "@/lib/compendium/assimilacao";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { MutationAbilities } from "./MutationCard";
import { ASSIMILACAO_ANATOMY_SCANS } from "@/lib/systems/assimilacaoArt";
import "./assim-anatomy.css";

const ranks = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];
const motifs = {
  "♥": [
    Eye,
    Activity,
    Ear,
    Shield,
    AudioWaveform,
    Hand,
    Brain,
    Sprout,
    Leaf,
    Skull,
    Footprints,
    Heart,
    Atom,
  ],
  "♦": [
    PawPrint,
    Fingerprint,
    ScanEye,
    Shell,
    Bone,
    Amphora,
    Wind,
    Thermometer,
    CircuitBoard,
    HeartPulse,
    TreeDeciduous,
    Antenna,
    Flame,
  ],
  "♠": [
    Worm,
    Network,
    Apple,
    Droplet,
    Turtle,
    Sun,
    Mountain,
    CloudFog,
    Bug,
    Radar,
    Tornado,
    Bird,
    Flower,
  ],
  "♣": [
    Trees,
    Wheat,
    Shrub,
    Squirrel,
    Cat,
    Clover,
    Waves,
    Fish,
    Feather,
    Rabbit,
    Sparkles,
    Compass,
    Snowflake,
  ],
};
const sites: Record<string, number[]> = {
  "♥": [0, 4, 0, 4, 5, 4, 5, 3, 1, 5, 4, 3, 5],
  "♦": [2, 1, 1, 1, 2, 3, 3, 1, 5, 3, 1, 0, 3],
  "♠": [4, 5, 3, 1, 2, 0, 1, 0, 3, 5, 4, 5, 3],
  "♣": [1, 4, 1, 4, 3, 0, 1, 3, 3, 1, 1, 0, 3],
};

export function Specimen({ code }: { code: string }) {
  const icons = motifs[code.slice(-1) as keyof typeof motifs];
  const Icon = icons?.[ranks.indexOf(code.slice(0, -1))] ?? Sprout;
  return <Icon size={62} strokeWidth={1.1} aria-hidden />;
}

export function MutationEmblem({ name }: { name: string }) {
  const card = ASSIMILACAO_MUTATIONS_CATALOG.find((entry) => entry.name === name);
  return <Specimen code={card?.cardCode ?? ""} />;
}

interface AnatomicalZone {
  id: AnatomicalZoneId;
  shortLabel: string;
  title: string;
  subtitle: string;
  examples: string;
  points: Record<AssimilacaoAnatomyBody, [number, number]>;
  rootPath: string;
  secondaryPaths: string[];
  tone: string;
  side: "left" | "right";
  groupY: number;
}

// Coordenadas das digitalizações Wellcome em escala de 300 unidades de largura.
// O recorte exclui as margens e a legenda sem modificar os originais.
const ENGRAVINGS = {
  a: {
    transform: "translate(60 -17) scale(.5)",
    height: 480,
    crop: "M159 66 Q158 44 181 46 Q203 46 198 72 L186 103 Q233 106 232 154 L242 181 267 233 284 261 278 264 272 289 247 289 247 241 222 199 213 154 209 184 219 229 216 275 204 322 203 370 185 412 207 429 206 436 171 435 172 410 177 353 181 299 180 261 166 302 150 353 131 426 85 436 88 425 114 411 121 361 135 318 135 277 148 211 133 138 84 168 40 179 24 207 8 206 9 191 20 176 76 151 103 134 132 112 163 101Z",
  },
  b: {
    transform: "translate(94 -14) scale(.5)",
    height: 469,
    crop: "M91 58 Q94 41 113 42 Q138 42 130 74 L132 94 Q164 100 190 127 L224 142 271 158 297 178 299 201 267 181 260 170 209 169 159 133 146 187 155 222 164 300 179 401 214 418 164 422 150 370 141 320 115 245 114 302 123 421 85 423 105 401 92 358 89 301 77 256 74 222 84 181 80 149 56 216 45 272 21 272 10 248 32 218 44 181 58 157 64 119 101 94Z",
  },
};

const ANATOMICAL_ZONES: AnatomicalZone[] = [
  {
    id: "head",
    shortLabel: "Cabeça",
    title: "Cabeça / Sentidos",
    subtitle: "Percepção neural, córtex & receptores",
    examples: "Perspicaz · Disfásica · Entorpecida",
    points: { a: [149, 19], b: [150, 18] },
    rootPath: "M80 62 C78 42, 78 27, 74 12",
    secondaryPaths: [
      "M80 40 C74 29, 72 22, 74 13",
      "M80 36 C87 28, 88 21, 86 13",
    ],
    tone: "#b1bd7b",
    side: "left",
    groupY: 22,
  },
  {
    id: "torso",
    shortLabel: "Tronco",
    title: "Tronco / Órgãos",
    subtitle: "Vísceras, circulação & núcleo micelial",
    examples: "Cardiovascular · Respiratória · Regenerativa",
    points: { a: [150, 50], b: [150, 50] },
    rootPath: "M80 62 C88 57, 86 50, 80 46",
    secondaryPaths: [
      "M80 57 C69 55, 64 47, 66 40",
      "M80 57 C91 55, 96 47, 94 40",
    ],
    tone: "#d2b16c",
    side: "right",
    groupY: 37,
  },
  {
    id: "arms",
    shortLabel: "Braços",
    title: "Braços / Mãos",
    subtitle: "Tendões, garras & manipulação",
    examples: "Brutal · Longo Alcance · Preênsil",
    points: { a: [103, 63], b: [124, 72] },
    rootPath: "M80 62 C65 53, 62 42, 56 42",
    secondaryPaths: [
      "M80 62 C95 53, 104 57, 109 71",
      "M56 42 C48 44, 48 53, 40 64",
    ],
    tone: "#c4a06d",
    side: "left",
    groupY: 104,
  },
  {
    id: "legs",
    shortLabel: "Pernas",
    title: "Pernas / Mobilidade",
    subtitle: "Locomoção, fibras musculares & ossos",
    examples: "Vigorosa · Óssea · Saltadora",
    points: { a: [135, 145], b: [146, 145] },
    rootPath: "M80 62 C77 94, 66 119, 67 147",
    secondaryPaths: [
      "M80 62 C83 94, 94 119, 93 147",
      "M67 147 C64 162, 65 179, 66 195",
    ],
    tone: "#d9b261",
    side: "left",
    groupY: 152,
  },
  {
    id: "skin",
    shortLabel: "Pele",
    title: "Pele / Sistema Nervoso",
    subtitle: "Carapaça dérmica, termorregulação & sinapses",
    examples: "Litodérmica · Termorreguladora · Camuflada",
    points: { a: [162, 88], b: [166, 89] },
    rootPath: "M80 62 C82 71, 93 71, 95 91",
    secondaryPaths: [
      "M97 51 C102 50, 105 46, 104 41",
      "M71 93 C66 102, 64 110, 63 120",
    ],
    tone: "#a2b582",
    side: "right",
    groupY: 102,
  },
];

export function resolveMutationZone(m: AssimilacaoMutationItem): AnatomicalZoneId {
  const assigned = ANATOMICAL_ZONES.find((zone) => zone.id === m.anatomicalZone);
  if (assigned) return assigned.id;
  const hay = `${m.name} ${m.description ?? ""}`.toLowerCase();
  if (/(perspicaz|disf[aá]s|entorpec|sentid|vis[aã]o|audi|olfat|c[eé]rebr|neural|olho)/.test(hay)) {
    return "head";
  }
  if (/(cardio|respirat|regenerat|[oó]rg[aã]o|pulm|cora[cç]|sangue|metab|gl[aâ]nd|t[oó]rax)/.test(hay)) {
    return "torso";
  }
  if (/(garra|bra[cç]|m[aã]o|punho|tent[aá]cul|alcance|pre[eê]nsil|brutal)/.test(hay)) {
    return "arms";
  }
  if (/(perna|p[eé]|salto|corr|veloc|m[uú]sc|osso|[oó]sse|vigor|mobilidade)/.test(hay)) {
    return "legs";
  }
  if (/(litod[eé]rm|termorreg|pele|carapa[cç]|escam|derme|nervos|camufl)/.test(hay)) {
    return "skin";
  }
  const siteIdx = sites[m.cardCode.slice(-1)]?.[ranks.indexOf(m.cardCode.slice(0, -1))];
  if (siteIdx === 5 || siteIdx === 0) return "head";
  if (siteIdx === 3) return "torso";
  if (siteIdx === 2) return "legs";
  if (siteIdx === 4) return "arms";
  return "skin";
}

const suitByCategory = {
  evolutiva: "hearts",
  adaptativa: "diamonds",
  inoportuna: "spades",
  singular: "clubs",
} as const;

type PressureAdjustment = (id: string, delta: -1 | 1) => void | Promise<void>;

function MutationPressureControls({ mutation, onAdjustPressure }: {
  mutation: AssimilacaoMutationItem;
  onAdjustPressure?: PressureAdjustment;
}) {
  const [adjusting, setAdjusting] = useState(false);
  const amount = mutation.pressures || 0;

  const adjust = async (delta: -1 | 1) => {
    if (!onAdjustPressure || adjusting) return;
    setAdjusting(true);
    try {
      await onAdjustPressure(mutation.id, delta);
    } finally {
      setAdjusting(false);
    }
  };

  if (!onAdjustPressure && amount === 0) return null;

  return (
    <div className="assim-anatomy-pressure-controls">
      <span className="assim-anatomy-zone-pressure font-mono-num">Pressão · {amount}/10</span>
      {onAdjustPressure && (
        <div role="group" aria-label={`Ajustar Pressão de ${mutation.name}`} aria-busy={adjusting}>
          <button
            type="button"
            className="btn-ghost-glass"
            aria-label={`Reduzir Pressão de ${mutation.name}`}
            disabled={adjusting || amount <= 0}
            onClick={() => void adjust(-1)}
          >
            −1
          </button>
          <button
            type="button"
            className="btn-ghost-glass"
            aria-label={`Aumentar Pressão de ${mutation.name}`}
            disabled={adjusting || amount >= 10}
            onClick={() => void adjust(1)}
          >
            +1
          </button>
        </div>
      )}
    </div>
  );
}

export function MutationMap({
  open,
  close,
  specimen,
  anatomyBody,
  mutations,
  assimilationLevel = 0,
  pendingCards = 0,
  hasHand = false,
  onChangeBody,
  onChangeAppearance,
  onProjectAppearance,
  projectingAppearance = false,
  onAdjustPressure,
  onOpenMutations,
  onMoveMutation,
  levelAction,
}: {
  open: boolean;
  close: () => void;
  specimen: { name: string; avatarUrl?: string | null; generation: string };
  anatomyBody: AssimilacaoAnatomyBody;
  mutations: AssimilacaoMutationItem[];
  assimilationLevel?: number;
  pendingCards?: number;
  hasHand?: boolean;
  onChangeBody?: (body: AssimilacaoAnatomyBody) => void;
  onChangeAppearance?: (id: string, note: string) => void;
  onProjectAppearance?: (mutation: AssimilacaoMutationItem) => void;
  projectingAppearance?: boolean;
  onAdjustPressure?: PressureAdjustment;
  onOpenMutations?: () => void;
  onMoveMutation?: (id: string, zone: AnatomicalZoneId | null) => void;
  levelAction?: (code: string, level: number) => ReactNode;
}) {
  const grouped = useMemo(() => {
    const groups = ANATOMICAL_ZONES.map((zone) => ({
      zone,
      items: mutations.filter((mutation) =>
        getAcquiredMutationLevels(mutation).length > 0 && resolveMutationZone(mutation) === zone.id
      ),
    }));
    return groups.map((group) => ({
      ...group,
      pressures: getAccumulatedMutationPressures(group.items),
    }));
  }, [mutations]);

  const [selectedZone, setSelectedZone] = useState<AnatomicalZoneId | "all" | null>(null);
  const [mode, setMode] = useState<"field" | "evolve">("field");
  const levelLabelId = useId();
  const cropId = useId();
  const engraving = ENGRAVINGS[anatomyBody];
  const zoneButtons = useRef<HTMLDivElement>(null);
  const current = grouped.find(({ zone }) => zone.id === selectedZone)
    ?? grouped.find(({ items }) => items.length > 0)
    ?? grouped[0];
  const level = Math.max(0, Math.min(10, assimilationLevel));
  const pressures = getAccumulatedMutationPressures(mutations);
  const activeGroups = grouped.filter(({ items }) => items.length > 0);
  const activeCount = activeGroups.reduce((count, { items }) => count + items.length, 0);
  const showAll = selectedZone === "all";
  const visibleGroups = showAll ? activeGroups : [current];
  const visibleCount = showAll ? activeCount : current.items.length;
  const pressureAlert = pressures >= 10 ? "Limite atingido" : pressures >= 7 ? "Risco crítico" : "";
  const RecordTitle = showAll ? "h5" : "h4";

  return (
    <Modal
      open={open}
      onClose={close}
      title="Corpo Anatômico de Assimilações"
      subtitle={`${activeCount} ${activeCount === 1 ? "mutação ativa" : "mutações ativas"}`}
      maxWidthClass="max-w-[78rem]"
      frameClassName="assim-anatomy-frame max-h-[94dvh]"
      bodyClassName="chronicle-scroll"
    >
      <div className="assim-anatomy-summary">
        <div>
          <span id={levelLabelId} className="font-mono-num text-xs">Assimilação {level}/10</span>
          <div
            className="chronicle-progress assim-anatomy-meter"
            role="progressbar"
            aria-labelledby={levelLabelId}
            aria-valuenow={level}
            aria-valuemin={0}
            aria-valuemax={10}
          >
            {Array.from({ length: 10 }, (_, index) => (
              <span key={index} data-filled={index < level} />
            ))}
          </div>
        </div>
        <span className="assim-anatomy-stat font-mono-num" data-critical={!!pressureAlert} aria-live="polite">
          Pressões acumuladas · {pressures}/10{pressureAlert && ` · ${pressureAlert}`}
        </span>
        {pendingCards > 0 && (
          <span className="assim-anatomy-stat font-mono-num">
            {pendingCards} {pendingCards === 1 ? "carta pendente" : "cartas pendentes"} de Simbiose
          </span>
        )}
        <button
          type="button"
          className="btn-ghost-glass assim-anatomy-all"
          aria-pressed={showAll}
          onClick={() => setSelectedZone("all")}
        >
          Todas
        </button>
      </div>
      <div className="assim-anatomy-layout">
        <div className="assim-anatomy-scanner" data-phase={level >= 7 ? "high" : level >= 4 ? "mid" : "low"}>
          <div className="assim-anatomy-dossier">
            <div className="assim-anatomy-stamp">
              <div className="assim-anatomy-avatar">
                {specimen.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={specimen.avatarUrl} alt="" width="44" height="44" />
                ) : <UserRound className="size-5" aria-hidden="true" />}
              </div>
              <div className="min-w-0">
                <p className="assim-anatomy-stamp-label font-mono-num">Prontuário</p>
                <p className="font-display font-semibold [overflow-wrap:anywhere]">{specimen.name}</p>
                <p className="text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                  Geração · {specimen.generation}
                </p>
              </div>
            </div>
            <div className="assim-anatomy-bodies" role="group" aria-label="Vista anatômica">
              <button
                type="button"
                className="btn-ghost-glass"
                aria-pressed={anatomyBody === "a"}
                disabled={!onChangeBody}
                onClick={() => onChangeBody?.("a")}
              >
                Frente
              </button>
              <button
                type="button"
                className="btn-ghost-glass"
                aria-pressed={anatomyBody === "b"}
                disabled={!onChangeBody}
                onClick={() => onChangeBody?.("b")}
              >
                Costas
              </button>
            </div>
          </div>
          <div className="assim-anatomy-plate">
            <svg viewBox="0 0 300 205" aria-hidden="true" className="assim-anatomy-figure" fill="none">
              <g transform={engraving.transform} className="assim-anatomy-engraving">
                <clipPath id={cropId}>
                  <path d={engraving.crop} />
                </clipPath>
                <image
                  href={ASSIMILACAO_ANATOMY_SCANS[anatomyBody]}
                  width="300"
                  height={engraving.height}
                  clipPath={`url(#${cropId})`}
                />
              </g>
              {grouped.map(({ zone, items, pressures: regionPressures }) => {
                const active = items.length > 0;
                const selected = !showAll && current.zone.id === zone.id;
                const tone = zone.tone;
                const cardEdge = zone.side === "left" ? 78 : 222;
                const direction = zone.side === "left" ? 1 : -1;
                const [pointX, pointY] = zone.points[anatomyBody];
                const offset = Math.abs(zone.groupY - pointY);
                const elbow = pointX - direction * Math.min(offset + 10, Math.abs(pointX - cardEdge) - 4);

                return (
                  <g key={zone.id} data-pressure-alert={!!pressureAlert && regionPressures > 0} style={{ "--zone-tone": tone } as CSSProperties}>
                    <path
                      className="assim-anatomy-leader"
                      data-selected={selected}
                      d={`M${cardEdge} ${zone.groupY} H${elbow} L${pointX - direction * 10} ${pointY} H${pointX}`}
                    />
                    <g transform="translate(70)" className="assim-anatomy-fibers" data-active={active}>
                      <path d={`${zone.rootPath} L${pointX - 70} ${pointY}`} />
                      {level >= 4 && zone.secondaryPaths.map((path) => <path key={path} d={path} />)}
                    </g>
                    <g transform={`translate(${pointX} ${pointY})`}>
                      {selected && (
                        <g className="assim-anatomy-halo">
                          <circle r="4.6" />
                          <circle r="6.4" />
                        </g>
                      )}
                      {!!pressureAlert && regionPressures > 0 && (
                        <circle className="assim-anatomy-warning-ring" r="10.5" />
                      )}
                      <circle className="assim-anatomy-dot" r={active ? 1.7 : 1.25} data-active={active} />
                      {active && (
                        <text className="assim-anatomy-node-count" x={direction * -5} y="-4.6" textAnchor="middle">
                          {items.length}
                        </text>
                      )}
                      {Array.from({ length: Math.min(regionPressures, 10) }, (_, index) => {
                        const angle = (index * Math.PI) / 5;
                        return (
                          <circle
                            key={index}
                            className="assim-anatomy-pressure-dot"
                            cx={Math.sin(angle) * 8.5}
                            cy={-Math.cos(angle) * 8.5}
                            r="0.85"
                          />
                        );
                      })}
                      <circle r="15" className="assim-anatomy-hit" onClick={() => setSelectedZone(zone.id)} />
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
          <div ref={zoneButtons} className="assim-anatomy-zones" role="group" aria-label="Regiões anatômicas">
            {grouped.map(({ zone, items, pressures: regionPressures }) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(zone.id)}
                aria-pressed={!showAll && current.zone.id === zone.id}
                data-region={zone.id}
                data-pressure-alert={!!pressureAlert && regionPressures > 0}
                data-side={zone.side}
                className="btn-ghost-glass assim-anatomy-zone font-sans"
                style={{
                  "--zone-tone": zone.tone,
                  "--zone-position": `${(zone.groupY / 205) * 100}%`,
                } as CSSProperties}
              >
                <span className="assim-anatomy-zone-label">
                  <span className="inline-flex items-center gap-1">
                    {zone.shortLabel}
                    {!!pressureAlert && regionPressures > 0 && (
                      <span className="assim-anatomy-warning-label">
                        <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
                        <span className="sr-only"> · {pressureAlert}</span>
                      </span>
                    )}
                  </span>
                  <span className="font-mono-num">
                    {items.length}<span className="sr-only"> {items.length === 1 ? "mutação" : "mutações"}</span>
                    {regionPressures > 0 && (
                      <span className="assim-anatomy-zone-pressure">
                        <span className="sr-only"> · Pressões </span>
                        <span aria-hidden="true"> · P </span>{regionPressures}
                      </span>
                    )}
                  </span>
                </span>
                {items.length > 0 && (
                  <span className="assim-anatomy-cards" aria-hidden="true">
                    {items.slice(0, 3).map((mutation) => (
                      <span
                        key={mutation.id}
                        className="arcana assim-anatomy-card"
                        data-system="assimilacao"
                        data-suit={suitByCategory[mutation.category]}
                        title={mutation.name}
                      >
                        <Specimen code={mutation.cardCode} />
                        <span className="font-mono-num">{mutation.cardCode}</span>
                      </span>
                    ))}
                    {items.length > 3 && <span className="font-mono-num">+{items.length - 3}</span>}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <section className="assim-anatomy-inspector min-w-0 rounded-[var(--radius-card)] border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold">{showAll ? "Todas as mutações" : current.zone.title}</h3>
              {!showAll && <p className="text-xs text-[var(--text-secondary)]">{current.zone.subtitle}</p>}
            </div>
            <span className="assim-anatomy-stat font-mono-num">
              {visibleCount} {visibleCount === 1 ? "mutação" : "mutações"}
            </span>
          </div>

          {visibleCount === 0 ? (
            <div className="mt-4 space-y-2 text-xs text-[var(--text-secondary)]">
              <p className="italic">{showAll ? "Nenhuma mutação manifestada." : "Nenhuma mutação manifestada nesta região."}</p>
              {!showAll && <p>{current.zone.examples}</p>}
              {onOpenMutations && (
                <button
                  type="button"
                  onClick={onOpenMutations}
                  className="btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-3 font-semibold"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {pendingCards > 0 || hasHand ? "Abrir Simbiose" : "Adicionar mutação"}
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="assim-anatomy-mode" role="group" aria-label="Habilidades da carta">
                <button type="button" className="btn-ghost-glass" aria-pressed={mode === "field"} onClick={() => setMode("field")}>Em Campo</button>
                <button type="button" className="btn-ghost-glass" aria-pressed={mode === "evolve"} onClick={() => setMode("evolve")}>Evoluir</button>
              </div>
              <div className="space-y-4">
                {visibleGroups.map(({ zone, items, pressures: regionPressures }) => (
                  <div key={zone.id} className="space-y-3">
                    {showAll && (
                      <div className="assim-anatomy-region-title">
                        <h4 className="font-display text-base font-semibold">{zone.title}</h4>
                        {regionPressures > 0 && (
                          <span className="assim-anatomy-zone-pressure font-mono-num text-xs">Pressões · {regionPressures}</span>
                        )}
                      </div>
                    )}
                    {items.map((mutation) => {
                      const official = mutationByCode.get(mutation.cardCode);
                      const levels = official?.name === mutation.name ? official.levels : undefined;
                      const owned = getAcquiredMutationLevels(mutation);
                      const visibleLevels = mode === "field" ? owned :
                        levels?.map((_,i)=>i+1).filter(n=>!owned.includes(n));

                      return (
                        <div key={mutation.id} className="assim-anatomy-record">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <RecordTitle className="min-w-0 text-sm font-semibold [overflow-wrap:anywhere]">
                              <span className="font-mono-num mr-1.5 text-xs text-[var(--accent-muted)]">{mutation.cardCode}</span>
                              {mutation.name}
                            </RecordTitle>
                            <span className="font-mono-num text-xs text-[var(--text-secondary)]">{owned.length} {owned.length === 1 ? "ativa" : "ativas"}</span>
                          </div>

                          <MutationPressureControls mutation={mutation} onAdjustPressure={onAdjustPressure} />

                          {levels && visibleLevels?.length ? (
                            <MutationAbilities
                              levels={levels}
                              ownedLevels={owned}
                              visibleLevels={visibleLevels}
                              action={levelAction ? (stage) => levelAction(mutation.cardCode, stage) : undefined}
                            />
                          ) : mode === "field" ? (
                            <p className="mt-2 text-[var(--text-secondary)]">
                              <AssimilationRuleText text={mutation.description} />
                            </p>
                          ) : (
                            <p className="mt-2 italic text-[var(--text-secondary)]">
                              {levels ? "Todas as habilidades adquiridas." : "Sem habilidades no compêndio."}
                            </p>
                          )}

                          {onChangeAppearance ? (
                            <label className="assim-anatomy-appearance">
                              <span>Nota de aparência</span>
                              <textarea
                                className="input-dark w-full rounded-[var(--radius-control)]"
                                aria-label={`Nota de aparência de ${mutation.name}`}
                                rows={2}
                                maxLength={ASSIMILACAO_APPEARANCE_NOTE_MAX_LENGTH}
                                value={mutation.appearanceNote ?? ""}
                                placeholder="Ex.: veias escuras no antebraço"
                                onChange={(event) => onChangeAppearance(mutation.id, event.target.value)}
                              />
                            </label>
                          ) : mutation.appearanceNote?.trim() ? (
                            <div className="assim-anatomy-appearance">
                              <span>Nota de aparência</span>
                              <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{mutation.appearanceNote}</p>
                            </div>
                          ) : null}

                          {onProjectAppearance && mutation.appearanceNote?.trim() && (
                            <button
                              type="button"
                              className="btn-ghost-glass mt-2 inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-3 text-xs font-semibold"
                              disabled={projectingAppearance}
                              onClick={() => onProjectAppearance(mutation)}
                            >
                              <Projector className="size-4" aria-hidden="true" />
                              Projetar no Spotlight
                            </button>
                          )}

                          {onMoveMutation && (
                            <label className="mt-2 flex flex-wrap items-center gap-2 text-[var(--text-secondary)]">
                              <span>Região<span className="sr-only"> de {mutation.name}</span></span>
                              <select
                                className="input-dark min-h-11 min-w-0 max-w-full rounded-[var(--radius-control)] px-2"
                                value={ANATOMICAL_ZONES.find((zone) => zone.id === mutation.anatomicalZone)?.id ?? ""}
                                onChange={(event) => {
                                  const newZone = ANATOMICAL_ZONES.find(({ id }) => id === event.target.value);
                                  onMoveMutation(mutation.id, newZone?.id ?? null);
                                  const destination = newZone?.id ?? resolveMutationZone({ ...mutation, anatomicalZone: null });
                                  if (!showAll) setSelectedZone(destination);
                                  if (destination !== zone.id) {
                                    zoneButtons.current?.querySelector<HTMLButtonElement>(`[data-region="${destination}"]`)?.focus({ preventScroll: true });
                                  }
                                }}
                              >
                                <option value="">Automática</option>
                                {ANATOMICAL_ZONES.map((zone) => (
                                  <option key={zone.id} value={zone.id}>{zone.shortLabel}</option>
                                ))}
                              </select>
                            </label>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </Modal>
  );
}
