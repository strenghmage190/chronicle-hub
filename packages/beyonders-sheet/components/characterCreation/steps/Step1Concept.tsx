import React from 'react';
import type { CompanionMold, CompanionOrigin, CompanionType } from '../../../wizard/creationTypes';

interface Step1ConceptProps {
    characterName: string;
    setCharacterName: (value: string) => void;
    characterConcept: string;
    setCharacterConcept: (value: string) => void;
    companionType: CompanionType;
    setCompanionType: (value: CompanionType) => void;
    humanStartMode: 'mundano' | 'beyonder';
    setHumanStartMode: (value: 'mundano' | 'beyonder') => void;
    companionOrigin: CompanionOrigin;
    setCompanionOrigin: (value: CompanionOrigin) => void;
    companionMold: CompanionMold;
    setCompanionMold: (value: CompanionMold) => void;
    companionPathway: string;
    setCompanionPathway: (value: string) => void;
    pathways: string[];
    pathwayDisplayNames: Record<string, string>;
}

export const Step1Concept: React.FC<Step1ConceptProps> = ({
    characterName,
    setCharacterName,
    characterConcept,
    setCharacterConcept,
    companionType,
    setCompanionType,
    humanStartMode,
    setHumanStartMode,
    companionOrigin,
    setCompanionOrigin,
    companionMold,
    setCompanionMold,
    companionPathway,
    setCompanionPathway,
    pathways,
    pathwayDisplayNames
}) => {
    return (
        <div className="wizard-step-content concept-step">
            <h2 className="step-title">Conceito e Identidade</h2>
            <p className="step-description">
                Defina o conceito básico do seu personagem. Quem ele é? Qual sua história?
            </p>

            <div className="cc-step1-identity-block">
                <div className="form-group">
                    <label htmlFor="character-name">Nome do Personagem</label>
                    <input
                        id="character-name"
                        type="text"
                        className="form-input cc-step1-name-input"
                        placeholder="Digite o nome do personagem"
                        value={characterName}
                        onChange={(e) => setCharacterName(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="character-concept">Conceito de Personagem</label>
                    <textarea
                        id="character-concept"
                        className="form-textarea cc-step1-concept-input"
                        placeholder="Uma breve descrição da identidade e foco do personagem (ex: 'Detetive particular obcecado por mistérios ocultos', 'Médico que busca a imortalidade')"
                        value={characterConcept}
                        onChange={(e) => setCharacterConcept(e.target.value)}
                        rows={4}
                    />
                </div>
            </div>

            <div className="form-group cc-step1-type-group">
                <h3 className="cc-step1-type-title">
                    Escolha o Tipo de Personagem
                </h3>

                <div className="cc-type-grid">
                    <div
                        onClick={() => setCompanionType('humano')}
                        className={`cc-type-card cc-type-card-human ${companionType === 'humano' ? 'is-selected' : ''}`}
                    >
                        <div className="cc-type-card-header">
                            <div className={`cc-type-card-icon ${companionType !== 'humano' ? 'is-muted' : ''}`}>
                                👤
                            </div>
                            <h4 className={`cc-type-card-title ${companionType === 'humano' ? 'is-selected' : ''}`}>
                                Agente Humano
                            </h4>
                        </div>
                        <p className="cc-type-card-description">
                            Um ser humano que consumiu uma poção Beyonder e ganhou poderes sobrenaturais. Capaz de interagir socialmente e manipular objetos com destreza.
                        </p>
                        {companionType === 'humano' && (
                            <div className="cc-type-card-badge cc-type-card-badge-human">
                                <span className="cc-type-card-badge-text cc-type-card-badge-text-human">
                                    ✓ Selecionado
                                </span>
                            </div>
                        )}
                    </div>

                    <div
                        onClick={() => setCompanionType('animal')}
                        className={`cc-type-card cc-type-card-animal ${companionType === 'animal' ? 'is-selected' : ''}`}
                    >
                        <div className="cc-type-card-header">
                            <div className={`cc-type-card-icon ${companionType !== 'animal' ? 'is-muted' : ''}`}>
                                🐺
                            </div>
                            <h4 className={`cc-type-card-title ${companionType === 'animal' ? 'is-selected-animal' : ''}`}>
                                Companheiro Beyonder
                            </h4>
                        </div>
                        <p className="cc-type-card-description">
                            Um animal senciente que ascendeu através de uma poção Beyonder. Possui instintos aguçados, habilidades bestiais naturais e conexão com o mundo selvagem.
                        </p>
                        {companionType === 'animal' && (
                            <div className="cc-type-card-badge cc-type-card-badge-animal">
                                <span className="cc-type-card-badge-text cc-type-card-badge-text-animal">
                                    ✓ Selecionado
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {companionType === 'humano' && (
                    <div className="cc-step1-human-start-box">
                        <h4 className="cc-step1-human-start-title">Inicio do Humano</h4>
                        <div className="cc-human-start-actions">
                            <button
                                type="button"
                                onClick={() => setHumanStartMode('mundano')}
                                className={`cc-human-start-btn cc-human-start-btn-mundano ${humanStartMode === 'mundano' ? 'is-selected' : ''}`}
                            >
                                Comecar Mundano
                            </button>
                            <button
                                type="button"
                                onClick={() => setHumanStartMode('beyonder')}
                                className={`cc-human-start-btn cc-human-start-btn-beyonder ${humanStartMode === 'beyonder' ? 'is-selected' : ''}`}
                            >
                                Comecar ja Beyonder
                            </button>
                        </div>
                        <p className="cc-step1-human-start-description">
                            Mundano: cria base humana e desperta depois na ficha. Beyonder: segue criacao completa com caminho agora.
                        </p>
                    </div>
                )}

                {companionType === 'animal' && (
                    <div className="cc-step1-animal-box">
                        <div className="cc-step1-animal-header">
                            <span className="cc-step1-animal-icon">🐾</span>
                            <div>
                                <h4 className="cc-step1-animal-title">
                                    Configuração do Companheiro Beyonder
                                </h4>
                                <p className="cc-step1-animal-subtitle">
                                    Configure a origem, molde biológico e caminho sobrenatural do seu companheiro
                                </p>
                            </div>
                        </div>

                        <div className="cc-step1-animal-grid">
                            <div>
                                <label className="cc-step1-animal-label">
                                    🌟 Origem do Poder
                                </label>
                                <select
                                    value={companionOrigin}
                                    onChange={e => setCompanionOrigin(e.target.value as CompanionOrigin)}
                                    className="cc-step1-animal-select"
                                >
                                    <option value="Despertado">⚗️ Despertado (Pela Poção)</option>
                                    <option value="Herdeiro">👑 Herdeiro (Nascido Beyonder)</option>
                                    <option value="Antigo">📜 Antigo (Linhagem Adormecida)</option>
                                </select>
                                <p className="cc-step1-animal-note">
                                    {companionOrigin === 'Despertado' && 'Vínculo Sensorial tem dificuldade -1'}
                                    {companionOrigin === 'Herdeiro' && 'Reserva máxima de PE +5 pontos'}
                                    {companionOrigin === 'Antigo' && 'Pergunta mística 1x por história'}
                                </p>
                            </div>
                            <div>
                                <label className="cc-step1-animal-label">
                                    💪 Molde Biológico
                                </label>
                                <select
                                    value={companionMold}
                                    onChange={e => setCompanionMold(e.target.value as CompanionMold)}
                                    className="cc-step1-animal-select"
                                >
                                    <option value="Predador Ápice">🐻 Predador Ápice (Força Bruta)</option>
                                    <option value="Predador Astuto">🐆 Predador Astuto (Agilidade Letal)</option>
                                    <option value="Sobrevivente Adaptável">🦅 Sobrevivente Adaptável (Resiliência)</option>
                                </select>
                                <div className="cc-step1-animal-note">
                                    {companionMold === 'Predador Ápice' && (
                                        <div>
                                            <p className="cc-step1-animal-bonus">Bônus: +1 Força, +1 Vigor</p>
                                            <p className="cc-step1-animal-aptitude">⚔️ Aptidão Inata: Ataques de Briga aumentam a Dificuldade de cura em +1</p>
                                            <p className="cc-step1-animal-weakness">⚠️ Fraqueza: Visão de Túnel (-1 dado em Prontidão vs emboscadas)</p>
                                        </div>
                                    )}
                                    {companionMold === 'Predador Astuto' && (
                                        <div>
                                            <p className="cc-step1-animal-bonus">Bônus: +1 Destreza, +1 Percepção</p>
                                            <p className="cc-step1-animal-aptitude">🎭 Aptidão Inata: Primeiro sucesso em Furtividade conta como dois</p>
                                            <p className="cc-step1-animal-weakness">⚠️ Fraqueza: Constituição Frágil (-1 Vigor ao calcular HP)</p>
                                        </div>
                                    )}
                                    {companionMold === 'Sobrevivente Adaptável' && (
                                        <div>
                                            <p className="cc-step1-animal-bonus">Bônus: +1 Raciocínio, +1 Autocontrole</p>
                                            <p className="cc-step1-animal-aptitude">🔮 Aptidão Inata: 1x/sessão, pressentir perigo (aviso do Narrador)</p>
                                            <p className="cc-step1-animal-weakness">⚠️ Fraqueza: Aversão ao Confronto (-1 dado em ataques no 1º turno quando em menor número)</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="cc-step1-animal-label">
                                ✨ Caminho do Companheiro
                            </label>
                            <div className="cc-step1-animal-pathway-grid">
                                {pathways.map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setCompanionPathway(p)}
                                        className={`cc-step1-animal-pathway-btn ${companionPathway === p ? 'is-selected' : ''}`}
                                    >
                                        <div className={`cc-step1-animal-pathway-name ${companionPathway === p ? 'is-selected' : ''}`}>
                                            {pathwayDisplayNames[p]}
                                        </div>
                                    </button>
                                ))}
                            </div>
                            {companionPathway && (
                                <div className="cc-step1-animal-selected-pathway">
                                    <span className="cc-step1-animal-selected-pathway-text">
                                        ✓ Caminho selecionado: {pathwayDisplayNames[companionPathway]}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
