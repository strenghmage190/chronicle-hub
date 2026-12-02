import { getPathwayTarotCard, getPathwaySymbol as symbolFor } from "@/lib/systems/beyondersAssets";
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
    const current = companionType === 'animal' ? companionPathway : selectedPathway;
    const card = getPathwayTarotCard(current);
    const powers = pathwaysData[current]?.poderesInatos ?? [];
    const preview = card && <section key={card.id} className="flex flex-wrap items-start gap-5 rounded-xl border border-amber-200/25 bg-[#111422] p-4" aria-live="polite">
                <img className="w-24 self-start rounded-lg" src={card.src} alt={card.name} />
                <div className="min-w-0 flex-1 basis-48 space-y-2 text-sm text-slate-300">
                    <img className="h-20 w-20 object-contain" src={getPathwaySymbol(current)!} alt="" />
                    <h3>{card.name} · Sequência 9</h3>
                    <p>{pathwayDescriptions[current]?.shortDescription}</p>
                    {powers.filter((power: { seq: string }) => String(power.seq) === "9").map((power: { nome: string; bonus?: string; desc?: string; burden?: string }) =>
                        <p key={power.nome}><strong>{power.nome}</strong> · {power.desc} {power.bonus} {power.burden}</p>)}
                    <p>Risco de Perda de Controle · Avançar antes de digerir a poção aumenta o risco. Acompanhe a digestão na ficha antes da próxima Sequência.</p>
                </div>
            </section>;
    return (
        <div className="space-y-4">
            {companionType === 'animal' ? (
                <div>
                    <h2 className="font-display text-2xl text-[#dfbf85]">Caminho e Partículas do Companheiro</h2>
                    <p className="text-sm leading-relaxed text-slate-300">
                        Seu <strong>Caminho Beyonder</strong> já foi selecionado: <span>{pathwayDisplayNames[companionPathway] || companionPathway || 'Nenhum'}</span>
                    </p>
                    <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                        <h3>✨ Benefícios do Caminho</h3>
                        <div>
                            <p>
                                🔮 Partícula de Domínio (Automática)
                            </p>
                            <p>
                                Você recebe automaticamente a partícula de domínio do seu caminho.
                            </p>
                        </div>

                    </div>

                    {preview}
                    <div>
                        <h3>🎯 Habilidade Inata (Sequência 9)</h3>
                        <p>
                            Escolha 1 habilidade inata da Sequência 9 do seu caminho:
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {pathwaysData[companionPathway]?.poderesInatos
                                ?.filter((ab: any) => String(ab.seq) === '9')
                                .map((ability: any) => {
                                    const isSelected = selectedInnateAbility === ability.nome;
                                    return (
                                        <button type="button" aria-pressed={isSelected}
                                            key={ability.nome}
                                            onClick={() => setSelectedInnateAbility(ability.nome)}
                                            className={`min-w-0 rounded-xl border border-amber-200/20 bg-[#111422] p-2 text-sm ${isSelected ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                        >
                                            <div className="font-semibold text-amber-100">
                                                {ability.nome}
                                            </div>
                                            <div>
                                                {ability.desc}
                                            </div>
                                            {isSelected && <div>✓</div>}
                                        </button>
                                    );
                                }) || []}
                        </div>
                    </div>

                    <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                        <h3>
                            🌟 O Caminho Primal (Evolução Futura)
                        </h3>
                        <p>
                            Conforme você avança em Sequências, sua biologia bestial se transforma de formas únicas:
                        </p>
                        <div>
                            <div>
                                <strong>Sequência 7:</strong>
                                <span>
                                    Rastrear ressonância emocional + dano natural aumenta 1 passo
                                </span>
                            </div>
                            <div>
                                <strong>Sequência 5:</strong>
                                <span>
                                    Metamorfose Parcial (2 PE, manifestar adaptação bestial por cena)
                                </span>
                            </div>
                            <div>
                                <strong>Sequência 4:</strong>
                                <span>
                                    Forma Híbrida (10 PE, forma humanoide por 1 hora, 1x/dia)
                                </span>
                            </div>
                            <div>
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
                    <h2 className="font-display text-2xl text-[#dfbf85]">Caminho e Partículas</h2>
                    <p className="text-sm leading-relaxed text-slate-300">
                        Escolha seu Caminho Beyonder. Cada caminho representa uma filosofia de poder diferente. Você receberá as Partículas inatas correspondentes ao seu Caminho.
                    </p>
                    <p className="text-sm leading-relaxed text-slate-300" >
                        Vocabulário de Domínio: as partículas de Sequência 9, 7 e 5 são fixas por Caminho e desbloqueadas automaticamente ao avançar.
                    </p>

                    <div>
                        <h3>
                            {permissions.can_create_pathways && permissions.max_pathways && permissions.max_pathways > 1
                                ? `Selecione até ${permissions.max_pathways} Caminho(s):`
                                : 'Selecione seu Caminho:'}
                        </h3>

                        <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
                            {pathways.map(pathway => {

                                const isSelected = selectedPathway === pathway || selectedSecondaryPathways.includes(pathway);

                                return (
                                    <button type="button" aria-pressed={isSelected}
                                        style={{ backgroundImage: `radial-gradient(ellipse at top, ${symbolFor(pathway)?.color ?? '#999999'}24, transparent 70%)` }}
                                        key={pathway}
                                        className={`min-w-0 rounded-xl border border-amber-200/20 bg-[#111422] p-2 text-sm ${isSelected ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                        onClick={() => {
                                            if (pathway === selectedPathway) {
                                                setSelectedPathway('');
                                            } else if (selectedSecondaryPathways.includes(pathway)) {
                                                setSelectedSecondaryPathways(prev => prev.filter(p => p !== pathway));
                                            } else {
                                                if (!selectedPathway || !permissions.can_create_pathways || (permissions.max_pathways ?? 1) <= 1) {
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
                                                <div>
                                                    <img src={symbol} alt="símbolo" className="mx-auto mb-2 size-12 object-contain" />
                                                </div>
                                            ) : null;
                                        })()}
                                        <h4 className="font-display text-sm">
                                            {pathwayDisplayNames[pathway]}
                                        </h4>

                                    </button>
                                );
                            })}
                        </div>

                        {preview && <aside>{preview}</aside>}
                        </div>
                    </div>

                </div>
            )}

        </div>
    );
};
