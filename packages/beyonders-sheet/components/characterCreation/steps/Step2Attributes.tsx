import { Rating } from '../Rating';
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
        <div className="space-y-4">
            <h2 className="font-display text-2xl text-[#dfbf85]">Priorização e Distribuição de Atributos</h2>
            <p className="text-sm leading-relaxed text-slate-300">
                Priorize as três categorias de atributos (Físicos, Sociais, Mentais) para receber seus pontos adicionais.
                <br />
                <strong>Primária:</strong> {attributeConfig.primary} pontos | <strong>Secundária:</strong> {attributeConfig.secondary} pontos | <strong>Terciária:</strong> {attributeConfig.tertiary} pontos
                <br />
                {companionType === 'animal'
                    ? <>Todos os atributos começam em <strong>1</strong> (●). O limite para companheiros nesta etapa é <strong>{attributeConfig.max}</strong> ({'●'.repeat(attributeConfig.max)}).</>
                    : (isHumanMundaneStart
                        ? <>Todos os atributos mundanos começam em <strong>1</strong> (●). O limite humano nesta fase é <strong>{attributeConfig.max}</strong> ({'●'.repeat(attributeConfig.max)}).</>
                        : <>Todos os atributos começam em <strong>1</strong> (●). No início Beyonder, o limite é <strong>{attributeConfig.max}</strong> ({'●'.repeat(attributeConfig.max)}).</>)
                }
                {companionType === 'animal' && (
                    <>
                        <br />
                        <strong>⚠️ Companheiro Animal:</strong> Inteligência não pode passar de 1 na criação. O Molde Biológico aplicará bônus finais (+1/+1).
                    </>
                )}
            </p>

            <div>
                <h3>Escolha as Prioridades</h3>
                <div className="grid gap-2 md:grid-cols-3">
                    {(['fisicos', 'sociais', 'mentais'] as AttributeCategory[]).map(category => {
                        const priority = attributePriorities.find(p => p.category === category);
                        return (
                            <div key={category} className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                                <h4>{priority?.label}</h4>
                                <p>
                                    {category === 'fisicos' && '(Força, Destreza, Vigor)'}
                                    {category === 'sociais' && '(Carisma, Manipulação, Autocontrole)'}
                                    {category === 'mentais' && '(Percepção, Inteligência, Raciocínio)'}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    <button
                                        className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${priority?.points === attributeConfig.primary ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                        onClick={() => setPriority(category, 'primary')}
                                    >
                                        Primária ({attributeConfig.primary})
                                    </button>
                                    <button
                                        className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${priority?.points === attributeConfig.secondary ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                        onClick={() => setPriority(category, 'secondary')}
                                    >
                                        Secundária ({attributeConfig.secondary})
                                    </button>
                                    <button
                                        className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${priority?.points === attributeConfig.tertiary ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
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
                <div className="grid gap-2 md:grid-cols-3 [&>h3]:col-span-full">
                    <h3>Distribua os Pontos</h3>

                    {(['fisicos', 'sociais', 'mentais'] as AttributeCategory[]).map(category => {
                        const categoryAttrs = attributeCategories[category];
                        const { used, available } = getCategoryPoints(category);
                        const priority = attributePriorities.find(p => p.category === category);

                        return (
                            <div key={category} className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                                <div>
                                    <h4>{priority?.label}</h4>
                                    <span>
                                        {used} / {available} pontos usados
                                    </span>
                                </div>
                                <div>
                                    {categoryAttrs.map(attr => (
                                        <div key={attr} className="flex flex-col">
                                            <label>{getAttributeFullName(attr)}</label>
                                            <Rating name={getAttributeFullName(attr)} min={1} value={attributes[attr]} max={companionType === 'animal' && attr === 'inteligencia' ? 1 : attributeConfig.max}
                                                available={available - used} onChange={next => adjustAttribute(attr, next - attributes[attr])} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    <div className="col-span-full text-sm text-slate-300">
                        <p>
                            <strong>Atributo Especial:</strong>{' '}
                            {companionType === 'animal'
                                ? <>Companheiros usam o fluxo Beyonder normal de Espiritualidade.</>
                                : (isHumanMundaneStart
                                    ? <>Espiritualidade começa em <strong>0</strong> na fase Mundana.</>
                                    : <>Espiritualidade começa em <strong>1</strong> no início Beyonder.</>)
                            }
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
