import { Heart, Eye, Focus, Droplet, Shield } from "lucide-react";
import React from 'react';

type AnchorType = 'amor' | 'medo' | 'obsessao' | 'corrupcao' | 'misterio';

interface AnchorItem {
    conviction: string;
    symbol: string;
    type: AnchorType;
}

interface Step9AnchorsProps {
    anchors: AnchorItem[];
    setAnchors: React.Dispatch<React.SetStateAction<AnchorItem[]>>;
    anchorDogmas: [string, string, string];
    setAnchorDogmas: React.Dispatch<React.SetStateAction<[string, string, string]>>;
}

const ANCHOR_TYPE_META: Record<AnchorType, { label: string; icon: typeof Heart }> = {
    amor: { label: 'Fé / Amor', icon: Heart },
    medo: { label: 'Medo / Subjugação', icon: Shield },
    obsessao: { label: 'Obsessão', icon: Focus },
    corrupcao: { label: 'Corrupção / Decadência', icon: Droplet },
    misterio: { label: 'Mistério / Segredo', icon: Eye }
};

export const Step9Anchors: React.FC<Step9AnchorsProps> = ({
    anchors,
    setAnchors,
    anchorDogmas,
    setAnchorDogmas
}) => {
    return (
        <div className="space-y-5">
            <div>
                <div>⚓</div>
                <h2 className="font-display text-2xl text-[#dfbf85]">Âncoras</h2>
                <p className="text-sm leading-relaxed text-slate-300">
                    Defina os vínculos que mantêm sua humanidade. Cada Âncora combina uma <strong>Convicção</strong> e um <strong>Símbolo</strong>.
                </p>
            </div>

            <div className="flex flex-wrap gap-2 text-sm text-slate-300">
                <strong>Exemplos rápidos:</strong>
                <span>Convicção: “Protejo os inocentes.”</span>
                <span>Símbolo: “Minha irmã Melissa.”</span>
            </div>

            <div className="space-y-4">
                {anchors.map((anchor, index) => {
                    const typeMeta = ANCHOR_TYPE_META[anchor.type];
                    const isComplete = anchor.conviction.trim() !== '' && anchor.symbol.trim() !== '';

                    return (
                        <div
                            key={index}
                            className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span>{isComplete ? '⚓' : '○'}</span>
                                    <span>
                                        Âncora {index + 1}
                                    </span>
                                    {isComplete && (
                                        <span>
                                            {typeMeta.label}
                                        </span>
                                    )}
                                    {index === 0 && (
                                        <span className="text-xs text-amber-200">obrigatória</span>
                                    )}
                                </div>
                                {index > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setAnchors(prev => prev.filter((_, i) => i !== index))}
                                        className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                                    >
                                        × Remover
                                    </button>
                                )}
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label>
                                        Natureza do Vínculo
                                    </label>
                                    <div className="flex flex-wrap gap-2" role="group" aria-label={`Natureza da Âncora ${index + 1}`}>
                                        {(['amor', 'medo', 'obsessao', 'corrupcao', 'misterio'] as const).map(t => {
                                            const sel = anchor.type === t;
                                            const Icon = ANCHOR_TYPE_META[t].icon;
                                            return (
                                                <button
                                                    key={t} aria-pressed={sel}
                                                    type="button"
                                                    onClick={() => setAnchors(prev => prev.map((a, i) => i === index ? { ...a, type: t } : a))}
                                                    className={`inline-flex items-center gap-2 rounded-full border border-amber-200/30 px-3 py-2 text-sm ${sel ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                                >
                                                    <Icon size={16} aria-hidden /> {ANCHOR_TYPE_META[t].label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor={`anchor-conviction-${index}`} >
                                            🧠 Convicção
                                        </label>
                                        <textarea
                                            id={`anchor-conviction-${index}`}
                                            rows={2}
                                            className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                                            placeholder={`"Devo proteger os inocentes."\n"Minha família vem antes de tudo."`}
                                            value={anchor.conviction}
                                            onChange={(e) => setAnchors(prev => prev.map((a, i) => i === index ? { ...a, conviction: e.target.value } : a))}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor={`anchor-symbol-${index}`} >
                                            💎 Símbolo
                                        </label>
                                        <textarea
                                            id={`anchor-symbol-${index}`}
                                            rows={2}
                                            className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                                            placeholder={`Sua irmã mais nova, Melissa.\nO orfanato que você jurou proteger.`}
                                            value={anchor.symbol}
                                            onChange={(e) => setAnchors(prev => prev.map((a, i) => i === index ? { ...a, symbol: e.target.value } : a))}
                                        />
                                    </div>
                                </div>

                                {isComplete && (
                                    <div className="flex flex-wrap gap-3 text-sm text-slate-300">
                                        <div>
                                            <span>Convicção</span>
                                            <p>&quot;{anchor.conviction}&quot;</p>
                                        </div>
                                        <div>→</div>
                                        <div>
                                            <span>Símbolo</span>
                                            <p>{anchor.symbol}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}

                {anchors.length < 3 && (
                    <button
                        type="button"
                        onClick={() => setAnchors(prev => [...prev, { conviction: '', symbol: '', type: 'amor' }])}
                        className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                    >
                        + Adicionar Âncora ({anchors.length} / 3 máximo)
                    </button>
                )}
            </div>

            <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                <h3>
                    Dogmas do Personagem
                </h3>
                <p>
                    Registre até 3 dogmas que regem seu personagem.
                </p>
                <div className="space-y-2">
                    {[0, 1, 2].map((idx) => (
                        <div key={idx} >
                            <label htmlFor={`anchor-dogma-${idx}`} >
                                Dogma {idx + 1}
                            </label>
                            <input
                                id={`anchor-dogma-${idx}`}
                                className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                                placeholder={`Ex: ${idx === 0 ? 'Nunca abandono meus aliados.' : idx === 1 ? 'A verdade acima de conveniências.' : 'O pacto deve ser honrado.'}`}
                                value={anchorDogmas[idx]}
                                onChange={(e) => setAnchorDogmas((prev) => {
                                    const next = [...prev] as [string, string, string];
                                    next[idx] = e.target.value;
                                    return next;
                                })}
                            />
                        </div>
                    ))}
                </div>
            </div>

            <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                <strong>Regras Rápidas</strong>
                <ul className="list-disc pl-5 text-sm text-slate-300">
                    <li>Dogma violado: gera Máculas.</li>
                    <li>Convicção quebrada: risco alto de queda de Humanidade.</li>
                    <li>Símbolo destruído: pode causar Luto.</li>
                    <li>Detalhes completos: consulte o livro.</li>
                </ul>
            </div>
        </div>
    );
};
