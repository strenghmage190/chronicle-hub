import React, { useState, useMemo } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { AnimatePresence, motion } from 'framer-motion';
import { AgentData } from '../../types';
import '../../styles/css/novo/app/components/_ascension-modal.css';
import {
  AdvancementContext,
  MortalRiteResult,
  PrimordialBattleResult,
  AdvancementVerdict,
  PrimordialBattleState
} from '../../types/advancement';
import { buildAdvancementContext } from '../../lib/advancementLogic';
import { DigestaoWidget } from './DigestaoWidget';
import { RitoMortalPanel } from './RitoMortalPanel';
import { EmbatePrimordialPanel } from './EmbatePrimordialPanel';
import { VeredictScreen } from './VeredictScreen';

interface SequenceAdvancementModalProps {
  open: boolean;
  onClose: () => void;
  agent: AgentData;
  onAdvance: (result: MortalRiteResult | PrimordialBattleResult) => void;
  isBoon?: boolean;
}

type AdvancementStep = 'diagnostics' | 'ascension' | 'veredict';

export const SequenceAdvancementModal: React.FC<SequenceAdvancementModalProps> = ({
  open,
  onClose,
  agent,
  onAdvance,
  isBoon = false
}) => {
  const [step, setStep] = useState<AdvancementStep>('diagnostics');
  const [finalResult, setFinalResult] = useState<MortalRiteResult | PrimordialBattleResult | null>(null);
  const [ritualFulfilled, setRitualFulfilled] = useState(true);

  const context = useMemo(() => {
    const char = agent.character;
    return buildAdvancementContext(
      char.sequence as any,
      (char.paTotalGasto || 0) + (char.paDisponivel || 0),
      char.paDisponivel || 0,
      char.paTotalGasto || 0
    );
  }, [agent]);

  const finalDT = useMemo(() => {
    if (context.advancementType === 'mortal_rite') {
      return context.finalDT;
    }
    // Sequências Altas (Embate Primordial)
    const baseDT = context.baseDT;
    const ritualPenalty = ritualFulfilled ? 0 : 3;
    const digestaoPenalty = context.digestao.modifiers.dtBonus;
    return Math.max(1, baseDT + ritualPenalty + digestaoPenalty);
  }, [context, ritualFulfilled]);

  const handleStartAscension = () => {
    setStep('ascension');
  };

  const handleAscensionComplete = (result: MortalRiteResult | PrimordialBattleResult) => {
    setFinalResult(result);
    setStep('veredict');
    // Chama o callback externo para atualizar a ficha (será implementado na fase de integração)
    onAdvance(result);
  };

  const renderStep = () => {
    switch (step) {
      case 'diagnostics':
        return (
          <div className="flex flex-col">
            <h2 className="font-['Cinzel',_serif] text-[1.6rem] text-[#c6a96e] mb-2 text-center">
              {isBoon ? 'Diagnóstico de Bênção' : 'Diagnóstico de Ascensão'}
            </h2>
            <p className="text-center text-[0.95rem] opacity-70 mb-6">
              Antes de {isBoon ? 'receber a bênção' : 'consumir a poção'} da Sequência {context.targetSequence}, você deve avaliar o estado da sua alma.
            </p>

            <DigestaoWidget status={context.digestao} isBoon={isBoon} />

            {context.advancementType === 'primordial_battle' && (
              <div className="mb-6 p-4 rounded-xl border border-[rgba(124,58,237,0.3)] bg-gradient-to-br from-[rgba(124,58,237,0.05)] to-[rgba(124,58,237,0.1)] flex items-start gap-3 shadow-[0_4px_20px_rgba(124,58,237,0.15)]">
                <input
                  type="checkbox"
                  id="ritual-checkbox"
                  className="w-5 h-5 accent-[#7c3aed] mt-0.5 rounded cursor-pointer"
                  checked={ritualFulfilled}
                  onChange={(e) => setRitualFulfilled(e.target.checked)}
                />
                <div className="flex flex-col gap-1 cursor-pointer select-none" onClick={() => setRitualFulfilled(!ritualFulfilled)}>
                  <label htmlFor="ritual-checkbox" className="text-[0.95rem] font-bold text-[#a78bfa] cursor-pointer">
                    Ritual de Ascensão Cumprido?
                  </label>
                  <p className="text-[0.8rem] opacity-75 m-0 leading-relaxed">
                    Avançar sem o ritual específico da sua Sequência impõe uma penalidade severa de <strong>+3 na Dificuldade Total (DT)</strong> do Embate Primordial.
                  </p>
                </div>
              </div>
            )}

            <div className="mb-6">
              {context.digestao.stage === 'severe' && (
                <p className="p-3 rounded-md text-[0.9rem] line-relaxed bg-red-900/20 border border-red-900/40 text-red-400">
                  ⚠ <strong>{isBoon ? 'RISCO DE ABREVIAR A ALMA' : 'RISCO SUICIDA'}:</strong> Sua {isBoon ? 'comunhão profana' : 'digestão'} está severamente incompleta.
                  {isBoon ? 'A entrega definitiva ao abismo é quase garantida.' : 'A Perda de Controle é quase garantida.'}
                </p>
              )}
              {context.digestao.stage === 'partial' && (
                <p className="p-3 rounded-md text-[0.9rem] line-relaxed bg-amber-600/10 border border-amber-600/30 text-amber-600">
                  ⚠ <strong>RISCO ELEVADO:</strong> Você ainda não {isBoon ? 'se aprofundou o suficiente no pacto' : 'compreendeu a filosofia do seu Caminho'}.
                  {isBoon ? 'A influência profana ainda é instável em seu espírito.' : 'A fera ainda rosna dentro de você.'}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleStartAscension}
              >
                Prosseguir para o Teste de Fogo
              </Button>
              <Button
                variant="ghost"
                size="md"
                className="w-full"
                onClick={onClose}
              >
                Aguardar e Meditar (Cancelar)
              </Button>
            </div>
          </div>
        );

      case 'ascension':
        if (context.advancementType === 'mortal_rite') {
          return (
            <RitoMortalPanel
              config={{
                targetSequence: context.targetSequence as any,
                vigorDice: Math.max(1, agent.attributes?.vigor || 1),
                autocontroleDice: Math.max(1, agent.attributes?.autocontrole || 1),
                arcaneDice: 0,
                finalDT: context.finalDT
              }}
              digestaoStage={context.digestao.stage}
              agent={agent}
              onComplete={handleAscensionComplete}
            />
          );
        } else {
          const primordialState: PrimordialBattleState = {
            targetSequence: context.targetSequence as any,
            totalDT: context.baseDT,
            finalDT: finalDT,
            currentTurn: 1,
            accumulatedSuccesses: 0,
            turnResults: [],
            anchorsUsed: 0,
            willPointsSpentOnAnchors: 0,
            ritualFulfilled: ritualFulfilled
          };
          return (
            <EmbatePrimordialPanel
              state={primordialState}
              agent={agent}
              onComplete={handleAscensionComplete}
            />
          );
        }

      case 'veredict':
        if (!finalResult) return null;
        return (
          <VeredictScreen
            verdict={finalResult.verdict}
            totalSuccesses={finalResult.totalSuccesses}
            corruption={(finalResult as MortalRiteResult).corruptionKept}
            physicalDamage={(finalResult as MortalRiteResult).physicalDamage}
            onFinish={onClose}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size={step === 'veredict' ? 'lg' : 'md'}
      title={step !== 'veredict' ? (isBoon ? 'Evolução da Bênção' : 'Avanço de Sequência') : undefined}
      className={`advancement-modal ${context.digestao.stage === 'severe' || context.digestao.stage === 'partial' ? 'danger-mode' : ''}`}
    >
      <div className="py-2.5 px-1.25">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </Modal>
  );
};
