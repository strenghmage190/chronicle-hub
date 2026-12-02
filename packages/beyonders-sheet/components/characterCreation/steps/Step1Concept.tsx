import { getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { PawPrint, UserRound } from "lucide-react";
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
        <div className="space-y-5">
            <h2 className="font-display text-2xl text-[#dfbf85]">Conceito e Identidade</h2>
            <p className="text-sm leading-relaxed text-slate-300">
                Que vida seu personagem levava antes de encontrar a névoa?
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                    <label htmlFor="character-name">Nome do Personagem</label>
                    <input
                        id="character-name"
                        type="text"
                        className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                        placeholder="Digite o nome do personagem"
                        value={characterName}
                        onChange={(e) => setCharacterName(e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="character-concept">Conceito de Personagem</label>
                    <textarea
                        id="character-concept"
                        className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                        placeholder="Uma breve descrição da identidade e foco do personagem (ex: 'Detetive particular obcecado por mistérios ocultos', 'Médico que busca a imortalidade')"
                        value={characterConcept}
                        onChange={(e) => setCharacterConcept(e.target.value)}
                        rows={4}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <h3>
                    Escolha o Tipo de Personagem
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                    {([
                        { type: 'humano', name: 'Agente Humano', Icon: UserRound, description: 'Comece como mundano ou escolha uma poção para despertar.' },
                        { type: 'animal', name: 'Companheiro Beyonder', Icon: PawPrint, description: 'Defina a origem, o molde e o caminho de um animal senciente.' },
                    ] as const).map(({ type, name, Icon, description }) =>
                        <button key={type} type="button" aria-pressed={companionType === type}
                            onClick={() => setCompanionType(type)}
                            className="flex items-start gap-3 rounded-xl border border-amber-200/20 bg-[#111422] p-4 text-left hover:border-amber-200/50 aria-pressed:border-[#d6aa5e] aria-pressed:bg-[#222032]">
                            <Icon className="mt-1 size-5 shrink-0 text-[#d6aa5e]" aria-hidden />
                            <span><strong className="block font-display text-lg text-amber-100">{name}</strong>
                                <span className="mt-1 block text-sm text-slate-300">{description}</span></span>
                        </button>)}
                </div>

                {companionType === 'humano' && (
                    <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                        <h4>Início do agente</h4>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setHumanStartMode('mundano')}
                                className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${humanStartMode === 'mundano' ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                            >
                                Começar mundano
                            </button>
                            <button
                                type="button"
                                onClick={() => setHumanStartMode('beyonder')}
                                className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${humanStartMode === 'beyonder' ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                            >
                                Começar já Beyonder
                            </button>
                        </div>
                        <p>
                            O agente mundano pode despertar depois, durante a campanha.
                        </p>
                    </div>
                )}

                {companionType === 'animal' && (
                    <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                        <div>
                            <span>🐾</span>
                            <div>
                                <h4>
                                    Configuração do Companheiro Beyonder
                                </h4>
                                <p>
                                    Configure a origem, molde biológico e caminho sobrenatural do seu companheiro
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label>
                                    🌟 Origem do Poder
                                </label>
                                <select
                                    value={companionOrigin}
                                    onChange={e => setCompanionOrigin(e.target.value as CompanionOrigin)}
                                    className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                                >
                                    <option value="Despertado">⚗️ Despertado (Pela Poção)</option>
                                    <option value="Herdeiro">👑 Herdeiro (Nascido Beyonder)</option>
                                    <option value="Antigo">📜 Antigo (Linhagem Adormecida)</option>
                                </select>
                                <p>
                                    {companionOrigin === 'Despertado' && 'Vínculo Sensorial tem dificuldade -1'}
                                    {companionOrigin === 'Herdeiro' && 'Reserva máxima de PE +5 pontos'}
                                    {companionOrigin === 'Antigo' && 'Pergunta mística 1x por história'}
                                </p>
                            </div>
                            <div>
                                <label>
                                    💪 Molde Biológico
                                </label>
                                <select
                                    value={companionMold}
                                    onChange={e => setCompanionMold(e.target.value as CompanionMold)}
                                    className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                                >
                                    <option value="Predador Ápice">🐻 Predador Ápice (Força Bruta)</option>
                                    <option value="Predador Astuto">🐆 Predador Astuto (Agilidade Letal)</option>
                                    <option value="Sobrevivente Adaptável">🦅 Sobrevivente Adaptável (Resiliência)</option>
                                </select>
                                <div>
                                    {companionMold === 'Predador Ápice' && (
                                        <div>
                                            <p>Bônus: +1 Força, +1 Vigor</p>
                                            <p>⚔️ Aptidão Inata: Ataques de Briga aumentam a Dificuldade de cura em +1</p>
                                            <p>⚠️ Fraqueza: Visão de Túnel (-1 dado em Prontidão vs emboscadas)</p>
                                        </div>
                                    )}
                                    {companionMold === 'Predador Astuto' && (
                                        <div>
                                            <p>Bônus: +1 Destreza, +1 Percepção</p>
                                            <p>🎭 Aptidão Inata: Primeiro sucesso em Furtividade conta como dois</p>
                                            <p>⚠️ Fraqueza: Constituição Frágil (-1 Vigor ao calcular HP)</p>
                                        </div>
                                    )}
                                    {companionMold === 'Sobrevivente Adaptável' && (
                                        <div>
                                            <p>Bônus: +1 Raciocínio, +1 Autocontrole</p>
                                            <p>🔮 Aptidão Inata: 1x/sessão, pressentir perigo (aviso do Narrador)</p>
                                            <p>⚠️ Fraqueza: Aversão ao Confronto (-1 dado em ataques no 1º turno quando em menor número)</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label>
                                ✨ Caminho do Companheiro
                            </label>
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                                {pathways.map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setCompanionPathway(p)}
                                        className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${companionPathway === p ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                    >
                                        {getPathwaySymbolSrc(p) && <img src={getPathwaySymbolSrc(p)!} alt="" width={48} height={48} />}
                                        <div className="text-sm">
                                            {pathwayDisplayNames[p]}
                                        </div>
                                    </button>
                                ))}
                            </div>
                            {companionPathway && (
                                <div>
                                    <span>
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
