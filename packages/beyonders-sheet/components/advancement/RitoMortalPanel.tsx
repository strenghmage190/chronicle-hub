import React, { useState } from 'react';
import { MortalRiteConfig, MortalRiteResult } from '../../types/advancement';
import { calcMortalRiteVerdict, rollFailureDamage } from '../../lib/advancementLogic';
import { NarrativeDiceRoller } from '../../src/features/narrative-dice/components/NarrativeDiceRoller';
import { Button } from '../ui/Button';
import { motion } from 'framer-motion';
import '../../styles/css/novo/app/components/_ascension-modal.css';

interface RitoMortalPanelProps {
  config: MortalRiteConfig;
  digestaoStage: string;
  agent: any;
  onComplete: (result: MortalRiteResult) => void;
}

export const RitoMortalPanel: React.FC<RitoMortalPanelProps> = ({ config, digestaoStage, agent, onComplete }) => {
  const [showRoller, setShowRoller] = useState(false);
  const [arcaneDice, setArcaneDice] = useState(0);

  const handleRollComplete = (successes: number, corrupcoes: number) => {
    setShowRoller(false);

    const rollResult = { successes, corruptionKept: corrupcoes };
    const { verdict, totalSuccesses, corruptionKept } = calcMortalRiteVerdict(
      rollResult,
      config.finalDT,
      digestaoStage as any
    );

    const result: MortalRiteResult = {
      totalSuccesses,
      corruptionKept,
      verdict,
    };

    if (verdict === 'fail') {
      result.physicalDamage = rollFailureDamage();
    }

    onComplete(result);
  };

  // Calcula a substituição de dados para a Invocação do Arcano
  let remainingVigor = config.vigorDice;
  let remainingAutocontrole = config.autocontroleDice;
  let toReplace = arcaneDice;

  const replacedFromVigor = Math.min(toReplace, remainingVigor);
  remainingVigor -= replacedFromVigor;
  toReplace -= replacedFromVigor;

  if (toReplace > 0) {
    const replacedFromAutocontrole = Math.min(toReplace, remainingAutocontrole);
    remainingAutocontrole -= replacedFromAutocontrole;
    toReplace -= replacedFromAutocontrole;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="rito-mortal-panel"
    >
      <div className="mb-6 text-center">
        <h3 className="font-['Cinzel',_serif] text-[1.5rem] text-[#c6a96e] mb-2">Rito Mortal (Seq. {config.targetSequence})</h3>
        <p className="text-[0.9rem] opacity-70 max-w-[400px] mx-auto leading-relaxed">
          O avanço nas Sequências Baixas e Médias é um pico de agonia que se resolve in uma única respiração.
        </p>
      </div>

      <div className="bg-white/5 rounded-xl p-5 mb-8">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-white/5">
          <span className="opacity-80 font-medium">Dificuldade Final (DT):</span>
          <span className="text-[#fcc419] text-[1.4rem] font-bold">{config.finalDT}</span>
        </div>

        <div className="mb-6">
          <h4 className="text-[0.8rem] uppercase tracking-wider opacity-50 mb-3">Parada de Dados Base:</h4>
          <div className="flex gap-3">
            <span className="bg-[#c6a96e1a] border border-[#c6a96e4d] px-3 py-1 rounded-full text-[0.9rem] text-[#c6a96e]">
              Vigor: {config.vigorDice}d6
            </span>
            <span className="bg-[#c6a96e1a] border border-[#c6a96e4d] px-3 py-1 rounded-full text-[0.9rem] text-[#c6a96e]">
              Autocontrole: {config.autocontroleDice}d10
            </span>
          </div>
        </div>

        <div className={`arcane-section mt-4 ${arcaneDice > 0 ? 'active' : ''}`}>
          <h4 className="text-[0.8rem] uppercase tracking-wider opacity-50 mb-3">Invocando o Arcano (Risco Opcional)</h4>
          <p className="text-[0.85rem] opacity-60 mb-4 leading-relaxed">
            Substitua dados da parada base por Dados do Arcano (d12).
            Corrupções [C] roladas serão mantidas contra você.
          </p>
          <div className="flex items-center gap-4 bg-black/20 w-fit p-1 rounded-lg">
            <button
              className="arcane-btn"
              onClick={() => setArcaneDice(Math.max(0, arcaneDice - 1))}
              disabled={arcaneDice <= 0}
            >
              -
            </button>
            <span className="arcane-counter">{arcaneDice} d12</span>
            <button
              className="arcane-btn"
              onClick={() => setArcaneDice(arcaneDice + 1)}
              disabled={arcaneDice >= (config.vigorDice + config.autocontroleDice)}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div>
        <Button
          variant="primary"
          size="lg"
          className="w-full font-bold"
          onClick={() => setShowRoller(true)}
        >
          Beber a Poção (Realizar Teste)
        </Button>
      </div>

      {showRoller && (
        <NarrativeDiceRoller
          sequence={config.targetSequence}
          agentData={agent}
          actionName={`Avanço de Sequência ${config.targetSequence}`}
          onRollComplete={handleRollComplete}
          onClose={() => setShowRoller(false)}
          atributoInicial={{
            nome: 'Vigor',
            tipo: 'd6',
            quantidade: Math.max(0, remainingVigor)
          }}
          periciaInicial={{
            nome: 'Autocontrole',
            tipo: 'd10',
            quantidade: Math.max(0, remainingAutocontrole)
          }}
          initialArcaneDice={arcaneDice}
          autoRoll={true}
          allowStandalone={true}
        />
      )}
    </motion.div>
  );
};
