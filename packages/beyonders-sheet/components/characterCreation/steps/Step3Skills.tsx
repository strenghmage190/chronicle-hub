import { Rating } from '../Rating';
import React from 'react';
import type {
    CompanionType,
    InvestigativeSpecializations,
    SkillScores
} from '../../../wizard/creationTypes';

interface Step3SkillsProps {
    companionType: CompanionType;
    skillPriorities: { category: 'geral' | 'social' | 'investigative'; priority: 'primary' | 'secondary' | 'tertiary' | null; points: number; label: string }[];
    setSkillPriority: (category: 'geral' | 'social' | 'investigative', level: 'primary' | 'secondary' | 'tertiary') => void;
    skills: SkillScores;
    setInvestigativeSpecializations: (
        value: InvestigativeSpecializations | ((prev: InvestigativeSpecializations) => InvestigativeSpecializations)
    ) => void;
    adjustSkill: (skill: string, delta: number) => void;
    hasOficios: boolean;
    oficiosSpecializationValue: string;
    fisicasSkills: string[];
    sociaisSkills: string[];
    investigativeSkills: string[];
    skillConfig: { primary: number; secondary: number; max: number; maxOccultism: number };
}

export const Step3Skills: React.FC<Step3SkillsProps> = ({
    companionType,
    skillPriorities,
    setSkillPriority,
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

    const [tab, setTab] = React.useState(0);
    const groups = [fisicasSkills, sociaisSkills, investigativeSkills];
    const used = groups.map(group => group.reduce((sum, skill) => sum + (skills[skill] || 0), 0));
    return <section className="space-y-4">
        <h2 className="font-display text-2xl text-[#dfbf85]">Habilidades</h2>
        <p className="text-sm text-slate-300">{isAnimal ? 'Distribua 5 pontos entre físicas e sociais e 3 em investigativas.' : 'Distribua as prioridades de 13, 9 e 5 pontos. Toque na última bolinha preenchida para recuar.'}</p>
        <details className="text-sm text-slate-300"><summary className="cursor-pointer text-amber-200">Pistas e reservas investigativas</summary>
            A pista essencial é automática quando a perícia é relevante. Gaste 1 ponto da reserva e faça o teste para aprofundar a investigação.
        </details>
        <div className="flex flex-wrap gap-2 md:hidden">{skillPriorities.map((p,i) =>
            <button key={p.category} aria-pressed={tab === i} onClick={() => setTab(i)} className="rounded-full border px-3 py-2 aria-pressed:text-amber-300">{p.label}</button>)}</div>
        <div className="grid gap-2 md:grid-cols-3">{skillPriorities.map((p, i) => {
            const remaining = isAnimal ? (i === 2 ? 3 - used[2] : 5 - used[0] - used[1]) : p.points - used[i];
            return <section key={p.category} className={(tab === i ? 'block' : 'hidden') + ' min-w-0 space-y-3 rounded-xl border border-amber-200/20 bg-[#111422] p-3 md:block'}>
                <h3 className="font-display text-lg">{p.label}</h3>
                {!isAnimal && <select aria-label={'Prioridade · ' + p.label} value={p.priority ?? ''} className="w-full rounded border border-slate-600 bg-[#080a12] p-2 text-sm"
                    onChange={e => setSkillPriority(p.category, e.target.value as NonNullable<typeof p.priority>)}>
                    <option value="" disabled>Prioridade</option><option value="primary">Primária (13)</option><option value="secondary">Secundária (9)</option><option value="tertiary">Terciária (5)</option>
                </select>}
                <p className="text-xs text-amber-200">{remaining} pontos restantes</p>
                {groups[i].map(skill => <div key={skill} className="flex flex-wrap items-center justify-between gap-x-2 border-t border-white/10 pt-1 text-sm">
                    {skill}<Rating name={skill} value={skills[skill] || 0} max={skill === 'Ocultismo' ? skillConfig.maxOccultism : skillConfig.max} available={remaining} onChange={next => adjustSkill(skill, next - (skills[skill] || 0))} />
                </div>)}
            </section>;
        })}</div>
        {hasOficios && <label className="block">Especialização de Ofícios
            <input required className="input-dark mt-2 w-full rounded-lg border border-slate-500 p-3" value={oficiosSpecializationValue} onChange={e => setInvestigativeSpecializations(prev => ({ ...prev, Ofícios: e.target.value }))} />
        </label>}
    </section>;
};
