import { useMemo, useState, type ReactNode } from "react";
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
    cy: 26,
    rootPath: "M80 92 C78 70, 74 52, 80 26",
    secondaryPaths: [
      "M80 62 C70 50, 68 38, 72 28",
      "M80 54 C90 44, 92 36, 87 26",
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
    cy: 72,
    rootPath: "M80 92 C86 86, 86 78, 80 72",
    secondaryPaths: [
      "M80 86 C68 80, 64 70, 70 62",
      "M80 86 C92 80, 96 70, 90 62",
    ],
    tone: "#52b788",
  },
  {
    id: "arms",
    shortLabel: "Braços",
    title: "Braços / Mãos",
    subtitle: "Tendões, garras & manipulação",
    examples: "Brutal · Longo Alcance · Preênsil",
    cx: 36,
    cy: 96,
    rootPath: "M80 92 C62 84, 48 82, 36 96",
    secondaryPaths: [
      "M80 92 C98 84, 112 82, 124 96",
      "M48 84 C40 94, 34 106, 30 116",
    ],
    tone: "#d99b26",
  },
  {
    id: "legs",
    shortLabel: "Pernas",
    title: "Pernas / Mobilidade",
    subtitle: "Locomoção, fibras musculares & ossos",
    examples: "Vigorosa · Óssea · Saltadora",
    cx: 62,
    cy: 150,
    rootPath: "M80 92 C74 114, 68 132, 62 150",
    secondaryPaths: [
      "M80 92 C86 114, 92 132, 98 150",
      "M62 150 C58 164, 56 174, 56 184",
    ],
    tone: "#eab308",
  },
  {
    id: "skin",
    shortLabel: "Pele",
    title: "Pele / Sistema Nervoso",
    subtitle: "Carapaça dérmica, termorregulação & sinapses",
    examples: "Litodérmica · Termorreguladora · Camuflada",
    cx: 112,
    cy: 62,
    rootPath: "M80 92 C96 86, 108 76, 112 62",
    secondaryPaths: [
      "M98 78 C110 76, 118 68, 122 58",
      "M64 104 C54 110, 50 120, 52 132",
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
      subtitle={`Micélio Corporal · Assimilação ${clampedAssimilation}/10 — clique em um nó para inspecionar`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex w-full shrink-0 flex-col gap-3 sm:w-[240px]">
          <div className="relative mx-auto flex w-full max-w-[240px] flex-col items-center rounded-[var(--radius-card)] border border-[var(--assim-moss,#52b788)]/40 bg-[#090e0b] p-3">
            <svg
              viewBox="0 0 160 205"
              role="img"
              aria-label="Silhueta anatômica com nós de mutação"
              className="h-auto w-full"
              fill="none"
            >
              {/* Silhueta humana */}
              <g
                stroke="rgba(215, 224, 210, 0.28)"
                strokeWidth="1.5"
                fill="rgba(82, 183, 136, 0.04)"
              >
                <ellipse cx="80" cy="26" rx="15" ry="19" />
                <path d="M68 44 Q50 47 43 66 L24 118 Q26 126 33 119 L55 78 L58 112 L50 186 Q55 196 63 185 L80 127 L97 185 Q105 196 110 186 L102 112 L105 78 L127 119 Q134 126 136 118 L117 66 Q110 47 92 44 Z" />
              </g>

              {/* Núcleo micelial central reativo ao nível de Assimilação */}
              <g opacity={0.35 + myceliumDensity * 0.65}>
                <circle
                  cx="80"
                  cy="92"
                  r={4 + myceliumDensity * 5}
                  fill="var(--assim-moss, #52b788)"
                  fillOpacity={0.14 + myceliumDensity * 0.22}
                />
                <circle cx="80" cy="92" r="2.6" fill="var(--assim-spore, #84cc16)" />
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
                    className="cursor-pointer"
                    onClick={() => setSelectedZone(zone.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${zone.title}: ${items.length} mutações`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedZone(zone.id);
                      }
                    }}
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
                      r={active ? 5.5 : 3.6}
                      fill={
                        hasPressure
                          ? "var(--assim-rust, #c44536)"
                          : active
                            ? zone.tone
                            : "rgba(215,224,210,0.38)"
                      }
                      stroke="#090e0b"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </svg>
            <p className="font-mono-num mt-1 text-center text-[10px] text-[var(--text-muted)]">
              {activeMutations.length} mutaç{activeMutations.length === 1 ? "ão ativa" : "ões ativas"} · Assimilação {clampedAssimilation}
            </p>
          </div>

          {/* Seletores táteis de zona (alvos >= 44px para mobile/teclado) */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-1">
            {grouped.map(({ zone, items, totalPressures }) => {
              const selected = currentGroup.zone.id === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZone(zone.id)}
                  className={cn(
                    "flex min-h-[44px] items-center justify-between gap-2 rounded-[var(--radius-control)] border px-2.5 py-1.5 text-left text-xs transition",
                    selected
                      ? "border-[var(--assim-moss,#52b788)] bg-[var(--assim-moss,#52b788)]/15 text-[var(--text-primary)]"
                      : "border-[var(--border)] bg-[var(--bg-base)]/50 text-[var(--text-secondary)] hover:border-[var(--assim-moss,#52b788)]/50",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2 truncate font-medium">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          totalPressures > 0 ? "var(--assim-rust, #c44536)" : zone.tone,
                      }}
                    />
                    <span className="truncate">{zone.shortLabel}</span>
                  </span>
                  <span className="font-mono-num flex shrink-0 items-center gap-1 text-[10px]">
                    {totalPressures > 0 ? (
                      <span className="rounded bg-[var(--assim-rust,#c44536)]/25 px-1.5 py-0.5 font-bold text-[#fca5a5]">
                        P:{totalPressures}
                      </span>
                    ) : null}
                    <span>{items.length}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inspetor lateral da região selecionada */}
        <div className="min-w-0 flex-1 space-y-3">
          <section
            className="rounded-[var(--radius-card)] border p-3.5 transition"
            style={{
              borderColor:
                currentGroup.items.length > 0 ? `${currentGroup.zone.tone}66` : "var(--border)",
              background:
                currentGroup.items.length > 0
                  ? `${currentGroup.zone.tone}10`
                  : "rgba(9, 14, 11, 0.45)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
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
                        <span className="font-semibold text-[var(--text-primary)]">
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
