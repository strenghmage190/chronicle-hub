import { TotemTable, type Emblem } from '../TotemTable';
import { MasteryTrack } from '../MasteryTrack';
import {
    BicepsFlexed,
    Footprints,
    HeartPulse,
    Smile,
    Drama,
    Shield,
    Eye,
    Brain,
    Lightbulb,
} from 'lucide-react';
import React from 'react';
import type {
    AttributeCategory,
    AttributeScores,
    CategoryPriority,
    CompanionType,
} from '../../../wizard/creationTypes';

interface Step2AttributesProps {
    companionType: CompanionType;
    isHumanMundaneStart: boolean;
    awakeningRemaining?: number;
    hasMundaneBase?: boolean;
    attributeConfig: {
        primary: number;
        secondary: number;
        tertiary: number;
        max: number;
    };
    attributePriorities: CategoryPriority[];
    attributes: AttributeScores;
    onOrder: (order: number[]) => void;
    adjustAttribute: (attr: keyof AttributeScores, delta: number) => void;
    getCategoryPoints: (category: AttributeCategory) => { used: number; available: number };
    getAttributeFullName: (attr: keyof AttributeScores) => string;
    attributeCategories: Record<AttributeCategory, (keyof AttributeScores)[]>;
}

export const Step2Attributes: React.FC<Step2AttributesProps> = ({
    companionType,
    isHumanMundaneStart,
    awakeningRemaining,
    hasMundaneBase,
    attributeConfig,
    attributePriorities,
    attributes,
    onOrder,
    adjustAttribute,
    getCategoryPoints,
    getAttributeFullName,
    attributeCategories,
}) => {
    const budgets = [attributeConfig.primary, attributeConfig.secondary, attributeConfig.tertiary];
    const icons = {
        forca: BicepsFlexed,
        destreza: Footprints,
        vigor: HeartPulse,
        carisma: Smile,
        manipulacao: Drama,
        autocontrole: Shield,
        percepcao: Eye,
        inteligencia: Brain,
        raciocinio: Lightbulb,
    };
    const motifs: Emblem[] = ['body', 'masks', 'ether'];
    const titles = ['O Vaso de Carne e Aço', 'O Véu das Máscaras', 'O Olho do Éter'];
    const groups = attributePriorities.map((p, i) => {
        const { used, available } = getCategoryPoints(p.category);
        return {
            emblem: motifs[i],
            label: p.label,
            title: titles[i],
            description: attributeCategories[p.category].map(getAttributeFullName).join(' · '),
            rank: budgets.indexOf(p.points),
            budget: available,
            remaining: available - used,
        };
    });
    return (
        <div className="space-y-4">
            <TotemTable groups={groups} budgets={budgets} onOrder={onOrder}>
                {(i) =>
                    attributeCategories[attributePriorities[i].category].map((attr) => {
                        const Icon = icons[attr];
                        return (
                            <MasteryTrack
                                key={attr}
                                attribute
                                icon={<Icon aria-hidden size={16} />}
                                name={getAttributeFullName(attr)}
                                value={attributes[attr]}
                                max={
                                    companionType === 'animal' && attr === 'inteligencia'
                                        ? 1
                                        : attributeConfig.max
                                }
                                remaining={attributePriorities[i].points > 0 ? Math.max(0, groups[i].remaining) + Math.max(0, awakeningRemaining ?? 0) : 0}
                                onChange={(next) => adjustAttribute(attr, next - attributes[attr])}
                            />
                        );
                    })
                }
            </TotemTable>
            {awakeningRemaining !== undefined && <p className="text-sm text-amber-200">
                Pontos livres do Despertar restantes {awakeningRemaining}/4. A distribuição 4/3/2 deve caber no limite mundano de 3.
                {!hasMundaneBase && ' Complete a base mundana de cada categoria.'}
            </p>}
            <p className="text-sm text-slate-300">
                {isHumanMundaneStart
                    ? 'A Espiritualidade começa em 0 na fase mundana.'
                    : companionType === 'animal'
                      ? 'A Espiritualidade segue as regras do caminho do companheiro.'
                      : 'A Espiritualidade começa em 1 para o agente Beyonder.'}
                {companionType === 'animal' &&
                    ' A Inteligência do companheiro começa em 1 e permanece nesse nível durante a criação.'}
            </p>
        </div>
    );
};
