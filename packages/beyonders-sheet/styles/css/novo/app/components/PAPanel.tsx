import { Gem, Flame, Star, AlertTriangle, Sparkles } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Portal from "./Portal";

interface PAPanelProps {
  available: number;
  spent: number;
  digestion: { current: number; target: number; sequence: number };
  onUpdatePA?: (newAvailable: number) => void;
  characterData?: any;
  onUpdateCharacter?: (updates: any) => void;
  onOpenSkillTree?: () => void;
  onOpenImprovementModal?: (isBoonMode: boolean) => void;
  isBoon?: boolean;
}

// PA requirements by sequence (from original pa-tracker.tsx logic)
const paRequirementsBySequence: Record<number, number> = {
  9: 120,
  8: 150,
  7: 180,
  6: 220,
  5: 260,
  4: 300,
  3: 350,
  2: 400,
  1: 500,
  0: 1000,
};

function BoonEconomySection({ characterData, onUpdateCharacter }: { characterData: any; onUpdateCharacter: any }) {
  const [open, setOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  const humanity = characterData?.character?.humanity ?? 10;
  const divinity = characterData?.character?.divinity ?? 0;
  const attention = characterData?.character?.boonAttention ?? 0;

  const handleInitiateBarganha = () => {
    if (humanity <= 0) {
      setShowError(true);
    } else {
      setShowConfirm(true);
    }
  };

  const handleConfirmBarganha = () => {
    if (onUpdateCharacter) {
      onUpdateCharacter({
        humanity: Math.max(0, humanity - 1),
        divinity: Math.min(10, divinity + 1),
        boonAttention: Math.min(10, attention + 1),
      });
      setShowConfirm(false);
      setShowSuccess(true);
    }
  };

  return (
    <div className="rounded-xl bg-zinc-800/10 border border-purple-950/20 p-3 space-y-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-[10px] text-purple-400 uppercase tracking-widest"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        <span>Economia Profana & Métodos</span>
        <span>{open ? "▲ Fechar" : "▼ Expandir"}</span>
      </button>

      {open && (
        <div className="space-y-2 text-[10px] leading-relaxed text-zinc-400 border-t border-purple-950/20 pt-2">
          <div>
            <strong className="text-purple-300">MÉTODO 1: O TRIBUTO (Sacrifício)</strong>
            <p className="text-[9px] text-zinc-500">Realize rituais cruéis, queime relíquias das Sete Igrejas ou corrompa locais sagrados. Concede de 5 a 10 PH.</p>
          </div>
          <div>
            <strong className="text-purple-300">MÉTODO 2: A PARASITAGEM (Rebelião)</strong>
            <p className="text-[9px] text-zinc-500">Use os poderes da Bênção indo diretamente contra a natureza da própria entidade para provar sua vontade. Concede 2 a 3 PH no fim da sessão.</p>
          </div>
          <div className="border-t border-zinc-800/40 pt-2">
            <strong className="text-purple-300">MÉTODO 3: BARGANHA DO DESESPERO</strong>
            <p className="text-[9px] text-zinc-500 mb-2">Compre uma habilidade de emergência para o turno em troca de sua própria humanidade de forma permanente.</p>

            <button
              type="button"
              onClick={handleInitiateBarganha}
              disabled={humanity <= 0}
              className="w-full py-1.5 rounded-lg bg-purple-950/40 border border-purple-800/30 text-purple-300 hover:bg-purple-900/40 hover:text-white transition-all text-[9px] tracking-wider uppercase font-bold disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              Declarar Barganha do Desespero
            </button>
          </div>
        </div>
      )}

      {/* --- CUSTOM MODALS --- */}

      {/* Confirm Pact Modal */}
      {showConfirm && (
        <Portal>
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="relative w-full max-w-sm bg-zinc-950 border border-purple-900/60 rounded-2xl p-5 text-zinc-100 shadow-[0_0_50px_rgba(168,85,247,0.25)] ring-1 ring-purple-500/20 overflow-hidden">
              <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-purple-900/10 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-purple-950/20 blur-3xl pointer-events-none" />

              <div className="text-center space-y-1 mb-4">
                <div className="flex items-center justify-center gap-1.5 text-red-500 animate-pulse text-[9px] tracking-[0.25em] uppercase font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                  Barganha do Desespero
                  <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                </div>
                <h3 className="text-lg font-black text-purple-400 tracking-widest uppercase mt-1" style={{ fontFamily: "'Cinzel', serif" }}>
                  Contrato do Abismo
                </h3>
                <div className="h-[1px] w-20 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent mx-auto mt-2" />
              </div>

              <div className="space-y-3.5 text-xs leading-relaxed text-zinc-300">
                <p className="text-center text-[11px] text-zinc-400">
                  Você deseja realizar um pacto de emergência com a sua Divindade Patrona?
                </p>

                {/* Effect */}
                <div className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
                  <span className="text-purple-300 font-bold uppercase tracking-wider block mb-0.5 text-[9px]" style={{ fontFamily: "'Cinzel', serif" }}>
                    ✨ O Efeito
                  </span>
                  <p className="text-[10px] text-zinc-300 leading-snug">
                    Você ganha permissão para utilizar qualquer habilidade (Nodo Base ou Suporte) da sua Árvore que ainda não tenha comprado neste turno.
                  </p>
                </div>

                {/* Cost */}
                <div className="p-2.5 rounded-lg bg-red-950/10 border border-red-950/40">
                  <span className="text-red-400 font-bold uppercase tracking-wider block mb-1 text-[9px]" style={{ fontFamily: "'Cinzel', serif" }}>
                    🩸 O Custo Supremo
                  </span>

                  {/* Comparison table */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[9px] bg-zinc-950/40 p-1.5 rounded-lg border border-red-950/20">
                    <div>
                      <span className="text-zinc-500 block uppercase text-[8px]">Humanidade</span>
                      <span className="text-red-400 font-semibold tabular-nums">{humanity} ➔ {Math.max(0, humanity - 1)}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block uppercase text-[8px]">Divindade</span>
                      <span className="text-purple-400 font-semibold tabular-nums">{divinity} ➔ {Math.min(10, divinity + 1)}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block uppercase text-[8px]">Atenção</span>
                      <span className="text-purple-400 font-semibold tabular-nums">{attention} ➔ {Math.min(10, attention + 1)}</span>
                    </div>
                  </div>
                </div>

                <p className="text-[9px] text-center text-zinc-500 italic mt-1">
                  "Uma vez selado, o abismo não devolve o que foi tomado de sua mente."
                </p>
              </div>

              <div className="flex gap-2 mt-5">
                <button
                  type="button"
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-1.5 rounded-lg bg-transparent hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all text-[9px] tracking-widest uppercase font-bold"
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  Recuar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBarganha}
                  className="flex-1 py-1.5 rounded-lg bg-gradient-to-r from-purple-800 to-purple-700 hover:from-purple-700 hover:to-purple-600 border border-purple-500/30 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)] transition-all text-[9px] tracking-widest uppercase font-bold"
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  Selar Pacto
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* Success Modal */}
      {showSuccess && (
        <Portal>
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="relative w-full max-w-sm bg-zinc-950 border border-purple-900/60 rounded-2xl p-5 text-zinc-100 shadow-[0_0_50px_rgba(168,85,247,0.25)] ring-1 ring-purple-500/20 overflow-hidden">
              <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-purple-900/10 blur-3xl pointer-events-none" />

              <div className="text-center space-y-1 mb-4">
                <div className="flex items-center justify-center gap-1.5 text-purple-400 animate-pulse text-[9px] tracking-[0.25em] uppercase font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  Contrato Selado
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                </div>
                <h3 className="text-lg font-black text-purple-300 tracking-widest uppercase mt-1" style={{ fontFamily: "'Cinzel', serif" }}>
                  O Pacto Responde
                </h3>
                <div className="h-[1px] w-20 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent mx-auto mt-2" />
              </div>

              <div className="space-y-3.5 text-xs leading-relaxed text-zinc-300 text-center">
                <p className="text-[12px] text-purple-200 italic font-medium">
                  "Sua alma racha sob o peso cósmico, mas o poder foi concedido."
                </p>
                <p className="text-zinc-400 text-[10px] leading-relaxed">
                  O pacto de emergência está ativado. A habilidade escolhida está totalmente liberada para uso neste turno! Prepare-se para os sussurros na escuridão...
                </p>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setShowSuccess(false)}
                  className="w-full py-1.5 rounded-lg bg-gradient-to-r from-purple-800 to-purple-700 hover:from-purple-700 hover:to-purple-600 border border-purple-500/30 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)] transition-all text-[9px] tracking-widest uppercase font-bold"
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  Aceitar Destino
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* Error Modal */}
      {showError && (
        <Portal>
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="relative w-full max-w-sm bg-zinc-950 border border-red-900/60 rounded-2xl p-5 text-zinc-100 shadow-[0_0_50px_rgba(239,68,68,0.25)] ring-1 ring-red-500/20 overflow-hidden">
              <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-red-900/10 blur-3xl pointer-events-none" />

              <div className="text-center space-y-1 mb-4">
                <div className="flex items-center justify-center gap-1.5 text-red-500 animate-pulse text-[9px] tracking-[0.25em] uppercase font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                  Pacto Recusado
                  <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                </div>
                <h3 className="text-lg font-black text-red-400 tracking-widest uppercase mt-1" style={{ fontFamily: "'Cinzel', serif" }}>
                  Limites do Abismo
                </h3>
                <div className="h-[1px] w-20 bg-gradient-to-r from-transparent via-red-500/40 to-transparent mx-auto mt-2" />
              </div>

              <div className="space-y-3 text-xs leading-relaxed text-zinc-300 text-center">
                <p className="text-[12px] text-red-300 font-semibold">
                  Sua Humanidade já atingiu o zero absoluto!
                </p>
                <p className="text-zinc-400 text-[10px] leading-relaxed">
                  Você não possui mais âncoras mortais ou resquícios de alma humana para dar em sacrifício. Tentar forçar uma barganha sem essência humana causaria a corrupção imediata e definitiva no Abismo.
                </p>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setShowError(false)}
                  className="w-full py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-750 text-zinc-300 hover:text-white transition-all text-[9px] tracking-widest uppercase font-bold"
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  Retornar ao Vazio
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}

export function PAPanel({
  available,
  spent,
  digestion,
  onUpdatePA,
  characterData,
  onUpdateCharacter,
  onOpenSkillTree,
  onOpenImprovementModal,
  isBoon = false,
}: PAPanelProps) {
  // Active tracker mode: 'boon' or 'potion'
  const [trackerMode, setTrackerMode] = useState<'boon' | 'potion'>(() => {
    if (typeof window !== "undefined" && isBoon) {
      const saved = localStorage.getItem(`active_tracker_mode_${characterData?.character?.id ?? 'default'}`);
      if (saved === 'boon' || saved === 'potion') return saved;
    }
    return isBoon ? 'boon' : 'potion';
  });

  const isBoonActive = isBoon && trackerMode === 'boon';

  // Active Available, Spent, and Sequence
  const activeAvailable = isBoonActive
    ? (characterData?.character?.boonPaAvailable ?? 0)
    : (available || 0);

  const activeSpent = isBoonActive
    ? (characterData?.character?.boonPaSpent ?? 0)
    : (spent || 0);

  const activeSequence = isBoonActive
    ? (characterData?.character?.boonSequence ?? 9)
    : (digestion?.sequence ?? 9);

  // State for local editing of available PA/PH
  const [currentPa, setCurrentPa] = useState(activeAvailable);
  const [flash, setFlash] = useState(false);
  const prevAvailableRef = useRef<number | null>(null);
  const isMundaneCharacter = characterData?.character?.isMundane === true;

  // Sync local state with activeAvailable
  useEffect(() => {
    const prev = prevAvailableRef.current;
    if (typeof prev === 'number' && activeAvailable < prev) {
      setFlash(true);
      window.setTimeout(() => setFlash(false), 600);
    }
    prevAvailableRef.current = activeAvailable;
    setCurrentPa(activeAvailable);
  }, [activeAvailable]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentPa(Number(e.target.value));
  };

  const handleInputBlur = () => {
    if (currentPa !== activeAvailable) {
      if (isBoonActive) {
        if (onUpdateCharacter) {
          onUpdateCharacter({ boonPaAvailable: currentPa });
        }
      } else {
        if (onUpdatePA) {
          onUpdatePA(currentPa);
        }
      }
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleInputBlur();
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      setCurrentPa(activeAvailable);
      e.currentTarget.blur();
    }
  };

  const handleToggleMode = (mode: 'boon' | 'potion') => {
    setTrackerMode(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem(`active_tracker_mode_${characterData?.character?.id ?? 'default'}`, mode);
    }
  };

  // Calculate digestion progress
  const targetPa = paRequirementsBySequence[activeSequence] || 999;
  const digestaoProgressoAtual = (activeSpent || 0) + (activeAvailable || 0);
  const progressPercent = targetPa > 0 ? Math.min(100, (digestaoProgressoAtual / targetPa) * 100) : 0;
  const remaining = targetPa - digestaoProgressoAtual;

  // Milestones at 25%, 50%, 75%, 100%
  const milestones = [
    { pct: 25, label: "Fase 1", desc: "Adaptacao Inicial" },
    { pct: 50, label: "Fase 2", desc: "Assimilacao Parcial" },
    { pct: 75, label: "Fase 3", desc: "Dominio Crescente" },
    { pct: 100, label: "Completo", desc: "Pronto para Avancar" },
  ];

  return (
    <>
      <div className="space-y-4">
        {/* Toggle Mode for Boon characters who also have Potion pathways */}
        {isBoon && (
          <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest" style={{ fontFamily: "'Cinzel', serif" }}>
              Progresso Ativo
            </span>
            <div className="inline-flex rounded-lg bg-zinc-950/60 p-0.5 border border-zinc-800/80">
              <button
                type="button"
                onClick={() => handleToggleMode('boon')}
                className={`px-2.5 py-1 rounded-md text-[9px] uppercase tracking-wider font-bold transition-all ${
                  trackerMode === 'boon'
                    ? 'bg-purple-950/50 text-purple-300 border border-purple-850/40 shadow-[0_0_8px_rgba(168,85,247,0.2)]'
                    : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
                }`}
              >
                Bênção (PH)
              </button>
              <button
                type="button"
                onClick={() => handleToggleMode('potion')}
                className={`px-2.5 py-1 rounded-md text-[9px] uppercase tracking-wider font-bold transition-all ${
                  trackerMode === 'potion'
                    ? 'bg-red-950/50 text-red-300 border border-red-850/40 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                    : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
                }`}
              >
                Poção (PA)
              </button>
            </div>
          </div>
        )}

        <h3 className={`text-xs tracking-widest uppercase ${isBoonActive ? "text-purple-400" : "text-red-500"}`} style={{ fontFamily: "'Cinzel', serif" }}>
          {isBoonActive ? "Pontos de Heresia (PH)" : "Pontos de Atuacao (PA)"}
        </h3>

        {/* PA/PH Display with Controls */}
        <div className="grid grid-cols-3 gap-2">
          {/* Available PA/PH - Editable */}
          <div className={`rounded-xl bg-zinc-800/30 border border-zinc-700/40 p-3 text-center relative overflow-hidden ${flash ? 'pa-flash' : ''}`}>
            <div className={`absolute inset-0 bg-gradient-to-t ${isBoonActive ? 'from-purple-900/10' : 'from-amber-900/10'} to-transparent pointer-events-none`} />
            <div className="relative">
              <div className="flex items-center justify-center mb-1">
                <input
                  id="pa-available-input"
                  data-pa-available
                  type="number"
                  className={`w-full max-w-[80px] bg-transparent text-xl ${isBoonActive ? 'text-purple-300 focus:ring-purple-500/50' : 'text-amber-300 focus:ring-amber-500/50'} tabular-nums text-center border-none focus:outline-none focus:ring-1 rounded px-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                  style={{ fontFamily: "'Cinzel', serif" }}
                  value={currentPa}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                  onKeyDown={handleInputKeyDown}
                  min="0"
                />
              </div>
              <div className="text-[10px] text-zinc-500 mt-0.5 uppercase tracking-wider">Disponiveis</div>
            </div>
          </div>

          {/* Spent PA/PH */}
          <div className="rounded-xl bg-zinc-800/30 border border-zinc-700/40 p-3 text-center">
            <div className={`text-2xl ${isBoonActive ? 'text-purple-400' : 'text-zinc-500'} tabular-nums`} style={{ fontFamily: "'Cinzel', serif" }}>
              {activeSpent}
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5 uppercase tracking-wider">Gastos (Seq.)</div>
          </div>

          {/* Target Box (Meta) */}
          <div className="rounded-xl bg-zinc-800/30 border border-zinc-700/40 p-3 text-center">
            <div className={`text-2xl ${isBoonActive ? 'text-purple-400' : 'text-blue-400'} tabular-nums`} style={{ fontFamily: "'Cinzel', serif" }}>
              {targetPa}
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5 uppercase tracking-wider">
              Meta (Seq.)
            </div>
          </div>
        </div>

        {/* Attention Meter for Boon Character - ONLY visible when Boon is the active track */}
        {isBoonActive && (
          <div className="rounded-xl bg-zinc-800/20 border border-purple-900/30 p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-purple-950/10 to-transparent pointer-events-none" />
            <div className="relative space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-purple-400/80 uppercase tracking-wider" style={{ fontFamily: "'Cinzel', serif" }}>
                  Atenção do Patrono
                </span>
                <span className="text-xs text-purple-300 font-bold tabular-nums" style={{ fontFamily: "'Cinzel', serif" }}>
                  {characterData?.character?.boonAttention ?? 0} / 10
                </span>
              </div>

              {/* 10 pips selector */}
              <div className="flex items-center justify-between bg-zinc-950/40 p-2 rounded-lg border border-zinc-800/40">
                {Array.from({ length: 10 }).map((_, i) => {
                  const attentionVal = characterData?.character?.boonAttention ?? 0;
                  const active = i < attentionVal;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        const nextVal = i === 0 && attentionVal === 1 ? 0 : i + 1;
                        if (onUpdateCharacter) {
                          onUpdateCharacter({ boonAttention: nextVal });
                        }
                      }}
                      className={`w-3.5 h-3.5 rounded-full border transition-all hover:scale-125 ${
                        active
                          ? "bg-purple-600 border-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.5)]"
                          : "bg-zinc-900 border-zinc-700"
                      }`}
                      title={`Definir Atenção para ${i + 1}`}
                    />
                  );
                })}
              </div>

              {/* Imminent Patron Visitation Alert */}
              {(characterData?.character?.boonAttention ?? 0) >= 10 ? (
                <div className="p-3 rounded-lg border border-red-800/50 bg-red-950/20 text-red-300 animate-pulse text-xs space-y-1.5 shadow-[0_0_12px_rgba(239,68,68,0.15)]">
                  <div className="font-bold flex items-center gap-1" style={{ fontFamily: "'Cinzel', serif" }}>
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    VISITA DO PATRONO IMINENTE!
                  </div>
                  <p className="text-[10px] leading-relaxed">
                    Você foi tragado para o Abismo! O Narrador deve iniciar o **Encontro Onírico Forçado** e você deve realizar um teste brutal de **Vontade (DT 3)**.
                  </p>
                  <div className="text-[9px] text-red-400/80 leading-snug border-t border-red-900/30 pt-1">
                    • <strong>Falha</strong>: Missão Mandatória ou Maldição de Desobediência.<br/>
                    • <strong>Sucesso</strong>: Atenção zera, mas sofre 1d3 de dano de Sanidade.
                  </div>
                </div>
              ) : (
                <div className="text-[9px] text-zinc-500 leading-snug">
                  *Atenção aumenta ao obter Sucesso Crítico (Seq 5+), realizar Tributos ou usar a Barganha do Desespero.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Digestion Progress / Evolution Ceremony */}
        <div className={`rounded-xl bg-zinc-800/20 border ${isBoonActive ? 'border-purple-900/30' : 'border-red-900/30'} p-4 relative overflow-hidden`}>
          <div className={`absolute inset-0 bg-gradient-to-b ${isBoonActive ? 'from-purple-900/5' : 'from-red-900/5'} to-transparent pointer-events-none`} />

          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {isBoonActive ? (
                  <Sparkles className="w-4 h-4 text-purple-400" />
                ) : (
                  <Flame className="w-4 h-4 text-red-400" />
                )}
                <span className={`text-[10px] ${isBoonActive ? 'text-purple-400/80' : 'text-red-400/80'} uppercase tracking-wider`} style={{ fontFamily: "'Cinzel', serif" }}>
                  {isBoonActive ? "Digestão de PH (Evolução)" : "Digestão da Poção"}
                </span>
              </div>

              <span className={`text-xs ${isBoonActive ? 'text-purple-400' : 'text-zinc-600'}`}>Seq. {activeSequence}</span>
            </div>

            {/* Main progress bar */}
            <div className="relative h-4 rounded-full bg-zinc-800 overflow-hidden border border-zinc-700/40 mb-2">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${progressPercent}%`,
                  background: isBoonActive
                    ? "linear-gradient(90deg, #4c1d95, #7c3aed, #c084fc)"
                    : "linear-gradient(90deg, #7f1d1d, #dc2626, #ef4444)",
                  boxShadow: isBoonActive
                    ? "0 0 16px rgba(124, 58, 237, 0.3)"
                    : "0 0 16px rgba(220, 38, 38, 0.3)",
                }}
              />
              {/* Milestone markers */}
              {milestones.map((m) => (
                <div
                  key={m.pct}
                  className="absolute top-0 bottom-0 flex items-center"
                  style={{ left: `${m.pct}%`, transform: "translateX(-50%)" }}
                >
                  <div className={`w-0.5 h-full ${progressPercent >= m.pct ? (isBoonActive ? "bg-purple-300/40" : "bg-red-300/40") : "bg-zinc-600/40"}`} />
                </div>
              ))}
              {/* Percentage text inside bar */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[10px] text-white/80 tabular-nums" style={{ fontFamily: "'Cinzel', serif" }}>
                  {progressPercent.toFixed(0)}%
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between text-[10px] mb-3">
              <span className={`${isBoonActive ? 'text-purple-400' : 'text-red-400'} tabular-nums`}>{digestaoProgressoAtual} / {targetPa}</span>
              <span className="text-zinc-600">Faltam {remaining} {isBoonActive ? "PH" : "PA"}</span>
            </div>

            {/* Milestones row */}
            <div className="grid grid-cols-4 gap-1">
              {milestones.map((m) => {
                const reached = progressPercent >= m.pct;
                const milestoneBoonLabels = [
                  { label: "Ressonância", desc: "Aline inicial" },
                  { label: "Pacto Firme", desc: "Sussurros nítidos" },
                  { label: "Favor", desc: "Abismo responde" },
                  { label: "Evolução", desc: "Pronto" },
                ];
                const boonM = milestoneBoonLabels[milestones.indexOf(m)];
                const label = isBoonActive ? boonM.label : m.label;
                const desc = isBoonActive ? boonM.desc : m.desc;

                return (
                  <div
                    key={m.pct}
                    className={`text-center p-1.5 rounded-lg border transition-all ${
                      reached
                        ? isBoonActive
                          ? "bg-purple-900/20 border-purple-800/40"
                          : "bg-red-900/20 border-red-800/40"
                        : "bg-zinc-900/20 border-zinc-800/30 opacity-40"
                    }`}
                    title={desc}
                  >
                    <div className={`w-2 h-2 rounded-full mx-auto mb-1 ${reached ? (isBoonActive ? "bg-purple-500" : "bg-red-500") : "bg-zinc-700"}`} />
                    <span className={`text-[9px] block ${reached ? (isBoonActive ? "text-purple-400" : "text-red-400") : "text-zinc-600"} truncate`}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Boon Economy collapsible info block */}
        {isBoonActive && (
          <BoonEconomySection
            characterData={characterData}
            onUpdateCharacter={onUpdateCharacter}
          />
        )}

        <div className="space-y-2">
          {!isMundaneCharacter && (
            <button
              onClick={() => onOpenSkillTree && onOpenSkillTree()}
              className="w-full py-2 rounded-xl bg-zinc-800/30 border border-zinc-700/40 text-zinc-200 hover:bg-zinc-700 transition-all flex items-center justify-center gap-2 text-sm"
              title="Abrir Árvore de Habilidades"
            >
              <Star className="w-4 h-4" />
              Abrir Árvore
            </button>
          )}

          <button
            onClick={() => onOpenImprovementModal?.(isBoonActive)}
            disabled={!onOpenImprovementModal}
            className={`w-full py-2.5 rounded-xl bg-gradient-to-r ${isBoonActive ? 'from-purple-800 to-purple-700 hover:from-purple-700 hover:to-purple-600 border-purple-500/30 shadow-purple-900/20' : 'from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 border-red-500/30 shadow-red-900/20'} text-white transition-all flex items-center justify-center gap-2 border shadow-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <Gem className="w-4 h-4" />
            {isBoonActive ? "Gastar PH & Melhorias" : "Gastar PA & Melhorias"}
          </button>
        </div>
      </div>
    </>
  );
}
