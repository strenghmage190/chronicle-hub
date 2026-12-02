import React, { useEffect, useState, memo } from "react";
import {
  Anchor, Plus, Trash2, Heart, Shield, Zap, AlertTriangle,
  ChevronRight, Check, X, Edit2, Flame, Star, Eye, Sparkles
} from "lucide-react";
import { RESULTADOS } from "../../../../../utils/narrativeDice";

// ── Types ──────────────────────────────────────────────────────────────────────

export interface AnchorItem {
  id: string;
  conviction: string;
  symbol: string;
  bondType: "amor" | "medo" | "obsessao" | "corrupcao" | "misterio";
  connectionLevel: number;
  status: "intact" | "fissured" | "grief";
  fissuras: number;
  notes: string;
}

export interface AncorasData {
  anchors: AnchorItem[];
  dogmas: string[];
  maculas: number;
  sessionMaculas?: SessionMaculaEntry[];
  lastRemorsoTest?: RemorsoTestSnapshot;
}

export interface SessionMaculaEntry {
  id: string;
  type: "dogma_indireto" | "dogma_direto" | "conviccao_pessoal" | "outro";
  label: string;
  points: number;
  notes: string;
}

export interface RemorsoTestSnapshot {
  id: string;
  rolledAt: string;
  humanityPool: number;
  difficulty: number;
  successes: number;
  corruption: number;
  outcome: "success" | "failure" | "criticalFailure";
  dice: Array<{ value: number; symbols: string[] }>;
  affectedAnchorId?: string;
}

export interface RemorsoRollRequest {
  humanityPool: number;
  difficulty: number;
  criticalAnchorId?: string;
}

interface AncorasTabContentProps {
  data: AncorasData;
  sequence: number;
  humanity: number;
  divinity: number;
  onUpdate: (data: AncorasData) => void;
  onRequestRemorsoRoll?: (request: RemorsoRollRequest) => void;
  isBoon?: boolean;
}

// ── Constants ──────────────────────────────────────────────────────────────────

const MAX_ANCHORS = 3;
const MAX_MACULAS = 6;
const MAX_CONNECTION = 5;

function clampConnection(value: number | undefined): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 3;
  return Math.max(0, Math.min(MAX_CONNECTION, Math.round(value)));
}

const MACULA_TYPES: {
  key: SessionMaculaEntry["type"];
  label: string;
  points: number;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    key: "dogma_indireto",
    label: "Dogma (indireto)",
    points: 1,
    color: "text-amber-400",
    bg: "bg-amber-950/20",
    border: "border-amber-800/40",
  },
  {
    key: "dogma_direto",
    label: "Dogma (direto)",
    points: 2,
    color: "text-orange-400",
    bg: "bg-orange-950/20",
    border: "border-orange-800/40",
  },
  {
    key: "conviccao_pessoal",
    label: "Convicção Pessoal",
    points: 3,
    color: "text-red-400",
    bg: "bg-red-950/20",
    border: "border-red-800/40",
  },
];

const BOND_TYPES: { key: AnchorItem["bondType"]; label: string; color: string; bg: string; border: string; desc: string }[] = [
  {
    key: "amor",
    label: "Amor / Fé",
    color: "text-pink-400",
    bg: "bg-pink-950/20",
    border: "border-pink-800/40",
    desc: "Vínculo positivo baseado em esperança e proteção mútua.",
  },
  {
    key: "medo",
    label: "Medo / Subjugação",
    color: "text-amber-400",
    bg: "bg-amber-950/20",
    border: "border-amber-800/40",
    desc: "A realidade é ancorada através da ordem imposta. O terror confirma sua existência.",
  },
  {
    key: "obsessao",
    label: "Obsessão",
    color: "text-purple-400",
    bg: "bg-purple-950/20",
    border: "border-purple-800/40",
    desc: "Vínculo por fascínio ou corrupção. Resistência mental elevada, mas o Símbolo pode agir com ciúmes.",
  },
  {
    key: "corrupcao",
    label: "Corrupção / Decadência",
    color: "text-red-400",
    bg: "bg-red-950/20",
    border: "border-red-800/40",
    desc: "Você ancora sua identidade no que está arruinando. Pode drenar poder do vínculo, mas purificação inimiga causa colapso.",
  },
  {
    key: "misterio",
    label: "Mistério / Segredo",
    color: "text-cyan-400",
    bg: "bg-cyan-950/20",
    border: "border-cyan-800/40",
    desc: "Sua mente se mantém coesa ao guardar um segredo perigoso. Ganha alerta contra adivinhação, mas estresse pode vazar pistas.",
  },
];

const STATUS_DEFS: Record<AnchorItem["status"], { label: string; color: string; bg: string; border: string; icon: React.ElementType }> = {
  intact: {
    label: "Íntegra",
    color: "text-emerald-400",
    bg: "bg-emerald-950/20",
    border: "border-emerald-800/40",
    icon: Check,
  },
  fissured: {
    label: "Fissurada",
    color: "text-amber-400",
    bg: "bg-amber-950/20",
    border: "border-amber-800/40",
    icon: AlertTriangle,
  },
  grief: {
    label: "Luto",
    color: "text-red-400",
    bg: "bg-red-950/20",
    border: "border-red-800/40",
    icon: Flame,
  },
};

function getPhase(sequence: number): { label: string; desc: string; color: string; anchorNature: string; benefit: string } {
  if (sequence <= 2) return {
    label: "O Anjo",
    desc: "Seq. 2–1",
    color: "text-amber-300",
    anchorNature: "Igreja, culto ou templos com centenas de adoradores.",
    benefit: "Fé de multidões gera recuperação passiva de Espiritualidade. A percepção coletiva molda sua existência.",
  };
  if (sequence <= 4) return {
    label: "O Semideus",
    desc: "Seq. 4–3",
    color: "text-purple-400",
    anchorNature: "Conceito coletivo: facção, lenda urbana ou grande obra.",
    benefit: "Âncoras mortais corrompem quem está próximo. A percepção de sua facção molda sua psique.",
  };
  return {
    label: "O Mortal",
    desc: "Seq. 9–5",
    color: "text-blue-400",
    anchorNature: "Indivíduos, locais de significado pessoal ou rotinas.",
    benefit: "Interagir genuinamente com o Símbolo por uma cena recupera toda a Vontade gasta.",
  };
}

function newAnchor(): AnchorItem {
  return {
    id: `anchor-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    conviction: "",
    symbol: "",
    bondType: "amor",
    connectionLevel: 3,
    status: "intact",
    fissuras: 0,
    notes: "",
  };
}

function newSessionMacula(
  type: SessionMaculaEntry["type"],
  points: number,
  label: string,
): SessionMaculaEntry {
  return {
    id: `macula-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    points,
    label,
    notes: "",
  };
}

// ── Sub-components ────────────────────────────────────────────────────────────

function DotsTracker({
  value,
  max,
  color,
  emptyColor,
  size = "md",
  onClick,
}: {
  value: number;
  max: number;
  color: string;
  emptyColor: string;
  size?: "sm" | "md";
  onClick?: (idx: number) => void;
}) {
  const wh = size === "sm" ? "w-3 h-3" : "w-4 h-4";
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          onClick={() => onClick?.(i)}
          className={`${wh} rounded-full border transition-all ${
            i < value ? `${color} border-transparent shadow-sm` : `bg-transparent ${emptyColor}`
          } ${onClick ? "cursor-pointer hover:scale-110" : "cursor-default"}`}
          title={onClick ? `${i < value ? "Remover" : "Adicionar"} ponto ${i + 1}` : undefined}
        />
      ))}
    </div>
  );
}

function EditableText({
  value,
  placeholder,
  onChange,
  multiline = false,
  className = "",
}: {
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const commit = () => {
    onChange(draft);
    setEditing(false);
  };

  if (editing) {
    const base = "w-full bg-zinc-900/60 border border-zinc-600/60 rounded-lg px-3 py-2 text-sm text-zinc-200 outline-none focus:border-red-600/60 resize-none";
    return multiline ? (
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        autoFocus
        rows={3}
        className={`${base} ${className}`}
        placeholder={placeholder}
      />
    ) : (
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setDraft(value); setEditing(false); } }}
        autoFocus
        className={`${base} ${className}`}
        placeholder={placeholder}
      />
    );
  }

  return (
    <button
      onClick={() => { setDraft(value); setEditing(true); }}
      className={`w-full text-left group relative ${className}`}
    >
      {value ? (
        <span className="text-sm text-zinc-300 group-hover:text-zinc-100 transition-colors">{value}</span>
      ) : (
        <span className="text-sm text-zinc-600 italic">{placeholder}</span>
      )}
      <Edit2 className="w-3 h-3 text-zinc-700 group-hover:text-zinc-500 absolute right-0 top-0.5 transition-colors" />
    </button>
  );
}

function AnchorCard({
  anchor,
  index,
  onUpdate,
  onDelete,
}: {
  anchor: AnchorItem;
  index: number;
  onUpdate: (patch: Partial<AnchorItem>) => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const bondDef = BOND_TYPES.find((b) => b.key === anchor.bondType)!;
  const statusDef = STATUS_DEFS[anchor.status];
  const StatusIcon = statusDef.icon;
  const connectionLevel = clampConnection(anchor.connectionLevel);

  const handleFissuraClick = (idx: number) => {
    const newFissuras = idx < anchor.fissuras ? idx : idx + 1;
    const newStatus = newFissuras === 0 ? "intact" : "fissured";
    onUpdate({ fissuras: newFissuras, status: newStatus });
  };

  const handleConnectionClick = (idx: number) => {
    const newLevel = idx < connectionLevel ? idx : idx + 1;
    onUpdate({ connectionLevel: newLevel });
  };

  const toggleGrief = () => {
    if (anchor.status === "grief") {
      onUpdate({ status: anchor.fissuras > 0 ? "fissured" : "intact" });
    } else {
      onUpdate({ status: "grief" });
    }
  };

  return (
    <div
      className={`rounded-xl border overflow-hidden transition-all ${
        anchor.status === "grief"
          ? "border-red-800/50 bg-red-950/10"
          : anchor.status === "fissured"
          ? "border-amber-800/40 bg-amber-950/5"
          : "border-zinc-700/50 bg-zinc-900/30"
      }`}
    >
      {/* Card Header */}
      <div className="flex items-center gap-2 px-4 py-2.5">
        {/* Collapse toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 flex-1 min-w-0 text-left group"
        >
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border"
            style={{ background: "rgba(24,24,27,0.8)" }}
          >
            <span
              className="text-[10px] font-bold"
              style={{ fontFamily: "'Cinzel', serif", color: anchor.status === "grief" ? "#f87171" : anchor.status === "fissured" ? "#fbbf24" : "#6ee7b7" }}
            >
              {index + 1}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-zinc-200 truncate" style={{ fontFamily: "'Cinzel', serif" }}>
              {anchor.conviction || `Âncora ${index + 1}`}
            </p>
            <p className="text-[10px] text-zinc-500 truncate">{anchor.symbol || "Símbolo não definido"}</p>
          </div>
          <ChevronRight className={`w-3.5 h-3.5 text-zinc-600 transition-transform duration-200 shrink-0 ${open ? "rotate-90" : ""}`} />
        </button>

        {/* Status badge */}
        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${statusDef.bg} ${statusDef.border} border ${statusDef.color} shrink-0`}>
          <StatusIcon className="w-2.5 h-2.5" />
          <span>{statusDef.label}</span>
          {anchor.status === "fissured" && anchor.fissuras > 0 && (
            <span className="ml-0.5 opacity-70">({anchor.fissuras})</span>
          )}
        </div>

        {/* Bond type dot */}
        <div className={`w-2 h-2 rounded-full shrink-0 ${bondDef.color.replace("text-", "bg-")}`} title={bondDef.label} />

        {/* Connection chip */}
        <div className="px-1.5 py-0.5 rounded-md border border-blue-800/40 bg-blue-950/20 text-[10px] text-blue-300 shrink-0">
          C {connectionLevel}/5
        </div>
      </div>

      {/* Expanded body */}
      {open && (
        <div className="border-t border-zinc-800/40 px-4 py-3 space-y-4">
          {/* Conviction row */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-blue-400 shrink-0" />
              <span className="text-[10px] tracking-widest uppercase text-zinc-500" style={{ fontFamily: "'Cinzel', serif" }}>
                Convicção — Pilar Interno
              </span>
            </div>
            <div className="pl-4">
              <EditableText
                value={anchor.conviction}
                placeholder="Ex: Minha família vem antes de tudo."
                onChange={(v) => onUpdate({ conviction: v })}
              />
            </div>
          </div>

          {/* Symbol row */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Heart className="w-3 h-3 text-pink-400 shrink-0" />
              <span className="text-[10px] tracking-widest uppercase text-zinc-500" style={{ fontFamily: "'Cinzel', serif" }}>
                Símbolo — Pilar Externo
              </span>
            </div>
            <div className="pl-4">
              <EditableText
                value={anchor.symbol}
                placeholder="Ex: Sua irmã mais nova, Melissa."
                onChange={(v) => onUpdate({ symbol: v })}
              />
            </div>
          </div>

          {/* Bond type selector */}
          <div className="space-y-1.5">
            <span className="text-[10px] tracking-widest uppercase text-zinc-600" style={{ fontFamily: "'Cinzel', serif" }}>
              Natureza do Vínculo
            </span>
            <div className="flex flex-wrap gap-1.5">
              {BOND_TYPES.map((bt) => (
                <button
                  key={bt.key}
                  onClick={() => onUpdate({ bondType: bt.key })}
                  className={`px-2.5 py-1 rounded-lg text-xs border transition-all ${
                    anchor.bondType === bt.key
                      ? `${bt.bg} ${bt.border} ${bt.color}`
                      : "bg-zinc-900/30 border-zinc-700/40 text-zinc-500 hover:border-zinc-600/60 hover:text-zinc-400"
                  }`}
                  title={bt.desc}
                >
                  {bt.label}
                </button>
              ))}
            </div>
            {anchor.bondType && (
              <p className="text-[10px] text-zinc-600 italic pl-1">{bondDef.desc}</p>
            )}
          </div>

          {/* Fissuras */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-widest uppercase text-zinc-600" style={{ fontFamily: "'Cinzel', serif" }}>
                Nível de Conexão
              </span>
              <span className={`text-[10px] font-medium ${connectionLevel >= 4 ? "text-emerald-400" : connectionLevel >= 2 ? "text-amber-400" : "text-red-400"}`}>
                {connectionLevel}/5
              </span>
            </div>
            <div className="flex items-center gap-2">
              <DotsTracker
                value={connectionLevel}
                max={MAX_CONNECTION}
                color="bg-blue-500"
                emptyColor="border-zinc-600"
                onClick={handleConnectionClick}
              />
              <span className="text-[10px] text-zinc-600">
                {connectionLevel === 0 ? "Âncora quebrada" : connectionLevel >= 4 ? "Vínculo estável" : "Vínculo instável"}
              </span>
            </div>
            <p className="text-[10px] text-zinc-600 italic">
              Reforço no downtime: +1 Conexão. Abandono prolongado ou choque da Forma Mítica: queda de Conexão.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-widest uppercase text-zinc-600" style={{ fontFamily: "'Cinzel', serif" }}>
                Fissuras no Elo
              </span>
              <button
                onClick={() => onUpdate({ fissuras: 0, status: "intact" })}
                className="text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors"
                title="Limpar fissuras (reparar vínculo)"
              >
                Reparar
              </button>
            </div>
            <div className="flex items-center gap-2">
              <DotsTracker
                value={anchor.fissuras}
                max={5}
                color="bg-amber-500"
                emptyColor="border-zinc-600"
                onClick={handleFissuraClick}
              />
              <span className="text-[10px] text-zinc-600">{anchor.fissuras > 0 ? `${anchor.fissuras} fissura${anchor.fissuras > 1 ? "s" : ""}` : "Sem fissuras"}</span>
            </div>
            {anchor.fissuras > 0 && (
              <p className="text-[10px] text-amber-600/80 italic">
                Benefícios passivos reduzidos até o vínculo ser reparado via roleplay.
              </p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <span className="text-[10px] tracking-widest uppercase text-zinc-600" style={{ fontFamily: "'Cinzel', serif" }}>
              Notas
            </span>
            <EditableText
              value={anchor.notes}
              placeholder="Histórico ou detalhes adicionais sobre este vínculo..."
              onChange={(v) => onUpdate({ notes: v })}
              multiline
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={toggleGrief}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition-all ${
                anchor.status === "grief"
                  ? "bg-zinc-800/50 border-zinc-600/40 text-zinc-400 hover:bg-zinc-700/50"
                  : "bg-red-950/20 border-red-800/40 text-red-400 hover:bg-red-900/30"
              }`}
            >
              <Flame className="w-3 h-3" />
              {anchor.status === "grief" ? "Sair do Luto" : "Entrar em Luto"}
            </button>

            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="ml-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-zinc-700/40 text-zinc-600 hover:text-red-400 hover:border-red-800/40 transition-all"
              >
                <Trash2 className="w-3 h-3" />
                <span>Remover</span>
              </button>
            ) : (
              <div className="ml-auto flex items-center gap-1.5">
                <span className="text-xs text-zinc-500">Confirmar?</span>
                <button
                  onClick={() => { setShowDeleteConfirm(false); onDelete(); }}
                  className="px-2.5 py-1 rounded-lg text-xs bg-red-900/30 border border-red-700/40 text-red-400 hover:bg-red-900/50 transition-all"
                >
                  Sim
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-2.5 py-1 rounded-lg text-xs bg-zinc-800/50 border border-zinc-700/40 text-zinc-400 hover:bg-zinc-700/50 transition-all"
                >
                  Não
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DogmasList({
  dogmas,
  onChange,
}: {
  dogmas: string[];
  onChange: (dogmas: string[]) => void;
}) {
  const [open, setOpen] = useState(false);

  const handleEdit = (idx: number, value: string) => {
    const next = [...dogmas];
    next[idx] = value;
    onChange(next);
  };

  // Ensure 3 slots
  const slots = [dogmas[0] ?? "", dogmas[1] ?? "", dogmas[2] ?? ""];

  return (
    <div className="rounded-xl border border-zinc-800/60 overflow-hidden bg-zinc-900/30">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-800/30 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-red-400" />
          <span className="text-sm text-zinc-200" style={{ fontFamily: "'Cinzel', serif" }}>
            Dogmas da Crônica
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-700/60 text-zinc-400 border border-zinc-600/40">
            {slots.filter(Boolean).length}/3
          </span>
        </div>
        <ChevronRight className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${open ? "rotate-90" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-zinc-800/40 px-4 py-3 space-y-3">
          <p className="text-[10px] text-zinc-600 italic">
            Princípios coletivos da campanha. Violá-los concede 1–2 Máculas.
          </p>
          {slots.map((dogma, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-red-950/30 border border-red-800/40 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-[9px] text-red-400 font-bold">{idx + 1}</span>
              </div>
              <div className="flex-1 min-w-0">
                <EditableText
                  value={dogma}
                  placeholder={
                    idx === 0
                      ? 'Ex: "Você não ceifará uma vida inocente."'
                      : idx === 1
                      ? 'Ex: "Você não trairá aqueles que confiam em você."'
                      : 'Ex: "Você não permitirá que o monstro interior assuma o controle."'
                  }
                  onChange={(v) => handleEdit(idx, v)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export const AncorasTabContent = memo(function AncorasTabContent({
  data,
  sequence,
  humanity,
  divinity,
  onUpdate,
  onRequestRemorsoRoll,
  isBoon = false,
}: AncorasTabContentProps) {
  const anchors = (data.anchors ?? []).map((anchor) => ({
    ...anchor,
    connectionLevel: clampConnection(anchor.connectionLevel),
  }));
  const dogmas = data.dogmas ?? ["", "", ""];
  const maculas = data.maculas ?? 0;
  const sessionMaculas = data.sessionMaculas ?? [];
  const lastRemorsoTest = data.lastRemorsoTest ?? null;
  const loggedMaculas = sessionMaculas.reduce((sum, entry) => sum + Math.max(0, entry.points), 0);
  const [criticalAnchorId, setCriticalAnchorId] = useState<string | null>(null);

  const phase = getPhase(sequence);

  const hasGrief = anchors.some((a) => a.status === "grief");
  const activeAnchors = anchors.filter((a) => a.status !== "grief");
  const intactAnchors = anchors.filter((a) => a.status === "intact");

  const update = (patch: Partial<AncorasData>) =>
    onUpdate({ anchors, dogmas, maculas, sessionMaculas, lastRemorsoTest: data.lastRemorsoTest, ...patch });

  useEffect(() => {
    if (criticalAnchorId && anchors.some((anchor) => anchor.id === criticalAnchorId)) return;
    const nextDefault = anchors.find((anchor) => anchor.status !== "grief")?.id ?? anchors[0]?.id ?? null;
    setCriticalAnchorId(nextDefault);
  }, [anchors, criticalAnchorId]);

  const handleAnchorUpdate = (idx: number, patch: Partial<AnchorItem>) => {
    const next = anchors.map((a, i) => (i === idx ? { ...a, ...patch } : a));
    update({ anchors: next });
  };

  const handleAnchorDelete = (idx: number) => {
    update({ anchors: anchors.filter((_, i) => i !== idx) });
  };

  const handleAddAnchor = () => {
    if (anchors.length >= MAX_ANCHORS) return;
    update({ anchors: [...anchors, newAnchor()] });
  };

  const handleMaculaClick = (idx: number) => {
    const newVal = idx < maculas ? idx : idx + 1;
    update({ maculas: newVal });
  };

  const handleAdjustMaculas = (delta: number) => {
    const nextValue = Math.max(0, Math.min(MAX_MACULAS, maculas + delta));
    update({ maculas: nextValue });
  };

  const handleAddSessionMacula = (type: SessionMaculaEntry["type"], basePoints: number, baseLabel: string) => {
    if (maculas >= MAX_MACULAS) return;
    const available = Math.max(0, MAX_MACULAS - maculas);
    const points = Math.min(basePoints, available);
    if (points <= 0) return;

    const entry = newSessionMacula(type, points, points < basePoints ? `${baseLabel} (ajustada)` : baseLabel);
    update({
      sessionMaculas: [...sessionMaculas, entry],
      maculas: Math.min(MAX_MACULAS, maculas + points),
    });
  };

  const handleSessionMaculaUpdate = (entryId: string, patch: Partial<SessionMaculaEntry>) => {
    const next = sessionMaculas.map((entry) => (entry.id === entryId ? { ...entry, ...patch } : entry));
    update({ sessionMaculas: next });
  };

  const handleSessionMaculaDelete = (entryId: string) => {
    const removed = sessionMaculas.find((entry) => entry.id === entryId);
    const next = sessionMaculas.filter((entry) => entry.id !== entryId);
    const reducedMaculas = Math.max(0, maculas - (removed?.points ?? 0));
    update({ sessionMaculas: next, maculas: reducedMaculas });
  };

  const handleSyncMaculasWithLog = () => {
    update({ maculas: Math.min(MAX_MACULAS, loggedMaculas) });
  };

  const handleRollRemorso = () => {
    if (maculas <= 0) return;

    onRequestRemorsoRoll?.({
      humanityPool: Math.max(0, humanity),
      difficulty: Math.max(1, maculas),
      criticalAnchorId: criticalAnchorId ?? undefined,
    });
  };

  const handleClearMaculasManual = () => {
    update({ maculas: 0, sessionMaculas: [] });
  };

  return (
    <div className="space-y-5">
      {/* ── Phase Banner ── */}
      <div className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 bg-zinc-900/30`}
        style={{ borderColor: "rgba(63,63,70,0.6)" }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-zinc-800/60 border border-zinc-700/40 flex items-center justify-center shrink-0">
            <Anchor className={`w-4 h-4 ${phase.color}`} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`text-sm font-medium ${phase.color}`} style={{ fontFamily: "'Cinzel', serif" }}>
                {phase.label}
              </span>
              <span className="text-[10px] text-zinc-600">{phase.desc}</span>
            </div>
            <p className="text-[10px] text-zinc-500 truncate">{phase.anchorNature}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <p className="text-[10px] text-zinc-600 uppercase tracking-widest" style={{ fontFamily: "'Cinzel', serif" }}>Âncoras</p>
            <p className={`text-lg font-bold tabular-nums ${intactAnchors.length > 0 ? "text-emerald-400" : "text-zinc-600"}`}>
              {intactAnchors.length}<span className="text-xs text-zinc-600">/{MAX_ANCHORS}</span>
            </p>
          </div>
        </div>
      </div>

      {/* ── Máculas Tracker ── */}
      <div className={`rounded-xl border ${isBoon ? "border-purple-900/40 bg-purple-950/5" : "border-zinc-800/60 bg-zinc-900/30"} px-4 py-3 space-y-3`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {isBoon ? (
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-red-400" />
              )}
              <span className={`text-xs tracking-widest uppercase ${isBoon ? "text-purple-300" : "text-zinc-400"}`} style={{ fontFamily: "'Cinzel', serif" }}>
                Máculas na Alma
              </span>
            </div>
            <p className="text-[10px] text-zinc-600">
              Violações acumuladas nesta sessão. Clique nos pontos para adicionar/remover.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className={`text-2xl font-bold tabular-nums ${maculas > 0 ? (isBoon ? "text-purple-400" : "text-red-400") : "text-zinc-700"}`}
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {maculas}
            </span>
          </div>
        </div>

        <DotsTracker
          value={maculas}
          max={MAX_MACULAS}
          color={isBoon ? "bg-purple-600 border-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.4)]" : "bg-red-500"}
          emptyColor="border-zinc-600"
          onClick={handleMaculaClick}
        />

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleAdjustMaculas(-1)}
              disabled={maculas <= 0}
              className={`px-2 py-1 rounded-md border border-zinc-700/50 bg-zinc-800/40 text-xs text-zinc-400 hover:bg-zinc-700/50 disabled:opacity-40 disabled:cursor-not-allowed transition-all ${isBoon ? 'hover:text-purple-300 hover:border-purple-800/40' : 'hover:text-zinc-200'}`}
            >
              -1
            </button>
            <button
              onClick={() => handleAdjustMaculas(1)}
              disabled={maculas >= MAX_MACULAS}
              className={`px-2 py-1 rounded-md border border-zinc-700/50 bg-zinc-800/40 text-xs text-zinc-400 hover:bg-zinc-700/50 disabled:opacity-40 disabled:cursor-not-allowed transition-all ${isBoon ? 'hover:text-purple-300 hover:border-purple-800/40' : 'hover:text-zinc-200'}`}
            >
              +1
            </button>
          </div>
          {isBoon ? (
            <p className="text-[10px] text-purple-400/90 font-medium">
              ⚠️ REGRA CRÍTICA: Cada Atuação voluntária (arquétipo/dogmas) gera imediatamente +1 Mácula.
            </p>
          ) : (
            <p className="text-[10px] text-zinc-600">
              Ajuste rápido: use os pontos ou os botões para somar/remover Máculas durante a sessão.
            </p>
          )}
        </div>

        {/* Violation reference */}
        <div className="grid grid-cols-3 gap-2 mt-1">
          {[
            { label: "Dogma (indireto)", maculas: "+1", color: "text-amber-400" },
            { label: "Dogma (direto)", maculas: "+2", color: "text-orange-400" },
            { label: "Convicção Pessoal", maculas: "+3", color: "text-red-400" },
          ].map((ref) => (
            <div key={ref.label} className="rounded-lg bg-zinc-800/30 border border-zinc-700/30 px-2 py-1.5 text-center">
              <p className={`text-sm font-bold ${ref.color}`}>{ref.maculas}</p>
              <p className="text-[9px] text-zinc-600 leading-tight">{ref.label}</p>
            </div>
          ))}
        </div>

        {/* Registro da sessão */}
        <div className="rounded-xl border border-zinc-700/40 bg-zinc-800/20 p-3 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] tracking-widest uppercase text-zinc-500" style={{ fontFamily: "'Cinzel', serif" }}>
                Registro de Máculas da Sessão
              </p>
              <p className="text-[10px] text-zinc-600">
                Liste cada transgressão para manter histórico antes do Teste de Remorso.
              </p>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full border border-zinc-600/40 bg-zinc-700/30 text-zinc-400">
              {sessionMaculas.length} evento{sessionMaculas.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {MACULA_TYPES.map((typeDef) => (
              <button
                key={typeDef.key}
                onClick={() => handleAddSessionMacula(typeDef.key, typeDef.points, typeDef.label)}
                disabled={maculas >= MAX_MACULAS}
                className={`px-2.5 py-1.5 rounded-lg border text-xs transition-all ${typeDef.bg} ${typeDef.border} ${typeDef.color} disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110`}
              >
                <span className="font-semibold">+{typeDef.points}</span> {typeDef.label}
              </button>
            ))}
          </div>

          {sessionMaculas.length > 0 ? (
            <div className="space-y-2">
              {sessionMaculas.map((entry, idx) => {
                const typeDef = MACULA_TYPES.find((type) => type.key === entry.type);
                return (
                  <div key={entry.id} className="rounded-lg border border-zinc-700/40 bg-zinc-900/30 p-2.5 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-zinc-800/60 border border-zinc-700/50 flex items-center justify-center shrink-0">
                        <span className="text-[9px] text-zinc-400 font-bold">{idx + 1}</span>
                      </div>
                      <span className={`text-xs font-semibold ${typeDef?.color ?? "text-zinc-300"}`}>+{entry.points}</span>
                      <div className="flex-1 min-w-0">
                        <EditableText
                          value={entry.label}
                          placeholder="Descreva a transgressão"
                          onChange={(v) => handleSessionMaculaUpdate(entry.id, { label: v })}
                          className="text-xs"
                        />
                      </div>
                      <button
                        onClick={() => handleSessionMaculaDelete(entry.id)}
                        className="p-1 rounded-md border border-zinc-700/40 text-zinc-600 hover:text-red-400 hover:border-red-800/40 transition-all"
                        title="Remover evento"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="pl-7">
                      <EditableText
                        value={entry.notes}
                        placeholder="Notas do ocorrido (opcional)..."
                        onChange={(v) => handleSessionMaculaUpdate(entry.id, { notes: v })}
                        multiline
                        className="text-xs"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[10px] text-zinc-600 italic">
              Nenhuma Mácula registrada ainda. Use os botões acima para adicionar os eventos da sessão.
            </p>
          )}

          {loggedMaculas !== maculas && (
            <div className="rounded-lg border border-amber-800/40 bg-amber-950/20 px-2.5 py-2 flex items-center justify-between gap-2">
              <p className="text-[10px] text-amber-300/90">
                Registro soma {loggedMaculas} Mácula{loggedMaculas === 1 ? "" : "s"}, mas o contador está em {maculas}.
              </p>
              <button
                onClick={handleSyncMaculasWithLog}
                className="px-2 py-1 rounded-md border border-amber-700/50 bg-amber-900/20 text-[10px] text-amber-300 hover:bg-amber-900/30 transition-all shrink-0"
              >
                Sincronizar
              </button>
            </div>
          )}
        </div>

        {/* Teste de Remorso */}
        {maculas > 0 && (
          <div className="rounded-xl border border-zinc-700/40 bg-zinc-800/20 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-xs text-amber-300" style={{ fontFamily: "'Cinzel', serif" }}>
                Teste de Remorso — Fim de Sessão
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="rounded-lg bg-zinc-800/40 px-2.5 py-1.5">
                <p className="text-zinc-400 font-medium">Parada</p>
                <p className="text-zinc-500">Humanidade atual ({humanity} dados)</p>
              </div>
              <div className="rounded-lg bg-zinc-800/40 px-2.5 py-1.5">
                <p className="text-zinc-400 font-medium">Dificuldade</p>
                <p className="text-zinc-500">{maculas} Máculas</p>
              </div>
            </div>
            <p className="text-[10px] text-zinc-600">
              Falhando, o personagem vai para Humanidade {Math.max(0, humanity - 1)} e Divindade {Math.min(10, divinity + 1)}.
            </p>
            {anchors.length > 0 && (
              <div className="rounded-lg border border-zinc-700/40 bg-zinc-800/30 px-2.5 py-2 space-y-1">
                <p className="text-[10px] text-zinc-500">Âncora alvo em caso de falha crítica</p>
                <select
                  value={criticalAnchorId ?? ""}
                  onChange={(e) => setCriticalAnchorId(e.target.value || null)}
                  className="w-full bg-zinc-900/60 border border-zinc-600/50 rounded-md px-2 py-1 text-xs text-zinc-300 outline-none focus:border-red-700/60"
                >
                  {anchors.map((anchor, idx) => (
                    <option key={anchor.id} value={anchor.id}>
                      {anchor.conviction?.trim() ? anchor.conviction : `Âncora ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-1 text-[10px]">
              <div className="flex items-start gap-1.5">
                <Check className="w-3 h-3 text-emerald-400 mt-0.5 shrink-0" />
                <p className="text-zinc-500"><span className="text-emerald-400 font-medium">Sucesso:</span> Todas as Máculas limpas. Humanidade vence a batalha.</p>
              </div>
              <div className="flex items-start gap-1.5">
                <X className="w-3 h-3 text-orange-400 mt-0.5 shrink-0" />
                <p className="text-zinc-500"><span className="text-orange-400 font-medium">Falha:</span> Máculas limpas, mas −1 Humanidade e +1 Divindade.</p>
              </div>
              <div className="flex items-start gap-1.5">
                <Flame className="w-3 h-3 text-red-400 mt-0.5 shrink-0" />
                <p className="text-zinc-500"><span className="text-red-400 font-medium">Falha Crítica:</span> Convicção destruída. Luto imediato. -1 Humanidade.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={handleRollRemorso}
                className="w-full py-1.5 rounded-lg bg-amber-950/30 border border-amber-700/40 text-xs text-amber-300 hover:bg-amber-900/30 transition-all flex items-center justify-center gap-1.5"
              >
                <Zap className="w-3 h-3" />
                Rolar Teste de Remorso
              </button>
              <button
                onClick={handleClearMaculasManual}
                className="w-full py-1.5 rounded-lg bg-zinc-700/30 border border-zinc-600/40 text-xs text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200 transition-all flex items-center justify-center gap-1.5"
              >
                <Check className="w-3 h-3" />
                Limpar Manualmente
              </button>
            </div>
          </div>
        )}

        {lastRemorsoTest && (
          <div className="rounded-xl border border-zinc-700/40 bg-zinc-900/30 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-[10px] tracking-widest uppercase text-zinc-500" style={{ fontFamily: "'Cinzel', serif" }}>
                Último Teste de Remorso
              </p>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full border ${
                  lastRemorsoTest.outcome === "success"
                    ? "border-emerald-700/50 bg-emerald-950/20 text-emerald-300"
                    : lastRemorsoTest.outcome === "failure"
                    ? "border-orange-700/50 bg-orange-950/20 text-orange-300"
                    : "border-red-700/50 bg-red-950/20 text-red-300"
                }`}
              >
                {lastRemorsoTest.outcome === "success"
                  ? "Sucesso"
                  : lastRemorsoTest.outcome === "failure"
                  ? "Falha"
                  : "Falha Crítica"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
              <div className="rounded-lg bg-zinc-800/40 px-2 py-1.5">
                <p className="text-zinc-500">Parada</p>
                <p className="text-zinc-300 font-medium">{lastRemorsoTest.humanityPool}</p>
              </div>
              <div className="rounded-lg bg-zinc-800/40 px-2 py-1.5">
                <p className="text-zinc-500">Dificuldade</p>
                <p className="text-zinc-300 font-medium">{lastRemorsoTest.difficulty}</p>
              </div>
              <div className="rounded-lg bg-zinc-800/40 px-2 py-1.5">
                <p className="text-zinc-500">Sucessos</p>
                <p className="text-emerald-300 font-medium">{lastRemorsoTest.successes}</p>
              </div>
              <div className="rounded-lg bg-zinc-800/40 px-2 py-1.5">
                <p className="text-zinc-500">Corrupção</p>
                <p className="text-red-300 font-medium">{lastRemorsoTest.corruption}</p>
              </div>
            </div>

            {lastRemorsoTest.dice.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {lastRemorsoTest.dice.map((die, idx) => (
                  <div key={`${lastRemorsoTest.id}-${idx}`} className="rounded-md border border-zinc-700/40 bg-zinc-800/30 px-1.5 py-1 text-[10px] min-w-[52px]">
                    <p className="text-zinc-300 font-semibold">d10 {die.value}</p>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {die.symbols.map((symbol, symbolIdx) => {
                        const isSuccess = symbol === RESULTADOS.SUCESSO;
                        const isCorruption = symbol === RESULTADOS.CORRUPCAO;
                        const isActing = symbol === RESULTADOS.ATUACAO;
                        return (
                          <span
                            key={`${lastRemorsoTest.id}-${idx}-${symbolIdx}`}
                            className={`px-1 py-0.5 rounded-sm border text-[9px] ${
                              isSuccess
                                ? "text-emerald-300 border-emerald-700/40 bg-emerald-950/20"
                                : isCorruption
                                ? "text-red-300 border-red-700/40 bg-red-950/20"
                                : isActing
                                ? "text-cyan-300 border-cyan-700/40 bg-cyan-950/20"
                                : "text-zinc-400 border-zinc-700/40 bg-zinc-900/30"
                            }`}
                          >
                            {symbol === RESULTADOS.VAZIO ? "∅" : symbol}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-zinc-600 italic">
                Sem dados rolados: Humanidade zerada causou falha crítica automática.
              </p>
            )}

            {lastRemorsoTest.affectedAnchorId && (
              <p className="text-[10px] text-red-300/90">
                Falha crítica aplicada: uma Âncora foi marcada como Em Luto imediatamente.
              </p>
            )}
          </div>
        )}
      </div>

      {/* ── Dogmas ── */}
      <DogmasList dogmas={dogmas} onChange={(d) => update({ dogmas: d })} />

      {/* ── Phase benefit info ── */}
      <div className={`rounded-xl border px-4 py-3 bg-zinc-900/20`}
        style={{ borderColor: "rgba(63,63,70,0.4)" }}
      >
        <div className="flex items-start gap-2">
          <Star className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${phase.color}`} />
          <div>
            <p className="text-[10px] tracking-widest uppercase text-zinc-600 mb-1" style={{ fontFamily: "'Cinzel', serif" }}>
              Mecânica de Fase
            </p>
            <p className="text-[11px] text-zinc-500 leading-relaxed">{phase.benefit}</p>
          </div>
        </div>
      </div>

      {/* ── Grief Warning ── */}
      {hasGrief && (
        <div className="rounded-xl border border-red-800/50 bg-red-950/15 px-4 py-3 flex items-start gap-2">
          <Flame className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-xs text-red-300" style={{ fontFamily: "'Cinzel', serif" }}>Em Luto</p>
            <p className="text-[10px] text-red-500/80">
              Humanidade máxima considerada −2 pontos. Não pode gastar Vontade pela Convicção perdida.
              Se avançar de Sequência, o Teste de Autocontrole tem dificuldade drasticamente aumentada.
            </p>
          </div>
        </div>
      )}

      {/* ── Anchors List ── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Anchor className="w-4 h-4 text-blue-400" />
            <h4 className="text-xs tracking-widest uppercase text-zinc-400" style={{ fontFamily: "'Cinzel', serif" }}>
              Âncoras
            </h4>
            <span className="text-xs text-zinc-600">({anchors.length}/{MAX_ANCHORS})</span>
          </div>
          {anchors.length < MAX_ANCHORS && (
            <button
              onClick={handleAddAnchor}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-blue-800/40 bg-blue-950/20 text-blue-400 hover:bg-blue-900/30 transition-all"
            >
              <Plus className="w-3 h-3" />
              Nova Âncora
            </button>
          )}
        </div>

        {anchors.length === 0 ? (
          <div className="rounded-xl border border-zinc-800/40 bg-zinc-900/20 px-4 py-8 text-center space-y-2">
            <Anchor className="w-8 h-8 text-zinc-700 mx-auto" />
            <p className="text-sm text-zinc-600">Nenhuma Âncora definida</p>
            <p className="text-xs text-zinc-700">
              Todo Beyonder começa com 1 Âncora. Sem ela, a divindade avança sem resistência.
            </p>
            <button
              onClick={handleAddAnchor}
              className="mt-2 mx-auto flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs border border-blue-800/40 bg-blue-950/20 text-blue-400 hover:bg-blue-900/30 transition-all"
            >
              <Plus className="w-3 h-3" />
              Criar Primeira Âncora
            </button>
          </div>
        ) : (
          anchors.map((anchor, idx) => (
            <AnchorCard
              key={anchor.id}
              anchor={anchor}
              index={idx}
              onUpdate={(patch) => handleAnchorUpdate(idx, patch)}
              onDelete={() => handleAnchorDelete(idx)}
            />
          ))
        )}
      </div>

      {/* ── Quick Reference ── */}
      <details className="group rounded-xl border border-zinc-800/40 bg-zinc-900/20 overflow-hidden">
        <summary className="px-4 py-2.5 cursor-pointer flex items-center gap-2 hover:bg-zinc-800/20 transition-colors list-none">
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600 group-open:rotate-90 transition-transform duration-200" />
          <span className="text-[10px] tracking-widest uppercase text-zinc-600" style={{ fontFamily: "'Cinzel', serif" }}>
            Referência Rápida
          </span>
        </summary>
        <div className="border-t border-zinc-800/40 px-4 py-3 space-y-3 text-[11px] text-zinc-500">
          <div>
            <p className="text-zinc-400 font-medium mb-1">Tipos de Âncora</p>
            {BOND_TYPES.map((bt) => (
              <p key={bt.key} className="mb-0.5">
                <span className={bt.color}>{bt.label}:</span> {bt.desc}
              </p>
            ))}
          </div>
          <div>
            <p className="text-zinc-400 font-medium mb-1">Nível de Conexão (0-5)</p>
            <p>Âncoras novas começam em 3. Reforço em downtime sobe +1 (máx. 5); abandono e choque sobrenatural reduzem o valor.</p>
          </div>
          <div>
            <p className="text-zinc-400 font-medium mb-1">Fissuras no Elo</p>
            <p>Expor sua Forma Mítica ao Símbolo mortal pode criar uma Fissura. Benefícios passivos são reduzidos.</p>
          </div>
          <div>
            <p className="text-zinc-400 font-medium mb-1">O Luto</p>
            <p>Símbolo destruído → Humanidade máxima −2, Vontade da Convicção bloqueada por um arco inteiro.</p>
          </div>
          <div>
            <p className="text-zinc-400 font-medium mb-1">O Chamado do Desespero</p>
            <p>1×/crônica: Sobreviver com 1 Vitalidade ao custo de consequência grave ao Símbolo.</p>
          </div>
          <div>
            <p className="text-zinc-400 font-medium mb-1">Projetar a Loucura</p>
            <p>Transferir Degradação de Sanidade ao Símbolo. Evita a loucura, mas cria Fissura e manifesta insanidade no Símbolo.</p>
          </div>
        </div>
      </details>
    </div>
  );
});
