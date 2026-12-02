import React, { useState } from 'react';
import { parseAbilityMechanics, ParsedAbilityMechanics } from '../../utils/abilityMechanicsParser';
import { GlossaryModal, renderGlossaryIcon } from './GlossaryModal';
import { GlossaryItem } from '../../data/glossaryData';
import { BookOpen, Dices } from 'lucide-react';
import './glossary.css';

interface GlossaryInfoButtonProps {
  description?: string;
  tipoDano?: string;
  dadoDano?: string;
  condicao?: string;
  showBadges?: boolean;
  className?: string;
}

export const GlossaryInfoButton: React.FC<GlossaryInfoButtonProps> = ({
  description = '',
  tipoDano,
  dadoDano,
  condicao,
  showBadges = true,
  className = '',
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetItem, setTargetItem] = useState<GlossaryItem | string | undefined>();

  const mechanics: ParsedAbilityMechanics = parseAbilityMechanics(description, {
    tipoDano,
    dadoDano,
    condicao,
  });

  const handleOpenModal = (e: React.SyntheticEvent, item?: GlossaryItem | string) => {
    e.preventDefault();
    e.stopPropagation();
    const itemToOpen = item || mechanics.matchedDamageInfo || mechanics.matchedConditionInfo || description;
    setTargetItem(itemToOpen);
    setIsModalOpen(true);
  };

  return (
    <div
      className={`glossary-info-wrapper ${className}`}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Badges de Combate */}
      {showBadges && (
        <div className="glossary-badges-row">
          {mechanics.dadoDano && (
            <span className="combat-badge badge-dice" title="Dado de Dano da Habilidade">
              <Dices size={12} /> {mechanics.dadoDano}
            </span>
          )}

          {mechanics.matchedDamageInfos && mechanics.matchedDamageInfos.length > 0 ? (
            mechanics.matchedDamageInfos.map((dmgInfo) => {
              const cleanTitle = dmgInfo.name.replace(/\s*\(.*?\)/g, '').trim();
              return (
                <span
                  key={dmgInfo.id}
                  className="combat-badge badge-damage"
                  style={{
                    backgroundColor: dmgInfo.badgeBg || 'rgba(230, 57, 70, 0.18)',
                    borderColor: dmgInfo.badgeBorder || 'rgba(230, 57, 70, 0.5)',
                    color: dmgInfo.color || '#ff6b6b',
                  }}
                  onClick={(e) => handleOpenModal(e, dmgInfo)}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  title={`Clique para ver as regras de ${dmgInfo.name}`}
                >
                  {renderGlossaryIcon(dmgInfo.iconType, 12)} {cleanTitle}
                </span>
              );
            })
          ) : mechanics.tipoDano ? (
            <span
              className="combat-badge badge-damage"
              style={{
                backgroundColor: mechanics.matchedDamageInfo?.badgeBg || 'rgba(230, 57, 70, 0.18)',
                borderColor: mechanics.matchedDamageInfo?.badgeBorder || 'rgba(230, 57, 70, 0.5)',
                color: mechanics.matchedDamageInfo?.color || '#ff6b6b',
              }}
              onClick={(e) => handleOpenModal(e, mechanics.matchedDamageInfo || mechanics.tipoDano)}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              title="Clique para ver o efeito mecânico do Tipo de Dano"
            >
              {renderGlossaryIcon(mechanics.matchedDamageInfo?.iconType, 12)} {mechanics.tipoDano}
            </span>
          ) : null}

          {mechanics.matchedConditionInfos && mechanics.matchedConditionInfos.length > 0 ? (
            mechanics.matchedConditionInfos.map((condInfo) => {
              const cleanTitle = condInfo.name.replace(/\s*\(.*?\)/g, '').trim();
              return (
                <span
                  key={condInfo.id}
                  className="combat-badge badge-condition"
                  style={{
                    backgroundColor: condInfo.badgeBg || 'rgba(247, 127, 0, 0.18)',
                    borderColor: condInfo.badgeBorder || 'rgba(247, 127, 0, 0.5)',
                    color: condInfo.color || '#f77f00',
                  }}
                  onClick={(e) => handleOpenModal(e, condInfo)}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  title={`Clique para ver as regras de ${condInfo.name}`}
                >
                  {renderGlossaryIcon(condInfo.iconType, 12)} {cleanTitle}
                </span>
              );
            })
          ) : mechanics.condicao ? (
            <span
              className="combat-badge badge-condition"
              style={{
                backgroundColor: mechanics.matchedConditionInfo?.badgeBg || 'rgba(247, 127, 0, 0.18)',
                borderColor: mechanics.matchedConditionInfo?.badgeBorder || 'rgba(247, 127, 0, 0.5)',
                color: mechanics.matchedConditionInfo?.color || '#f77f00',
              }}
              onClick={(e) => handleOpenModal(e, mechanics.matchedConditionInfo || mechanics.condicao)}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              title="Clique para ver as regras da Condição aplicada"
            >
              {renderGlossaryIcon(mechanics.matchedConditionInfo?.iconType, 12)} {mechanics.condicao}
            </span>
          ) : null}
        </div>
      )}

      {/* Botão de Dicionário/Glossário Instantâneo */}
      <button
        type="button"
        className="glossary-info-btn"
        onClick={(e) => handleOpenModal(e)}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        title="Abrir glossário de regras de dano e condição"
        aria-label="Abrir glossário de dano e condição"
      >
        <BookOpen size={12} /> Regras
      </button>

      {/* Modal Interativo Portal */}
      <GlossaryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialItem={targetItem}
      />
    </div>
  );
};
