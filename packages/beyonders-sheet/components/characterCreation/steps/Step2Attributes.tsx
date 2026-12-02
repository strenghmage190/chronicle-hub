import React from 'react';
import type {
    AttributeCategory,
    AttributeScores,
    CategoryPriority,
    CompanionType
} from '../../../wizard/creationTypes';

interface Step2AttributesProps {
    companionType: CompanionType;
    isHumanMundaneStart: boolean;
    attributeConfig: {
        primary: number;
        secondary: number;
        tertiary: number;
        max: number;
    };
    attributePriorities: CategoryPriority[];
    attributes: AttributeScores;
    setPriority: (category: AttributeCategory, level: 'primary' | 'secondary' | 'tertiary') => void;
    adjustAttribute: (attr: keyof AttributeScores, delta: number) => void;
    getCategoryPoints: (category: AttributeCategory) => { used: number; available: number };
    getAttributeFullName: (attr: keyof AttributeScores) => string;
    attributeCategories: Record<AttributeCategory, (keyof AttributeScores)[]>;
}

export const Step2Attributes: React.FC<Step2AttributesProps> = ({
    companionType,
    isHumanMundaneStart,
    attributeConfig,
    attributePriorities,
    attributes,
    setPriority,
    adjustAttribute,
    getCategoryPoints,
    getAttributeFullName,
    attributeCategories
}) => {
    return (
        <div className="wizard-step-content ccv2-step2">
            <h2 className="ccv2-step2-title">Priorização e Distribuição de Atributos</h2>
            <p className="ccv2-step2-description">
                Priorize as três categorias de atributos (Físicos, Sociais, Mentais) para receber seus pontos adicionais.
                <br />
                <strong>Primária:</strong> {attributeConfig.primary} pontos | <strong>Secundária:</strong> {attributeConfig.secondary} pontos | <strong>Terciária:</strong> {attributeConfig.tertiary} pontos
                <br />
                {companionType === 'animal'
                    ? <>Todos os atributos começam em <strong>1</strong> (●). O limite para companheiros nesta etapa é <strong>{attributeConfig.max}</strong> ({'●'.repeat(attributeConfig.max)}).</>
                    : (isHumanMundaneStart
                        ? <>Todos os atributos mundanos começam em <strong>1</strong> (●). O limite humano nesta fase é <strong>{attributeConfig.max}</strong> ({'●'.repeat(attributeConfig.max)}).</>
                        : <>Todos os atributos começam em <strong>1</strong> (●). No inicio Beyonder, o limite inicial e <strong>{attributeConfig.max}</strong> ({'●'.repeat(attributeConfig.max)}).</>)
                }
                {companionType === 'animal' && (
                    <>
                        <br />
                        <strong className="ccv2-step2-animal-warning">⚠️ Companheiro Animal:</strong> Inteligência não pode passar de 1 na criação. O Molde Biológico aplicará bônus finais (+1/+1).
                    </>
                )}
            </p>

            <div className="ccv2-step2-priority-selection">
                <h3>Escolha as Prioridades</h3>
                <div className="ccv2-step2-priority-cards">
                    {(['fisicos', 'sociais', 'mentais'] as AttributeCategory[]).map(category => {
                        const priority = attributePriorities.find(p => p.category === category);
                        return (
                            <div key={category} className="ccv2-step2-priority-card">
                                <h4>{priority?.label}</h4>
                                <p className="ccv2-step2-category-description">
                                    {category === 'fisicos' && '(Força, Destreza, Vigor)'}
                                    {category === 'sociais' && '(Carisma, Manipulação, Autocontrole)'}
                                    {category === 'mentais' && '(Percepção, Inteligência, Raciocínio)'}
                                </p>
                                <div className="ccv2-step2-priority-buttons">
                                    <button
                                        className={`ccv2-step2-priority-btn ${priority?.points === attributeConfig.primary ? 'selected' : ''}`}
                                        onClick={() => setPriority(category, 'primary')}
                                    >
                                        Primária ({attributeConfig.primary})
                                    </button>
                                    <button
                                        className={`ccv2-step2-priority-btn ${priority?.points === attributeConfig.secondary ? 'selected' : ''}`}
                                        onClick={() => setPriority(category, 'secondary')}
                                    >
                                        Secundária ({attributeConfig.secondary})
                                    </button>
                                    <button
                                        className={`ccv2-step2-priority-btn ${priority?.points === attributeConfig.tertiary ? 'selected' : ''}`}
                                        onClick={() => setPriority(category, 'tertiary')}
                                    >
                                        Terciária ({attributeConfig.tertiary})
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {attributePriorities.every(p => p.points > 0) && (
                <div className="ccv2-step2-attribute-distribution">
                    <h3>Distribua os Pontos</h3>

                    {(['fisicos', 'sociais', 'mentais'] as AttributeCategory[]).map(category => {
                        const categoryAttrs = attributeCategories[category];
                        const { used, available } = getCategoryPoints(category);
                        const priority = attributePriorities.find(p => p.category === category);

                        return (
                            <div key={category} className="ccv2-step2-attribute-category">
                                <div className="ccv2-step2-category-header">
                                    <h4>{priority?.label}</h4>
                                    <span className="ccv2-step2-points-counter">
                                        {used} / {available} pontos usados
                                    </span>
                                </div>
                                <div className="ccv2-step2-attribute-grid">
                                    {categoryAttrs.map(attr => (
                                        <div key={attr} className="ccv2-step2-attribute-item">
                                            <label>{getAttributeFullName(attr)}</label>
                                            <div className="ccv2-step2-attribute-controls">
                                                <button
                                                    className="ccv2-step2-attr-btn"
                                                    onClick={() => adjustAttribute(attr, -1)}
                                                    disabled={attributes[attr] <= 1}
                                                >
                                                    −
                                                </button>
                                                <span className="ccv2-step2-attribute-value">
                                                    {'●'.repeat(attributes[attr])}{'○'.repeat(attributeConfig.max - attributes[attr])}
                                                </span>
                                                <button
                                                    className="ccv2-step2-attr-btn"
                                                    onClick={() => adjustAttribute(attr, 1)}
                                                    disabled={attributes[attr] >= attributeConfig.max || used >= available}
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    <div className="ccv2-step2-attribute-special">
                        <p>
                            <strong>Atributo Especial:</strong>{' '}
                            {companionType === 'animal'
                                ? <>Companheiros usam o fluxo Beyonder normal de Espiritualidade.</>
                                : (isHumanMundaneStart
                                    ? <>Espiritualidade começa em <strong>0</strong> na fase Mundana.</>
                                    : <>Espiritualidade comeca em <strong>1</strong> no inicio Beyonder.</>)
                            }
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
