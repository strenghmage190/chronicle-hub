import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Flame, Eye, ChevronDown } from "lucide-react";
import { NarrativeDiceRoller } from "../../../../../src/features/narrative-dice/components/NarrativeDiceRoller";

const WILL_ACTIONS = [
  { name: "Resistir ao Destino", desc: "Relance até 3 dados de uma parada após a rolagem.", icon: "🎲" },
  { name: "Análise Fria", desc: "+2d10 antes de um teste de investigação ou conhecimento.", icon: "🔬" },
  { name: "Bloqueio Emocional", desc: "Gaste Reação: ignore completamente um efeito mental (medo, charme, confusão).", icon: "🛡️" },
  { name: "Supressão de Sintomas", desc: "Por uma cena, suprima os efeitos da Anomalia ou Compulsão.", icon: "🎭" },
];

const WHISPER_ACTIONS = [
  { name: "Agir por Instinto", desc: "Substitua todos os dados (d6/d10) da parada por d12.", icon: "⚡" },
  { name: "Intuição Sobrenatural", desc: "Após rolar, adicione +1d12 ao total de dados mantidos.", icon: "👁️" },
  { name: "Visão Espectral Distorcida", desc: "Faça ao Mestre uma pergunta direta sobre a cena. Resposta verdadeira, mas perturbadora.", icon: "🌀" },
  { name: "Manifestar Sintoma do Caminho", desc: "+2 Sucessos automáticos em ação alinhada ao seu Caminho (declare antes de rolar).", icon: "✨" },
];

interface HumanityBarProps {
  humanity: number;
  divinity: number;
  willpower: { current: number; max: number };
  corruption: { stage: string; test: string };
  whisperPoints?: number;
  griefPenalty?: number;
  isMundane?: boolean;
  onUpdate: (updates: { humanity?: number; divinity?: number; willpower?: number; whisperPoints?: number }) => void;
  agentData?: any;
}

type SelfControlTestType = "vontade" | "alma";

const SELF_CONTROL_TESTS: Record<SelfControlTestType, { title: string; shortTitle: string; description: string; poolLabel: string }> = {
  vontade: {
    title: "Teste de Vontade",
    shortTitle: "Vontade",
    description: "Resistência Psicológica e Mental",
    poolLabel: "Raciocínio + Autocontrole",
  },
  alma: {
    title: "Resistência de Alma",
    shortTitle: "Alma",
    description: "Resistência Espiritual Direta",
    poolLabel: "Espiritualidade + Autocontrole",
  },
};



export function HumanityBar({
  humanity: initialHumanity,
  divinity: initialDivinity,
  willpower: wp,
  corruption,
  whisperPoints,
  griefPenalty = 0,
  isMundane = false,
  onUpdate,
  agentData,
}: HumanityBarProps) {
  const [willpower, setWillpower] = useState(wp.current);
  const [humanity, setHumanity] = useState(initialHumanity);
  const [divinity, setDivinity] = useState(initialDivinity);
  const [whispers, setWhispers] = useState(whisperPoints ?? initialDivinity);
  const [narrativeDiceOpen, setNarrativeDiceOpen] = useState(false);
  const [selectedSelfControlTest, setSelectedSelfControlTest] = useState<SelfControlTestType>("vontade");
  const [pendingRequiredSuccesses, setPendingRequiredSuccesses] = useState(1);
  const [applyPenaltyOnFailure, setApplyPenaltyOnFailure] = useState(false);
  const pendingResultRef = useRef<{ successes: number } | null>(null);
  const [testResult, setTestResult] = useState<{ passed: boolean; successes: number; required: number; testType: SelfControlTestType; penaltyApplied: boolean } | null>(null);
  const [willActionsOpen, setWillActionsOpen] = useState(false);
  const [whisperActionsOpen, setWhisperActionsOpen] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ msg: string; kind: 'will' | 'whisper' } | null>(null);

  const total = humanity + divinity;
  const humanPct = (humanity / total) * 100;
  const divinePct = 100 - humanPct;
  // Grief locks the top slots of humanity (2 per grieving anchor)
  const lockedByGrief = Math.min(griefPenalty, humanity);
  const activeHumanity = humanity - lockedByGrief;
  const effectiveMaxHumanity = Math.max(0, 10 - divinity - griefPenalty);
  const activeHumanPct = (activeHumanity / total) * 100;
  const lockedPct = (lockedByGrief / total) * 100;
  const pulseRef = useRef<HTMLDivElement>(null);

  // Update local state when props change
  useEffect(() => {
    setHumanity(initialHumanity);
    setDivinity(initialDivinity);
    setWillpower(wp.current);
  }, [initialHumanity, initialDivinity, wp.current]);

  useEffect(() => {
    setWhispers(whisperPoints ?? initialDivinity);
  }, [whisperPoints, initialDivinity]);

  const showFeedback = (msg: string, kind: 'will' | 'whisper') => {
    setActionFeedback({ msg, kind });
    setTimeout(() => setActionFeedback(null), 3500);
  };

  const doSpendWill = (actionName: string) => {
    if (willpower <= 0) { handleDecreaseWillpower(); return; }
    const newWill = willpower - 1;
    setWillpower(newWill);
    onUpdate({ willpower: newWill });
    showFeedback(`✓ ${actionName} ativado  (Vontade: ${newWill}/${wp.max})`, 'will');
  };

  const doSpendWhisper = (actionName: string) => {
    if (whispers <= 0) { showFeedback('⚠ Sem Sussurros disponíveis nesta cena.', 'whisper'); return; }
    const newWhispers = whispers - 1;
    setWhispers(newWhispers);
    onUpdate({ whisperPoints: newWhispers });
    showFeedback(`⚠ ${actionName} — +1C automático para o Mestre  (Sussurros: ${newWhispers}/${divinity})`, 'whisper');
  };

  const handleSetWillpower = (target: number) => {
    const clamped = Math.max(0, Math.min(wp.max, target));
    setWillpower(clamped);
    onUpdate({ willpower: clamped });
  };

  const handleSetWhispers = (target: number) => {
    const clamped = Math.max(0, Math.min(divinity, target));
    setWhispers(clamped);
    onUpdate({ whisperPoints: clamped });
  };

  const handleRenewWhispers = () => {
    setWhispers(divinity);
    onUpdate({ whisperPoints: divinity });
    showFeedback(`↩ Sussurros renovados para a cena (${divinity}/${divinity})`, 'whisper');
  };

  // Pulse effect when divinity is high
  useEffect(() => {
    if (!pulseRef.current || divinity < 3) return;
    let angle = 0;
    const animate = () => {
      angle += 0.5;
      const pulse = 0.15 + Math.sin(angle * 0.02) * 0.1;
      if (pulseRef.current) {
        pulseRef.current.style.opacity = String(pulse);
      }
      requestAnimationFrame(animate);
    };
    const id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [divinity]);

  const handleDecreaseWillpower = () => {
    // Se ainda tem Vontade, apenas diminui
    if (willpower > 0) {
      const newWill = willpower - 1;
      setWillpower(newWill);
      onUpdate({ willpower: newWill });
      return;
    }

    // Vontade já está em 0, precisa fazer teste de autocontrole
    if (humanity <= 0) {
      alert("Humanidade esgotada! Rampager iminente!");
      return;
    }

    // Fluxo de perda de Humanidade sempre usa Teste de Vontade.
    const required = corruption.stage === 'Beira do Abismo' ? 3 : 1;
    setSelectedSelfControlTest("vontade");
    setPendingRequiredSuccesses(required);
    setApplyPenaltyOnFailure(true);
    setNarrativeDiceOpen(true);
  };

  // Chamado pelo NarrativeDiceRoller quando a rolagem é confirmada.
  // NÃO fecha o modal aqui — deixa o "Destino Tecido" ser exibido normalmente.
  const handleRollComplete = (successes: number) => {
    pendingResultRef.current = { successes };
  };

  // Chamado quando o usuário clica "Confirmar Rolagem" no resultado final.
  const handleDiceRollerClose = () => {
    setNarrativeDiceOpen(false);
    if (pendingResultRef.current !== null) {
      const { successes } = pendingResultRef.current;
      const passed = successes >= pendingRequiredSuccesses;
      pendingResultRef.current = null;

      const shouldApplyPenalty = !passed && applyPenaltyOnFailure;
      if (shouldApplyPenalty) {
        const newHumanity = Math.max(0, humanity - 1);
        const newDivinity = Math.max(0, 10 - newHumanity);
        setHumanity(newHumanity);
        setDivinity(newDivinity);
        onUpdate({ humanity: newHumanity, divinity: newDivinity, willpower: 0 });
      }

      setTestResult({ passed, successes, required: pendingRequiredSuccesses, testType: selectedSelfControlTest, penaltyApplied: shouldApplyPenalty });
    }
  };

  const selfControlAttributeValue = selectedSelfControlTest === "vontade"
    ? (agentData?.attributes?.raciocinio ?? 0)
    : (agentData?.attributes?.espiritualidade ?? 0);

  const handleIncreaseWillpower = () => {
    // Se Vontade não está no máximo, apenas aumenta
    if (willpower < wp.max) {
      const newWill = Math.min(wp.max, willpower + 1);
      setWillpower(newWill);
      onUpdate({ willpower: newWill });
      return;
    }

    // Vontade está no máximo, tenta aumentar Humanidade
    // Grief penalty reduces the effective max humanity
    if (humanity >= effectiveMaxHumanity) {
      return; // Bloqueado pelo Luto ou já no máximo
    }

    const newHumanity = Math.min(effectiveMaxHumanity, humanity + 1);
    const newDivinity = Math.max(0, 10 - newHumanity);

    setHumanity(newHumanity);
    setDivinity(newDivinity);
    onUpdate({ humanity: newHumanity, divinity: newDivinity });
  };

  return (
    <>
      <div className="relative mt-2 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 overflow-hidden">
        {/* Purple divinity glow background */}
        {divinity >= 2 && (
          <div
            ref={pulseRef}
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(ellipse at center, rgba(124, 58, 237, 0.2), transparent 70%)",
            }}
          />
        )}

        {/* Header labels */}
        <div className="relative flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <Flame className="w-3 h-3 text-amber-400" />
            <span className="text-[10px] tracking-widest uppercase text-amber-400/80" style={{ fontFamily: "'Cinzel', serif" }}>
              Humanidade
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] tracking-widest uppercase text-purple-400/80" style={{ fontFamily: "'Cinzel', serif" }}>
              Divindade
            </span>
            <Eye className="w-3 h-3 text-purple-400" />
          </div>
        </div>

        {/* Central display */}
        <div className="relative flex items-center justify-center gap-4 mb-3">
          <button
            onClick={handleDecreaseWillpower}
            className="w-6 h-6 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors border border-zinc-700"
            title="◀ Diminuir Vontade (se em 0: testa e perde Humanidade)"
          >
            <ChevronLeft className="w-3 h-3 text-zinc-400" />
          </button>

          {/* Humanity number */}
          <div className="flex flex-col items-center">
            <span className="text-2xl text-amber-400 tabular-nums" style={{ fontFamily: "'Cinzel', serif" }}>
              {humanity}
            </span>
            {griefPenalty > 0 && (
              <span className="text-[9px] text-red-400/80 tracking-wide -mt-0.5" style={{ fontFamily: "'Cinzel', serif" }}>
                −{griefPenalty} Luto
              </span>
            )}
          </div>

          {/* Divider sigil */}
          <div className="flex flex-col items-center gap-0.5">
            <div className="w-px h-3 bg-zinc-700" />
            <div className="w-2 h-2 rotate-45 border border-zinc-600" />
            <div className="w-px h-3 bg-zinc-700" />
          </div>

          {/* Divinity number */}
          <span className="text-2xl text-purple-400 tabular-nums" style={{ fontFamily: "'Cinzel', serif" }}>
            {divinity}
          </span>

          <button
            onClick={handleIncreaseWillpower}
            className="w-6 h-6 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors border border-zinc-700"
            title="▶ Aumentar Vontade (até o máximo)"
          >
            <ChevronRight className="w-3 h-3 text-zinc-400" />
          </button>
        </div>

        {/* Tug-of-war bar */}
        <div className="relative h-2.5 rounded-full overflow-hidden bg-zinc-800 border border-zinc-700/40 mb-3">
          <div className="h-full flex">
            {/* Active humanity (amber) */}
            <div
              className="h-full transition-all duration-700 ease-out"
              style={{
                width: `${activeHumanPct}%`,
                background: "linear-gradient(90deg, #b45309, #f59e0b, #fbbf24)",
                boxShadow: "0 0 8px rgba(245, 158, 11, 0.3)",
              }}
            />
            {/* Grief-locked humanity (dark red, striped) */}
            {lockedByGrief > 0 && (
              <div
                className="h-full transition-all duration-700 ease-out"
                style={{
                  width: `${lockedPct}%`,
                  background: "repeating-linear-gradient(45deg, #7f1d1d, #7f1d1d 2px, #991b1b 2px, #991b1b 5px)",
                  opacity: 0.9,
                }}
              />
            )}
            {/* Divinity (purple) */}
            <div
              className="h-full transition-all duration-700 ease-out"
              style={{
                width: `${divinePct}%`,
                background: "linear-gradient(90deg, #7c3aed, #a855f7, #c084fc)",
                boxShadow: "0 0 8px rgba(168, 85, 247, 0.3)",
              }}
            />
          </div>
          {/* Center indicator */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/40"
            style={{ left: "50%", transform: "translateX(-50%)" }}
          />
          {/* Grief cap marker */}
          {griefPenalty > 0 && effectiveMaxHumanity > 0 && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-400/70"
              style={{ left: `${(effectiveMaxHumanity / 10) * 100}%` }}
              title={`Humanidade máxima efetiva: ${effectiveMaxHumanity} (Luto −${griefPenalty})`}
            />
          )}
        </div>

        {/* Resources section */}
        <div className="relative space-y-3">

          {/* ── Pontos de Vontade ── */}
          <div className="space-y-1">
            {/* Pips row */}
            <div className="-mx-1 grid grid-cols-10">
              {Array.from({ length: wp.max }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => handleSetWillpower(i < willpower ? i : i + 1)}
                  aria-pressed={i < willpower}
                  className={`h-8 min-w-0 rounded-md px-1 py-2 bg-clip-content transition-colors hover:ring-1 hover:ring-orange-400/60 ${
                    i < willpower
                      ? "bg-orange-500"
                      : "bg-zinc-700"
                  }`}
                  title={i < willpower ? `Gastar — definir Vontade: ${i}` : `Recuperar — definir Vontade: ${i + 1}`}
                />
              ))}
            </div>
            {/* Label + stage + chevron */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-500">Vontade <span className="text-zinc-700">({willpower}/{wp.max})</span></span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full border ${
                    corruption.stage === "Sussurros"
                      ? "bg-amber-950/30 border-amber-700/30 text-amber-400"
                      : corruption.stage === "Estável"
                        ? "bg-emerald-950/30 border-emerald-700/30 text-emerald-400"
                        : corruption.stage === "Intrusão"
                          ? "bg-orange-950/30 border-orange-700/30 text-orange-400"
                          : corruption.stage === "Metamorfose"
                            ? "bg-red-950/30 border-red-700/30 text-red-400"
                            : "bg-purple-950/30 border-purple-700/30 text-purple-400"
                  }`}
                >
                  {corruption.stage}
                </span>
                <button
                  onClick={() => setWillActionsOpen(!willActionsOpen)}
                  className="size-7 rounded-md bg-zinc-800 hover:bg-orange-950/40 flex items-center justify-center border border-zinc-700 hover:border-orange-700/40 transition-colors"
                  title="Ver usos de Vontade"
                >
                  <ChevronDown className={`w-3 h-3 text-zinc-500 transition-transform duration-200 ${willActionsOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {willActionsOpen && (
              <div className="mt-1 space-y-1">
                {WILL_ACTIONS.map(action => (
                  <button
                    key={action.name}
                    onClick={() => doSpendWill(action.name)}
                    disabled={willpower <= 0}
                    className="w-full text-left px-2.5 py-2 rounded-lg bg-zinc-800/40 hover:bg-orange-950/20 border border-zinc-700/40 hover:border-orange-800/40 transition-all group disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm leading-none">{action.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] text-orange-300 group-hover:text-orange-200">{action.name}</div>
                        <div className="text-[10px] text-zinc-600 mt-0.5 leading-snug">{action.desc}</div>
                      </div>
                      <span className="text-[10px] text-orange-600/80 shrink-0 border border-orange-700/30 px-1 py-0.5 rounded">−1V</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Pontos de Sussurro ── */}
          {!isMundane && (
          <div className="space-y-1">
            {/* Pips row */}
            <div className="flex items-center gap-0.5">
              {Array.from({ length: Math.max(1, divinity) }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => handleSetWhispers(i < whispers ? i : i + 1)}
                  className={`w-2.5 h-2.5 rounded-sm transition-all hover:scale-125 hover:ring-1 hover:ring-purple-400/60 ${
                    i < whispers
                      ? "bg-purple-600 shadow-sm shadow-purple-600/40"
                      : "bg-zinc-800 border border-zinc-700"
                  }`}
                  title={i < whispers ? `Gastar — ${i} disponíveis` : `Restaurar — ${i + 1} disponíveis`}
                />
              ))}
            </div>
            {/* Label + renew + test + chevron */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-zinc-500">Sussurros <span className="text-zinc-700">({whispers}/{divinity})</span></span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleRenewWhispers}
                  className="text-[9px] px-1.5 py-0.5 rounded bg-purple-950/40 border border-purple-800/30 text-purple-400/80 hover:bg-purple-900/30 hover:text-purple-300 transition-colors"
                  title="Renovar Sussurros ao início da cena"
                >
                  ↩ Cena
                </button>
                <span className="text-[10px] text-zinc-600">{corruption.test}</span>
                <button
                  onClick={() => setWhisperActionsOpen(!whisperActionsOpen)}
                  className="w-5 h-5 rounded-md bg-zinc-800 hover:bg-purple-950/40 flex items-center justify-center border border-zinc-700 hover:border-purple-700/40 transition-colors"
                  title="Ver usos de Sussurro"
                >
                  <ChevronDown className={`w-3 h-3 text-zinc-500 transition-transform duration-200 ${whisperActionsOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {whisperActionsOpen && (
              <div className="mt-1 space-y-1">
                <div className="px-2.5 py-1.5 rounded-lg bg-red-950/20 border border-red-900/30 mb-1.5">
                  <p className="text-[10px] text-red-400/80">⚠ Cada uso gera +1C automático para o Mestre. Atuação não mitiga essa Corrupção.</p>
                </div>
                {WHISPER_ACTIONS.map(action => (
                  <button
                    key={action.name}
                    onClick={() => doSpendWhisper(action.name)}
                    disabled={whispers <= 0}
                    className="w-full text-left px-2.5 py-2 rounded-lg bg-zinc-800/40 hover:bg-purple-950/20 border border-zinc-700/40 hover:border-purple-800/40 transition-all group disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm leading-none">{action.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] text-purple-300 group-hover:text-purple-200">{action.name}</div>
                        <div className="text-[10px] text-zinc-600 mt-0.5 leading-snug">{action.desc}</div>
                      </div>
                      <span className="text-[10px] text-purple-600/80 shrink-0 border border-purple-700/30 px-1 py-0.5 rounded">−1S +C</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          )}

          {/* Action feedback */}
          {actionFeedback && (
            <div className={`px-3 py-2 rounded-lg border text-[10px] leading-snug ${
              actionFeedback.kind === 'will'
                ? 'bg-orange-950/20 border-orange-800/30 text-orange-300/90'
                : 'bg-purple-950/20 border-purple-800/30 text-purple-300/90'
            }`}>
              {actionFeedback.msg}
            </div>
          )}

        </div>
      </div>

      {/* Narrative Dice Roller — Teste de Autocontrole */}
      {narrativeDiceOpen && (
        <NarrativeDiceRoller
          sequence={agentData?.character?.sequence ?? 9}
          agentData={agentData}
          allowStandalone={true}
          actionName={SELF_CONTROL_TESTS[selectedSelfControlTest].title}
          attributeValue={selfControlAttributeValue}
          skillValue={agentData?.attributes?.autocontrole ?? 0}
          onRollComplete={(successes) => handleRollComplete(successes)}
          onClose={handleDiceRollerClose}
        />
      )}

      {/* Feedback modal após o teste */}
      {testResult && createPortal(
        <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setTestResult(null)} />
          <div className={`relative w-full max-w-sm rounded-2xl border shadow-2xl overflow-hidden ${testResult.passed ? 'bg-zinc-900 border-emerald-800/50' : 'bg-zinc-900 border-red-800/50'}`}>
            {/* Header */}
            <div className={`px-6 pt-6 pb-4 text-center ${testResult.passed ? 'bg-emerald-950/30' : 'bg-red-950/30'}`}>
              <div className={`text-4xl mb-2 ${testResult.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                {testResult.passed ? '✓' : '✕'}
              </div>
              <h3 className="text-lg text-white mb-1" style={{ fontFamily: "'Cinzel', serif" }}>
                {testResult ? SELF_CONTROL_TESTS[testResult.testType].title : "Teste de Autocontrole"}
              </h3>
              <p className={`text-sm ${testResult.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                {testResult.passed ? 'Sua disciplina prevaleceu' : 'A corrupção avança'}
              </p>
            </div>
            {/* Body */}
            <div className="px-6 py-4 space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/50 border border-zinc-700/40">
                <div className="text-center">
                  <div className="text-xs text-zinc-500 mb-1">Sucessos</div>
                  <div className={`text-2xl tabular-nums ${testResult.passed ? 'text-emerald-400' : 'text-red-400'}`} style={{ fontFamily: "'Cinzel', serif" }}>
                    {testResult.successes}
                  </div>
                </div>
                <div className="text-zinc-600 text-lg">vs</div>
                <div className="text-center">
                  <div className="text-xs text-zinc-500 mb-1">Necessário</div>
                  <div className="text-2xl text-amber-400 tabular-nums" style={{ fontFamily: "'Cinzel', serif" }}>
                    {testResult.required}
                  </div>
                </div>
              </div>
              {!testResult.passed && testResult.penaltyApplied && (
                <div className="p-3 rounded-xl bg-red-950/30 border border-red-800/40 text-xs text-red-300/80">
                  Você perdeu 1 ponto de <strong>Humanidade</strong>. A Divindade cresce dentro de você.
                </div>
              )}
              {!testResult.passed && !testResult.penaltyApplied && (
                <div className="p-3 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-xs text-zinc-300/90">
                  Falha no teste. Nenhuma alteração automática foi aplicada aos seus recursos.
                </div>
              )}
              {testResult.passed && (
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-xs text-emerald-300/80">
                  Sua Humanidade permanece intacta. Você resistiu à tentação divina.
                </div>
              )}
              <button
                onClick={() => setTestResult(null)}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition-all border border-zinc-700 text-sm uppercase tracking-wider"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                Continuar
              </button>
            </div>
          </div>
        </div>,
        document.querySelector(".beyonders-sheet") ?? document.body
      )}
    </>
  );
}
