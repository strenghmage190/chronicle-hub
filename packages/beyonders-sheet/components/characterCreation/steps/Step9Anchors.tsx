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

const ANCHOR_TYPE_META: Record<AnchorType, { label: string; icon: string }> = {
    amor: { label: 'Fé / Amor', icon: '💚' },
    medo: { label: 'Medo / Subjugação', icon: '🔴' },
    obsessao: { label: 'Obsessão', icon: '🟣' },
    corrupcao: { label: 'Corrupção / Decadência', icon: '🩸' },
    misterio: { label: 'Mistério / Segredo', icon: '👁' }
};

export const Step9Anchors: React.FC<Step9AnchorsProps> = ({
    anchors,
    setAnchors,
    anchorDogmas,
    setAnchorDogmas
}) => {
    return (
        <div className="wizard-step-content anchors-step">
            <div className="anchors-step__header">
                <div className="anchors-step__icon">⚓</div>
                <h2 className="anchors-step__title">Âncoras</h2>
                <p className="anchors-step__description">
                    Defina os vínculos que mantêm sua humanidade. Cada Âncora combina uma <strong>Convicção</strong> e um <strong>Símbolo</strong>.
                </p>
            </div>

            <div className="anchors-quick-helper">
                <strong>Exemplos rápidos:</strong>
                <span>Convicção: “Protejo os inocentes.”</span>
                <span>Símbolo: “Minha irmã Melissa.”</span>
            </div>

            <div className="anchors-list-block">
                {anchors.map((anchor, index) => {
                    const typeMeta = ANCHOR_TYPE_META[anchor.type];
                    const isComplete = anchor.conviction.trim() !== '' && anchor.symbol.trim() !== '';

                    return (
                        <div
                            key={index}
                            className={`anchor-item ${isComplete ? 'is-complete' : 'is-incomplete'} anchor-item--${anchor.type}`}
                        >
                            <div className="anchor-item__header">
                                <div className="anchor-item__header-left">
                                    <span className="anchor-item__status-icon">{isComplete ? '⚓' : '○'}</span>
                                    <span className="anchor-item__title">
                                        Âncora {index + 1}
                                    </span>
                                    {isComplete && (
                                        <span className="anchor-item__type-pill">
                                            {typeMeta.icon} {typeMeta.label}
                                        </span>
                                    )}
                                    {index === 0 && (
                                        <span className="anchor-item__required-pill">obrigatória</span>
                                    )}
                                </div>
                                {index > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setAnchors(prev => prev.filter((_, i) => i !== index))}
                                        className="anchor-item__remove-btn"
                                    >
                                        × Remover
                                    </button>
                                )}
                            </div>

                            <div className="anchor-item__body">
                                <div className="anchor-item__type-picker-wrap">
                                    <label className="anchor-item__label">
                                        Natureza do Vínculo
                                    </label>
                                    <div className="anchor-item__type-picker" role="group" aria-label={`Natureza da Âncora ${index + 1}`}>
                                        {(['amor', 'medo', 'obsessao', 'corrupcao', 'misterio'] as const).map(t => {
                                            const sel = anchor.type === t;
                                            return (
                                                <button
                                                    key={t}
                                                    type="button"
                                                    onClick={() => setAnchors(prev => prev.map((a, i) => i === index ? { ...a, type: t } : a))}
                                                    className={`anchor-type-btn anchor-type-btn--${t} ${sel ? 'is-selected' : ''}`}
                                                >
                                                    {ANCHOR_TYPE_META[t].icon} {ANCHOR_TYPE_META[t].label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="anchor-item__fields">
                                    <div className="anchor-item__field">
                                        <label htmlFor={`anchor-conviction-${index}`} className="anchor-item__field-title anchor-item__field-title--conviction">
                                            🧠 Convicção
                                        </label>
                                        <textarea
                                            id={`anchor-conviction-${index}`}
                                            rows={2}
                                            className="form-input anchor-item__textarea"
                                            placeholder={`"Devo proteger os inocentes."\n"Minha família vem antes de tudo."`}
                                            value={anchor.conviction}
                                            onChange={(e) => setAnchors(prev => prev.map((a, i) => i === index ? { ...a, conviction: e.target.value } : a))}
                                        />
                                    </div>
                                    <div className="anchor-item__field">
                                        <label htmlFor={`anchor-symbol-${index}`} className="anchor-item__field-title anchor-item__field-title--symbol">
                                            💎 Símbolo
                                        </label>
                                        <textarea
                                            id={`anchor-symbol-${index}`}
                                            rows={2}
                                            className="form-input anchor-item__textarea"
                                            placeholder={`Sua irmã mais nova, Melissa.\nO orfanato que você jurou proteger.`}
                                            value={anchor.symbol}
                                            onChange={(e) => setAnchors(prev => prev.map((a, i) => i === index ? { ...a, symbol: e.target.value } : a))}
                                        />
                                    </div>
                                </div>

                                {isComplete && (
                                    <div className="anchor-item__summary">
                                        <div className="anchor-item__summary-block">
                                            <span className="anchor-item__summary-label">Convicção</span>
                                            <p className="anchor-item__summary-value anchor-item__summary-value--conviction">&quot;{anchor.conviction}&quot;</p>
                                        </div>
                                        <div className="anchor-item__summary-arrow">→</div>
                                        <div className="anchor-item__summary-block">
                                            <span className="anchor-item__summary-label">Símbolo</span>
                                            <p className="anchor-item__summary-value">{anchor.symbol}</p>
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
                        className="anchor-add-btn"
                    >
                        ⚓ Adicionar Âncora ({anchors.length} / 3 máximo)
                    </button>
                )}
            </div>

            <div className="anchor-dogmas-block">
                <h3 className="anchor-dogmas-block__title">
                    Dogmas do Personagem
                </h3>
                <p className="anchor-dogmas-block__description">
                    Registre até 3 dogmas que regem seu personagem.
                </p>
                <div className="anchor-dogmas-list">
                    {[0, 1, 2].map((idx) => (
                        <div key={idx} className="anchor-dogma-item">
                            <label htmlFor={`anchor-dogma-${idx}`} className="anchor-dogma-item__label">
                                Dogma {idx + 1}
                            </label>
                            <input
                                id={`anchor-dogma-${idx}`}
                                className="form-input"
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

            <div className="anchor-rules-compact">
                <strong className="anchor-rules-compact__title">Regras Rápidas</strong>
                <ul className="anchor-rules-compact__list">
                    <li>Dogma violado: gera Máculas.</li>
                    <li>Convicção quebrada: risco alto de queda de Humanidade.</li>
                    <li>Símbolo destruído: pode causar Luto.</li>
                    <li>Detalhes completos: consulte o livro.</li>
                </ul>
            </div>
        </div>
    );
};
