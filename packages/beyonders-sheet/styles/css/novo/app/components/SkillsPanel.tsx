import { useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Dice6, Sword, BookOpen, Eye, Minus, SlidersHorizontal, Users } from "lucide-react";

interface SkillGeral {
  name: string;
  attr: string;
  pts: number;
  total: number;
}

interface SkillInvestigativa {
  name: string;
  attr: string;
  pts: number;
  maxPts: number;
  total: number;
  especializacao?: string;
}

interface OcultismoData {
  pts: number;
  maxPts: number;
  attr: string;
  especializacao: string | null;
  total?: number;
}

interface SkillsPanelProps {
  skillsGerais: SkillGeral[];
  skillsSociais?: SkillGeral[];
  skillsInvestigativas: SkillInvestigativa[];
  ocultismo: OcultismoData;
  onSkillRoll?: (name: string, attrPool: number, skillPool: number) => void;
  onSetSkillPts?: (type: "geral" | "social" | "investigativa", name: string, pts: number, maxPts?: number) => void;
  onSetSkillAttr?: (type: "geral" | "social" | "investigativa", name: string, attr: string) => void;
  onSetSkillSpecialization?: (name: string, specialization: string) => void;
  onSetOcultismo?: (patch: Partial<OcultismoData>) => void;
  onOpenRedoSkills?: () => void;
}

const BTN = "w-4 h-4 rounded bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 flex items-center justify-center leading-none transition-colors text-xs";

const SKILL_ATTR_OPTIONS = [
  { value: "FOR", label: "Força (FOR)" },
  { value: "DES", label: "Destreza (DES)" },
  { value: "VIG", label: "Vigor (VIG)" },
  { value: "CAR", label: "Carisma (CAR)" },
  { value: "MAN", label: "Manipulação (MAN)" },
  { value: "AUT", label: "Autocontrole (AUT)" },
  { value: "PER", label: "Percepção (PER)" },
  { value: "INT", label: "Inteligência (INT)" },
  { value: "RAC", label: "Raciocínio (RAC)" },
  { value: "ESP", label: "Espiritualidade (ESP)" },
];

const normalizeSkillName = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function GeralSkillRow({
  skill, isRolling, onRoll, extraBonus = 0, onSetExtraBonus, onSetPts, onSetAttr,
}: {
  skill: SkillGeral;
  isRolling: boolean;
  onRoll: () => void;
  extraBonus?: number;
  onSetExtraBonus?: (v: number) => void;
  onSetPts?: (v: number) => void;
  onSetAttr?: (attr: string) => void;
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const attrValue = skill.total - skill.pts;
  const effectiveTotal = skill.total + extraBonus;
  const hasExtra = extraBonus !== 0;

  const computeTooltipPos = useCallback(() => {
    if (!rowRef.current) return;
    const rect = rowRef.current.getBoundingClientRect();
    const tooltipWidth = 220;
    const gap = 10;
    const leftPreferred = rect.left - tooltipWidth - gap;
    const left = leftPreferred >= 8 ? leftPreferred : Math.min(window.innerWidth - tooltipWidth - 8, rect.right + gap);
    const top = Math.min(Math.max(8, rect.top - 6), window.innerHeight - 230);
    setTooltipPos({ top, left });
  }, []);

  const toggleTooltip = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!showTooltip) computeTooltipPos();
    setShowTooltip(prev => !prev);
  };

  useEffect(() => {
    if (!showTooltip) return;

    const onDocMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rowRef.current?.contains(target)) return;
      if (tooltipRef.current?.contains(target)) return;
      setShowTooltip(false);
    };

    const closeTooltip = () => setShowTooltip(false);

    document.addEventListener("mousedown", onDocMouseDown);
    window.addEventListener("scroll", closeTooltip, true);
    window.addEventListener("resize", closeTooltip);

    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      window.removeEventListener("scroll", closeTooltip, true);
      window.removeEventListener("resize", closeTooltip);
    };
  }, [showTooltip]);

  const totalBg = isRolling
    ? "bg-red-600 text-white"
    : effectiveTotal >= 8
      ? "bg-red-700/80 text-red-100"
      : effectiveTotal >= 5
        ? "bg-zinc-700 text-zinc-200"
        : "bg-zinc-800/60 text-zinc-500";

  return (
    <div ref={rowRef} className="relative">
      <button
        onClick={onRoll}
        className={`w-full flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-all text-left group ${
          isRolling
            ? "bg-red-900/30 border border-red-700/40"
            : "hover:bg-zinc-800/40 border border-transparent"
        }`}
      >
        <Dice6
          className={`w-3 h-3 shrink-0 transition-all ${
            isRolling ? "text-red-400 rotate-[20deg] scale-110" : "text-zinc-700 group-hover:text-zinc-500"
          }`}
        />
        <span className={`flex-1 text-[13px] truncate transition-colors ${
          isRolling ? "text-red-300" : "text-zinc-300 group-hover:text-zinc-100"
        }`}>
          {skill.name}
        </span>
        <span className="text-[9px] px-1 py-0.5 rounded bg-zinc-800/80 text-zinc-600 shrink-0 tabular-nums">
          {skill.attr}
        </span>
        {skill.pts > 0 && (
          <span className="text-[9px] text-red-500/60 shrink-0 tabular-nums">+{skill.pts}</span>
        )}
        {hasExtra && (
          <span className={`text-[9px] shrink-0 tabular-nums font-semibold ${extraBonus > 0 ? "text-emerald-500/80" : "text-orange-400/80"}`}>
            {extraBonus > 0 ? "+" : ""}{extraBonus}
          </span>
        )}
        <div
          role="button"
          onClick={(e) => { e.stopPropagation(); toggleTooltip(e); }}
          title="Ajustar rolagem"
          className="w-5 h-5 rounded-md bg-zinc-900/70 border border-zinc-800 text-zinc-500 hover:text-zinc-200 hover:border-zinc-700 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-3 h-3" />
        </div>
        <span
          className={`inline-flex items-center justify-center w-5 h-5 rounded-md text-[11px] tabular-nums shrink-0 transition-colors ${totalBg} ${hasExtra ? "ring-1 ring-emerald-500/30" : ""}`}
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {effectiveTotal}
        </span>
      </button>

      {showTooltip && tooltipPos && createPortal(
        <div
          ref={tooltipRef}
          onClick={e => e.stopPropagation()}
          style={{
            position: "fixed",
            top: tooltipPos.top,
            left: tooltipPos.left,
            width: "13rem",
            background: "linear-gradient(160deg,#18181b,#0f0f12)",
            border: "1px solid rgba(63,63,70,0.8)",
            borderRadius: "0.75rem",
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.7)",
            padding: "0.75rem",
            zIndex: 9999,
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="text-[10px] tracking-widest uppercase" style={{ color: "rgba(161,161,170,0.6)", fontFamily: "'Cinzel', serif" }}>
              {skill.name}
            </div>
            <button onClick={() => setShowTooltip(false)} className="text-[10px] text-zinc-600 hover:text-zinc-300">Fechar</button>
          </div>

          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-zinc-500">{skill.attr} <span className="text-zinc-700">(d6)</span></span>
            <span className="text-zinc-300 tabular-nums">+{attrValue}</span>
          </div>

          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-zinc-500">Atributo da rolagem</span>
            <select
              value={skill.attr}
              onChange={e => {
                e.stopPropagation();
                onSetAttr?.(e.target.value);
              }}
              onClick={e => e.stopPropagation()}
              className="text-[10px] bg-zinc-900 border border-zinc-700/60 rounded px-1.5 py-0.5 text-zinc-300"
            >
              {SKILL_ATTR_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Permanent pts row with edit controls */}
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-zinc-500">Habilidade <span className="text-zinc-700">(d10)</span></span>
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button
                className={BTN}
                disabled={skill.pts <= 0}
                onClick={e => { e.stopPropagation(); onSetPts?.(Math.max(0, skill.pts - 1)); }}
              >−</button>
              <span className="w-5 text-center tabular-nums text-xs font-semibold text-zinc-300">
                {skill.pts}
              </span>
              <button
                className={BTN}
                disabled={skill.pts >= 5}
                onClick={e => { e.stopPropagation(); onSetPts?.(Math.min(5, skill.pts + 1)); }}
              >+</button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-zinc-500">Bônus extra</span>
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button
                className={BTN}
                onClick={e => { e.stopPropagation(); onSetExtraBonus?.(extraBonus - 1); }}
              >−</button>
              <span className={`w-7 text-center tabular-nums text-xs font-semibold ${extraBonus > 0 ? "text-emerald-400" : extraBonus < 0 ? "text-orange-400" : "text-zinc-600"}`}>
                {extraBonus > 0 ? "+" : ""}{extraBonus}
              </span>
              <button
                className={BTN}
                onClick={e => { e.stopPropagation(); onSetExtraBonus?.(extraBonus + 1); }}
              >+</button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs border-t border-zinc-800/60 pt-2">
            <span className="text-zinc-400">Total</span>
            <span className={`tabular-nums font-bold text-sm ${hasExtra ? "text-emerald-400" : "text-zinc-200"}`}>
              {effectiveTotal}
            </span>
          </div>

        </div>,
        document.querySelector(".beyonders-sheet") ?? document.body
      )}
    </div>
  );
}

function InvestigativaSkillRow({
  skill, isRolling, onRoll, extraBonus = 0, onSetExtraBonus, onSetPts, onSetAttr, onSetSpecialization,
}: {
  skill: SkillInvestigativa;
  isRolling: boolean;
  onRoll: () => void;
  extraBonus?: number;
  onSetExtraBonus?: (v: number) => void;
  onSetPts?: (pts: number, maxPts: number) => void;
  onSetAttr?: (attr: string) => void;
  onSetSpecialization?: (specialization: string) => void;
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const hasPoints = skill.pts > 0;
  const isFull = skill.pts === skill.maxPts;
  const hasExtra = extraBonus !== 0;
  const attrValue = skill.total - skill.maxPts;
  const isOficios = normalizeSkillName(skill.name) === "oficios";
  const missingOficiosSpecialization = isOficios && !skill.especializacao;

  const computeTooltipPos = useCallback(() => {
    if (!rowRef.current) return;
    const rect = rowRef.current.getBoundingClientRect();
    const tooltipWidth = 220;
    const gap = 10;
    const leftPreferred = rect.left - tooltipWidth - gap;
    const left = leftPreferred >= 8 ? leftPreferred : Math.min(window.innerWidth - tooltipWidth - 8, rect.right + gap);
    const top = Math.min(Math.max(8, rect.top - 6), window.innerHeight - 230);
    setTooltipPos({ top, left });
  }, []);

  const toggleTooltip = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!showTooltip) computeTooltipPos();
    setShowTooltip(prev => !prev);
  };

  useEffect(() => {
    if (!showTooltip) return;

    const onDocMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rowRef.current?.contains(target)) return;
      if (tooltipRef.current?.contains(target)) return;
      setShowTooltip(false);
    };

    const closeTooltip = () => setShowTooltip(false);

    document.addEventListener("mousedown", onDocMouseDown);
    window.addEventListener("scroll", closeTooltip, true);
    window.addEventListener("resize", closeTooltip);

    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      window.removeEventListener("scroll", closeTooltip, true);
      window.removeEventListener("resize", closeTooltip);
    };
  }, [showTooltip]);

  return (
    <div ref={rowRef} className="relative">
      <button
        onClick={onRoll}
        className={`w-full flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-all text-left group ${
          isRolling
            ? "bg-blue-900/30 border border-blue-700/40"
            : "hover:bg-zinc-800/40 border border-transparent"
        }`}
      >
        <Dice6
          className={`w-3 h-3 shrink-0 transition-all ${
            isRolling ? "text-blue-400 rotate-[20deg] scale-110" : "text-zinc-700 group-hover:text-blue-500/60"
          }`}
        />
        <div className="flex-1 min-w-0">
          <span className={`text-[13px] truncate block transition-colors ${
            isRolling ? "text-blue-300" : "text-zinc-300 group-hover:text-zinc-100"
          }`}>
            {skill.name}
          </span>
          {skill.especializacao && (
            <span className="text-[9px] text-amber-500/70 italic truncate block">
              {skill.especializacao}
            </span>
          )}
          {missingOficiosSpecialization && (
            <span className="text-[9px] text-orange-500/80 italic truncate block">
              Especialização pendente
            </span>
          )}
        </div>
        <span className="text-[9px] px-1 py-0.5 rounded bg-zinc-800/80 text-zinc-600 shrink-0 tabular-nums">
          {skill.attr}
        </span>
        {hasExtra && (
          <span className={`text-[9px] shrink-0 tabular-nums font-semibold ${extraBonus > 0 ? "text-emerald-500/80" : "text-orange-400/80"}`}>
            {extraBonus > 0 ? "+" : ""}{extraBonus}
          </span>
        )}
        <div
          role="button"
          tabIndex={0}
          onClick={toggleTooltip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              toggleTooltip(e as any);
            }
          }}
          title="Ajustar rolagem"
          className="w-5 h-5 rounded-md bg-zinc-900/70 border border-zinc-800 text-zinc-500 hover:text-zinc-200 hover:border-zinc-700 flex items-center justify-center shrink-0"
        >
          <SlidersHorizontal className="w-3 h-3" />
        </div>
        {/* Point pips */}
        <div className="flex items-center gap-0.5 shrink-0">
          {skill.maxPts > 0 ? (
            Array.from({ length: skill.maxPts }).map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-sm transition-colors ${
                  i < skill.pts
                    ? "bg-blue-500 shadow-sm shadow-blue-500/30"
                    : "bg-zinc-800 border border-zinc-700/50"
                }`}
              />
            ))
          ) : (
            <Minus className="w-3 h-3 text-zinc-800" />
          )}
        </div>
        <span
          className={`text-[11px] tabular-nums shrink-0 min-w-[2ch] text-right ${hasExtra ? "ring-1 ring-emerald-500/20 rounded px-0.5" : ""} ${
            hasPoints ? (isFull ? "text-blue-400" : "text-blue-500/70") : "text-zinc-700"
          }`}
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {skill.pts + extraBonus}
        </span>
      </button>

      {showTooltip && tooltipPos && createPortal(
        <div
          ref={tooltipRef}
          onClick={e => e.stopPropagation()}
          style={{
            position: "fixed",
            top: tooltipPos.top,
            left: tooltipPos.left,
            width: "13rem",
            background: "linear-gradient(160deg,#18181b,#0f0f12)",
            border: "1px solid rgba(63,63,70,0.8)",
            borderRadius: "0.75rem",
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.7)",
            padding: "0.75rem",
            zIndex: 9999,
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="text-[10px] tracking-widest uppercase" style={{ color: "rgba(161,161,170,0.6)", fontFamily: "'Cinzel', serif" }}>
              {skill.name}
            </div>
            <button onClick={() => setShowTooltip(false)} className="text-[10px] text-zinc-600 hover:text-zinc-300">Fechar</button>
          </div>

          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-zinc-500">{skill.attr}</span>
            <span className="text-zinc-300 tabular-nums">+{attrValue}</span>
          </div>

          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-zinc-500">Atributo da rolagem</span>
            <select
              value={skill.attr}
              onChange={e => {
                e.stopPropagation();
                onSetAttr?.(e.target.value);
              }}
              onClick={e => e.stopPropagation()}
              className="text-[10px] bg-zinc-900 border border-zinc-700/60 rounded px-1.5 py-0.5 text-zinc-300"
            >
              {SKILL_ATTR_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {isOficios && (
            <div className="mb-2">
              <div className="text-[10px] text-zinc-500 mb-1">Especialização de Ofícios</div>
              <input
                value={skill.especializacao ?? ""}
                onChange={e => {
                  e.stopPropagation();
                  onSetSpecialization?.(e.target.value);
                }}
                onClick={e => e.stopPropagation()}
                placeholder="Ex.: Alquimia, Relojoaria..."
                className="w-full text-[10px] bg-zinc-900 border border-zinc-700/60 rounded px-2 py-1 text-zinc-200 placeholder:text-zinc-600"
              />
            </div>
          )}

          {/* Permanent maxPts row with edit controls */}
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-zinc-500">Reserva máx.</span>
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button
                className={BTN}
                disabled={skill.maxPts <= 0}
                onClick={e => {
                  e.stopPropagation();
                  const newMax = Math.max(0, skill.maxPts - 1);
                  const newPts = Math.min(skill.pts, newMax);
                  onSetPts?.(newPts, newMax);
                }}
              >−</button>
              <span className="w-5 text-center tabular-nums text-xs font-semibold text-blue-300">
                {skill.maxPts}
              </span>
              <button
                className={BTN}
                disabled={skill.maxPts >= 5}
                onClick={e => {
                  e.stopPropagation();
                  onSetPts?.(skill.pts, Math.min(5, skill.maxPts + 1));
                }}
              >+</button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-zinc-500">Pts Reserva</span>
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button
                className={BTN}
                disabled={skill.pts <= 0}
                onClick={e => {
                  e.stopPropagation();
                  onSetPts?.(Math.max(0, skill.pts - 1), skill.maxPts);
                }}
              >−</button>
              <span className="text-zinc-300 tabular-nums text-xs w-10 text-center">
                {skill.pts} / {skill.maxPts}
              </span>
              <button
                className={BTN}
                disabled={skill.pts >= skill.maxPts}
                onClick={e => {
                  e.stopPropagation();
                  onSetPts?.(Math.min(skill.maxPts, skill.pts + 1), skill.maxPts);
                }}
              >+</button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-zinc-500">Bônus extra</span>
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button
                className={BTN}
                onClick={e => { e.stopPropagation(); onSetExtraBonus?.(extraBonus - 1); }}
              >−</button>
              <span className={`w-7 text-center tabular-nums text-xs font-semibold ${extraBonus > 0 ? "text-emerald-400" : extraBonus < 0 ? "text-orange-400" : "text-zinc-600"}`}>
                {extraBonus > 0 ? "+" : ""}{extraBonus}
              </span>
              <button
                className={BTN}
                onClick={e => { e.stopPropagation(); onSetExtraBonus?.(extraBonus + 1); }}
              >+</button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs border-t border-zinc-800/60 pt-2">
            <span className="text-zinc-400">Reserva atual</span>
            <span className={`tabular-nums font-bold text-sm ${hasExtra ? "text-emerald-400" : "text-blue-400"}`}>
              {skill.pts + extraBonus}
            </span>
          </div>

          <button
            type="button"
            disabled={skill.pts <= 0}
            onClick={e => {
              e.stopPropagation();
              if (skill.pts <= 0) return;
              onSetPts?.(Math.max(0, skill.pts - 1), skill.maxPts);
            }}
            className="w-full mt-2 text-[10px] uppercase tracking-wider py-1.5 rounded-md border border-blue-700/40 text-blue-300 hover:bg-blue-900/20 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Gastar 1 ponto (Gumshoe)
          </button>

        </div>,
        document.querySelector(".beyonders-sheet") ?? document.body
      )}
    </div>
  );
}

function OcultismoSkillRow({
  ocultismo,
  isRolling,
  onRoll,
  extraBonus = 0,
  onSetExtraBonus,
  onSetOcultismo,
}: {
  ocultismo: OcultismoData;
  isRolling: boolean;
  onRoll: () => void;
  extraBonus?: number;
  onSetExtraBonus?: (v: number) => void;
  onSetOcultismo?: (patch: Partial<OcultismoData>) => void;
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const attrValue = Math.max(0, (ocultismo.total ?? ocultismo.pts) - ocultismo.pts);
  const hasExtra = extraBonus !== 0;

  const computeTooltipPos = useCallback(() => {
    if (!rowRef.current) return;
    const rect = rowRef.current.getBoundingClientRect();
    const tooltipWidth = 220;
    const gap = 10;
    const leftPreferred = rect.left - tooltipWidth - gap;
    const left = leftPreferred >= 8 ? leftPreferred : Math.min(window.innerWidth - tooltipWidth - 8, rect.right + gap);
    const top = Math.min(Math.max(8, rect.top - 6), window.innerHeight - 230);
    setTooltipPos({ top, left });
  }, []);

  const toggleTooltip = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!showTooltip) computeTooltipPos();
    setShowTooltip(prev => !prev);
  };

  useEffect(() => {
    if (!showTooltip) return;

    const onDocMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rowRef.current?.contains(target)) return;
      if (tooltipRef.current?.contains(target)) return;
      setShowTooltip(false);
    };

    const closeTooltip = () => setShowTooltip(false);

    document.addEventListener("mousedown", onDocMouseDown);
    window.addEventListener("scroll", closeTooltip, true);
    window.addEventListener("resize", closeTooltip);

    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      window.removeEventListener("scroll", closeTooltip, true);
      window.removeEventListener("resize", closeTooltip);
    };
  }, [showTooltip]);

  return (
    <div ref={rowRef} className="relative">
      <button
        onClick={onRoll}
        className={`w-full flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-all text-left group ${
          isRolling
            ? "bg-amber-900/30 border border-amber-700/40"
            : "hover:bg-zinc-800/40 border border-transparent"
        }`}
      >
        <Dice6
          className={`w-3 h-3 shrink-0 transition-all ${
            isRolling ? "text-amber-400 rotate-[20deg] scale-110" : "text-zinc-700 group-hover:text-amber-500/60"
          }`}
        />
        <div className="flex-1 min-w-0">
          <span className={`text-[13px] truncate block ${
            isRolling ? "text-amber-300" : "text-zinc-300 group-hover:text-zinc-100"
          }`}>
            Ocultismo
          </span>
          {ocultismo.especializacao && (
            <span className="text-[9px] text-amber-500/70 italic truncate block">{ocultismo.especializacao}</span>
          )}
        </div>
        <span className="text-[9px] px-1 py-0.5 rounded bg-zinc-800/80 text-zinc-600 shrink-0 tabular-nums">
          {ocultismo.attr}
        </span>
        {hasExtra && (
          <span className={`text-[9px] shrink-0 tabular-nums font-semibold ${extraBonus > 0 ? "text-emerald-500/80" : "text-orange-400/80"}`}>
            {extraBonus > 0 ? "+" : ""}{extraBonus}
          </span>
        )}
        <div
          role="button"
          onClick={toggleTooltip}
          title="Ajustar Ocultismo"
          className="w-5 h-5 rounded-md bg-zinc-900/70 border border-zinc-800 text-zinc-500 hover:text-zinc-200 hover:border-zinc-700 flex items-center justify-center shrink-0"
        >
          <SlidersHorizontal className="w-3 h-3" />
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          {Array.from({ length: ocultismo.maxPts }).map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-sm ${
                i < ocultismo.pts
                  ? "bg-amber-500 shadow-sm shadow-amber-500/30"
                  : "bg-zinc-800 border border-zinc-700/50"
              }`}
            />
          ))}
        </div>
        <span
          className={`text-[11px] tabular-nums shrink-0 min-w-[2ch] text-right ${hasExtra ? "ring-1 ring-emerald-500/20 rounded px-0.5" : ""} text-amber-400`}
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          {ocultismo.pts + extraBonus}
        </span>
      </button>

      {showTooltip && tooltipPos && createPortal(
        <div
          ref={tooltipRef}
          onClick={e => e.stopPropagation()}
          style={{
            position: "fixed",
            top: tooltipPos.top,
            left: tooltipPos.left,
            width: "13rem",
            background: "linear-gradient(160deg,#18181b,#0f0f12)",
            border: "1px solid rgba(63,63,70,0.8)",
            borderRadius: "0.75rem",
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.7)",
            padding: "0.75rem",
            zIndex: 9999,
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-[10px] tracking-widest uppercase" style={{ color: "rgba(161,161,170,0.6)", fontFamily: "'Cinzel', serif" }}>
              Ocultismo
            </div>
            <button onClick={() => setShowTooltip(false)} className="text-[10px] text-zinc-600 hover:text-zinc-300">Fechar</button>
          </div>

          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-zinc-500">{ocultismo.attr}</span>
            <span className="text-zinc-300 tabular-nums">+{attrValue}</span>
          </div>

          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-zinc-500">Atributo da rolagem</span>
            <select
              value={ocultismo.attr}
              onChange={e => {
                e.stopPropagation();
                onSetOcultismo?.({ attr: e.target.value });
              }}
              onClick={e => e.stopPropagation()}
              className="text-[10px] bg-zinc-900 border border-zinc-700/60 rounded px-1.5 py-0.5 text-zinc-300"
            >
              {SKILL_ATTR_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-zinc-500">Reserva máx.</span>
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button
                className={BTN}
                disabled={ocultismo.maxPts <= 0}
                onClick={e => {
                  e.stopPropagation();
                  const newMax = Math.max(0, ocultismo.maxPts - 1);
                  onSetOcultismo?.({ maxPts: newMax, pts: Math.min(ocultismo.pts, newMax) });
                }}
              >−</button>
              <span className="w-5 text-center tabular-nums text-xs font-semibold text-amber-300">
                {ocultismo.maxPts}
              </span>
              <button
                className={BTN}
                disabled={ocultismo.maxPts >= 5}
                onClick={e => {
                  e.stopPropagation();
                  onSetOcultismo?.({ maxPts: Math.min(5, ocultismo.maxPts + 1) });
                }}
              >+</button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs mb-1">
            <span className="text-zinc-500">Pts Reserva</span>
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button
                className={BTN}
                disabled={ocultismo.pts <= 0}
                onClick={e => {
                  e.stopPropagation();
                  onSetOcultismo?.({ pts: Math.max(0, ocultismo.pts - 1) });
                }}
              >−</button>
              <span className="text-zinc-300 tabular-nums text-xs w-10 text-center">
                {ocultismo.pts} / {ocultismo.maxPts}
              </span>
              <button
                className={BTN}
                disabled={ocultismo.pts >= ocultismo.maxPts}
                onClick={e => {
                  e.stopPropagation();
                  onSetOcultismo?.({ pts: Math.min(ocultismo.maxPts, ocultismo.pts + 1) });
                }}
              >+</button>
            </div>
          </div>

          <div className="mb-2">
            <div className="text-[10px] text-zinc-500 mb-1">Especialização</div>
            <input
              value={ocultismo.especializacao ?? ""}
              onChange={e => {
                e.stopPropagation();
                onSetOcultismo?.({ especializacao: e.target.value });
              }}
              onClick={e => e.stopPropagation()}
              placeholder="Opcional"
              className="w-full text-[10px] bg-zinc-900 border border-zinc-700/60 rounded px-2 py-1 text-zinc-200 placeholder:text-zinc-600"
            />
          </div>

          <div className="flex justify-between items-center text-xs mb-2">
            <span className="text-zinc-500">Bônus extra</span>
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <button
                className={BTN}
                onClick={e => { e.stopPropagation(); onSetExtraBonus?.(extraBonus - 1); }}
              >−</button>
              <span className={`w-7 text-center tabular-nums text-xs font-semibold ${extraBonus > 0 ? "text-emerald-400" : extraBonus < 0 ? "text-orange-400" : "text-zinc-600"}`}>
                {extraBonus > 0 ? "+" : ""}{extraBonus}
              </span>
              <button
                className={BTN}
                onClick={e => { e.stopPropagation(); onSetExtraBonus?.(extraBonus + 1); }}
              >+</button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs border-t border-zinc-800/60 pt-2">
            <span className="text-zinc-400">Pool d10</span>
            <span className={`tabular-nums font-bold text-sm ${hasExtra ? "text-emerald-400" : "text-amber-400"}`}>
              {ocultismo.pts + extraBonus}
            </span>
          </div>

          <button
            type="button"
            disabled={ocultismo.pts <= 0}
            onClick={e => {
              e.stopPropagation();
              if (ocultismo.pts <= 0) return;
              onSetOcultismo?.({ pts: Math.max(0, ocultismo.pts - 1) });
            }}
            className="w-full mt-2 text-[10px] uppercase tracking-wider py-1.5 rounded-md border border-amber-700/40 text-amber-300 hover:bg-amber-900/20 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Gastar 1 ponto (Gumshoe)
          </button>
        </div>,
        document.querySelector(".beyonders-sheet") ?? document.body
      )}
    </div>
  );
}

export function SkillsPanel({ skillsGerais, skillsSociais = [], skillsInvestigativas, ocultismo, onSkillRoll, onSetSkillPts, onSetSkillAttr, onSetSkillSpecialization, onSetOcultismo, onOpenRedoSkills }: SkillsPanelProps) {
  const [rolling, setRolling] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "geral" | "social" | "investigativa">("all");
  const [extraBonuses, setExtraBonuses] = useState<Record<string, number>>({});

  const setExtraBonus = useCallback((name: string, val: number) => {
    setExtraBonuses(prev => ({ ...prev, [name]: val }));
  }, []);

  const handleRoll = useCallback((skillName: string, attrPool: number, skillPool: number) => {
    setRolling(skillName);
    setTimeout(() => setRolling(null), 700);
    onSkillRoll?.(skillName, attrPool, skillPool);
  }, [onSkillRoll]);

  const showGerais = filter === "all" || filter === "geral";
  const showSociais = filter === "all" || filter === "social";
  const showInvestigativas = filter === "all" || filter === "investigativa";

  return (
    <div className="space-y-2 h-full min-h-0 flex flex-col">
      <div className="flex flex-wrap gap-1 justify-between items-center mb-2">
        <h3 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
          Habilidades
        </h3>
        {onOpenRedoSkills && (
          <button
            onClick={onOpenRedoSkills}
            className="min-h-8 text-[10px] px-2 py-0.5 rounded bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 hover:text-amber-400 hover:border-amber-900/60 hover:bg-zinc-800 transition-colors font-semibold uppercase tracking-wider"
            style={{ fontFamily: "'Cinzel', serif" }}
            title="Readequar/Redistribuir todas as Perícias"
          >
            Redistribuir
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="grid grid-cols-4 gap-1 mb-2">
        {[
          { key: "all" as const, label: "Todas" },
          { key: "geral" as const, label: "Físicas", count: skillsGerais.length },
          { key: "social" as const, label: "Sociais", count: skillsSociais.length },
          { key: "investigativa" as const, label: "Invest.", count: skillsInvestigativas.filter(s => normalizeSkillName(s.name) !== "ocultismo").length + 1 },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex-1 py-1 rounded-md text-[10px] transition-all ${
              filter === key
                ? "bg-zinc-800 text-zinc-200 border border-zinc-600/50"
                : "text-zinc-600 hover:text-zinc-400 border border-transparent"
            }`}
          >
            {label}{count !== undefined ? ` (${count})` : ""}
          </button>
        ))}
      </div>

      {/* Info banner */}
      <div className="text-[9px] text-zinc-500 px-2.5 py-1.5 mb-2 rounded-lg bg-zinc-900/60 border border-zinc-800/60 leading-relaxed">
        {filter === "investigativa"
          ? "Gumshoe: pista essencial é automática; use 'Gastar 1 ponto' para aprofundar"
          : filter === "geral"
            ? "Rolagem: Atributo (d6) + Habilidade (d10)"
            : "Gerais = dados | Investigativas/Ocultismo = reserva Gumshoe"
        }
      </div>

      <div className="space-y-1 overflow-y-auto scrollbar-hide pr-1 min-h-0 flex-1">
        {/* Gerais */}
        {showGerais && (
          <>
            {filter === "all" && (
              <div className="flex items-center gap-1.5 py-1.5 px-1 sticky top-0 bg-zinc-900/95 backdrop-blur z-[2] rounded-md">
                <Sword className="w-3 h-3 text-red-500/50" />
                <span className="text-[10px] tracking-wider uppercase text-zinc-600">Gerais — Roladas c/ Dados</span>
                <div className="flex-1 h-px bg-zinc-800/60" />
              </div>
            )}
            {skillsGerais.map((skill) => (
              <GeralSkillRow
                key={skill.name}
                skill={skill}
                isRolling={rolling === skill.name}
                onRoll={() => handleRoll(skill.name, skill.total - skill.pts, skill.pts + (extraBonuses[skill.name] || 0))}
                extraBonus={extraBonuses[skill.name] || 0}
                onSetExtraBonus={(v) => setExtraBonus(skill.name, v)}
                onSetPts={onSetSkillPts ? (v) => onSetSkillPts("geral", skill.name, v) : undefined}
                onSetAttr={onSetSkillAttr ? (attr) => onSetSkillAttr("geral", skill.name, attr) : undefined}
              />
            ))}
          </>
        )}

        {/* Sociais */}
        {showSociais && skillsSociais && skillsSociais.length > 0 && (
          <>
            {filter === "all" && (
              <div className="flex items-center gap-1.5 py-1.5 px-1 mt-1 sticky top-0 bg-zinc-900/95 backdrop-blur z-[2] rounded-md">
                <Users className="w-3 h-3 text-purple-500/50" />
                <span className="text-[10px] tracking-wider uppercase text-zinc-600">Sociais — Dança das Máscaras</span>
                <div className="flex-1 h-px bg-zinc-800/60" />
              </div>
            )}
            {skillsSociais.map((skill) => (
              <GeralSkillRow
                key={skill.name}
                skill={skill}
                isRolling={rolling === skill.name}
                onRoll={() => handleRoll(skill.name, skill.total - skill.pts, skill.pts + (extraBonuses[skill.name] || 0))}
                extraBonus={extraBonuses[skill.name] || 0}
                onSetExtraBonus={(v) => setExtraBonus(skill.name, v)}
                onSetPts={onSetSkillPts ? (v) => onSetSkillPts("social", skill.name, v) : undefined}
                onSetAttr={onSetSkillAttr ? (attr) => onSetSkillAttr("social", skill.name, attr) : undefined}
              />
            ))}
          </>
        )}

        {/* Investigativas */}
        {showInvestigativas && (
          <>
            {filter === "all" && (
              <div className="flex items-center gap-1.5 py-1.5 px-1 mt-1 sticky top-0 bg-zinc-900/95 backdrop-blur z-[2] rounded-md">
                <BookOpen className="w-3 h-3 text-blue-500/50" />
                <span className="text-[10px] tracking-wider uppercase text-zinc-600">Investigativas — Reserva</span>
                <div className="flex-1 h-px bg-zinc-800/60" />
              </div>
            )}
            {skillsInvestigativas.filter(s => normalizeSkillName(s.name) !== "ocultismo").map((skill) => (
              <InvestigativaSkillRow
                key={skill.name}
                skill={skill}
                isRolling={rolling === skill.name}
                onRoll={() => handleRoll(skill.name, skill.total - skill.maxPts, skill.pts + (extraBonuses[skill.name] || 0))}
                extraBonus={extraBonuses[skill.name] || 0}
                onSetExtraBonus={(v) => setExtraBonus(skill.name, v)}
                onSetPts={onSetSkillPts ? (pts, maxPts) => onSetSkillPts("investigativa", skill.name, pts, maxPts) : undefined}
                onSetAttr={onSetSkillAttr ? (attr) => onSetSkillAttr("investigativa", skill.name, attr) : undefined}
                onSetSpecialization={onSetSkillSpecialization ? (specialization) => onSetSkillSpecialization(skill.name, specialization) : undefined}
              />
            ))}
          </>
        )}

        {/* Ocultismo (hibrido) */}
        {(showGerais || showInvestigativas) && (
          <>
            {filter === "all" && (
              <div className="flex items-center gap-1.5 py-1.5 px-1 mt-1 sticky top-0 bg-zinc-900/95 backdrop-blur z-[2] rounded-md">
                <Eye className="w-3 h-3 text-amber-500/50" />
                <span className="text-[10px] tracking-wider uppercase text-zinc-600">Ocultismo — Hibrido</span>
                <div className="flex-1 h-px bg-zinc-800/60" />
              </div>
            )}
            <OcultismoSkillRow
              ocultismo={ocultismo}
              isRolling={rolling === "Ocultismo"}
              onRoll={() => handleRoll("Ocultismo", Math.max(0, (ocultismo.total ?? ocultismo.pts) - ocultismo.pts), ocultismo.pts + (extraBonuses.Ocultismo || 0))}
              extraBonus={extraBonuses.Ocultismo || 0}
              onSetExtraBonus={(v) => setExtraBonus("Ocultismo", v)}
              onSetOcultismo={onSetOcultismo}
            />
          </>
        )}
      </div>
    </div>
  );
}
