import React, { useEffect, useState } from 'react';

// Arcanos Maiores do Tarô para loading
const TAROT_CARDS = [
  { number: '0', name: 'O Louco', nameEn: 'The Fool' },
  { number: 'I', name: 'O Mago', nameEn: 'The Magician' },
  { number: 'II', name: 'A Sacerdotisa', nameEn: 'The High Priestess' },
  { number: 'III', name: 'A Imperatriz', nameEn: 'The Empress' },
  { number: 'IV', name: 'O Imperador', nameEn: 'The Emperor' },
  { number: 'V', name: 'O Hierofante', nameEn: 'The Hierophant' },
  { number: 'VI', name: 'Os Amantes', nameEn: 'The Lovers' },
  { number: 'VII', name: 'O Carro', nameEn: 'The Chariot' },
  { number: 'VIII', name: 'A Força', nameEn: 'Strength' },
  { number: 'IX', name: 'O Eremita', nameEn: 'The Hermit' },
  { number: 'X', name: 'A Roda da Fortuna', nameEn: 'Wheel of Fortune' },
  { number: 'XI', name: 'A Justiça', nameEn: 'Justice' },
  { number: 'XII', name: 'O Enforcado', nameEn: 'The Hanged Man' },
  { number: 'XIII', name: 'A Morte', nameEn: 'Death' },
  { number: 'XIV', name: 'A Temperança', nameEn: 'Temperance' },
  { number: 'XV', name: 'O Diabo', nameEn: 'The Devil' },
  { number: 'XVI', name: 'A Torre', nameEn: 'The Tower' },
  { number: 'XVII', name: 'A Estrela', nameEn: 'The Star' },
  { number: 'XVIII', name: 'A Lua', nameEn: 'The Moon' },
  { number: 'XIX', name: 'O Sol', nameEn: 'The Sun' },
  { number: 'XX', name: 'O Julgamento', nameEn: 'Judgement' },
  { number: 'XXI', name: 'O Mundo', nameEn: 'The World' },
];

interface ImmersionEffectsProps {
  corruptionStage?: number;
  isLoading?: boolean;
}

export const ImmersionEffects: React.FC<ImmersionEffectsProps> = ({
  corruptionStage = 0,
  isLoading = false
}) => {
  const [currentCard, setCurrentCard] = useState(TAROT_CARDS[0]);
  const [isFlipped, setIsFlipped] = useState(false);

  // Aplicar atributo + classes de corrupção no body
  useEffect(() => {
    const sheet = document.querySelector(".beyonders-sheet");
    if (!sheet) return;
    const prev = sheet.getAttribute('data-corruption');
    const prevStage = prev ? parseInt(prev, 10) : -1;

    // Remover classes antigas
    sheet.classList.remove(
      'corrupcao-0', 'corrupcao-1', 'corrupcao-2', 'corrupcao-3', 'corrupcao-4',
      'corrupcao-baixa', 'corrupcao-media', 'corrupcao-alta', 'corrupcao-critica',
      'corrupcao-transitioning'
    );

    // Animação de transição ao subir de estágio
    if (prevStage >= 0 && corruptionStage > prevStage) {
      sheet.classList.add('corrupcao-transitioning');
      setTimeout(() => sheet.classList.remove('corrupcao-transitioning'), 1200);
    }

    // Atributo data-corruption para os seletores CSS [data-corruption="N"]
    sheet.setAttribute('data-corruption', String(corruptionStage));

    // Classe numérica
    sheet.classList.add(`corrupcao-${corruptionStage}`);

    // Classe semântica (retrocompatibilidade)
    if (corruptionStage === 0) {
      sheet.classList.add('corrupcao-baixa');
    } else if (corruptionStage === 1) {
      sheet.classList.add('corrupcao-baixa');
    } else if (corruptionStage === 2) {
      sheet.classList.add('corrupcao-media');
    } else if (corruptionStage === 3) {
      sheet.classList.add('corrupcao-alta');
    } else {
      sheet.classList.add('corrupcao-critica');
    }

    return () => {
      sheet.removeAttribute('data-corruption');
      sheet.classList.remove(
        `corrupcao-${corruptionStage}`,
        'corrupcao-baixa', 'corrupcao-media', 'corrupcao-alta', 'corrupcao-critica',
        'corrupcao-transitioning'
      );
    };
  }, [corruptionStage]);

  // Gerenciar animação da carta de tarô
  useEffect(() => {
    if (isLoading) {
      // Escolher carta aleatória
      const randomCard = TAROT_CARDS[Math.floor(Math.random() * TAROT_CARDS.length)];
      setCurrentCard(randomCard);
      setIsFlipped(false);

      // Virar a carta após 300ms
      const flipTimer = setTimeout(() => {
        setIsFlipped(true);
      }, 300);

      return () => clearTimeout(flipTimer);
    } else {
      setIsFlipped(false);
    }
  }, [isLoading]);

  return (
    <div className="immersion-effects-container">
      {/* Névoa de fundo */}
      <div className="nevoa-container" aria-hidden="true" />

      {/* Loading com carta de tarô */}
      {isLoading && (
        <div className="tarot-loading active">
          <div className={`tarot-card ${isFlipped ? 'flipped' : ''}`}>
            {/* Verso da carta */}
            <div className="tarot-card-back">
              <div className="tarot-card-pattern">✦</div>
            </div>

            {/* Frente da carta */}
            <div className="tarot-card-front">
              <div className="tarot-card-content">
                <div className="tarot-card-number">{currentCard.number}</div>
                <div className="tarot-card-name">{currentCard.name}</div>
                <div className="tarot-card-name-en">{currentCard.nameEn}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Componente para o botão de toggle de modo
interface ModeToggleProps {
  isCombatMode: boolean;
  onToggle: () => void;
}

export const ModeToggle: React.FC<ModeToggleProps> = ({ isCombatMode, onToggle }) => {
  useEffect(() => {
    const sheet = document.querySelector(".beyonders-sheet");
    if (!sheet) return;
    if (isCombatMode) {
      sheet.classList.add('modo-combate');
      sheet.classList.remove('modo-roleplay');
    } else {
      sheet.classList.add('modo-roleplay');
      sheet.classList.remove('modo-combate');
    }
  }, [isCombatMode]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onToggle();
  };

  return (
    <button
      className="toggle-modo-btn"
      onClick={handleClick}
      type="button"
      title={isCombatMode ? 'Mudar para Modo Roleplay' : 'Mudar para Modo Combate'}
    >
      {isCombatMode ? 'Modo Combate' : 'Modo Roleplay'}
    </button>
  );
};

// Hook para tooltip manuscrito customizado
export const useManuscriptTooltip = () => {
  const [tooltip, setTooltip] = useState<{
    visible: boolean;
    title: string;
    description: string;
    mechanics: string;
    element: HTMLElement | null;
  }>({
    visible: false,
    title: '',
    description: '',
    mechanics: '',
    element: null,
  });

  const showTooltip = (
    event: React.MouseEvent<HTMLElement>,
    title: string,
    description: string,
    mechanics?: string
  ) => {
    const tooltipEl = document.createElement('div');
    tooltipEl.className = 'tooltip-custom';

    if (title) {
      const titleEl = document.createElement('h4');
      titleEl.textContent = title;
      tooltipEl.appendChild(titleEl);
    }

    const descEl = document.createElement('p');
    descEl.textContent = description;
    tooltipEl.appendChild(descEl);

    if (mechanics) {
      const mechEl = document.createElement('div');
      mechEl.className = 'tooltip-mechanics';
      mechEl.textContent = mechanics;
      tooltipEl.appendChild(mechEl);
    }

    sheet.appendChild(tooltipEl);

    const rect = event.currentTarget.getBoundingClientRect();
    tooltipEl.style.position = 'fixed';
    tooltipEl.style.left = `${rect.left + rect.width / 2 - tooltipEl.offsetWidth / 2}px`;
    tooltipEl.style.top = `${rect.top - tooltipEl.offsetHeight - 12}px`;
    tooltipEl.style.zIndex = '10000';

    setTooltip({
      visible: true,
      title,
      description,
      mechanics: mechanics || '',
      element: tooltipEl,
    });
  };

  const hideTooltip = () => {
    if (tooltip.element) {
      tooltip.element.remove();
    }
    setTooltip({
      visible: false,
      title: '',
      description: '',
      mechanics: '',
      element: null,
    });
  };

  return { tooltip, showTooltip, hideTooltip };
};

// Hook antigo para compatibilidade
export const useCustomTooltip = () => {
  const showTooltip = (
    event: React.MouseEvent<HTMLElement>,
    title: string,
    text: string
  ) => {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip-custom';

    if (title) {
      const titleEl = document.createElement('h4');
      titleEl.textContent = title;
      tooltip.appendChild(titleEl);
    }

    const textEl = document.createElement('p');
    textEl.textContent = text;
    tooltip.appendChild(textEl);

    sheet.appendChild(tooltip);

    const rect = event.currentTarget.getBoundingClientRect();
    tooltip.style.position = 'fixed';
    tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 12}px`;
    tooltip.style.zIndex = '10000';

    return tooltip;
  };

  const hideTooltip = (tooltip: HTMLElement) => {
    tooltip.remove();
  };

  return { showTooltip, hideTooltip };
};

export default ImmersionEffects;
