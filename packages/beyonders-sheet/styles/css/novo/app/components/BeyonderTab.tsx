import { getBoonResourceLimit } from '../../../../../lib/boonRules';
import React, { useMemo, useState, memo } from "react";
import { ChevronRight, Sparkles, Zap, Eye, Star, Shield, AlertTriangle, Trash2, Users, Plus, Minus, Dice6 } from "lucide-react";
import { MecanicaUnicaSection } from "./MecanicaUnicaSection";
import { RecursoUnicoTracker } from "./RecursoUnicoTracker";
import { BeyonderAbility, PathwayData, Character, InfernalAspect, PoderInato } from "../../../../../types";
import { SkillNode, Keystone, Path } from "../../../skiltreepa/skillTreeData";
import { getPathwayPowerSource } from "../../../../../lib/pathwayPowerSource";
import { resolveBookPowerIds } from "../../../../../data/pathways/book-ii";
import { ALL_PATHS } from "../../../skiltreepa/skillTreeRegistry";
import { getPathwayClassName } from '../../../../../utils/pathway-styles';
import { getEffectivePeCost, hasArcaneMastery } from "../../../../../utils/calculations";
import { computeFormulaMaxForCharacter } from "../../../../../utils/computeFormulaMax";
import { availableSefirahs as resolveAvailableSefirahs } from '../../../../../data/sefirahs-data';
import { AgentData } from "../../../../../types";
import { createPortal } from "react-dom";
import { AbyssModularBuilder } from "../../../../../components/sheet/modals/AbyssModularBuilder";
import { GlossaryInfoButton } from "../../../../../components/ui/GlossaryInfoButton";


interface BeyonderTabProps {
  abilities: BeyonderAbility[];
  onAbilitiesChange: (newAbilities: BeyonderAbility[]) => void;
  allPathways: { [key: string]: PathwayData };
  sequence: number;
  character: Character;
  onCharacterChange: (field: keyof Character, value: any) => void;
  onOpenImprovementModal?: (pathwayName: string) => void;
  onOpenNarrativeDiceRoller?: (config: {
    actionName: string;
    skillName?: string;
    attrPool: number;
    skillPool: number;
    bonusPool?: number;
  }) => void;
  canUseSefirah?: boolean;
  allowedSefirahIds?: string[];
  agent: AgentData;
  onUpdateAgent: (updatedAgent: Partial<AgentData>) => void;
}

function PowerSource({ power }: { power: SkillNode | Keystone }) {
  const source = getPathwayPowerSource(power);
  return source ? <p className="text-xs text-zinc-400">{source}</p> : null;
}

const CINZEL_FONT_STYLE: React.CSSProperties = { fontFamily: "'Cinzel', serif" };

// ──────────────── Skill Tree Cards (DESIGN AAA) ────────────────
function SkillNodeCard({ node, pathLabel, satellites = [] }: { node: SkillNode; pathLabel?: string; satellites?: SkillNode[] }) {
  const [showSatellites, setShowSatellites] = useState(false);
  const isCore = node.tier === "core";

  const wrapperClass = "from-zinc-800/40 via-zinc-900/60 to-zinc-950 border-zinc-700/50 shadow-[inset_0_0_10px_rgba(255,255,255,0.02)] md:shadow-[inset_0_0_15px_rgba(255,255,255,0.02)]";
  const titleClass = "text-zinc-100";
  const badge = isCore ? "PODER INATO" : node.tier === "support" ? "SATÉLITE" : "NODO BASE";
  const badgeClass = "bg-zinc-800/50 border-zinc-600/50 text-zinc-300";

  return (
    <div className={`group relative rounded-xl border bg-gradient-to-br overflow-hidden p-3.5 flex flex-col justify-between gap-3 h-full transition-all duration-300 motion-reduce:transition-none hover:border-zinc-500/60 hover:shadow-[0_16px_30px_rgba(0,0,0,0.28),inset_0_0_16px_rgba(255,255,255,0.03)] ${wrapperClass}`}>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.10),transparent_46%)] pointer-events-none opacity-70 group-hover:opacity-100 transition-opacity duration-200 motion-reduce:transition-none" />
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-zinc-400/30 to-transparent" />

      {/* Conteúdo Principal */}
      <div className="flex flex-col gap-2.5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span className={`text-[10px] px-2 py-0.5 rounded-full border w-fit tracking-[0.18em] font-bold ${badgeClass}`}>
              {badge}
            </span>
            <span className={`text-base font-bold tracking-wide mt-1 leading-tight ${titleClass}`} style={CINZEL_FONT_STYLE}>
              {node.label}
            </span>
          </div>
          {pathLabel && (
            <span className="text-[9px] text-zinc-500 uppercase tracking-[0.18em] text-right max-w-[98px] leading-tight bg-zinc-900/50 border border-zinc-700/50 px-2 py-1 rounded-md">
              {pathLabel}
            </span>
          )}
        </div>

        <div className="h-px w-full bg-gradient-to-r from-zinc-700/0 via-zinc-700/60 to-zinc-700/0 my-0.5"></div>

        <p className="text-xs text-zinc-300/95 leading-relaxed font-light whitespace-pre-line">{node.description}</p>
        <PowerSource power={node} />
        <GlossaryInfoButton description={node.description} showBadges={!node.book} />
      </div>

      {/* Accordion de Aprimoramentos Ativos */}
      {satellites.length > 0 && (
        <div className="border-t border-dashed border-zinc-700/50 pt-2.5 mt-auto">
          <button
            type="button"
            onClick={() => setShowSatellites(!showSatellites)}
            className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-blue-950/30 hover:bg-blue-900/40 border border-blue-800/40 text-left transition-colors cursor-pointer"
          >
            <span className="text-[10px] text-blue-300 font-bold tracking-widest uppercase flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-blue-400" />
              Aprimoramentos Ativos ({satellites.length})
            </span>
            <ChevronRight className={`w-3.5 h-3.5 text-blue-400 transition-transform duration-200 ${showSatellites ? 'rotate-90' : ''}`} />
          </button>

          {showSatellites && (
            <div className="space-y-2 mt-2 pt-1">
              {satellites.map((sat) => (
                <div key={sat.id} className="border-l-2 border-blue-500/40 pl-2.5 py-1 rounded-r-md bg-gradient-to-r from-blue-950/40 via-blue-950/15 to-transparent hover:from-blue-900/45 hover:via-blue-900/20 transition-colors">
                  <p className="text-blue-200 font-semibold text-xs">{sat.label}</p>
                  <p className="text-[11px] text-blue-200/70 italic leading-relaxed whitespace-pre-line">{sat.description}</p>
                  <PowerSource power={sat} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function KeystoneCard({ keystone, pathLabel }: { keystone: Keystone, pathLabel?: string }) {
  return (
    <div className="group relative rounded-xl p-[1px] overflow-hidden md:col-span-2 transition-all duration-300">
      {/* Borda Animada Brilhante (Efeito Mítico) */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/50 via-amber-500/40 to-fuchsia-600/50 opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative h-full rounded-[11px] bg-gradient-to-b from-zinc-950 via-zinc-900/90 to-zinc-950 p-4 flex flex-col gap-2.5 shadow-[inset_0_0_30px_rgba(168,85,247,0.08)]">
        {/* Glow de fundo */}
        <div className="absolute top-0 right-0 w-64 h-32 bg-purple-600/10 rounded-full blur-3xl pointer-events-none group-hover:bg-purple-500/15 transition-colors" />

        {/* Header com Ícone, Título e Badge */}
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-950/70 border border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.35)] shrink-0">
              <Star className="w-4 h-4 text-amber-300 fill-amber-400/30" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-purple-100 to-fuchsia-200 tracking-wide leading-tight" style={CINZEL_FONT_STYLE}>
                {keystone.label}
              </h3>
              {pathLabel && <p className="text-[10px] text-purple-300/80 uppercase tracking-widest mt-0.5 font-semibold">{pathLabel}</p>}
            </div>
          </div>

          <span className="shrink-0 text-[10px] px-2.5 py-1 rounded-full border border-purple-500/50 bg-gradient-to-r from-purple-950/80 to-amber-950/50 text-amber-200 font-bold tracking-[0.15em] shadow-[0_0_10px_rgba(168,85,247,0.2)]">
            PEDRA ANGULAR
          </span>
        </div>

        {/* Divisor Místico */}
        <div className="flex items-center gap-2 my-0.5 opacity-70">
          <div className="w-1.5 h-1.5 rotate-45 border border-amber-400/60 bg-purple-950"></div>
          <div className="flex-1 h-px bg-gradient-to-r from-purple-500/40 via-amber-400/30 to-transparent"></div>
        </div>

        {/* Descrição e Botões de Regras */}
        <div className="flex flex-col gap-2">
          <p className="relative text-xs text-zinc-300/95 leading-relaxed font-light whitespace-pre-line">
            {keystone.description}
          </p>
          <PowerSource power={keystone} />
          <GlossaryInfoButton description={keystone.description} showBadges={!keystone.book} />
        </div>
      </div>
    </div>
  );
}


// ──────────────── AccordionSection — TOP LEVEL (estável entre renders) ────────────────
function AccordionSection({
  title,
  icon,
  children,
  defaultOpen = false,
  badge,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  badge?: string | number;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-zinc-800/60 overflow-hidden bg-zinc-900/30">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-800/30 transition-colors motion-reduce:transition-none text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon}
          <span className="text-sm text-zinc-200 truncate">{title}</span>
          {badge !== undefined && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-700/60 text-zinc-400 border border-zinc-600/40 shrink-0">
              {badge}
            </span>
          )}
        </div>
        <ChevronRight
          className={`w-4 h-4 text-zinc-500 transition-transform duration-150 motion-reduce:transition-none shrink-0 ${open ? "rotate-90" : ""}`}
        />
      </button>
      {open && <div className="px-4 pb-4 border-t border-zinc-800/40 pt-3">{children}</div>}
    </div>
  );
}

const ALL_PATHWAYS_KEY = '__todos__';


const normalizePathTextLoose = (s: string) => {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^caminho\s+d[oa]s?\s+/i, '')
    .replace(/^o\s+|^a\s+/i, '')
    .trim();
};

const parseSequenceNumber = (seq: unknown) => {
  const match = /(\d+)/.exec(String(seq ?? ''));
  return match ? Number(match[1]) : null;
};

type InnatePowerLike = Pick<PoderInato, 'seq' | 'nome' | 'desc' | 'bonus' | 'burden'>;

function formatInnateDescription(innateData?: InnatePowerLike): string {
  if (!innateData) return "";
  const bonus = String(innateData.bonus ?? "").trim();
  const burden = String(innateData.burden ?? "").trim();
  const desc = String(innateData.desc ?? "").trim();

  if (bonus && burden) return `BONUS: ${bonus} FARDO: ${burden}`;
  if (bonus) return bonus;
  if (desc) return desc;
  return "";
}

function makeCoreNode(sequence: Path['sequences'][number], innateData?: InnatePowerLike): SkillNode {
  return {
    id: `core-seq-${sequence.seqNum}`,
    label: innateData?.nome || "Poder Inato",
    description: formatInnateDescription(innateData),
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
    sequences: path.sequences.map((sequence) => {
      // Deep clone dos nodes e seus arrays de requires para evitar mutação indesejada
      const clonedNodes = sequence.nodes.map((node) => ({ ...node, requires: [...node.requires] }));
      const innateData = innateBySequence.get(sequence.seqNum);

      let coreId = `core-seq-${sequence.seqNum}`;
      const coreIndex = clonedNodes.findIndex((node) => node.tier === "core");

      // 1. Garante que o Core tenha os dados ricos
      if (coreIndex >= 0) {
        coreId = clonedNodes[coreIndex].id;
        const core = clonedNodes[coreIndex];
        if (!core.book) {
          core.label = innateData?.nome || core.label || "Poder Inato";
          core.description = formatInnateDescription(innateData) || core.description;
        }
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
        nodes: clonedNodes,
      };
    }),
    keystones: path.keystones.map((keystone) => ({ ...keystone, requires: [...keystone.requires] })),
  };
}

// ──────────────── groupSkillTreeNodes — TOP LEVEL (função pura, estável) ────────────────
type AcquiredPowerLocation = { pathId: string; pathLabel: string };
type AcquiredNode = SkillNode & AcquiredPowerLocation & { _type: SkillNode['tier'] };
type AcquiredKeystone = Keystone & AcquiredPowerLocation & { _type: 'keystone' };

function groupSkillTreeNodes(items: (AcquiredNode | AcquiredKeystone)[]) {
  const keystones: AcquiredKeystone[] = [];
  const baseNodes: AcquiredNode[] = [];
  const satellitesByBaseId = new Map<string, AcquiredNode[]>();
  const acquiredIds = new Set(items.map(item => item?.id));

  for (const item of items) {
    if (!item) continue;
    if (item._type === 'keystone') {
      keystones.push(item);
      continue;
    }
    if (item._type === 'support') {
      const parentBaseId = Array.isArray(item.requires) ? item.requires[0] : undefined;
      if (!parentBaseId || !acquiredIds.has(parentBaseId)) {
        baseNodes.push(item);
        continue;
      }
      const list = satellitesByBaseId.get(parentBaseId) ?? [];
      list.push(item);
      satellitesByBaseId.set(parentBaseId, list);
      continue;
    }
    if (item._type === 'core') continue;
    if (item._type === 'base') {
      baseNodes.push(item);
    }
  }

  const nestedNodes = baseNodes.map((node) => ({
    ...node,
    satellites: satellitesByBaseId.get(node.id) ?? [],
  }));

  return { nestedNodes, keystones };
}

// ──────────────── HELPER STRINGS & STRATEGY FUNCTIONS — TOP LEVEL ────────────────
const normalizePathKey = (s: string) => String(s || '').trim().toLowerCase().replace(/\s+/g, '_');

const normalizePathText = (s: string) => {
  const res = String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^caminho\s+d[oa]s?\s+/i, '')
    .replace(/^o\s+|^a\s+/i, '')
    .trim();

  // Tratar sinônimos para compatibilidade de dados
  const syns: Record<string, string> = {
    "demonia": "demonio",
    "cacador": "padre vermelho",
    "espreitador": "eremita",
    "misterios": "eremita",
    "bruxo": "eremita",
    "arcanista": "eremita",
    "sabio": "paragon",
    "arqueologo": "paragon",
    "avaliador": "paragon",
    "savant": "paragon",
    "boticario": "lua",
    "vampiro": "lua",
    "domador": "lua",
    "professor_de_pocoes": "lua",
    "plantador": "mae",
    "doutor": "mae",
    "sacerdote": "mae",
    "sacerdote_da_colheita": "mae",
    "criminoso": "abismo",
    "assassino": "abismo",
    "assassino_em_serie": "abismo",
    "diabo": "abismo",
    "prisioneiro": "acorrentado",
    "lunatico": "acorrentado",
    "lobisomem": "acorrentado"
  };

  return syns[res] || res;
};

const normalizeAspectName = (s: string) => String(s || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/\s*\(aspecto\)\s*/gi, '')
  .trim();

function extractPeCost(text?: string): number | null {
  if (!text) return null;
  const m = text.match(/(?:Custo:\s*)?(\d+)\s*PE/i);
  return m ? parseInt(m[1], 10) : null;
}

// ──────────────── SUB-COMPONENTS (DESIGN AAA, STABLE BETWEEN RENDERS) ────────────────

const InateAbilityCard = memo(function InateAbilityCard({ ability, onDelete, effectivePe }: {
  ability: BeyonderAbility;
  onDelete?: () => void;
  effectivePe?: number | null;
}) {
  const seqNum = typeof (ability as any).seq === 'number'
    ? (ability as any).seq
    : parseInt(String((ability as any).seqName ?? (ability as any).seq ?? '9').match(/\d+/)?.[0] ?? '9');
  const isHighPower = seqNum <= 4;
  const borderColor = isHighPower ? "border-amber-800/50" : "border-purple-900/40";
  const glowColor = isHighPower ? "rgba(234,179,8,0.08)" : "rgba(168,85,247,0.06)";
  const accentText = isHighPower ? "text-amber-400" : "text-purple-400";
  const accentBg = isHighPower ? "bg-amber-900/30 border-amber-700/40" : "bg-purple-900/30 border-purple-800/40";
  const desc = ability.description ?? (ability as any).desc ?? '';

  return (
    <div
      className={`relative rounded-xl border ${borderColor} overflow-hidden`}
      style={{ background: `linear-gradient(135deg, rgba(24,24,27,0.8), ${glowColor})` }}
    >
      <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t border-l border-zinc-700/40 rounded-tl" />
      <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b border-r border-zinc-700/40 rounded-br" />
      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="text-sm text-zinc-200 font-medium">{ability.name}</span>
          <div className="flex items-center gap-1 shrink-0">
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${accentBg} ${accentText}`}>
              Seq. {seqNum}
            </span>
            {onDelete && (
              <button
                onClick={onDelete}
                className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800/60 text-zinc-600 hover:bg-red-900/30 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 my-1.5">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700/60 to-transparent" />
          <div className={`w-1.5 h-1.5 rotate-45 ${isHighPower ? "bg-amber-700/60" : "bg-purple-700/60"}`} />
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700/60 to-transparent" />
        </div>
        <p className="text-xs text-zinc-500">{desc}</p>
        {effectivePe != null && (
          <p className="text-[10px] text-blue-300/70 mt-1">PE efetivo (Maestria Arcana + Linguas): {effectivePe}</p>
        )}
      </div>
    </div>
  );
});

const PoderInatoCard = memo(function PoderInatoCard({ poder, onRoll }: { poder: any; onRoll?: () => void }) {
  const seqNum = parseInt(String(poder.seq).match(/\d+/)?.[0] ?? '9');
  const isHigh = seqNum <= 4;

  // Helper to parse legacy descriptions if structured fields are missing
  const parseLegacy = (p: any) => {
    if (p.bonus && p.burden) return { bonus: p.bonus, burden: p.burden };
    const d = p.desc || '';
    // Look for patterns like "BÔNUS: ... FARDO: ..." or "BÔNUS: ... REVÉS: ..."
    const bonusMatch = d.match(/B[ÔO]NUS:\s*(.*?)(?=\s*(FARDO|REV[ÉE]S|REVERSO):|$)/i);
    const burdenMatch = d.match(/(FARDO|REV[ÉE]S|REVERSO):\s*(.*)/i);

    return {
      bonus: bonusMatch ? bonusMatch[1].trim() : (d && !burdenMatch ? d : null),
      burden: burdenMatch ? burdenMatch[2].trim() : null,
      burdenLabel: burdenMatch ? burdenMatch[1].trim() : 'Fardo'
    };
  };

  const { bonus, burden, burdenLabel = 'Fardo' } = parseLegacy(poder);

  return (
    <div
      className={`relative rounded-xl border overflow-hidden p-3 h-full flex flex-col ${isHigh ? 'border-amber-800/50' : 'border-purple-900/40'}`}
      style={{ background: `linear-gradient(135deg, rgba(24,24,27,0.8), ${isHigh ? 'rgba(234,179,8,0.06)' : 'rgba(168,85,247,0.06)'})` }}
    >
      <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t border-l border-zinc-700/40 rounded-tl" />
      <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b border-r border-zinc-700/40 rounded-br" />

      <div className="flex items-start justify-between mb-2 gap-2">
        <span className="text-sm text-zinc-200 font-medium">{poder.nome}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${isHigh ? 'bg-amber-900/30 border-amber-700/40 text-amber-400' : 'bg-purple-900/30 border-purple-800/40 text-purple-400'}`}>
            {poder.seq}
          </span>
        </div>
      </div>

      <div className="space-y-2 flex-grow">
        {poder.bookPage && <p className="text-xs text-zinc-400">{poder.bookTitle ?? 'Livro II'} · p. {poder.bookPage}</p>}
        {bonus && (
          <div className="rounded-lg border border-emerald-800/40 bg-emerald-950/25 px-2.5 py-2 group hover:bg-emerald-950/35 transition-colors">
            <div className="flex items-center gap-1.5 mb-1">
               <Zap className="w-3 h-3 text-emerald-400" />
               <span className="text-[9px] font-bold tracking-widest text-emerald-400/80 uppercase">Bônus</span>
            </div>
            <p className="text-xs text-emerald-100/90 leading-relaxed font-light whitespace-pre-line">{bonus}</p>
          </div>
        )}

        {burden && (
          <div className="rounded-lg border border-rose-900/40 bg-rose-950/20 px-2.5 py-2 group hover:bg-rose-950/30 transition-colors">
            <div className="flex items-center gap-1.5 mb-1">
               <AlertTriangle className="w-3 h-3 text-rose-400" />
               <span className="text-[9px] font-bold tracking-widest text-rose-400/80 uppercase">{burdenLabel}</span>
            </div>
            <p className="text-xs text-rose-100/80 leading-relaxed font-light">{burden}</p>
          </div>
        )}

        {!bonus && !burden && poder.desc && (
           <p className="text-xs text-zinc-500 leading-relaxed italic">{poder.desc}</p>
        )}
      </div>
    </div>
  );
});

const PassiveBonusesPanel = memo(function PassiveBonusesPanel({ powers }: { powers: PoderInato[] }) {
  const bonuses = useMemo(() => {
    const result: { nome: string; seq: string; snippet: string }[] = [];
    for (const p of powers) {
      const searchSpace = `${p.desc || ''} ${p.bonus || ''} ${p.burden || ''}`;
      const matches = searchSpace.match(/[^.;!?]*\+\d+\s+dado[s]?[^.;!?]*/gi);
      if (matches) {
        for (const m of matches) {
          const snippet = m.replace(/^\s*[-–—]\s*/, '').trim();
          if (snippet) result.push({ nome: p.nome, seq: p.seq, snippet });
        }
      }
    }
    return result;
  }, [powers]);

  if (bonuses.length === 0) return null;

  return (
    <div className="rounded-xl border border-emerald-800/40 bg-emerald-950/20 overflow-hidden">
      <div
        className="px-3 py-2 flex items-center gap-2 border-b border-emerald-800/25"
        style={{ background: 'linear-gradient(90deg, rgba(6,78,52,0.35), transparent)' }}
      >
        <span className="text-sm leading-none">🎲</span>
        <span
          className="text-xs font-semibold text-emerald-300 uppercase tracking-wider"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          Bônus Passivos Ativos
        </span>
        <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-900/50 border border-emerald-700/40 text-emerald-400">
          {bonuses.length}
        </span>
      </div>
      <div className="px-3 py-2.5 space-y-2">
        {bonuses.map((b, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60 shrink-0 mt-1.5" />
            <div className="min-w-0">
              <span className="text-[10px] text-emerald-600 block leading-tight">
                {b.nome} · Seq. {b.seq.replace(/\D/g, '') || b.seq}
              </span>
              <p className="text-xs text-emerald-200/80 leading-relaxed">{b.snippet}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

const SanityEffectsPanel = memo(function SanityEffectsPanel({ powers }: { powers: PoderInato[] }) {
  const effects = useMemo(() => {
    const result: { nome: string; seq: string; snippet: string }[] = [];
    for (const p of powers) {
      const searchSpace = `${p.desc || ''} ${p.bonus || ''} ${p.burden || ''}`;
      const matches = searchSpace.match(/[^.;!?]*[Ss]anidade[^.;!?]*/gi);
      if (matches) {
        for (const m of matches) {
          const snippet = m.replace(/^\s*[-\u2013\u2014]\s*/, '').trim();
          if (snippet) result.push({ nome: p.nome, seq: p.seq, snippet });
        }
      }
    }
    return result;
  }, [powers]);

  if (effects.length === 0) return null;

  return (
    <div className="rounded-xl border border-red-800/40 bg-red-950/20 overflow-hidden">
      <div
        className="px-3 py-2 flex items-center gap-2 border-b border-red-800/25"
        style={{ background: 'linear-gradient(90deg, rgba(127,29,29,0.35), transparent)' }}
      >
        <span className="text-sm leading-none">🧠</span>
        <span
          className="text-xs font-semibold text-red-300 uppercase tracking-wider"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          Efeitos de Sanidade
        </span>
        <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-red-900/50 border border-red-700/40 text-red-400">
          {effects.length}
        </span>
      </div>
      <div className="px-3 py-2.5 space-y-2">
        {effects.map((e, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500/60 shrink-0 mt-1.5" />
            <div className="min-w-0">
              <span className="text-[10px] text-red-600 block leading-tight">
                {e.nome} · Seq. {e.seq.replace(/\D/g, '') || e.seq}
              </span>
              <p className="text-xs text-red-200/80 leading-relaxed">{e.snippet}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

const NoPathwayState = memo(function NoPathwayState({ character }: { character: any }) {
  return (
    <div className="rounded-xl bg-zinc-900/30 border border-zinc-800/50 p-6 text-center space-y-3">
      <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
      <h3 className="text-sm text-zinc-200" style={{ fontFamily: "'Cinzel', serif" }}>
        Caminhos Beyonder
      </h3>
      <p className="text-xs text-zinc-500">Nenhum caminho selecionado.</p>
      <p className="text-xs text-zinc-600">
        Configure um caminho na seção de Antecedentes ou fale com o Mestre.
      </p>
      <details className="text-left">
        <summary className="text-[10px] text-zinc-600 cursor-pointer">Debug Info</summary>
        <pre className="text-[10px] text-zinc-700 mt-2 p-2 bg-zinc-900/60 rounded-lg overflow-auto whitespace-pre-wrap">
          {JSON.stringify({ 'pathways': character?.pathways, 'pathway': character?.pathway }, null, 2)}
        </pre>
      </details>
    </div>
  );
});

export const BeyonderTab = memo(function BeyonderTab({
  abilities = [],
  onAbilitiesChange,
  allPathways,
  sequence,
  character,
  onCharacterChange,
  onOpenImprovementModal,
  onOpenNarrativeDiceRoller,
  canUseSefirah = false,
  allowedSefirahIds = [],
  agent,
  onUpdateAgent,
}: BeyonderTabProps) {
  // ── Skill Tree: Ponte de Dados ──
  const mergedAllPaths = useMemo(() => {
    const pathwayEntries = Object.entries(allPathways || {});

    return ALL_PATHS.map((path) => {
      const idToken = normalizePathTextLoose(path.id);
      const labelToken = normalizePathTextLoose(path.label);

      const pathwayData = pathwayEntries.find(([key, data]) => {
        const keyToken = normalizePathTextLoose(key);
        const pathwayToken = normalizePathTextLoose((data as PathwayData | undefined)?.pathway ?? '');
        return keyToken === idToken || keyToken === labelToken || pathwayToken === idToken || pathwayToken === labelToken;
      })?.[1] as PathwayData | undefined;

      return mergePathWithInnates(path, pathwayData?.poderesInatos);
    });
  }, [allPathways]);

  // ── Skill Tree: Ponte de Dados ──
  const unlockedTreeNodes = useMemo(() => {
    if (!character?.skillTreeUnlocked || !Array.isArray(character.skillTreeUnlocked)) return [];

    const acquired = resolveBookPowerIds(character.skillTreeUnlocked);
    return mergedAllPaths.flatMap(path => {
      const nodes = path.sequences.flatMap(sequence =>
        sequence.nodes.filter(node => node.tier !== 'core' && acquired.has(node.id))
          .map(node => ({ ...node, pathId: path.id, pathLabel: path.label, _type: node.tier })),
      );
      const keystones = path.keystones.filter(node => acquired.has(node.id))
        .map(node => ({ ...node, pathId: path.id, pathLabel: path.label, _type: 'keystone' as const }));
      return [...nodes, ...keystones];
    });
  }, [character?.skillTreeUnlocked, mergedAllPaths]);

  // Component state and helpers
  const [openAbilitySeq, setOpenAbilitySeq] = useState<string | null>(null);
  const [selectedPathway, setSelectedPathway] = useState<string>('');
  const [selectedPathwayRaw, setSelectedPathwayRaw] = useState<string>('');
  const [isAddingAspect, setIsAddingAspect] = useState<boolean | 'menu' | 'custom'>(false);
  const [selectedNewAspectName, setSelectedNewAspectName] = useState<string>('');
  const [todosFilter, setTodosFilter] = useState<string>('all');
  const [editingAspect, setEditingAspect] = useState<InfernalAspect | null>(null);

  const characterPathways = useMemo(() => {
    if (!character) return [];
    if (character.pathways?.primary) {
      return [character.pathways.primary, ...(character.pathways.secondary || [])].filter(Boolean);
    } else if (character.pathway) {
      const pathways = Array.isArray(character.pathway) ? character.pathway : [character.pathway];
      return pathways.filter(Boolean);
    }
    return [];
  }, [character]);

  // Initialize selected pathway from character pathways
  React.useEffect(() => {
    if (
      characterPathways.length > 0 &&
      selectedPathway !== ALL_PATHWAYS_KEY &&
      !characterPathways.includes(selectedPathway)
    ) {
      setSelectedPathway(characterPathways[0]);
      setSelectedPathwayRaw(characterPathways[0]);
    }
  }, [characterPathways, selectedPathway]);

  const showTodos = selectedPathway === ALL_PATHWAYS_KEY;

  const selectedSkillTreePathId = useMemo(() => {
    if (!selectedPathway || selectedPathway === ALL_PATHWAYS_KEY) return null;
    const wanted = normalizePathText(selectedPathway);
    const byId = mergedAllPaths.find((p) => normalizePathText(p.id) === wanted);
    if (byId) return byId.id;
    const byLabel = mergedAllPaths.find((p) => normalizePathText(p.label) === wanted);
    if (byLabel) return byLabel.id;
    return null;
  }, [selectedPathway, mergedAllPaths]);

  const currentPathwayData = useMemo(() => {
    if (!selectedPathway || selectedPathway === ALL_PATHWAYS_KEY) return undefined;
    return allPathways[selectedPathway];
  }, [selectedPathway, allPathways]);

  const arcaneMasteryActive = useMemo(() => {
    try {
      const agentLike: any = { character };
      return hasArcaneMastery(agentLike, allPathways);
    } catch (e) {
      return false;
    }
  }, [character, allPathways]);

  const currentSefirahLevel = Number(character?.sefirahMasteryLevel || character?.sefirahState?.masteryLevel || 0);
  const availableSefirahs = useMemo(() => resolveAvailableSefirahs(canUseSefirah, allowedSefirahIds),
    [canUseSefirah, allowedSefirahIds]);
  const currentSefirah = availableSefirahs.find(s => s.id === character?.sefirahId);
  const showSefirahPanel = canUseSefirah && (availableSefirahs.length > 0 || Boolean(currentSefirah));

  const handleSefirahChange = (sefirahId: string) => {
    if (!sefirahId) {
      onCharacterChange('sefirahId', undefined);
      onCharacterChange('sefirahName', undefined);
      onCharacterChange('sefirahMasteryLevel', undefined);
      onCharacterChange('sefirahState', undefined);
      return;
    }

    const selected = availableSefirahs.find(s => s.id === sefirahId);
    if (!selected) return;

    const existingLevel = Number(character?.sefirahMasteryLevel || character?.sefirahState?.masteryLevel || 1);
    const nextLevel = Math.min(5, Math.max(1, existingLevel));

    onCharacterChange('sefirahId', selected.id);
    onCharacterChange('sefirahName', selected.name);
    onCharacterChange('sefirahMasteryLevel', nextLevel);
    onCharacterChange('sefirahState', {
      id: selected.id,
      displayName: selected.name,
      masteryLevel: nextLevel,
      usage: character?.sefirahState?.usage || {
        whispersUsedThisSession: 0,
        certaintyWordUsedInArc: false,
        finalScalesUsedInCampaign: false,
      },
    });
  };

  const visibleUnlockedTreeNodes = useMemo(() => {
    if (showTodos) return unlockedTreeNodes;
    if (!selectedSkillTreePathId) return [];
    return unlockedTreeNodes.filter(item => item.pathId === selectedSkillTreePathId);
  }, [showTodos, unlockedTreeNodes, selectedSkillTreePathId]);

  const groupedSkillTreeNodes = useMemo(() => {
    return groupSkillTreeNodes(visibleUnlockedTreeNodes);
  }, [visibleUnlockedTreeNodes]);

  const visibleSkillTreeCardCount = useMemo(() => {
    return groupedSkillTreeNodes.nestedNodes.length + groupedSkillTreeNodes.keystones.length;
  }, [groupedSkillTreeNodes]);

  // Precompute grouped skill tree nodes for each pathway in "Todos" view to eliminate loops in render
  const pathwaysGroupedSkillTreeNodes = useMemo(() => {
    const result: Record<string, { grouped: ReturnType<typeof groupSkillTreeNodes>; count: number; allowedIds: Set<string> }> = {};
    for (const pathName of characterPathways) {
      const wantedPath = normalizePathText(pathName);
      const mergedPath = mergedAllPaths.find((p) => {
        return normalizePathText(p.id) === wantedPath || normalizePathText(p.label) === wantedPath;
      });

      if (!mergedPath) {
        result[pathName] = { grouped: { nestedNodes: [], keystones: [] }, count: 0, allowedIds: new Set() };
        continue;
      }

      const seqNodeIds = (Array.isArray(mergedPath.sequences) ? mergedPath.sequences : [])
        .flatMap((s: any) => (s && Array.isArray(s.nodes) ? s.nodes.map((n: any) => n.id) : []));
      const keystoneIds = Array.isArray(mergedPath.keystones) ? mergedPath.keystones.map((k: any) => k.id) : [];
      const allowedIds = new Set<string>([...seqNodeIds, ...keystoneIds]);

      const pathUnlockedTreeNodes = unlockedTreeNodes.filter(item => item.pathId === mergedPath.id);

      const grouped = groupSkillTreeNodes(pathUnlockedTreeNodes);
      const count = grouped.nestedNodes.length + grouped.keystones.length;

      result[pathName] = { grouped, count, allowedIds };
    }
    return result;
  }, [characterPathways, mergedAllPaths, unlockedTreeNodes]);

  const recursoUnico = currentPathwayData?.recursoUnico;
  const recursoMax = recursoUnico?.calculoMaximo ? `Máx: ${recursoUnico.calculoMaximo}` : '';

  // Compute recurso data from either mecanicaUnica.recurso (new schema) or top-level recursoUnico (legacy)
  const recursoSource = currentPathwayData?.mecanicaUnica?.recurso ?? currentPathwayData?.recursoUnico ?? null;

  const recursoForTracker = recursoSource
    ? (() => {
        const r = recursoSource as any;
        return {
          nome: r.nome,
          descricao: r.descricao,
          calculoMaximo: r.calculoMaximo ?? r.calculoMax ?? r.calculoMaximo ?? r.calculoMaximo,
        };
      })()
    : null;

  // Storage key/value: prefer the resource name from mecanicaUnica.recurso (recursoForTracker)
  const recursoNameForKey = recursoForTracker?.nome ?? recursoUnico?.nome;
  const originalResourceName = currentPathwayData?.pathway === 'CAMINHO DO PATRIARCA'
    ? 'Sementes da Árvore-Mãe (Seeds of Desire)'
    : recursoNameForKey === 'Fosso Gástrico' ? 'Fosso Gastrico' : recursoNameForKey;
  const resourceStorageKey = originalResourceName && currentPathwayData
    ? `${normalizePathKey(currentPathwayData.pathway)}_${normalizePathKey(originalResourceName)}`
    : null;
  const recursoValue = resourceStorageKey ? (character.pathwayResources?.[resourceStorageKey] ?? 0) : 0;
  const manualMaxValue = resourceStorageKey ? (character.pathwayResources?.[`${resourceStorageKey}_max`] ?? null) : null;
  const setRecursoValue = (newVal: number) => {
    if (!resourceStorageKey) return;
    const key = resourceStorageKey as string;
    const next = { ...(character.pathwayResources || {}) };
    next[key] = Math.max(0, Number(newVal) || 0);
    onCharacterChange('pathwayResources', next);
  };
  const setManualMax = (newVal: number | null) => {
    if (!resourceStorageKey) return;
    const key = `${resourceStorageKey}_max`;
    const next = { ...(character.pathwayResources || {}) };
    if (newVal === null) {
      delete next[key];
    } else {
      next[key] = Math.max(1, Number(newVal) || 1);
    }
    onCharacterChange('pathwayResources', next);
  };

  // If this pathway defines stage items (e.g. Tirano), extract labels to pass to tracker
  const stageLabels: string[] | undefined = useMemo(() => {
    try {
      if (!currentPathwayData?.mecanicaUnica) return undefined;
      const hs = currentPathwayData.mecanicaUnica.habilidades || [];
      const est = hs.find((h: any) => (h.titulo || '').toLowerCase().includes('estágios') || (h.titulo || '').toLowerCase().includes('estagios'));
      if (!est || !Array.isArray(est.items)) return undefined;
      return est.items.map((it: any) => it.nome || '').slice(0, 10);
    } catch (e) {
      return undefined;
    }
  }, [currentPathwayData]);

  // pathway slug to select CSS theme (ex: 'acorrentado', 'torre-branca')
  const pathwaySlug = useMemo(() => {
    try {
      const full = getPathwayClassName(currentPathwayData?.pathway ?? recursoNameForKey ?? undefined);
      if (!full) return undefined;
      return full.replace(/^recurso--/, '') || undefined;
    } catch (e) {
      return undefined;
    }
  }, [currentPathwayData?.pathway, recursoNameForKey]);

  const stageTooltips: (string | undefined)[] | undefined = useMemo(() => {
    try {
      if (!currentPathwayData?.mecanicaUnica) return undefined;
      const hs = currentPathwayData.mecanicaUnica.habilidades || [];
      const est = hs.find((h: any) => (h.titulo || '').toLowerCase().includes('estágios') || (h.titulo || '').toLowerCase().includes('estagios'));
      if (!est || !Array.isArray(est.items)) return undefined;
      return est.items.map((it: any) => it.desc || undefined).slice(0, 10);
    } catch (e) {
      return undefined;
    }
  }, [currentPathwayData]);



  // ── pathway sections ───────────────────────────────────────────────────
  const domain = currentPathwayData?.domain;
  const mecanicaUnica = currentPathwayData?.mecanicaUnica;
  const correntes = currentPathwayData?.correntes || [];
  const formaMitica = currentPathwayData?.formaMitica;
  const mythicalSequence = Number(formaMitica?.disponivel?.match(/\d+/)?.[0] ?? 4);

  const isBoonPath = useMemo(() => {
    const pName = (currentPathwayData?.pathway || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    return pName === 'CAMINHO DO DEVORADOR' || pName === 'CAMINHO DO PATRIARCA';
  }, [currentPathwayData]);

  const effectiveSequence = useMemo(() => {
    if (isBoonPath) {
      return Number(character?.boonSequence ?? 9);
    }
    return Number(character?.sequence ?? sequence ?? 9);
  }, [character?.boonSequence, character?.sequence, sequence, isBoonPath]);

  const poderesInatos = useMemo(() => {
    if (!currentPathwayData?.poderesInatos) return [];
    return currentPathwayData.poderesInatos
      .filter((p: any) => {
        const n = parseInt(p.seq.match(/\d+/)?.[0] ?? '99');
        return n >= effectiveSequence;
      });
  }, [currentPathwayData, effectiveSequence]);

  // Agrupamentos e handlers necessários para renderização
  const groupedAbilities = useMemo(() => abilities.reduce((acc, ability) => {
    if (ability.pathway && normalizePathKey(ability.pathway) !== normalizePathKey(selectedPathway)) return acc;
    const key = ability.seqName || 'Habilidades Únicas';
    if (!acc[key]) acc[key] = [];
    acc[key].push(ability);
    return acc;
  }, {} as Record<string, BeyonderAbility[]>), [abilities, selectedPathway]);

  const sequenceOrder = useMemo(() => {
    if (!currentPathwayData) return [];
    return Object.keys(currentPathwayData.sequences || {}).sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)?.[0] ?? '99');
      const numB = parseInt(b.match(/\d+/)?.[0] ?? '99');
      return numB - numA;
    });
  }, [currentPathwayData]);

  const allPossibleAspects = useMemo(() => {
    const aspects: Array<{ id: string; name: string; description: string }> = [];
    const seen = new Set<string>();

    if (currentPathwayData?.sequences) {
      for (const seqEntries of Object.values(currentPathwayData.sequences)) {
        for (const entry of (seqEntries || [])) {
          const abilityName = (entry as any)?.name;
          if (typeof abilityName !== 'string' || !abilityName.toLowerCase().includes('(aspecto)')) continue;

          const cleanName = abilityName.replace(/\s*\(aspecto\)\s*/i, '').trim();
          const key = normalizeAspectName(cleanName);
          if (!cleanName || seen.has(key)) continue;

          seen.add(key);
          aspects.push({
            id: key,
            name: cleanName,
            description: ((entry as any)?.desc || '').trim(),
          });
        }
      }
    }

    if (currentPathwayData?.mecanicaUnica?.habilidades) {
      for (const hab of (currentPathwayData.mecanicaUnica.habilidades || [])) {
        if (hab.titulo && hab.titulo.toLowerCase().includes('aspectos infernais')) {
          for (const item of (hab.items || [])) {
            const cleanName = (item.nome || '').trim();
            const key = normalizeAspectName(cleanName);
            if (!cleanName || seen.has(key)) continue;

            seen.add(key);
            aspects.push({
              id: key,
              name: cleanName,
              description: (item.desc || '').trim(),
            });
          }
        }
      }
    }

    return aspects;
  }, [currentPathwayData]);
  const learnedAspectNames = useMemo(
    () => new Set((character.infernalAspects || []).map((a: any) => normalizeAspectName(a.name))),
    [character.infernalAspects]
  );
  const availableNewAspects = useMemo(
    () => allPossibleAspects.filter((a) => !learnedAspectNames.has(normalizeAspectName(a.name))),
    [allPossibleAspects, learnedAspectNames]
  );
  const liberatedCount = (character.infernalAspects || []).filter((a: any) => a.isLiberated).length;
  const ownedAspectsCount = (character.infernalAspects || []).length;
  const maxAllowedAspects = 10 - effectiveSequence;
  const isAspectsLimitReached = ownedAspectsCount >= maxAllowedAspects;

  const handleDeleteAbility = (id: any) => {
    onAbilitiesChange(abilities.filter(a => a.id !== id));
  };

  const handleAddNewAspect = () => {

    if (!selectedNewAspectName) return;
    const aspectData = allPossibleAspects.find((item) => item.id === selectedNewAspectName);
    if (!aspectData) return;
    const newAspect: InfernalAspect = {
      id: Date.now(),
      name: aspectData.name,
      description: aspectData.description,
      isLiberated: false,
    };
    onCharacterChange('infernalAspects', [...(character.infernalAspects || []), newAspect]);
    setIsAddingAspect(false);
    setSelectedNewAspectName('');
  };

  const handleToggleAspect = (aspectId: number) => {

    const updatedAspects = (character.infernalAspects || []).map((a: any) => a.id === aspectId ? { ...a, isLiberated: !a.isLiberated } : a);
    onCharacterChange('infernalAspects', updatedAspects);
  };

  const handleDeleteAspect = (aspectId: number) => {
    onCharacterChange('infernalAspects', (character.infernalAspects || []).filter((a: any) => a.id !== aspectId));
  };

  const handleEditAspect = (aspect: InfernalAspect) => {
    setEditingAspect(aspect);
    setIsAddingAspect('custom');
  };

  const handleLiberateAllAspects = () => {
    const updatedAspects = (character.infernalAspects || []).map((a: any) => ({ ...a, isLiberated: true }));
    onCharacterChange('infernalAspects', updatedAspects);
  };

  const handleDormirAllAspects = () => {
    const updatedAspects = (character.infernalAspects || []).map((a: any) => ({ ...a, isLiberated: false }));
    onCharacterChange('infernalAspects', updatedAspects);
  };

  const totalAcquired = Object.values(groupedAbilities).reduce((sum, list) => sum + (list?.length || 0), 0);

  const getAttrValue = (attrName: string) => {
    const c = character as any;
    const value =
      c?.[attrName] ??
      c?.attributes?.[attrName] ??
      c?.agentAttrs?.[attrName] ??
      c?.atributos?.[attrName] ??
      0;
    return Number.isFinite(Number(value)) ? Number(value) : 0;
  };

  const getSkillValue = (skillName: string) => {
    const c = character as any;
    const pools = [
      ...(Array.isArray(c?.skillsGerais) ? c.skillsGerais : []),
      ...(Array.isArray(c?.skillsInvestigativas) ? c.skillsInvestigativas : []),
      ...(Array.isArray(c?.skills) ? c.skills : []),
    ];
    const normalized = String(skillName || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const found = pools.find((s: any) => {
      const name = String(s?.name || s?.nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      return name === normalized;
    });
    const value = found?.pts ?? found?.points ?? found?.value ?? 0;
    return Number.isFinite(Number(value)) ? Number(value) : 0;
  };

  const rollBeyonderPower = (powerName: string, seqNum: number, description?: string, effectivePe?: number | null) => {
    if (!onOpenNarrativeDiceRoller) return;
    const highTier = seqNum <= 4;
    const attrKey = highTier ? 'espiritualidade' : 'inteligencia';
    const attrLabel = highTier ? 'Espiritualidade' : 'Inteligência';
    const attrPool = getAttrValue(attrKey);
    const skillPool = Math.max(0, getSkillValue('Ocultismo'));
    const basePe = extractPeCost(description);
    const peCost = effectivePe ?? (basePe ? getEffectivePeCost(basePe, { character } as any, allPathways) : null);

    onOpenNarrativeDiceRoller({
      actionName: peCost ? `${powerName} | Custo ${peCost} PE` : powerName,
      skillName: `${attrLabel} + Ocultismo`,
      attrPool,
      skillPool,
    });
  };

  const handleRollPoderInato = (poder: any) => {
    const seqNum = parseInt(String(poder?.seq).match(/\d+/)?.[0] ?? '9');
    rollBeyonderPower(String(poder?.nome || 'Poder Inato'), seqNum, String(poder?.desc || ''));
  };

  return (
    <div className="space-y-4 p-4 text-sm">

      <div className="flex items-center gap-1.5 flex-wrap max-w-full">
          <button
            onClick={() => setSelectedPathway(ALL_PATHWAYS_KEY)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm transition-colors ${
              selectedPathway === ALL_PATHWAYS_KEY
                ? 'bg-zinc-700/70 text-zinc-100 font-semibold'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40'
            }`}
            style={{ fontFamily: "'Cinzel', serif", letterSpacing: '0.04em' }}
          >
            Todos
          </button>
          {characterPathways.map((pathName) => {
            const isPrimary = character.pathways?.primary === pathName;
            const isActive = selectedPathway === pathName;
            return (
              <button
                key={pathName}
                onClick={() => { setSelectedPathway(pathName); setSelectedPathwayRaw(pathName); }}
                className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-red-900/50 text-red-300 border border-red-800/50 font-semibold'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40'
                }`}
                style={{ fontFamily: "'Cinzel', serif", letterSpacing: '0.04em' }}
              >
                {isPrimary && <span className="text-amber-400">★</span>}
                {pathName}
              </button>
            );
            })}
          </div>

      {/* Pathway not found warning */}
      {!showTodos && selectedPathway && !currentPathwayData && (
        <div className="rounded-xl bg-zinc-900/40 border border-amber-800/40 p-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-amber-300">
              Caminho não encontrado: <strong>{selectedPathwayRaw || selectedPathway}</strong>
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              O nome salvo pode não corresponder ao nome registrado nos dados.
            </p>
          </div>
        </div>
      )}

      {/* ── "Todos" view: render all pathways stacked ── */}
      {showTodos && (
        <div className="space-y-4">
          {/* Filtros da view Todos */}
          <div className="flex flex-wrap gap-1.5">
              {([
              { key: 'all' as const,        label: 'Todos' },
              { key: 'poderes' as const,    label: 'Poderes Inatos' },
              { key: 'dominio' as const,    label: 'Domínio' },
              { key: 'adquiridas' as const, label: 'Habilidades' },
              { key: 'mecanicas' as const,  label: 'Mecânicas' },
              { key: 'ativos' as const,     label: 'Ativos' },
              { key: 'passivos' as const,   label: 'Passivos' },
              { key: 'bonus' as const,      label: 'Bônus' },
            ]).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTodosFilter(key)}
                className={`px-2.5 py-1 rounded-lg text-sm transition-colors border ${
                  todosFilter === key
                    ? 'bg-zinc-700/70 text-zinc-100 border-zinc-500/50 font-semibold'
                    : 'text-zinc-500 bg-zinc-900/40 border-zinc-800/50 hover:text-zinc-300 hover:border-zinc-700/50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="space-y-6">
          {characterPathways.map((pathName, pathIdx) => {
            const pd = allPathways[pathName];
            const isPrimary = character.pathways?.primary === pathName;
            if (!pd) return null;

            const wantedPath = normalizePathText(pathName);
            const mergedPath = mergedAllPaths.find((p) => {
              const byId = normalizePathText(p.id) === wantedPath;
              const byLabel = normalizePathText(p.label) === wantedPath;
              return byId || byLabel;
            });

            const { grouped: pathGroupedSkillTreeNodes, count: pathSkillTreeCount } = pathwaysGroupedSkillTreeNodes[pathName] || {
              grouped: { nestedNodes: [], keystones: [] },
              count: 0
            };

            const normPath = pathName.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
            const isPathBoon = normPath === 'CAMINHO DO DEVORADOR' || normPath === 'CAMINHO DO PATRIARCA';
            const pathSequence = isPathBoon ? (character?.boonSequence ?? 9) : (character?.sequence ?? sequence ?? 9);

            const pathPoderesInatos = ((pd.poderesInatos || []) as any[])
              .filter((p: any) => parseInt(String(p.seq).match(/\d+/)?.[0] ?? '99') >= pathSequence)
              .sort((a: any, b: any) => parseInt(b.seq.match(/\d+/)?.[0] ?? '0') - parseInt(a.seq.match(/\d+/)?.[0] ?? '0'));

            const pathAbilities = abilities.filter((a) => {
              const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '_');
              return !a.pathway || norm(a.pathway) === norm(pathName);
            });
            const pathSeqOrder = Object.keys(pd.sequences || {}).sort((a, b) =>
              parseInt(b.match(/\d+/)?.[0] ?? '99') - parseInt(a.match(/\d+/)?.[0] ?? '99')
            );

            const hasPC = (desc: string) => /\d+\s*PE/i.test(desc);
            const displayPoderes = todosFilter === 'ativos'
              ? pathPoderesInatos.filter((p: any) => hasPC(p.desc ?? ''))
              : todosFilter === 'passivos'
                ? pathPoderesInatos.filter((p: any) => !hasPC(p.desc ?? ''))
                : pathPoderesInatos;
            const displayAbilities = todosFilter === 'ativos'
              ? pathAbilities.filter(a => hasPC(a.description ?? ''))
              : todosFilter === 'passivos'
                ? pathAbilities.filter(a => !hasPC(a.description ?? ''))
                : pathAbilities;
            const displayGrouped = displayAbilities.reduce((acc, ability) => {
              const key = ability.seqName || 'Habilidades Únicas';
              if (!acc[key]) acc[key] = [];
              acc[key].push(ability);
              return acc;
            }, {} as Record<string, BeyonderAbility[]>);
            const showDom  = todosFilter === 'all' || todosFilter === 'dominio';
            const showMec  = todosFilter === 'all' || todosFilter === 'mecanicas';
            const showPod  = ['all', 'poderes', 'ativos', 'passivos'].includes(todosFilter);
            const showHab  = ['all', 'adquiridas', 'ativos', 'passivos'].includes(todosFilter);
            const showBon  = ['all', 'bonus', 'passivos'].includes(todosFilter);

            return (
              <div key={pathName} className="rounded-2xl border border-zinc-700/40 overflow-hidden">
                {/* Pathway header */}
                <div
                  className="px-4 py-3 flex items-center gap-2"
                  style={{ background: 'linear-gradient(90deg, rgba(24,24,27,0.95) 0%, rgba(39,39,42,0.6) 100%)', borderBottom: '1px solid rgba(63,63,70,0.5)' }}
                >
                  {isPrimary && <span className="text-amber-400 text-xs">★</span>}
                  <span className="text-sm text-zinc-100 font-semibold" style={{ fontFamily: "'Cinzel', serif", letterSpacing: '0.04em' }}>
                    {pathName}
                  </span>
                  {isPrimary && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-900/30 border border-amber-700/30 text-amber-400">Principal</span>
                  )}
                </div>

                <div className="p-3 space-y-2 bg-zinc-900/20">
                  {/* Pathway Header Info */}
                  {(pd.description || pd.keyAttributes || pd.fundamentalWeakness) && (
                    <div className="p-3 mb-2 rounded-xl bg-zinc-800/30 border border-zinc-700/30 space-y-3">
                      {pd.description && <p className="text-sm text-zinc-300 leading-relaxed italic opacity-90">{pd.description}</p>}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-700/20">
                        {pd.keyAttributes && (
                          <div className="space-y-1">
                            <span className="text-[10px] text-amber-500 font-bold tracking-widest uppercase">Atributos Chave</span>
                            <p className="text-xs text-zinc-400">{pd.keyAttributes}</p>
                          </div>
                        )}
                        {pd.fundamentalWeakness && (
                          <div className="space-y-1">
                            <span className="text-[10px] text-red-500 font-bold tracking-widest uppercase">Fraqueza Fundamental</span>
                            <p className="text-xs text-zinc-400">{pd.fundamentalWeakness}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Domínio */}
                  {showDom && pd.domain && (
                    <AccordionSection title="Domínio" icon={<Star className="w-4 h-4 text-amber-500 shrink-0" />}>
                      <div className="space-y-3">
                        <p className="text-xs text-zinc-400">{pd.domain.description}</p>
                        {pd.domain.particulas && pd.domain.particulas.length > 0 && (
                          <>
                            <div className="flex items-center gap-3 py-1">
                              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-800/40 to-transparent" />
                              <span className="text-[10px] text-amber-600 tracking-widest" style={{ fontFamily: "'Cinzel', serif" }}>PARTÍCULAS</span>
                              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-800/40 to-transparent" />
                            </div>
                            {pd.domain.particulas.map((p: any, idx: number) => (
                              <div key={idx} className="p-3 rounded-lg bg-zinc-800/40 border border-amber-900/30">
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="w-1 h-4 rounded-full bg-amber-600/60" />
                                  <span className="text-sm text-amber-300">{p.name} ({p.translation})</span>
                                  <span className="text-xs px-1.5 py-0.5 rounded bg-zinc-700 text-zinc-400">{p.type}</span>
                                </div>
                                <p className="text-xs text-zinc-500 ml-3">{p.conceito}</p>
                                {p.exemplo && <p className="text-xs text-zinc-600 ml-3 mt-1"><span className="text-zinc-500">Ex:</span> {p.exemplo}</p>}
                              </div>
                            ))}
                          </>
                        )}
                      </div>
                    </AccordionSection>
                  )}

                  {/* Mecânica Única */}
                  {showMec && pd.mecanicaUnica && (
                    <MecanicaUnicaSection mecanicaUnica={pd.mecanicaUnica} AccordionSection={AccordionSection} pathwaySlug={pathwaySlug} />
                  )}

                  {/* Bônus Passivos */}
                  {showBon && pathPoderesInatos.length > 0 && (() => {
                    const bonuses = pathPoderesInatos.filter((p: any) => (p.desc ?? '').match(/[^.;!?]*\+\d+\s+dado[s]?[^.;!?]*/gi));
                    const sanity = pathPoderesInatos.filter((p: any) => (p.desc ?? '').match(/[^.;!?]*[Ss]anidade[^.;!?]*/gi));
                    return (
                      <>
                        {bonuses.length > 0 && (
                          <AccordionSection
                            title="Bônus Passivos Ativos"
                            icon={<span className="text-sm leading-none">🎲</span>}
                            badge={bonuses.length}
                            defaultOpen={false}
                          >
                            <PassiveBonusesPanel powers={pathPoderesInatos} />
                          </AccordionSection>
                        )}
                        {sanity.length > 0 && (
                          <AccordionSection
                            title="Efeitos de Sanidade"
                            icon={<span className="text-sm leading-none">🧠</span>}
                            badge={sanity.length}
                            defaultOpen={false}
                          >
                            <SanityEffectsPanel powers={pathPoderesInatos} />
                          </AccordionSection>
                        )}
                      </>
                    );
                  })()}

                  {/* Poderes Inatos */}
                  {showPod && displayPoderes.length > 0 && (
                    <AccordionSection title="Poderes Inatos" icon={<Eye className="w-4 h-4 text-purple-400 shrink-0" />} badge={displayPoderes.length} defaultOpen={todosFilter !== 'all' || pathIdx === 0}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {displayPoderes.map((poder: any, idx: number) => (
                          <PoderInatoCard key={idx} poder={poder} onRoll={() => handleRollPoderInato(poder)} />
                        ))}
                      </div>
                    </AccordionSection>
                  )}

                  {/* Habilidades Adquiridas */}
                  {showHab && (
                  <AccordionSection
                    title="Habilidades Adquiridas"
                    icon={<Sparkles className="w-4 h-4 text-red-400 shrink-0" />}
                    badge={displayAbilities.length + pathSkillTreeCount || undefined}
                    defaultOpen={todosFilter !== 'all' || pathIdx === 0}
                  >
                    <div className="space-y-3">
                      {onOpenImprovementModal && (
                        <button
                          onClick={() => onOpenImprovementModal(pathName)}
                          className="w-full py-2 rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white transition-all text-xs border border-red-500/30"
                        >
                          + Comprar Habilidades de {pathName}
                        </button>
                      )}
                      {(displayAbilities.length > 0 || pathSkillTreeCount > 0) ? (
                        <div className="space-y-1.5">
                          {(pathSeqOrder.length > 0 ? pathSeqOrder : Object.keys(displayGrouped)).map((seqName) => {
                            const list = displayGrouped[seqName];
                            if (!list?.length) return null;
                            return (
                              <AccordionSection key={seqName} title={seqName} badge={list.length}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {list.map((ability) => {
                                    const base = extractPeCost(ability.description);
                                    const eff = base ? getEffectivePeCost(base, { character } as any, allPathways) : null;
                                    return (
                                      <InateAbilityCard
                                        key={ability.id}
                                        ability={ability}
                                        onDelete={() => handleDeleteAbility(ability.id)}
                                        effectivePe={eff !== base ? eff : null}
                                      />
                                    );
                                  })}
                                </div>
                              </AccordionSection>
                            );
                          })}

                          {pathSkillTreeCount > 0 && (
                            <div className="space-y-3 mt-2 rounded-xl border border-blue-900/30 bg-gradient-to-b from-zinc-900/55 to-zinc-950/55 p-3">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[10px] uppercase tracking-widest text-blue-400">Habilidades da Arvore de Habilidades</p>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-950/35 border border-blue-700/35 text-blue-300/90">
                                  {pathSkillTreeCount}
                                </span>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {pathGroupedSkillTreeNodes.nestedNodes.map((item) => (
                                  <SkillNodeCard
                                    key={`${item.pathId}/${item.id}`}
                                    node={item}
                                    pathLabel={item.pathLabel}
                                    satellites={item.satellites}
                                  />
                                ))}
                                {pathGroupedSkillTreeNodes.keystones.map((item) => (
                                  <KeystoneCard key={`${item.pathId}/${item.id}`} keystone={item} pathLabel={item.pathLabel} />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-600 text-center py-3">Nenhuma habilidade adquirida.</p>
                      )}
                    </div>
                  </AccordionSection>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {/* ── Single pathway view ── */}
      {!showTodos && (
        <>
      {showSefirahPanel && (
      <div className="relative p-4 rounded-xl bg-sky-950/25 border border-sky-800/40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-sky-500/10 to-transparent pointer-events-none" />
        <div className="relative flex items-start gap-3">
          <div className="p-2 rounded-lg bg-sky-900/35 border border-sky-700/35 shrink-0">
            <Shield className="w-5 h-5 text-sky-300" />
          </div>
          <div>
            <h4 className="text-sm text-sky-200 mb-0.5" style={{ fontFamily: "'Cinzel', serif" }}>
              {currentSefirah ? `Sefirah Vinculada: ${currentSefirah.name}` : 'Sefirah: nao vinculada'}
            </h4>
            {canUseSefirah && availableSefirahs.length > 0 && (
              <div className="mb-2">
                <label className="text-[11px] text-sky-300/75 block mb-1">Escolher Sefirah</label>
                <select
                  value={currentSefirah?.id || ''}
                  onChange={(e) => handleSefirahChange(e.target.value)}
                  className="w-full text-xs bg-zinc-900/80 border border-sky-800/50 rounded-md px-2 py-1.5 text-sky-100"
                >
                  <option value="">Nenhuma</option>
                  {availableSefirahs.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}
            {currentSefirah ? (
              <>
                <p className="text-xs text-sky-300/70 mb-1.5">
                  Dominio atual: Nivel {currentSefirahLevel || 1}
                </p>
                {(currentSefirah.effectsByLevel[currentSefirahLevel as 1 | 2 | 3 | 4 | 5] || []).length > 0 ? (
                  <ul className="text-[11px] text-sky-100/85 list-disc pl-4 space-y-1">
                    {(currentSefirah.effectsByLevel[currentSefirahLevel as 1 | 2 | 3 | 4 | 5] || []).map((effect, idx) => (
                      <li key={`${currentSefirah.id}-fx-${idx}`}>
                        <strong>{effect.title}:</strong> {effect.description}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-sky-200/65">Sem efeitos configurados para este nivel.</p>
                )}
              </>
            ) : (
              <p className="text-[11px] text-sky-200/65">
                Este personagem ainda nao possui Sefirah salva. Use o seletor acima para vincular.
              </p>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Maestria Arcana Banner */}
      {arcaneMasteryActive && (
        <div className="relative p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/40 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/5 to-transparent pointer-events-none" />
          <div className="relative flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-900/40 border border-emerald-700/30 shrink-0">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-sm text-emerald-300 mb-0.5" style={{ fontFamily: "'Cinzel', serif" }}>
                Maestria Arcana
              </h4>
              <p className="text-xs text-emerald-400/70">
                Custos de PE das suas habilidades Beyonder são reduzidos pela metade (arredondado para cima).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Recurso Único do Caminho (novo: usa RecursoUnicoTracker) */}
      {recursoForTracker && (
        <RecursoUnicoTracker
          recursoUnico={recursoForTracker}
          value={recursoValue}
          onChange={setRecursoValue}
          computedMax={getBoonResourceLimit(currentPathwayData?.pathway ?? '', agent?.attributes ?? {}, character)
            ?? computeFormulaMaxForCharacter({ ...character, attributes: agent?.attributes }, recursoForTracker.calculoMaximo)}
          stageLabels={stageLabels}
          stageTooltips={stageTooltips}
          pathwaySlug={pathwaySlug}
          manualMax={manualMaxValue}
          onManualMaxChange={setManualMax}
        />
      )}



      {/* Mecânica: Abismo */}
      {currentPathwayData?.pathway === 'CAMINHO DO ABISMO' && (
        <div className="rounded-2xl border border-red-950/70 bg-gradient-to-b from-zinc-950/95 via-zinc-950/90 to-red-950/30 p-4 space-y-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_12px_28px_rgba(0,0,0,0.35)]">
          <div className="flex items-center justify-between">
            <h4 className="text-xs uppercase tracking-[0.24em] text-red-300">Aspectos Infernais</h4>
            <span className="text-xs text-red-200/85">Slots: {ownedAspectsCount} / {maxAllowedAspects} | Libertos: {liberatedCount}</span>
          </div>
          <p className="text-xs text-zinc-400">
            Cada Aspecto Liberto aumenta em 1 a dificuldade para resistir a impulsos pecaminosos.
          </p>
          {(character.infernalAspects || []).length > 0 && (
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-1.5">
              <button
                onClick={handleLiberateAllAspects}
                disabled={liberatedCount === (character.infernalAspects || []).length}
                className="group py-2 rounded-lg border border-red-800/60 bg-gradient-to-b from-red-900/35 to-red-950/40 text-[11px] text-red-100 hover:from-red-800/50 hover:to-red-900/55 transition-all disabled:opacity-35 disabled:cursor-not-allowed"
                title="Marcar todos os aspectos como libertos"
              >
                <span className="flex items-center justify-center gap-1.5 font-semibold tracking-wide">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-300 shadow-[0_0_10px_rgba(252,165,165,0.7)]" />
                  Libertar Todos
                </span>
              </button>
              <button
                onClick={handleDormirAllAspects}
                disabled={liberatedCount === 0}
                className="group py-2 rounded-lg border border-zinc-700/70 bg-gradient-to-b from-zinc-900 to-zinc-950 text-[11px] text-zinc-300 hover:border-zinc-500/80 hover:text-zinc-100 transition-all disabled:opacity-35 disabled:cursor-not-allowed"
                title="Voltar todos os aspectos para dormente"
              >
                <span className="flex items-center justify-center gap-1.5 font-medium tracking-wide">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-zinc-500 group-hover:bg-zinc-300 transition-colors" />
                  Recolher Todos
                </span>
              </button>
            </div>
          )}
          <div className="space-y-2">
            {(character.infernalAspects || []).map((aspect: any) => (
              <div
                key={aspect.id}
                className={`p-3 rounded-xl border transition-colors ${aspect.isLiberated ? 'bg-red-950/25 border-red-800/40' : 'bg-zinc-900/45 border-zinc-800/80'}`}
                onClick={() => handleToggleAspect(aspect.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleToggleAspect(aspect.id); } }}
                title="Clique para alternar Liberto"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-sm font-medium ${aspect.isLiberated ? 'text-red-100' : 'text-zinc-200'}`}>{aspect.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleToggleAspect(aspect.id); }}
                      className={`px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-[0.12em] transition-colors ${
                        aspect.isLiberated
                          ? 'border-red-600/70 bg-red-900/45 text-red-100 shadow-[0_0_12px_rgba(239,68,68,0.28)]'
                          : 'border-zinc-700/80 bg-zinc-900/90 text-zinc-400 hover:border-zinc-500/80 hover:text-zinc-200'
                      }`}
                      title={aspect.isLiberated ? 'Marcar como dormente' : 'Marcar como liberto'}
                      aria-pressed={aspect.isLiberated}
                    >
                      {aspect.isLiberated ? 'Liberto' : 'Dormente'}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleEditAspect(aspect); }}
                      className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800/90 text-zinc-400 hover:bg-amber-950/60 hover:text-amber-300 transition-colors text-xs"
                      title="Editar Aspecto na Forja"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteAspect(aspect.id); }}
                      className="w-5 h-5 flex items-center justify-center rounded bg-zinc-800/90 text-zinc-500 hover:bg-red-950/60 hover:text-red-300 transition-colors"
                      title="Remover Aspecto"
                    >
                      ×
                    </button>
                  </div>
                </div>
                <p className="text-xs text-zinc-400 whitespace-pre-line">{aspect.description}</p>
              </div>
            ))}
          </div>
          {isAddingAspect === true ? (
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-700/50 space-y-2">
              <select
                value={selectedNewAspectName}
                onChange={(e) => setSelectedNewAspectName(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700/60 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none"
                style={{ backgroundColor: '#18181b', color: '#f4f4f5' }}
              >
                <option value="" style={{ backgroundColor: '#18181b', color: '#f4f4f5' }}>Selecione um Aspecto</option>
                {availableNewAspects.map((asp) => (
                  <option key={asp.id} value={asp.id} style={{ backgroundColor: '#18181b', color: '#f4f4f5' }}>{asp.name}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); handleAddNewAspect(); }}
                  className="flex-1 py-1.5 rounded-lg bg-red-800 text-red-50 text-xs hover:bg-red-700 transition-colors"
                >
                  Adicionar
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setIsAddingAspect(false); setSelectedNewAspectName(''); }}
                  className="flex-1 py-1.5 rounded-lg bg-zinc-700/50 text-zinc-300 text-xs hover:bg-zinc-600/50 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : isAddingAspect === 'custom' ? (
            createPortal(
              <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4 md:p-6 overflow-y-auto">
                <div className="relative w-full max-w-5xl bg-zinc-950 rounded-2xl border border-red-900/40 shadow-[0_0_50px_rgba(0,0,0,0.85)] max-h-[92vh] overflow-y-auto p-4 md:p-6">
                  <AbyssModularBuilder
                      sequence={effectiveSequence}
                      initialAspect={editingAspect || undefined}
                      allAspects={character.infernalAspects || []}
                      onSave={(aspect) => {
                          if (editingAspect) {
                              const updatedAspects = (character.infernalAspects || []).map((a: any) =>
                                  a.id === editingAspect.id
                                      ? { ...a, name: aspect.name, description: aspect.description }
                                      : a
                              );
                              onCharacterChange('infernalAspects', updatedAspects);
                          } else {
                              const newAspect: InfernalAspect = {
                                  id: Date.now(),
                                  name: aspect.name,
                                  description: aspect.description,
                                  isLiberated: false,
                              };
                              onCharacterChange('infernalAspects', [...(character.infernalAspects || []), newAspect]);
                          }
                          setIsAddingAspect(false);
                          setEditingAspect(null);
                      }}
                  />
                  <div className="flex justify-end gap-2 mt-4">
                      <button
                          type="button"
                          onClick={(e) => { e.preventDefault(); setIsAddingAspect(false); setEditingAspect(null); }}
                          className="px-6 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs hover:bg-zinc-700 transition-colors font-semibold"
                      >
                          Fechar Construtor
                      </button>
                  </div>
                </div>
              </div>,
              document.querySelector(".beyonders-sheet") ?? document.body
            )
          ) : isAddingAspect === 'menu' ? (
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-700/50 space-y-2" style={{ marginTop: '10px' }}>
                <button type="button" onClick={(e) => { e.preventDefault(); setIsAddingAspect(true); }} disabled={availableNewAspects.length === 0} className="w-full py-1.5 rounded-lg border border-dashed border-red-900/60 text-xs text-red-300 hover:bg-red-950/35 transition-colors disabled:opacity-40 mb-2">
                    Aspectos Prontos
                </button>
                <button type="button" onClick={(e) => { e.preventDefault(); setIsAddingAspect('custom'); }} className="w-full py-1.5 rounded-lg border border-red-900/60 text-xs text-red-50 hover:bg-red-900 transition-colors mb-2">
                    Criar Próprio (Forja)
                </button>
                <button type="button" onClick={(e) => { e.preventDefault(); setIsAddingAspect(false); }} className="w-full py-1.5 rounded-lg bg-zinc-700/50 text-zinc-300 text-xs hover:bg-zinc-600/50 transition-colors">
                    Cancelar
                </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isAspectsLimitReached}
              onClick={(e) => {
                e.preventDefault();
                setIsAddingAspect('menu');
              }}
              className="w-full py-2 rounded-lg border border-dashed border-red-900/60 text-xs text-red-300 hover:bg-red-950/35 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title={isAspectsLimitReached ? "Limite de Aspectos atingido para sua sequência" : "Adicionar um novo Aspecto"}
            >
              <div className="flex items-center justify-center gap-2">
                <Plus size={14} />
                <span>{isAspectsLimitReached ? `Limite Atingido (${ownedAspectsCount}/${maxAllowedAspects})` : 'Adicionar Aspecto'}</span>
              </div>
            </button>
          )}
        </div>
      )}

      {/* Accordion Sections */}
      <div className="space-y-2">
        {/* Domínio */}
        {domain && (
          <AccordionSection title="Domínio" icon={<Star className="w-4 h-4 text-amber-500 shrink-0" />}>
            <div className="space-y-3">
              <p className="text-xs text-zinc-400">{domain.description}</p>
              {domain.particulas && domain.particulas.length > 0 && (
                <>
                  <div className="flex items-center gap-3 py-1">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-800/40 to-transparent" />
                    <span className="text-[10px] text-amber-600 tracking-widest" style={{ fontFamily: "'Cinzel', serif" }}>
                      PARTÍCULAS
                    </span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-800/40 to-transparent" />
                  </div>
                  {domain.particulas.map((p: any, idx: number) => (
                    <div key={idx} className="p-3 rounded-lg bg-zinc-800/40 border border-amber-900/30 hover:border-amber-800/40 transition-colors">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-1 h-4 rounded-full bg-amber-600/60" />
                        <span className="text-sm text-amber-300">{p.name} ({p.translation})</span>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-zinc-700 text-zinc-400">{p.type}</span>
                      </div>
                      <p className="text-xs text-zinc-500 ml-3">{p.conceito}</p>
                      {p.exemplo && <p className="text-xs text-zinc-600 ml-3 mt-1"><span className="text-zinc-500">Ex:</span> {p.exemplo}</p>}
                    </div>
                  ))}
                </>
              )}
            </div>
          </AccordionSection>
        )}

        {/* Mecânica Única */}
        {mecanicaUnica && (
          <MecanicaUnicaSection mecanicaUnica={mecanicaUnica} AccordionSection={AccordionSection} pathwaySlug={pathwaySlug} />
        )}

        {/* Correntes */}
        {correntes.length > 0 && (
          <AccordionSection
            title="Correntes de Fado"
            badge={correntes.length}
            icon={<Zap className="w-4 h-4 text-violet-400 shrink-0" />}
          >
            <div className="space-y-2">
              {correntes.map((c: any) => {
                const isActive = (character.activeCorrentesIds || []).includes(c.id);
                const seqNum = parseInt(c.sequence.match(/\d+/)?.[0] ?? '99');
                const isAvailable = seqNum >= sequence;
                return (
                  <div
                    key={c.id}
                    className={`p-3 rounded-lg border transition-colors ${isActive ? 'bg-purple-950/20 border-purple-800/40' : 'bg-zinc-800/30 border-zinc-700/30'} ${!isAvailable ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-zinc-200">{isActive && '✓ '}{c.sequence} — {c.titulo}</span>
                      {isAvailable && (
                        <button
                          onClick={() => {
                            const ids = character.activeCorrentesIds || [];
                            onCharacterChange('activeCorrentesIds', isActive ? ids.filter((id: number) => id !== c.id) : [...ids, c.id]);
                          }}
                          className={`text-xs px-2 py-0.5 rounded ${isActive ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50' : 'bg-purple-900/30 text-purple-400 hover:bg-purple-900/50'} transition-colors`}
                        >
                          {isActive ? 'Desativar' : 'Ativar'}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500"><span className="text-green-400/70">Benefício:</span> {c.beneficio}</p>
                    <p className="text-xs text-zinc-500 mt-0.5"><span className="text-red-400/70">Risco:</span> {c.risco}</p>
                  </div>
                );
              })}
            </div>
          </AccordionSection>
        )}

        {/* Bônus Passivos */}
        {poderesInatos.length > 0 && (() => {
          const bonuses = poderesInatos.filter((p: any) => (p.desc ?? '').match(/[^.;!?]*\+\d+\s+dado[s]?[^.;!?]*/gi));
          const sanity = poderesInatos.filter((p: any) => (p.desc ?? '').match(/[^.;!?]*[Ss]anidade[^.;!?]*/gi));
          return (
            <>
              {bonuses.length > 0 && (
                <AccordionSection
                  title="Bônus Passivos Ativos"
                  icon={<span className="text-sm leading-none">🎲</span>}
                  badge={bonuses.length}
                  defaultOpen={false}
                >
                  <PassiveBonusesPanel powers={poderesInatos} />
                </AccordionSection>
              )}
              {sanity.length > 0 && (
                <AccordionSection
                  title="Efeitos de Sanidade"
                  icon={<span className="text-sm leading-none">🧠</span>}
                  badge={sanity.length}
                  defaultOpen={false}
                >
                  <SanityEffectsPanel powers={poderesInatos} />
                </AccordionSection>
              )}
            </>
          );
        })()}

        {/* Poderes Inatos */}
        {poderesInatos.length > 0 && (
          <AccordionSection
            title="Poderes Inatos"
            icon={<Eye className="w-4 h-4 text-purple-400 shrink-0" />}
            badge={poderesInatos.length}
            defaultOpen
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {poderesInatos.map((poder: any, idx: number) => (
                <PoderInatoCard key={idx} poder={poder} onRoll={() => handleRollPoderInato(poder)} />
              ))}
            </div>
          </AccordionSection>
        )}

        {/* Forma Mítica */}
        {formaMitica && effectiveSequence <= mythicalSequence && (
          <AccordionSection
            title={`Forma Mítica: ${(formaMitica as any).nome}`}
            icon={<Shield className="w-4 h-4 text-cyan-400 shrink-0" />}
            badge={`Seq. ${mythicalSequence}+`}
          >
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-cyan-950/20 border border-cyan-800/30">
                <p className="text-xs text-cyan-300/70 italic">{formaMitica.disponivel}</p>
                {formaMitica.bookPage && <p className="text-xs text-zinc-400">Livro II · p. {formaMitica.bookPage}</p>}
                {isBoonPath && <p className="text-xs text-zinc-400">Forma Mítica · catálogo original do site</p>}
              </div>
              {[
                { label: 'Ativação', value: (formaMitica as any).ativacao },
                { label: 'Descrição', value: (formaMitica as any).descricao },
                { label: 'Bônus', value: (formaMitica as any).bonus },
              ].filter((i) => i.value).map((item) => (
                <div key={item.label} className="p-3 rounded-lg bg-zinc-800/30 border border-zinc-700/30">
                  <span className="text-xs text-cyan-400 block mb-0.5">{item.label}</span>
                  <p className="text-xs text-zinc-400 whitespace-pre-line">{item.value}</p>
                </div>
              ))}
              {(formaMitica as any).poderes?.map((poder: any) => (
                <div key={poder.nome} className="p-3 rounded-lg bg-zinc-800/30 border border-zinc-700/30 flex gap-3">
                  <div className="w-7 h-7 rounded-lg bg-cyan-900/40 border border-cyan-800/40 flex items-center justify-center shrink-0">
                    <span className="text-xs text-cyan-400">✦</span>
                  </div>
                  <div>
                    <span className="text-xs text-cyan-400 block mb-0.5">{poder.tipo} — {poder.nome}</span>
                    <p className="text-xs text-zinc-400">{poder.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </AccordionSection>
        )}

        {/* Companheiro */}
        {character.companion && (
          <AccordionSection
            title="Companheiro"
            icon={<Users className="w-4 h-4 text-cyan-300 shrink-0" />}
          >
            <div className="space-y-2">
              <p className="text-sm text-zinc-300 font-medium">
                {(character.companion as any).type === 'humano' ? 'Companheiro Humano' : 'Companheiro Animal'}
              </p>
              {[
                ['Tipo', (character.companion as any).type],
                ['Origem', (character.companion as any).origin],
                ['Molde Biológico', (character.companion as any).biologicalMold],
                ['Caminho', (character.companion as any).pathway],
              ].filter(([, v]) => v).map(([label, value]) => (
                <p key={label as string} className="text-xs text-zinc-400">
                  <span className="text-zinc-500">{label}:</span> {value as string}
                </p>
              ))}
            </div>
          </AccordionSection>
        )}

        {/* Habilidades Adquiridas */}
        <AccordionSection
          title="Habilidades Adquiridas"
          icon={<Sparkles className="w-4 h-4 text-red-400 shrink-0" />}
          badge={totalAcquired + visibleSkillTreeCardCount || undefined}
          defaultOpen
        >
          <div className="space-y-3">
            {onOpenImprovementModal && selectedPathway && (
              <button
                onClick={() => onOpenImprovementModal(selectedPathway)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white transition-all text-xs border border-red-500/30 shadow-lg shadow-red-900/20"
              >
                + Comprar Habilidades de {selectedPathway}
              </button>
            )}
            {(totalAcquired > 0 || visibleSkillTreeCardCount > 0) ? (
              <div className="space-y-2">
                {/* Render abilities antigas */}
                {sequenceOrder.length > 0
                  ? sequenceOrder.map((seqName) => {
                      const list = groupedAbilities[seqName];
                      if (!list?.length) return null;
                      const isSeqOpen = openAbilitySeq === seqName;
                      return (
                        <div key={seqName} className="rounded-xl border border-zinc-800/50 overflow-hidden bg-zinc-900/20">
                          <button
                            onClick={() => setOpenAbilitySeq(isSeqOpen ? null : seqName)}
                            className="w-full flex items-center justify-between px-3 py-2 hover:bg-zinc-800/20 transition-colors text-left"
                          >
                            <span className="text-[10px] uppercase tracking-widest text-zinc-500">{seqName}</span>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-zinc-600">{list.length}</span>
                              <ChevronRight className={`w-3.5 h-3.5 text-zinc-600 transition-transform ${isSeqOpen ? 'rotate-90' : ''}`} />
                            </div>
                          </button>
                          {isSeqOpen && (
                            <div className="px-3 pb-3 grid grid-cols-1 md:grid-cols-2 gap-2 border-t border-zinc-800/30 pt-2">
                              {list.map((ability) => {
                                const base = extractPeCost(ability.description);
                                const eff = base ? getEffectivePeCost(base, { character } as any, allPathways) : null;
                                return (
                                  <InateAbilityCard
                                    key={ability.id}
                                    ability={ability}
                                    onDelete={() => handleDeleteAbility(ability.id)}
                                    effectivePe={eff !== base ? eff : null}
                                  />
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })
                  : Object.entries(groupedAbilities).map(([seqName, list]) => (
                      <div key={seqName} className="space-y-2">
                        <p className="text-[10px] uppercase tracking-widest text-zinc-600 mt-1">{seqName}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {list.map((ability) => (
                            <InateAbilityCard
                              key={ability.id}
                              ability={ability}
                              onDelete={() => handleDeleteAbility(ability.id)}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                {/* Render habilidades da Skill Tree */}
                {visibleSkillTreeCardCount > 0 && (
                  <div className="space-y-3 mt-2 rounded-xl border border-blue-900/30 bg-gradient-to-b from-zinc-900/55 to-zinc-950/55 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] uppercase tracking-widest text-blue-400">Habilidades da Árvore de Habilidades</p>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-950/35 border border-blue-700/35 text-blue-300/90">
                        {visibleSkillTreeCardCount}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {groupedSkillTreeNodes.nestedNodes.map((item) => (
                        <SkillNodeCard
                          key={`${item.pathId}/${item.id}`}
                          node={item}
                          pathLabel={item.pathLabel}
                          satellites={item.satellites}
                        />
                      ))}
                      {groupedSkillTreeNodes.keystones.map((item) => (
                        <KeystoneCard key={`${item.pathId}/${item.id}`} keystone={item} pathLabel={item.pathLabel} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-zinc-600 text-center py-4">
                Nenhuma habilidade adquirida ainda.{' '}
                {onOpenImprovementModal ? 'Use o botão acima para comprar.' : ''}
              </p>
            )}
          </div>
        </AccordionSection>
      </div>
    </>
      )}
    </div>
  );
});
