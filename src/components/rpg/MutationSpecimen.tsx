import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  Activity,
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
  Waves,
  Wheat,
  Wind,
  Worm,
} from "lucide-react";
import type { AssimilacaoMutationItem } from "@/lib/systems/assimilacao";
import { mutationByCode } from "@/lib/compendium/assimilacao";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import { MutationAbilities } from "./MutationCard";
import { ASSIMILACAO_ANATOMY_SCAN } from "@/lib/systems/assimilacaoArt";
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

export type AnatomicalZoneId = "head" | "torso" | "arms" | "legs" | "skin";

interface AnatomicalZone {
  id: AnatomicalZoneId;
  shortLabel: string;
  title: string;
  subtitle: string;
  examples: string;
  cx: number;
  cy: number;
  rootPath: string;
  secondaryPaths: string[];
  tone: string;
}

const ANATOMICAL_ZONES: AnatomicalZone[] = [
  {
    id: "head",
    shortLabel: "Cabeça",
    title: "Cabeça / Sentidos",
    subtitle: "Percepção neural, córtex & receptores",
    examples: "Perspicaz · Disfásica · Entorpecida",
    cx: 80,
    cy: 9,
    rootPath: "M80 62 C78 42, 79 29, 80 9",
    secondaryPaths: [
      "M80 40 C74 29, 72 22, 74 13",
      "M80 36 C87 28, 88 21, 86 13",
    ],
    tone: "#84cc16",
  },
  {
    id: "torso",
    shortLabel: "Tórax",
    title: "Tórax / Órgãos",
    subtitle: "Vísceras, circulação & núcleo micelial",
    examples: "Cardiovascular · Respiratória · Regenerativa",
    cx: 80,
    cy: 46,
    rootPath: "M80 62 C88 57, 86 50, 80 46",
    secondaryPaths: [
      "M80 57 C69 55, 64 47, 66 40",
      "M80 57 C91 55, 96 47, 94 40",
    ],
    tone: "#52b788",
  },
  {
    id: "arms",
    shortLabel: "Braços",
    title: "Braços / Mãos",
    subtitle: "Tendões, garras & manipulação",
    examples: "Brutal · Longo Alcance · Preênsil",
    cx: 51,
    cy: 71,
    rootPath: "M80 62 C65 53, 56 57, 51 71",
    secondaryPaths: [
      "M80 62 C95 53, 104 57, 109 71",
      "M51 71 C48 81, 38 92, 35 100",
    ],
    tone: "#d99b26",
  },
  {
    id: "legs",
    shortLabel: "Pernas",
    title: "Pernas / Mobilidade",
    subtitle: "Locomoção, fibras musculares & ossos",
    examples: "Vigorosa · Óssea · Saltadora",
    cx: 67,
    cy: 147,
    rootPath: "M80 62 C77 94, 66 119, 67 147",
    secondaryPaths: [
      "M80 62 C83 94, 94 119, 93 147",
      "M67 147 C64 162, 65 179, 66 195",
    ],
    tone: "#eab308",
  },
  {
    id: "skin",
    shortLabel: "Pele",
    title: "Pele / Sistema Nervoso",
    subtitle: "Carapaça dérmica, termorregulação & sinapses",
    examples: "Litodérmica · Termorreguladora · Camuflada",
    cx: 101,
    cy: 39,
    rootPath: "M80 62 C96 57, 105 51, 101 39",
    secondaryPaths: [
      "M97 51 C102 50, 105 46, 104 41",
      "M71 93 C66 102, 64 110, 63 120",
    ],
    tone: "#38bdf8",
  },
];

export function resolveMutationZone(m: AssimilacaoMutationItem): AnatomicalZoneId {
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

export function MutationMap({
  open,
  close,
  mutations,
  assimilationLevel = 0,
  levelAction,
}: {
  open: boolean;
  close: () => void;
  mutations: AssimilacaoMutationItem[];
  assimilationLevel?: number;
  levelAction?: (code: string, level: number) => ReactNode;
}) {
  const activeMutations = useMemo(
    () => mutations.filter((m) => (m.acquiredLevels?.length ?? (m.rank ? 1 : 0)) > 0),
    [mutations],
  );

  const grouped = useMemo(
    () =>
      ANATOMICAL_ZONES.map((zone) => {
        const items = activeMutations.filter((m) => resolveMutationZone(m) === zone.id);
        const totalPressures = items.reduce((acc, item) => acc + Math.max(0, item.pressures || 0), 0);
        return { zone, items, totalPressures };
      }),
    [activeMutations],
  );

  const initialZone = useMemo<AnatomicalZoneId>(
    () => grouped.find((g) => g.items.length > 0)?.zone.id ?? "head",
    [grouped],
  );

  const [selectedZone, setSelectedZone] = useState<AnatomicalZoneId>(initialZone);

  const currentGroup =
    grouped.find((g) => g.zone.id === selectedZone) ??
    grouped.find((g) => g.zone.id === initialZone) ??
    grouped[0];

  const clampedAssimilation = Math.max(0, Math.min(10, assimilationLevel));
  const myceliumDensity = clampedAssimilation / 10;

  return (
    <Modal
      open={open}
      onClose={close}
      title="Corpo Anatômico de Assimilações"
      subtitle={`Assimilação ${clampedAssimilation}/10 · ${activeMutations.length} ${activeMutations.length === 1 ? "mutação ativa" : "mutações ativas"}`}
      maxWidthClass="max-w-[78rem]"
      frameClassName="assim-anatomy-frame max-h-[94dvh]"
      bodyClassName="chronicle-scroll"
    >
      <div className="assim-anatomy-layout">
        <div className="assim-anatomy-scanner">
          <svg
            viewBox="0 0 160 205"
            aria-hidden="true"
            className="assim-anatomy-figure"
            fill="none"
          >
            <image href={ASSIMILACAO_ANATOMY_SCAN} width="160" height="205" />
            <g opacity={0.35 + myceliumDensity * 0.65}>
              <circle
                cx="80"
                cy="62"
                r={4 + myceliumDensity * 5}
                fill="var(--assim-moss, #52b788)"
                fillOpacity={0.14 + myceliumDensity * 0.22}
              />
              <circle cx="80" cy="62" r="2.6" fill="var(--assim-spore, #84cc16)" />
            </g>

            {/* Filamentos e nós por zona anatômica */}
            {grouped.map(({ zone, items, totalPressures }) => {
              const active = items.length > 0;
              const isSelected = currentGroup.zone.id === zone.id;
              const hasPressure = totalPressures > 0;
              const rootStrokeWidth = (active ? 2 : 1) + myceliumDensity * 1.1;

              return (
                <g
                  key={zone.id}
                  className="assim-anatomy-node"
                  onClick={() => setSelectedZone(zone.id)}
                >
                  <path
                    d={zone.rootPath}
                    stroke={hasPressure ? "var(--assim-rust, #c44536)" : zone.tone}
                    strokeWidth={rootStrokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={active ? undefined : "3 3"}
                    opacity={active || isSelected ? 0.92 : 0.28 + myceliumDensity * 0.25}
                  />
                  {/* Ramificações secundárias conforme nível de Assimilação */}
                  {clampedAssimilation >= 2 &&
                    zone.secondaryPaths.map((d, idx) => (
                      <path
                        key={idx}
                        d={d}
                        stroke={hasPressure ? "var(--assim-rust, #c44536)" : zone.tone}
                        strokeWidth={0.8 + myceliumDensity * 0.9}
                        strokeLinecap="round"
                        opacity={active ? 0.65 : 0.16 + myceliumDensity * 0.25}
                      />
                    ))}

                  {/* Halo de pressão pulsante */}
                  {hasPressure ? (
                    <circle
                      cx={zone.cx}
                      cy={zone.cy}
                      r={12 + Math.min(6, totalPressures)}
                      fill="var(--assim-rust, #c44536)"
                      fillOpacity="0.24"
                      className="assim-pressure-node"
                    />
                  ) : active ? (
                    <circle cx={zone.cx} cy={zone.cy} r="11" fill={zone.tone} fillOpacity="0.18" />
                  ) : null}

                  {/* Anel de seleção */}
                  {isSelected ? (
                    <circle
                      cx={zone.cx}
                      cy={zone.cy}
                      r="14"
                      stroke="var(--text-primary)"
                      strokeWidth="1.2"
                      strokeDasharray="2 2"
                    />
                  ) : null}

                  {/* Área de toque invisível ampliada */}
                  <circle cx={zone.cx} cy={zone.cy} r="16" fill="transparent" />

                  {/* Nó principal */}
                  <circle
                    cx={zone.cx}
                    cy={zone.cy}
                    r={active ? 4 : 2.8}
                    fill={
                      hasPressure
                        ? "var(--assim-rust, #c44536)"
                        : active
                          ? zone.tone
                          : "rgba(215,224,210,0.38)"
                    }
                    stroke="#090e0b"
                    strokeWidth="0.85"
                  />
                </g>
              );
            })}
          </svg>
          <div className="assim-anatomy-zones" role="group" aria-label="Regiões anatômicas">
            {grouped.map(({ zone, items, totalPressures }) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(zone.id)}
                aria-pressed={currentGroup.zone.id === zone.id}
                data-zone={zone.id}
                className="btn-ghost-glass assim-anatomy-zone font-sans"
                style={{
                  "--zone-tone": totalPressures > 0 ? "#f39483" : zone.tone,
                } as CSSProperties}
              >
                <span className="min-w-0 font-semibold">{zone.shortLabel}</span>
                <span className="font-mono-num flex shrink-0 items-center gap-1 text-[10px]">
                  {totalPressures > 0 ? (
                    <span className="rounded bg-[var(--assim-rust,#c44536)]/25 px-1.5 py-0.5 font-bold text-[#fca5a5]">
                      <span className="sr-only">Pressões: </span>
                        <span aria-hidden="true">P:</span>
                        {totalPressures}
                    </span>
                  ) : null}
                  <span>
                    {items.length}
                    <span className="sr-only"> {items.length === 1 ? "mutação" : "mutações"}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <section
            className="assim-anatomy-inspector rounded-[var(--radius-card)] border p-4"
            style={{
              borderColor:
                currentGroup.items.length > 0 ? `${currentGroup.zone.tone}66` : "var(--border)",
              "--zone-tone": currentGroup.zone.tone,
            } as CSSProperties}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {currentGroup.zone.title}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {currentGroup.zone.subtitle} · {currentGroup.zone.examples}
                </p>
              </div>
              <span
                className="font-mono-num rounded-[var(--radius-badge)] border px-2 py-0.5 text-[10px] font-bold"
                style={{
                  borderColor:
                    currentGroup.items.length > 0 ? `${currentGroup.zone.tone}77` : "var(--border)",
                  color:
                    currentGroup.items.length > 0 ? currentGroup.zone.tone : "var(--text-muted)",
                }}
              >
                {currentGroup.items.length}{" "}
                {currentGroup.items.length === 1 ? "mutação" : "mutações"}
              </span>
            </div>

            {currentGroup.items.length > 0 ? (
              <div className="mt-3 space-y-3">
                {currentGroup.items.map((m) => {
                  const official = mutationByCode.get(m.cardCode);
                  const levels =
                    official?.name === m.name ? official.levels : undefined;
                  const owned = m.acquiredLevels ?? (m.rank ? [m.rank] : []);

                  return (
                    <div
                      key={m.id}
                      className="rounded-[var(--radius-control)] border border-white/10 bg-black/35 p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="min-w-0 font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                          <span
                            className="font-mono-num mr-1.5 text-[11px]"
                            style={{ color: currentGroup.zone.tone }}
                          >
                            {m.cardCode}
                          </span>
                          {m.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {m.pressures > 0 ? (
                            <span className="font-mono-num rounded-[var(--radius-badge)] border border-[var(--assim-rust,#c44536)]/50 bg-[var(--assim-rust,#c44536)]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#fca5a5]">
                              Pressões: {m.pressures}/10
                            </span>
                          ) : null}
                          <span className="font-mono-num text-[10px] text-[var(--text-secondary)]">
                            Nv. {owned.join(", ")}
                          </span>
                        </div>
                      </div>
                      {m.description ? (
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">{m.description}</p>
                      ) : null}

                      {levels ? (
                        <div className="mt-2">
                          <MutationAbilities
                            levels={levels}
                            ownedLevels={owned}
                            progressiveReveal
                            action={
                              levelAction ? (lvl) => levelAction(m.cardCode, lvl) : undefined
                            }
                          />
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-xs italic text-[var(--text-muted)]">
                Nenhuma mutação manifestada nesta região anatômica.
              </p>
            )}
          </section>
        </div>
      </div>
    </Modal>
  );
}
