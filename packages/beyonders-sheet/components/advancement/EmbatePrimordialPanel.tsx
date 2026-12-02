import React, { useState } from 'react';
import { PrimordialBattleState, PrimordialBattleResult, PrimordialTurnResult } from '../../types/advancement';
import { calcPrimordialVerdict, didTurnFail } from '../../lib/advancementLogic';
import { NarrativeDiceRoller } from '../../src/features/narrative-dice/components/NarrativeDiceRoller';
import { Button } from '../ui/Button';
import { motion } from 'framer-motion';
import '../../styles/css/novo/app/components/_ascension-modal.css';

interface EmbatePrimordialPanelProps {
  state: PrimordialBattleState;
  agent: any;
  onComplete: (result: PrimordialBattleResult) => void;
}

export const EmbatePrimordialPanel: React.FC<EmbatePrimordialPanelProps> = ({ state: initialState, agent, onComplete }) => {
  const [state, setState] = useState<PrimordialBattleState>(initialState);
  const [showRoller, setShowRoller] = useState(false);
  const [narrativeInput, setNarrativeInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [usingAnchor, setUsingAnchor] = useState(false);

  const currentTurn = state.currentTurn;

  const handleRollComplete = (successes: number) => {
    setShowRoller(false);

    const turnResult: PrimordialTurnResult = {
      turnNumber: currentTurn as any,
      successesThisTurn: successes,
      alucinacaoGanhaForca: didTurnFail(successes),
      aberracaoNarrativa: didTurnFail(successes) ? "O corpo se contorce em formas impossíveis..." : undefined
    };

    const newState = {
      ...state,
      accumulatedSuccesses: state.accumulatedSuccesses + successes,
      anchorsUsed: state.anchorsUsed + (usingAnchor ? 1 : 0),
      turnResults: [...state.turnResults, turnResult],
    };

    if (currentTurn < 3) {
      setState({
        ...newState,
        currentTurn: (currentTurn + 1) as any
      });
      setNarrativeInput('');
      setUsingAnchor(false);
    } else {
      // Final do 3º turno
      setIsProcessing(true);
      const verdict = calcPrimordialVerdict(newState);

      onComplete({
        totalSuccesses: newState.accumulatedSuccesses,
        verdict,
        savedByAnchors: newState.anchorsUsed > 0 && verdict === 'tainted_survival'
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="py-2"
    >
      <div className="mb-6">
        <h3 className="font-['Cinzel',_serif] text-[1.4rem] text-[#7c3aed] mb-4 text-center">Embate Primordial (Seq. {state.targetSequence})</h3>
        <div className="bg-black/30 p-3 rounded-lg border border-[#7c3aed33]">
          <div className="flex justify-between text-[0.85rem] mb-2 font-bold uppercase tracking-[0.5px]">
            <span>Sucessos: {state.accumulatedSuccesses} / {state.finalDT}</span>
            <span>Turno {currentTurn} de 3</span>
          </div>
          <div className="primordial-rope-bar">
            <div
              className="primordial-rope-fill"
              style={{ width: `${Math.min(100, (state.accumulatedSuccesses / state.finalDT) * 100)}%` }}
            />
            {/* Opcional: Adicionar um marcador se aplicável */}
          </div>
        </div>
      </div>

      {state.turnResults.length > 0 && (
        <div className="mb-6 flex flex-col gap-3">
          <h4 className="text-[0.8rem] uppercase text-[#a78bfa] tracking-wider mb-1 font-bold">Histórico do Embate</h4>
          {state.turnResults.map((tr) => (
            <div
              key={tr.turnNumber}
              className={`p-3 rounded-lg border text-[0.85rem] ${
                tr.alucinacaoGanhaForca
                  ? 'bg-red-950/20 border-red-900/40 text-red-300 shadow-[0_2px_10px_rgba(239,68,68,0.05)]'
                  : 'bg-emerald-950/20 border-emerald-900/40 text-emerald-300 shadow-[0_2px_10px_rgba(16,185,129,0.05)]'
              }`}
            >
              <div className="flex justify-between font-bold mb-1">
                <span>Turno {tr.turnNumber}</span>
                <span>{tr.successesThisTurn} sucesso{tr.successesThisTurn !== 1 ? 's' : ''}</span>
              </div>
              {tr.alucinacaoGanhaForca && tr.aberracaoNarrativa && (
                <div className="mt-1.5 p-2 rounded bg-black/40 border border-red-900/30 text-[0.8rem] italic text-red-400">
                  ⚠️ <strong>Aberração Narrativa:</strong> {tr.aberracaoNarrativa}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="bg-white/5 rounded-xl p-5 mb-6 border border-white/5">
        <h4 className="text-[0.8rem] uppercase text-[#a78bfa] mb-4 tracking-wider">Turno {currentTurn}</h4>
        <div className="mb-4">
          <label className="block text-[0.9rem] mb-2.5 opacity-80">Como sua psique combate a alucinação?</label>
          <textarea
            className="primordial-journal"
            placeholder="Ex: Eu uso minha lógica para entender que esses fios não são reais..."
            value={narrativeInput}
            onChange={(e) => setNarrativeInput(e.target.value)}
            disabled={isProcessing}
          />
        </div>

        <div className="pt-4 border-t border-white/5 flex justify-between items-center">
          <div className="flex flex-col gap-1">
            <span className="text-[0.9rem] font-medium">Agarrar-se a uma Âncora?</span>
            <div className="text-[0.75rem] text-[#ff6b6b] opacity-80">Custo: 1 Ponto de Vontade (PV)</div>
          </div>
          <button
            className={`px-4 py-2 rounded font-bold transition-all ${usingAnchor ? 'bg-[#ff6b6b] text-white shadow-[0_0_15px_#ff6b6b80]' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
            onClick={() => setUsingAnchor(!usingAnchor)}
          >
            {usingAnchor ? 'Sim, Agarrar' : 'Não Usar'}
          </button>
        </div>
      </div>

      <div>
        <Button
          variant="primary"
          size="lg"
          className="w-full font-bold"
          disabled={!narrativeInput.trim() || isProcessing}
          onClick={() => setShowRoller(true)}
        >
          {currentTurn < 3 ? `Rolar Turno ${currentTurn}` : 'Rolar Turno Final'}
        </Button>
      </div>

      {showRoller && (
        <NarrativeDiceRoller
          sequence={state.targetSequence}
          agentData={agent}
          actionName={`Embate Primordial - Turno ${currentTurn}`}
          onRollComplete={handleRollComplete}
          onClose={() => setShowRoller(false)}
          allowStandalone={true}
        />
      )}
    </motion.div>
  );
};
