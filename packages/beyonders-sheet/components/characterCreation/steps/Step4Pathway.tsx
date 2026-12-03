import { getPathwayTarotCard, getPathwaySymbol as symbolFor } from "@/lib/systems/beyondersAssets";
import React from 'react';
import { getPathwaySymbol } from '../../../utils/pathway-images';
type CompanionType = 'humano' | 'animal';

interface Step4PathwayProps {
    companionType: CompanionType;
    pathwayDisplayNames: Record<string, string>;
    pathwaysData: any;
    selectedPathway: string;
    setSelectedPathway: (value: string) => void;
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
    pathwayDisplayNames,
    pathwaysData,
    selectedPathway,
    setSelectedPathway,
    pathways,
    pathwayDescriptions,
    permissions,
    selectedSecondaryPathways,
    setSelectedSecondaryPathways,

}) => {
    const card = getPathwayTarotCard(selectedPathway);
    const powers = pathwaysData[selectedPathway]?.poderesInatos ?? [];
    const preview = card && <section key={card.id} className="flex flex-wrap items-start gap-5 rounded-xl border border-amber-200/25 bg-[#111422] p-4" aria-live="polite">
                <img className="w-24 self-start rounded-lg" src={card.src} alt={card.name} />
                <div className="min-w-0 flex-1 basis-48 space-y-2 text-sm text-slate-300">
                    <img className="h-20 w-20 object-contain" src={getPathwaySymbol(selectedPathway)!} alt="" />
                    <h3>{card.name} · Sequência 9</h3>
                    <p>{pathwayDescriptions[selectedPathway]?.shortDescription}</p>
                    {powers.filter((power: { seq: string }) => String(power.seq).trim() === '9').map((power: { nome: string; bonus?: string; desc?: string; burden?: string }) =>
                        <div key={power.nome} className="space-y-2 border-l-2 border-amber-300/45 pl-3">
                            <p className="text-xs uppercase tracking-widest text-amber-200">Poder inato · Automático</p>
                            <h4 className="font-display text-xl text-amber-100">{power.nome}</h4>
                            {power.desc && <p>{power.desc}</p>}
                            {power.bonus && <p><strong className="text-emerald-200">Benefício</strong> · {power.bonus}</p>}
                            {power.burden && <p><strong className="text-rose-200">Fardo</strong> · {power.burden}</p>}
                        </div>)}
                    {companionType === 'animal' && <p><strong className="text-amber-100">Partícula de domínio</strong> · Vinculada ao caminho do companheiro.</p>}
                    <p>Risco de Perda de Controle · Avançar antes de digerir a poção aumenta o risco. Acompanhe a digestão na ficha antes da próxima Sequência.</p>
                </div>
            </section>;
    return (
        <div className="space-y-4">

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
                        {companionType === 'humano' && permissions.can_create_pathways && permissions.max_pathways && permissions.max_pathways > 1
                            ? `Selecione até ${permissions.max_pathways} Caminho(s):`
                            : 'Selecione seu Caminho:'}
                    </h3>

                    <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
                        {pathways.map(pathway => {

                            const isSelected = selectedPathway === pathway || (companionType === 'humano' && selectedSecondaryPathways.includes(pathway));

                            return (
                                <button type="button" aria-pressed={isSelected}
                                    style={{ backgroundImage: `radial-gradient(ellipse at top, ${symbolFor(pathway)?.color ?? '#999999'}24, transparent 70%)` }}
                                    key={pathway}
                                    className={`min-w-0 rounded-xl border border-amber-200/20 bg-[#111422] p-2 text-sm ${isSelected ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                    onClick={() => {
                                        if (companionType === 'animal') {
                                            setSelectedPathway(pathway);
                                        } else if (pathway === selectedPathway) {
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
            {companionType === 'animal' && selectedPathway && (
                <section className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 sm:p-5">
                    <h3 className="font-display text-2xl text-amber-100">Evolução do Caminho Primal</h3>
                    <dl className="mt-3 divide-y divide-amber-200/15">
                        {[
                            ['7', 'Rastreio de ressonância emocional', 'O dano natural aumenta um passo.'],
                            ['5', 'Metamorfose Parcial', 'Gaste 2 PE para manifestar uma adaptação bestial por uma cena.'],
                            ['4', 'Forma Híbrida', 'Uma vez por dia, gaste 10 PE para assumir forma humanoide por uma hora.'],
                            ['2', 'Passagem Instintiva', 'Uma vez por história, teleporte-se para um ambiente selvagem familiar.'],
                        ].map(([sequence, title, detail]) => (
                            <div key={sequence} className="grid gap-1 py-3 sm:grid-cols-[7rem_1fr] sm:gap-4">
                                <dt className="text-sm text-amber-200">Sequência {sequence}</dt>
                                <dd><strong className="text-slate-100">{title}</strong>
                                    <p className="mt-1 text-sm leading-relaxed text-slate-300">{detail}</p></dd>
                            </div>
                        ))}
                    </dl>
                </section>
            )}
        </div>
    );
};
