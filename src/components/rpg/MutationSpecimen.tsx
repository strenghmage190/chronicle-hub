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

export function MutationMap({
  open,
  close,
  mutations,
}: {
  open: boolean;
  close: () => void;
  mutations: AssimilacaoMutationItem[];
}) {
  const anchors = [
    [68, 30],
    [92, 66],
    [81, 126],
    [68, 59],
    [43, 84],
    [66, 18],
  ];
  return (
    <Modal
      open={open}
      onClose={close}
      title="Mapa anatômico"
      subtitle="Manifestações do Infectado"
    >
      <div className="flex gap-4 items-start">
        <svg
          viewBox="0 0 130 180"
          aria-hidden
          className="w-1/3 shrink-0 text-[var(--assim-moss)]"
          fill="none"
          stroke="currentColor"
        >
          <ellipse cx="65" cy="24" rx="14" ry="18" />
          <path d="M55 40 Q39 42 34 59 L19 107 Q21 114 27 107 L45 70 L48 99 L42 167 Q46 176 53 166 L65 113 L77 166 Q84 176 88 167 L82 99 L85 70 L103 107 Q110 114 111 106 L96 59 Q91 43 75 40Z" />
          {anchors.map(([x, y], i) => (
            <g
              key={x}
              opacity={
                mutations.some(
                  (m) =>
                    sites[m.cardCode.slice(-1)]?.[
                      ranks.indexOf(m.cardCode.slice(0, -1))
                    ] === i,
                )
                  ? 1
                  : 0.25
              }
            >
              <path d={`M65 98 Q65 ${y + 10} ${x} ${y}`} />
              <circle cx={x} cy={y} r="3" fill="currentColor" />
            </g>
          ))}
        </svg>
        <div>
          {mutations.length === 0 && <p>Nenhuma mutação adquirida.</p>}
          {[...regions, "Outras manifestações"].map((region, i) => {
            const group = mutations.filter(
              (m) =>
                (sites[m.cardCode.slice(-1)]?.[
                  ranks.indexOf(m.cardCode.slice(0, -1))
                ] ?? 6) === i,
            );
            return (
              group.length > 0 && (
                <div className="mb-3" key={region}>
                  <strong>{region}</strong>
                  {group.map((m) => (
                    <p key={m.id}>
                      {m.cardCode} · {m.name} · Nv.{" "}
                      {(m.acquiredLevels ?? [m.rank]).join(", ")}
                    </p>
                  ))}
                </div>
              )
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
