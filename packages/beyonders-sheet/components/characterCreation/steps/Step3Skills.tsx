import React from 'react';
import type {
    CompanionMold,
    CompanionType,
    InvestigativeSpecializations,
    SkillScores
} from '../../../wizard/creationTypes';

interface Step3SkillsProps {
    companionType: CompanionType;
    isHumanMundaneStart: boolean;
    companionMold: CompanionMold;
    skillPriorities: { category: 'geral' | 'social' | 'investigative'; priority: 'primary' | 'secondary' | 'tertiary' | null; points: number; label: string }[];
    setSkillPriority: (category: 'geral' | 'social' | 'investigative', level: 'primary' | 'secondary' | 'tertiary') => void;
    resetSkillsPriorities: () => void;
    skills: SkillScores;
    setSkills: (value: SkillScores) => void;
    setInvestigativeSpecializations: (
        value: InvestigativeSpecializations | ((prev: InvestigativeSpecializations) => InvestigativeSpecializations)
    ) => void;
    adjustSkill: (skill: string, delta: number) => void;
    hasOficios: boolean;
    hasRequiredOficiosSpecialization: boolean;
    oficiosSpecializationValue: string;
    fisicasSkills: string[];
    sociaisSkills: string[];
    investigativeSkills: string[];
    skillConfig: { primary: number; secondary: number; max: number; maxOccultism: number };
    animalSkillTotals?: { general: number; investigative: number };
}

export const Step3Skills: React.FC<Step3SkillsProps> = ({
    companionType,
    isHumanMundaneStart,
    companionMold,
    skillPriorities,
    setSkillPriority,
    resetSkillsPriorities,
    skills,
    setSkills,
    setInvestigativeSpecializations,
    adjustSkill,
    hasOficios,
    hasRequiredOficiosSpecialization,
    oficiosSpecializationValue,
    fisicasSkills,
    sociaisSkills,
    investigativeSkills,
    skillConfig,
    animalSkillTotals
}) => {
    const isAnimal = companionType === 'animal';

    const getCategoryPoints = (category: 'geral' | 'social' | 'investigative') => {
        const priority = skillPriorities.find(p => p.category === category);
        const allowedList =
            category === 'geral' ? fisicasSkills :
            category === 'social' ? sociaisSkills :
            investigativeSkills;

        const used = Object.keys(skills)
            .filter(s => allowedList.includes(s))
            .reduce((sum, s) => sum + (skills[s] || 0), 0);

        return {
            used,
            available: priority?.points || 0,
            priorityLabel: priority?.priority === 'primary' ? 'Primário' : priority?.priority === 'secondary' ? 'Secundário' : priority?.priority === 'tertiary' ? 'Terciário' : ''
        };
    };

    const fisicasUsed = Object.keys(skills).filter(s => fisicasSkills.includes(s)).reduce((sum, s) => sum + (skills[s] || 0), 0);
    const sociaisUsed = Object.keys(skills).filter(s => sociaisSkills.includes(s)).reduce((sum, s) => sum + (skills[s] || 0), 0);
    const investigativasUsed = Object.keys(skills).filter(s => investigativeSkills.includes(s)).reduce((sum, s) => sum + (skills[s] || 0), 0);

    return (
        <div className="wizard-step-content ccv2-step3">
            <div className="ccv2-step3-gumshoe-box">
                <h4 className="ccv2-step3-gumshoe-title">Sistema Gumshoe</h4>
                <p className="ccv2-step3-gumshoe-text">
                    A pista essencial é automática quando a habilidade investigativa é relevante.
                    Para aprofundar a cena, conectando pontos e obtendo vantagens, gaste <strong>1 ponto da reserva</strong>
                    e realize o teste.
                </p>
            </div>

            {isAnimal ? (
                <div>
                    <h2 className="step-title">Habilidades do Companheiro Beyonder</h2>
                    <p className="step-description ccv2-step3-animal-description">
                        Escolha as perícias do seu companheiro: <strong>5 pontos em Habilidades Gerais</strong> e <strong>3 pontos em Habilidades Investigativas</strong>.
                        <br />
                        <span className="ccv2-step3-animal-subnote">
                            (Sugestão: 2 perícias do Molde Biológico + 1-2 perícias relacionadas ao Caminho)
                        </span>
                    </p>
                    <div className="ccv2-step3-beast-box">
                        <h4 className="ccv2-step3-beast-title">🐾 Dons da Besta (Mecânicas Exclusivas)</h4>
                        <ul className="ccv2-step3-beast-list">
                            <li><strong>Ataques Naturais:</strong> Dano base 1d6 Letal + Força (aumenta para 1d8 com 3 pontos em Briga, 1d10 com 5)</li>
                            <li><strong>Armadura Natural:</strong> Bônus igual à metade do Vigor (arredondado para cima)</li>
                            <li><strong>Sexto Sentido:</strong> Re-rolar dados que resultem em 1 ou 2 em testes de Percepção (1x por teste)</li>
                            <li><strong>Disfarce Perfeito:</strong> Vantagem em testes de Furtividade em ambientes urbanos/selvagens</li>
                        </ul>
                        <div className="ccv2-step3-beast-limitations">
                            <p className="ccv2-step3-beast-warning">
                                ⚠️ <strong>Limitações:</strong> -2 dados em testes sociais (exceto Intimidação, que ganha +1 vs INT menor). Incapaz de usar ferramentas sem mãos preênseis.
                            </p>
                            {companionMold && (
                                <p className="ccv2-step3-beast-weakness">
                                    🔸 <strong>Fraqueza do Molde:</strong>{' '}
                                    {companionMold === 'Predador Ápice' && 'Visão de Túnel (-1 dado em Prontidão para perceber emboscadas/flancos)'}
                                    {companionMold === 'Predador Astuto' && 'Constituição Frágil (-1 Vigor ao calcular PV)'}
                                    {companionMold === 'Sobrevivente Adaptável' && 'Aversão ao Confronto (-1 dado em ataques no 1º turno quando em desvantagem numérica)'}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="skills-distribution">
                        <div className="skills-category">
                            <div className="skills-category-header">
                                <h3>Habilidades Gerais (Físicas e Sociais)</h3>
                                <span className="points-remaining">
                                    {(animalSkillTotals?.general || 5) - (fisicasUsed + sociaisUsed)} pontos restantes
                                </span>
                            </div>
                            <div className="skills-grid">
                                {[...fisicasSkills, ...sociaisSkills].map(skill => (
                                    <div key={skill} className="skill-item">
                                        <label>{skill}</label>
                                        <div className="skill-controls">
                                            <button
                                                className="skill-btn minus"
                                                onClick={() => adjustSkill(skill, -1)}
                                                disabled={!skills[skill] || skills[skill] === 0}
                                            >
                                                −
                                            </button>
                                            <span className="skill-value">{skills[skill] || 0}</span>
                                            <button
                                                className="skill-btn plus"
                                                onClick={() => adjustSkill(skill, 1)}
                                                disabled={
                                                    (skills[skill] || 0) >= skillConfig.max ||
                                                    (fisicasUsed + sociaisUsed) >= (animalSkillTotals?.general || 5)
                                                }
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="skills-category">
                            <div className="skills-category-header">
                                <h3>Habilidades Investigativas</h3>
                                <span className="points-remaining">
                                    {(animalSkillTotals?.investigative || 3) - investigativasUsed} pontos restantes
                                </span>
                            </div>
                            <div className="skills-grid">
                                {investigativeSkills.map(skill => (
                                    <div key={skill} className="skill-item">
                                        <label>{skill}</label>
                                        <div className="skill-controls">
                                            <button
                                                className="skill-btn minus"
                                                onClick={() => adjustSkill(skill, -1)}
                                                disabled={!skills[skill] || skills[skill] === 0}
                                            >
                                                −
                                            </button>
                                            <span className="skill-value">{skills[skill] || 0}</span>
                                            <button
                                                className="skill-btn plus"
                                                onClick={() => adjustSkill(skill, 1)}
                                                disabled={
                                                    (skills[skill] || 0) >= skillConfig.max ||
                                                    investigativasUsed >= (animalSkillTotals?.investigative || 3)
                                                }
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    <h2 className="step-title">Priorização e Distribuição de Perícias</h2>
                    <p className="step-description">
                        Escolha a prioridade das três categorias de habilidades de acordo com o conceito do seu personagem (um detetive intelectual, um soldado de Feysac, um vigarista de rua).
                        <br />
                        <strong>Primária:</strong> Recebe 13 pontos | <strong>Secundária:</strong> Recebe 9 pontos | <strong>Terciária:</strong> Recebe 5 pontos.
                        <br />
                        Nenhuma Habilidade pode ser elevada acima de <strong>3 pontos</strong> durante a criação do personagem.
                    </p>

                    {!skillPriorities.every(p => p.priority !== null) ? (
                        <div className="ccv2-step2-priority-selection">
                            <h3>Escolha as Prioridades</h3>
                            <div className="ccv2-step2-priority-cards">
                                {skillPriorities.map(p => {
                                    const category = p.category;
                                    return (
                                        <div key={category} className="ccv2-step2-priority-card">
                                            <h4>{p.label}</h4>
                                            <p className="ccv2-step2-category-description">
                                                {category === 'geral' && '(Acrobacia, Lutas, Armas, Atletismo, Prontidão e Sobrevivência)'}
                                                {category === 'social' && '(Diplomacia, Etiqueta, Enganação, Intimidação, Liderança, Performance, Provocação, Sedução)'}
                                                {category === 'investigative' && '(Acadêmicos, Arrombamento, Política, Ciências, Ocultismo, Psicologia, Religião, Disfarce)'}
                                            </p>
                                            <div className="ccv2-step2-priority-buttons">
                                                <button
                                                    className={`ccv2-step2-priority-btn ${p.priority === 'primary' ? 'selected' : ''}`}
                                                    onClick={() => setSkillPriority(category, 'primary')}
                                                >
                                                    Primária (13)
                                                </button>
                                                <button
                                                    className={`ccv2-step2-priority-btn ${p.priority === 'secondary' ? 'selected' : ''}`}
                                                    onClick={() => setSkillPriority(category, 'secondary')}
                                                >
                                                    Secundária (9)
                                                </button>
                                                <button
                                                    className={`ccv2-step2-priority-btn ${p.priority === 'tertiary' ? 'selected' : ''}`}
                                                    onClick={() => setSkillPriority(category, 'tertiary')}
                                                >
                                                    Terciária (5)
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <div className="skills-distribution">
                            <button
                                className="change-priority-btn"
                                onClick={() => {
                                    resetSkillsPriorities();
                                    setInvestigativeSpecializations({});
                                }}
                            >
                                ← Mudar Prioridades
                            </button>
                            <p className="step-description ccv2-step3-distribution-note">
                                Distribuição atual: <strong>{fisicasUsed} / {skillPriorities.find(p => p.category === 'geral')?.points}</strong> em Físicas, <strong>{sociaisUsed} / {skillPriorities.find(p => p.category === 'social')?.points}</strong> em Sociais e <strong>{investigativasUsed} / {skillPriorities.find(p => p.category === 'investigative')?.points}</strong> em Investigativas.
                            </p>

                            {/* CATEGORIA FÍSICAS */}
                            {(() => {
                                const { used, available, priorityLabel } = getCategoryPoints('geral');
                                return (
                                    <div className="skills-category">
                                        <div className="skills-category-header">
                                            <h3>
                                                Perícias Físicas (Gerais) — {priorityLabel}
                                            </h3>
                                            <span className="points-remaining">
                                                {used} / {available} pontos usados
                                            </span>
                                        </div>
                                        <div className="skills-grid">
                                            {fisicasSkills.map(skill => (
                                                <div key={skill} className="skill-item">
                                                    <label>{skill}</label>
                                                    <div className="skill-controls">
                                                        <button
                                                            className="skill-btn minus"
                                                            onClick={() => adjustSkill(skill, -1)}
                                                            disabled={!skills[skill] || skills[skill] === 0}
                                                        >
                                                            −
                                                        </button>
                                                        <span className="skill-value">{skills[skill] || 0}</span>
                                                        <button
                                                            className="skill-btn plus"
                                                            onClick={() => adjustSkill(skill, 1)}
                                                            disabled={
                                                                (skills[skill] || 0) >= skillConfig.max ||
                                                                used >= available
                                                            }
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* CATEGORIA SOCIAIS */}
                            {(() => {
                                const { used, available, priorityLabel } = getCategoryPoints('social');
                                return (
                                    <div className="skills-category">
                                        <div className="skills-category-header">
                                            <h3>
                                                Perícias Sociais — {priorityLabel}
                                            </h3>
                                            <span className="points-remaining">
                                                {used} / {available} pontos usados
                                            </span>
                                        </div>
                                        <div className="skills-grid">
                                            {sociaisSkills.map(skill => (
                                                <div key={skill} className="skill-item">
                                                    <label>{skill}</label>
                                                    <div className="skill-controls">
                                                        <button
                                                            className="skill-btn minus"
                                                            onClick={() => adjustSkill(skill, -1)}
                                                            disabled={!skills[skill] || skills[skill] === 0}
                                                        >
                                                            −
                                                        </button>
                                                        <span className="skill-value">{skills[skill] || 0}</span>
                                                        <button
                                                            className="skill-btn plus"
                                                            onClick={() => adjustSkill(skill, 1)}
                                                            disabled={
                                                                (skills[skill] || 0) >= skillConfig.max ||
                                                                used >= available
                                                            }
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* CATEGORIA INVESTIGATIVAS */}
                            {(() => {
                                const { used, available, priorityLabel } = getCategoryPoints('investigative');
                                return (
                                    <div className="skills-category">
                                        <div className="skills-category-header">
                                            <h3>
                                                Perícias Investigativas e Técnicas — {priorityLabel}
                                            </h3>
                                            <span className="points-remaining">
                                                {used} / {available} pontos usados
                                            </span>
                                        </div>
                                        <div className="skills-grid">
                                            {investigativeSkills.map(skill => (
                                                <div key={skill} className="skill-item">
                                                    <label>{skill}</label>
                                                    <div className="skill-controls">
                                                        <button
                                                            className="skill-btn minus"
                                                            onClick={() => adjustSkill(skill, -1)}
                                                            disabled={!skills[skill] || skills[skill] === 0}
                                                        >
                                                            −
                                                        </button>
                                                        <span className="skill-value">{skills[skill] || 0}</span>
                                                        <button
                                                            className="skill-btn plus"
                                                            onClick={() => adjustSkill(skill, 1)}
                                                            disabled={
                                                                (skills[skill] || 0) >= skillConfig.max ||
                                                                (isHumanMundaneStart && skill === 'Ocultismo' && (skills[skill] || 0) >= skillConfig.maxOccultism) ||
                                                                used >= available
                                                            }
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                </>
            )}

            {hasOficios && (
                <div className={`ccv2-step3-oficios-box ${hasRequiredOficiosSpecialization ? 'ok' : 'error'}`}>
                    <h4 className="ccv2-step3-oficios-title">Especialização de Ofícios</h4>
                    <p className="ccv2-step3-oficios-text">
                        Você colocou pontos em <strong>Ofícios</strong>. Defina a especialidade (ex.: Engenharia, Carpintaria, Falsificação, Alquimia).
                    </p>
                    <input
                        type="text"
                        value={oficiosSpecializationValue}
                        onChange={(e) => setInvestigativeSpecializations(prev => ({
                            ...prev,
                            Ofícios: e.target.value
                        }))}
                        placeholder="Digite a especialização de Ofícios"
                        className={`ccv2-step3-oficios-input ${hasRequiredOficiosSpecialization ? 'ok' : 'error'}`}
                    />
                    {!hasRequiredOficiosSpecialization && (
                        <p className="ccv2-step3-oficios-error">
                            A especialização é obrigatória para continuar.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};
