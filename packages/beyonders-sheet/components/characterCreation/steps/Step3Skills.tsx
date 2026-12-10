import { TotemTable, type Emblem } from '../TotemTable';
import { MasteryTrack } from '../MasteryTrack';
import React from 'react';
import type { CompanionType, InvestigativeSpecializations, SkillScores } from '../../../wizard/creationTypes';

interface Step3SkillsProps {
    companionType: CompanionType;
    skillPriorities: {
        category: 'geral' | 'social' | 'investigative';
        priority: 'primary' | 'secondary' | 'tertiary' | null;
        points: number;
        label: string;
    }[];
    onOrder: (order: number[]) => void;
    skills: SkillScores;
    setInvestigativeSpecializations: (
        value:
            | InvestigativeSpecializations
            | ((prev: InvestigativeSpecializations) => InvestigativeSpecializations),
    ) => void;
    adjustSkill: (skill: string, delta: number) => void;
    hasOficios: boolean;
    oficiosSpecializationValue: string;
    fisicasSkills: string[];
    sociaisSkills: string[];
    investigativeSkills: string[];
    skillConfig: { budgets: readonly number[]; max: number; maxOccultism: number };
}

export const Step3Skills: React.FC<Step3SkillsProps> = ({
    companionType,
    skillPriorities,
    onOrder,
    skills,
    setInvestigativeSpecializations,
    adjustSkill,
    hasOficios,
    oficiosSpecializationValue,
    fisicasSkills,
    sociaisSkills,
    investigativeSkills,
    skillConfig,
}) => {
    const isAnimal = companionType === 'animal';

    const lists = [fisicasSkills, sociaisSkills, investigativeSkills];
    const used = lists.map((list) => list.reduce((sum, skill) => sum + (skills[skill] || 0), 0));
    const budgets = skillConfig.budgets;
    const motifs: Emblem[] = ['steel', 'court', 'archive'];
    const titles = ['Aço, Pólvora e Sombra', 'A Dança dos Salões', 'Os Arquivos Ocultos'];
    const groups = skillPriorities.map((p, i) => {
        const budget = isAnimal ? (i === 2 ? 1 : 3) : p.points;
        const spent = isAnimal && i !== 2 ? used[0] + used[1] : used[i];
        return {
            emblem: motifs[i],
            label: p.label,
            title: titles[i],
            description: lists[i].slice(0, 3).join(' · '),
            budget,
            remaining: budget - spent,
            rank: isAnimal ? -1 : budgets.indexOf(p.points),
        };
    });
    return (
        <section className="space-y-4">
            {isAnimal && <p>Escolha duas perícias ligadas ao molde, mais uma física ou social e uma investigativa ligadas ao Caminho. Cada perícia escolhida recebe o valor do atributo associado.</p>}
            <TotemTable groups={groups} budgets={budgets} fixed={isAnimal} onOrder={onOrder}>
                {(i) =>
                    lists[i].map((skill) => (
                        <MasteryTrack
                            key={skill}
                            name={skill}
                            value={skills[skill] || 0}
                            max={isAnimal ? 1 : skill === 'Ocultismo' ? skillConfig.maxOccultism : skillConfig.max}
                            remaining={groups[i].remaining}
                            reserve={i === 2}
                            onChange={(next) => adjustSkill(skill, next - (skills[skill] || 0))}
                        />
                    ))
                }
            </TotemTable>
            <details className="text-sm text-slate-300">
                <summary className="cursor-pointer text-amber-200">Pistas e reservas investigativas</summary>A
                pista essencial é automática quando a perícia é relevante. Gaste 1 ponto da reserva e faça o
                teste para aprofundar a investigação.
            </details>
            {hasOficios && (
                <label className="block">
                    Especialização de Ofícios
                    <input
                        required
                        className="input-dark mt-2 w-full rounded-lg border border-slate-500 p-3"
                        value={oficiosSpecializationValue}
                        onChange={(e) =>
                            setInvestigativeSpecializations((prev) => ({ ...prev, Ofícios: e.target.value }))
                        }
                    />
                </label>
            )}
        </section>
    );
};
