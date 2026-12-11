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
import { Modal } from "@/components/ui/Modal";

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
const regions = [
  "Olhos e sentidos",
  "Pele",
  "Ossos",
  "Coração e órgãos",
  "Músculos",
  "Cérebro",
];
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

type AnatomicalZoneId = "head" | "torso" | "body";

interface AnatomicalZone {
  id: AnatomicalZoneId;
  title: string;
  subtitle: string;
  examples: string;
  cx: number;
  cy: number;
  rootPath: string;
  tone: string;
}

const ANATOMICAL_ZONES: AnatomicalZone[] = [
  {
    id: "head",
    title: "Cabeça / Sentidos",
    subtitle: "Percepção neural & receptores",
    examples: "Perspicaz · Disfásica · Entorpecida",
    cx: 80,
    cy: 26,
    rootPath: "M80 96 C78 72, 72 54, 80 26",
    tone: "#84cc16",
  },
  {
    id: "torso",
    title: "Tórax / Órgãos",
    subtitle: "Vísceras, circulação & micélio central",
    examples: "Cardiovascular · Respiratória · Regenerativa",
    cx: 80,
    cy: 76,
    rootPath: "M80 112 C88 100, 90 88, 80 76",
    tone: "#52b788",
  },
  {
    id: "body",
    title: "Ossos / Músculos / Pele",
    subtitle: "Estrutura, fibras & carapaça",
    examples: "Brutal · Óssea · Vigorosa · Litodérmica · Termorreguladora",
    cx: 48,
    cy: 112,
    rootPath: "M80 96 C66 100, 56 106, 48 112 M80 96 C94 102, 106 110, 114 126 M80 112 C72 138, 66 158, 60 176",
    tone: "#d99b26",
  },
];

function resolveMutationZone(m: AssimilacaoMutationItem): AnatomicalZoneId {
  const hay = `${m.name} ${m.description ?? ""}`.toLowerCase();
  if (/(perspicaz|disf[aá]s|entorpec|sentid|vis[aã]o|audi|olfat|c[eé]rebr|neural)/.test(hay)) {
    return "head";
  }
  if (/(cardio|respirat|regenerat|[oó]rg[aã]o|pulm|cora[cç]|sangue|metab|gl[aâ]nd|t[oó]rax)/.test(hay)) {
    return "torso";
  }
  if (/(brutal|[oó]sse|vigor|litod[eé]rm|termorreg|pele|m[uú]sc|osso|garra|carapa[cç]|escam)/.test(hay)) {
    return "body";
  }
  const siteIdx = sites[m.cardCode.slice(-1)]?.[ranks.indexOf(m.cardCode.slice(0, -1))];
  if (siteIdx === 5) return "head";
  if (siteIdx === 0 || siteIdx === 3) return "torso";
  return "body";
}

export function MutationMap({
  open,
  close,
  mutations,
}: {
  open: boolean;
  close: () => void;
  mutations: AssimilacaoMutationItem[];
}) {
  const grouped = ANATOMICAL_ZONES.map((zone) => ({
    zone,
    items: mutations.filter((m) => resolveMutationZone(m) === zone.id),
  }));

  return (
    <Modal
      open={open}
      onClose={close}
      title="Mapa Anatômico de Mutações"
      subtitle="Micélio Corporal do Infectado — regiões alteradas pela Assimilação"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="relative mx-auto flex w-full max-w-[210px] shrink-0 flex-col items-center rounded-2xl border border-[var(--assim-moss)]/35 bg-[#090e0b] p-3">
          <svg
            viewBox="0 0 160 205"
            aria-hidden="true"
            className="h-auto w-full"
            fill="none"
          >
            <g stroke="rgba(215, 224, 210, 0.28)" strokeWidth="1.6" fill="rgba(82, 183, 136, 0.04)">
              <ellipse cx="80" cy="26" rx="15" ry="19" />
              <path d="M68 44 Q50 47 43 66 L26 118 Q28 126 35 119 L55 78 L58 112 L50 186 Q55 196 63 185 L80 127 L97 185 Q105 196 110 186 L102 112 L105 78 L125 119 Q132 126 134 118 L117 66 Q110 47 92 44 Z" />
            </g>

            {grouped.map(({ zone, items }) => {
              const active = items.length > 0;
              return (
                <g key={zone.id} opacity={active ? 1 : 0.25}>
                  <path
                    d={zone.rootPath}
                    stroke={zone.tone}
                    strokeWidth={active ? 2.2 : 1.1}
                    strokeLinecap="round"
                    strokeDasharray={active ? undefined : "3 3"}
                  />
                  {active ? (
                    <circle cx={zone.cx} cy={zone.cy} r="11" fill={zone.tone} fillOpacity="0.18" />
                  ) : null}
                  <circle
                    cx={zone.cx}
                    cy={zone.cy}
                    r={active ? 5 : 3.2}
                    fill={active ? zone.tone : "rgba(215,224,210,0.35)"}
                    stroke="#090e0b"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </svg>
          <p className="mt-1 text-center text-[10px] text-[var(--text-muted)]">
            {mutations.length} mutaç{mutations.length === 1 ? "ão ativa" : "ões ativas"} no corpo
          </p>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          {grouped.map(({ zone, items }) => {
            const active = items.length > 0;
            return (
              <section
                key={zone.id}
                className="rounded-xl border p-3 transition"
                style={{
                  borderColor: active ? `${zone.tone}66` : "var(--border)",
                  background: active ? `${zone.tone}12` : "rgba(9, 14, 11, 0.45)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">{zone.title}</h3>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      {zone.subtitle} · {zone.examples}
                    </p>
                  </div>
                  <span
                    className="font-mono-num rounded-full border px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      borderColor: active ? `${zone.tone}77` : "var(--border)",
                      color: active ? zone.tone : "var(--text-muted)",
                    }}
                  >
                    {items.length}
                  </span>
                </div>

                {active ? (
                  <div className="mt-2 space-y-1.5">
                    {items.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-semibold text-[var(--text-primary)]">
                            <span className="font-mono-num mr-1.5 text-[11px]" style={{ color: zone.tone }}>
                              {m.cardCode}
                            </span>
                            {m.name}
                          </span>
                          <span className="font-mono-num text-[10px] text-[var(--text-secondary)]">
                            Nv. {(m.acquiredLevels ?? [m.rank]).join(", ")}
                          </span>
                        </div>
                        {m.description ? (
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-muted)]">
                            {m.description}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-[11px] italic text-[var(--text-muted)]">
                    Nenhuma mutação manifestada nesta região.
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
