import React from 'react';
import { DigestaoStatus } from '../../types/advancement';
import { getDigestaoStageColor, getDigestaoNarrative, getDigestaoStageName } from '../../lib/advancementLogic';

interface DigestaoWidgetProps {
  status: DigestaoStatus;
  className?: string;
  isBoon?: boolean;
}

export const DigestaoWidget: React.FC<DigestaoWidgetProps> = ({ status, className = '', isBoon = false }) => {
  const { stage, percentage, currentPA, requiredPA, modifiers, nextStageAt, nextStageName } = status;
  const stageColor = getDigestaoStageColor(stage);
  const stageName = isBoon
    ? getDigestaoStageName(stage).replace(/Digestão/g, 'Heresia').replace(/Indigestão/g, 'Heresia Incompleta')
    : getDigestaoStageName(stage);
  const rawNarrative = getDigestaoNarrative(stage);
  const narrative = isBoon
    ? rawNarrative
        .replace('A poção anterior ainda luta ativamente contra a sua mente.', 'A heresia anterior ainda reverbera em sua alma.')
        .replace('A fera está acorrentada, mas ainda rosna.', 'O abismo chama por você, os sussurros são incessantes.')
        .replace('Apenas fragmentos microscópicos de loucura restam na sua alma.', 'Apenas fragmentos de sua antiga heresia restam em sua alma.')
        .replace('A mente está cristalina e em perfeita harmonia com o universo.', 'Sua alma está em perfeita sintonia e comunhão com a divindade patrona.')
    : rawNarrative;

  return (
    <div className={`digestao-widget mb-5 ${className}`}>
      {/* Header */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1">
          <h3
            className="font-['Cinzel',_serif] m-0 text-[1.2rem] uppercase tracking-wider"
            style={{ color: stageColor }}
          >
            {stageName}
          </h3>
          <span className="text-[1.1rem] font-bold opacity-80">{percentage.toFixed(0)}%</span>
        </div>
        <p className="italic text-[0.9rem] opacity-70 mb-4 leading-relaxed">{narrative}</p>
      </div>

      {/* Barra de poção deitada */}
      <div className="digestao-bar-track mb-5">
        <div
          className={`digestao-bar-fill ${stage}`}
          style={{ width: `${Math.min(100, percentage)}%` }}
        />
        {/* Bolhas de líquido */}
        {percentage > 10 && (
          <div className="digestao-bar-bubbles">
            <span /><span /><span />
          </div>
        )}
      </div>

      {/* Contadores */}
      <div className="flex justify-between text-[0.8rem] opacity-60 mb-4">
        <span>{currentPA} / {requiredPA} {isBoon ? 'PH' : 'PA'}</span>
        {nextStageAt !== null && (
          <span className="text-right">
            Próximo: {nextStageAt} {isBoon ? 'PH' : 'PA'} ({isBoon ? nextStageName.replace(/Digestão/g, 'Heresia') : nextStageName})
          </span>
        )}
      </div>

      {/* Efeitos mecânicos */}
      <div className="border-t border-white/10 pt-3">
        <h4 className="text-[0.85rem] uppercase tracking-[0.5px] opacity-50 mb-2">Efeitos no Teste de Avanço:</h4>
        <ul className="list-none p-0 m-0 space-y-1">
          {modifiers.dicePenalty !== 0 && (
            <li className="text-[0.95rem] pl-[18px] relative text-[#ff6b6b] before:content-['•'] before:absolute before:left-1">
              {modifiers.dicePenalty} Dado{Math.abs(modifiers.dicePenalty) > 1 ? 's' : ''} na Parada Base
            </li>
          )}
          {modifiers.dtBonus !== 0 && (
            <li className="text-[0.95rem] pl-[18px] relative text-[#ff6b6b] before:content-['•'] before:absolute before:left-1">
              +{modifiers.dtBonus} na Dificuldade Final (DT)
            </li>
          )}
          {modifiers.autoBonusSuccesses > 0 && (
            <li className="text-[0.95rem] pl-[18px] relative text-[#51cf66] before:content-['•'] before:absolute before:left-1">
              +{modifiers.autoBonusSuccesses} Sucessos Automáticos (Bônus de Ascensão)
            </li>
          )}
          {modifiers.lockLuckAndWill && (
            <li className="text-[0.95rem] pl-[18px] relative text-[#fcc419] before:content-['•'] before:absolute before:left-1">
              Proibido usar Pontos de Sorte ou Vontade para rerrolar
            </li>
          )}
          {modifiers.dicePenalty === 0 && modifiers.dtBonus === 0 && modifiers.autoBonusSuccesses === 0 && !modifiers.lockLuckAndWill && (
            <li className="text-[0.95rem] pl-[18px] relative opacity-50 italic before:content-['•'] before:absolute before:left-1">Sem penalidades ou bônus ativos.</li>
          )}
        </ul>
      </div>
    </div>
  );
};
