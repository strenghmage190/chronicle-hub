import React from 'react';
import { getPathwaySymbol } from '../../../utils/pathway-images';
type CompanionType = 'humano' | 'animal';

interface Step4PathwayProps {
    companionType: CompanionType;
    companionPathway: string;
    pathwayDisplayNames: Record<string, string>;
    pathwaysData: any;
    selectedPathway: string;
    setSelectedPathway: (value: string) => void;
    selectedInnateAbility: string;
    setSelectedInnateAbility: (value: string) => void;
    pathways: string[];
    pathwayDescriptions: Record<string, any>;
    permissions: {
        can_create_pathways?: boolean;
        max_pathways?: number | null;
    };
    selectedSecondaryPathways: string[];
    setSelectedSecondaryPathways: (value: string[] | ((prev: string[]) => string[])) => void;
}

export const Step4Pathway: React.FC<Step4PathwayProps> = ({
    companionType,
    companionPathway,
    pathwayDisplayNames,
    pathwaysData,
    selectedPathway,
    setSelectedPathway,
    selectedInnateAbility,
    setSelectedInnateAbility,
    pathways,
    pathwayDescriptions,
    permissions,
    selectedSecondaryPathways,
    setSelectedSecondaryPathways,

}) => {
    return (
        <div className="wizard-step-content ccv2-step4 pathway-step">
            {companionType === 'animal' ? (
                <div>
                    <h2 className="step-title">Caminho e Partículas do Companheiro</h2>
                    <p className="step-description ccv2-step4-animal-description">
                        Seu <strong>Caminho Beyonder</strong> já foi selecionado: <span className="ccv2-step4-animal-pathway">{pathwayDisplayNames[companionPathway] || companionPathway || 'Nenhum'}</span>
                    </p>
                    <div className="ccv2-step4-animal-core">
                        <h3 className="ccv2-step4-animal-heading">✨ Benefícios do Caminho</h3>
                        <div className="ccv2-step4-animal-domain-box">
                            <p className="ccv2-step4-animal-domain-title">
                                🔮 Partícula de Domínio (Automática)
                            </p>
                            <p className="ccv2-step4-animal-domain-text">
                                Você recebe automaticamente a partícula de domínio do seu caminho.
                            </p>
                        </div>


                    </div>

                    <div className="ccv2-step4-innate-section">
                        <h3 className="ccv2-step4-animal-heading">🎯 Habilidade Inata (Sequência 9)</h3>
                        <p className="ccv2-step4-animal-text">
                            Escolha 1 habilidade inata da Sequência 9 do seu caminho:
                        </p>

                        <div className="ccv2-step4-innate-list">
                            {pathwaysData[companionPathway]?.poderesInatos
                                ?.filter((ab: any) => String(ab.seq) === '9')
                                .map((ability: any) => {
                                    const isSelected = selectedInnateAbility === ability.nome;
                                    return (
                                        <div
                                            key={ability.nome}
                                            onClick={() => setSelectedInnateAbility(ability.nome)}
                                            className={`ccv2-step4-innate-card ${isSelected ? 'is-selected' : ''}`}
                                        >
                                            <div className={`ccv2-step4-innate-name ${isSelected ? 'is-selected' : ''}`}>
                                                {ability.nome}
                                            </div>
                                            <div className="ccv2-step4-innate-desc">
                                                {ability.desc}
                                            </div>
                                            {isSelected && <div className="ccv2-step4-animal-check">✓</div>}
                                        </div>
                                    );
                                }) || []}
                        </div>
                    </div>

                    <div className="ccv2-step4-primal-box">
                        <h3 className="ccv2-step4-primal-title">
                            🌟 O Caminho Primal (Evolução Futura)
                        </h3>
                        <p className="ccv2-step4-primal-text">
                            Conforme você avança em Sequências, sua biologia bestial se transforma de formas únicas:
                        </p>
                        <div className="ccv2-step4-primal-list">
                            <div className="ccv2-step4-primal-item seq7">
                                <strong>Sequência 7:</strong>
                                <span>
                                    Rastrear ressonância emocional + dano natural aumenta 1 passo
                                </span>
                            </div>
                            <div className="ccv2-step4-primal-item seq5">
                                <strong>Sequência 5:</strong>
                                <span>
                                    Metamorfose Parcial (2 PE, manifestar adaptação bestial por cena)
                                </span>
                            </div>
                            <div className="ccv2-step4-primal-item seq4">
                                <strong>Sequência 4:</strong>
                                <span>
                                    Forma Híbrida (10 PE, forma humanoide por 1 hora, 1x/dia)
                                </span>
                            </div>
                            <div className="ccv2-step4-primal-item seq2">
                                <strong>Sequência 2:</strong>
                                <span>
                                    Passagem Instintiva (teleporte para ambientes selvagens familiares, 1x/história)
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div>
                    <h2 className="step-title">Caminho e Partículas</h2>
                    <p className="step-description">
                        Escolha seu Caminho Beyonder. Cada caminho representa uma filosofia de poder diferente. Você receberá as Partículas inatas correspondentes ao seu Caminho.
                    </p>
                    <p className="step-description" style={{ marginTop: '-0.35rem' }}>
                        Vocabulário de Domínio: as partículas de Sequência 9, 7 e 5 são fixas por Caminho e desbloqueadas automaticamente ao avançar.
                    </p>

                    <div className="pathway-selection">
                        <h3 className="ccv2-step4-human-subtitle">
                            {permissions.can_create_pathways && permissions.max_pathways && permissions.max_pathways > 1
                                ? `Selecione até ${permissions.max_pathways} Caminho(s):`
                                : 'Selecione seu Caminho:'}
                        </h3>

                        <div className="pathways-grid ccv2-step4-human-pathways-grid">
                            {pathways.map(pathway => {
                                const description = pathwayDescriptions[pathway];
                                const isSelected = selectedPathway === pathway || selectedSecondaryPathways.includes(pathway);

                                return (
                                    <div
                                        key={pathway}
                                        className={`pathway-card ccv2-step4-human-pathway-card ${isSelected ? 'selected' : ''}`}
                                        onClick={() => {
                                            if (pathway === selectedPathway) {
                                                setSelectedPathway('');
                                            } else if (selectedSecondaryPathways.includes(pathway)) {
                                                setSelectedSecondaryPathways(prev => prev.filter(p => p !== pathway));
                                            } else {
                                                if (!selectedPathway) {
                                                    setSelectedPathway(pathway);
                                                } else {
                                                    const maxSecondaries = Math.max(0, (permissions.max_pathways || 1) - 1);
                                                    if (selectedSecondaryPathways.length < maxSecondaries) {
                                                        setSelectedSecondaryPathways(prev => [...prev, pathway]);
                                                    }
                                                }
                                            }
                                        }}
                                    >
                                        {(() => {
                                            const symbol = getPathwaySymbol(pathwayDisplayNames[pathway] || pathway);
                                            return symbol ? (
                                                <div className="ccv2-step4-human-pathway-symbol-wrapper">
                                                    <img src={symbol} alt="símbolo" className="ccv2-step4-human-pathway-symbol" />
                                                </div>
                                            ) : null;
                                        })()}
                                        <h4 className={`ccv2-step4-human-pathway-name ${isSelected ? 'selected' : ''}`}>
                                            {pathwayDisplayNames[pathway]}
                                        </h4>

                                        <p className="ccv2-step4-human-pathway-description">
                                            {description?.shortDescription}
                                        </p>

                                        <div className="ccv2-step4-human-pathway-meta">
                                            <p className="ccv2-step4-human-theme-name">
                                                {description?.themeName}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>



                        {/* Domain particle display removed from creation flow */}
                    </div>



                </div>
            )}
        </div>
    );
};
