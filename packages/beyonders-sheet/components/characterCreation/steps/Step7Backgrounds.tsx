import React from 'react';

interface Step7BackgroundsProps {
    getAvailableBackgroundPoints: {
        total: number;
        used: number;
        freeStatus: number;
        freeResources: number;
    };
    selectedBloodline: string;
    selectedAffiliation: string;
    backgrounds: {
        aliados: number;
        recursos: number;
        contatos: number;
        mentor: number;
        status: number;
    };
    adjustBackground: (bg: 'aliados' | 'recursos' | 'contatos' | 'mentor' | 'status', delta: number) => void;
    bloodlines: any[];
    affiliations: any[];
    customBackgrounds: Array<{ id: string; name: string; description: string; points: number; naBonus?: number }>;
    handleRemoveCustomBackground: (id: string) => void;
    adjustCustomBackground: (id: string, delta: number) => void;
    isCreatingCustomBg: boolean;
    setIsCreatingCustomBg: (value: boolean) => void;
    newBgName: string;
    setNewBgName: (value: string) => void;
    newBgDesc: string;
    setNewBgDesc: (value: string) => void;
    newBgPoints: number;
    setNewBgPoints: (value: number) => void;
    newBgNaBonus: number;
    setNewBgNaBonus: (value: number) => void;
    handleCreateCustomBackground: () => void;
}

export const Step7Backgrounds: React.FC<Step7BackgroundsProps> = ({
    getAvailableBackgroundPoints,
    selectedBloodline,
    selectedAffiliation,
    backgrounds,
    adjustBackground,
    bloodlines,
    affiliations,
    customBackgrounds,
    handleRemoveCustomBackground,
    adjustCustomBackground,
    isCreatingCustomBg,
    setIsCreatingCustomBg,
    newBgName,
    setNewBgName,
    newBgDesc,
    setNewBgDesc,
    newBgPoints,
    setNewBgPoints,
    newBgNaBonus,
    setNewBgNaBonus,
    handleCreateCustomBackground
}) => {
    return (
        <div className="wizard-step-content backgrounds-step">
            <h2 className="step-title">Antecedentes</h2>
            <p className="step-description">
                Você tem {getAvailableBackgroundPoints.total} pontos para distribuir nos seus Antecedentes.
                {selectedBloodline === 'augustus' && ' (Linhagem Augustus concede Status 3 e Recursos 3 gratuitamente)'}
                {selectedAffiliation !== 'none' && ' (Afiliação concede 1 ponto gratuito de Status)'}
            </p>

            <div className={`background-points-box ${getAvailableBackgroundPoints.used === getAvailableBackgroundPoints.total ? 'is-complete' : 'is-incomplete'}`}>
                <h3 className="background-points-title">
                    Pontos de Antecedentes
                </h3>
                <p className="background-points-value">
                    {getAvailableBackgroundPoints.used} / {getAvailableBackgroundPoints.total}
                </p>
                <p className="background-points-hint">
                    {getAvailableBackgroundPoints.used < getAvailableBackgroundPoints.total
                        ? `Faltam ${getAvailableBackgroundPoints.total - getAvailableBackgroundPoints.used} pontos para alocar`
                        : '✓ Todos os pontos alocados!'}
                </p>
            </div>

            <div className="backgrounds-grid">
                <div className="background-item">
                    <label>Aliados</label>
                    <p className="background-desc">Amigos e contatos que o ajudarão quando precisar</p>
                    <div className="background-controls">
                        <button
                            className="bg-btn minus"
                            onClick={() => adjustBackground('aliados', -1)}
                            disabled={backgrounds.aliados <= 0}
                        >
                            −
                        </button>
                        <span className="background-value">
                            {'●'.repeat(backgrounds.aliados)}{'○'.repeat(5 - backgrounds.aliados)}
                        </span>
                        <button
                            className="bg-btn plus"
                            onClick={() => adjustBackground('aliados', 1)}
                            disabled={backgrounds.aliados >= 5}
                        >
                            +
                        </button>
                    </div>
                </div>

                <div className="background-item">
                    <label>Recursos</label>
                    <p className="background-desc">Riqueza, propriedades e bens materiais</p>
                    <div className="background-controls">
                        <button
                            className="bg-btn minus"
                            onClick={() => adjustBackground('recursos', -1)}
                            disabled={backgrounds.recursos <= 0}
                        >
                            −
                        </button>
                        <span className="background-value">
                            {(() => {
                                const freePoints = getAvailableBackgroundPoints.freeResources;
                                const totalPoints = backgrounds.recursos;
                                const paidPoints = Math.max(0, totalPoints - freePoints);
                                const freeDots = Math.min(totalPoints, freePoints);
                                return (
                                    <>
                                        {freeDots > 0 && <span style={{ color: '#4a9bff' }}>{'●'.repeat(freeDots)}</span>}
                                        {paidPoints > 0 && <span>{'●'.repeat(paidPoints)}</span>}
                                        {'○'.repeat(5 - totalPoints)}
                                    </>
                                );
                            })()}
                        </span>
                        <button
                            className="bg-btn plus"
                            onClick={() => adjustBackground('recursos', 1)}
                            disabled={backgrounds.recursos >= 5}
                        >
                            +
                        </button>
                    </div>
                    {getAvailableBackgroundPoints.freeResources > 0 && (
                        <span className="background-note">
                            ✓ Primeiros {getAvailableBackgroundPoints.freeResources} pontos gratuitos (Augustus)
                        </span>
                    )}
                </div>

                <div className="background-item">
                    <label>Contatos</label>
                    <p className="background-desc">Fontes de informação e conhecimento</p>
                    <div className="background-controls">
                        <button
                            className="bg-btn minus"
                            onClick={() => adjustBackground('contatos', -1)}
                            disabled={backgrounds.contatos <= 0}
                        >
                            −
                        </button>
                        <span className="background-value">
                            {'●'.repeat(backgrounds.contatos)}{'○'.repeat(5 - backgrounds.contatos)}
                        </span>
                        <button
                            className="bg-btn plus"
                            onClick={() => adjustBackground('contatos', 1)}
                            disabled={backgrounds.contatos >= 5}
                        >
                            +
                        </button>
                    </div>
                </div>

                <div className="background-item">
                    <label>Mentor</label>
                    <p className="background-desc">Um professor ou guia poderoso</p>
                    <div className="background-controls">
                        <button
                            className="bg-btn minus"
                            onClick={() => adjustBackground('mentor', -1)}
                            disabled={backgrounds.mentor <= 0}
                        >
                            −
                        </button>
                        <span className="background-value">
                            {'●'.repeat(backgrounds.mentor)}{'○'.repeat(5 - backgrounds.mentor)}
                        </span>
                        <button
                            className="bg-btn plus"
                            onClick={() => adjustBackground('mentor', 1)}
                            disabled={backgrounds.mentor >= 5}
                        >
                            +
                        </button>
                    </div>
                </div>

                <div className="background-item">
                    <label>Status (Hierarquia)</label>
                    <p className="background-desc">Posição social e influência</p>
                    <div className="background-controls">
                        <button
                            className="bg-btn minus"
                            onClick={() => adjustBackground('status', -1)}
                            disabled={backgrounds.status <= 0}
                        >
                            −
                        </button>
                        <span className="background-value">
                            {(() => {
                                const freePoints = getAvailableBackgroundPoints.freeStatus;
                                const totalPoints = backgrounds.status;
                                const paidPoints = Math.max(0, totalPoints - freePoints);
                                const freeDots = Math.min(totalPoints, freePoints);
                                return (
                                    <>
                                        {freeDots > 0 && <span style={{ color: '#4a9bff' }}>{'●'.repeat(freeDots)}</span>}
                                        {paidPoints > 0 && <span>{'●'.repeat(paidPoints)}</span>}
                                        {'○'.repeat(5 - totalPoints)}
                                    </>
                                );
                            })()}
                        </span>
                        <button
                            className="bg-btn plus"
                            onClick={() => adjustBackground('status', 1)}
                            disabled={backgrounds.status >= 5}
                        >
                            +
                        </button>
                    </div>
                    {getAvailableBackgroundPoints.freeStatus > 0 && (
                        <span className="background-note">
                            {getAvailableBackgroundPoints.freeStatus === 1
                                ? '✓ Primeiro ponto gratuito (Afiliação)'
                                : `✓ Primeiros ${getAvailableBackgroundPoints.freeStatus} pontos gratuitos (${selectedBloodline === 'augustus' ? 'Augustus' : 'Bônus'})`
                            }
                        </span>
                    )}
                </div>

                {(selectedBloodline !== 'none' || selectedAffiliation !== 'none') && (
                    <>
                        {(() => {
                            const bloodline = bloodlines.find(b => b.id === selectedBloodline);
                            const extras: any[] = [];

                            if (bloodline?.enemies) {
                                bloodline.enemies.forEach((enemy: any) => {
                                    extras.push({
                                        name: `Inimigos (${enemy.name})`,
                                        description: `Você é alvo de ${enemy.name}`,
                                        level: enemy.level,
                                        type: 'negative'
                                    });
                                });
                            }

                            if (bloodline?.mechanics?.startingSkills) {
                                bloodline.mechanics.startingSkills.forEach((skill: any) => {
                                    extras.push({
                                        name: `Perícia Inicial (${skill.skill})`,
                                        description: `Você começa com ${skill.dots} ponto(s) em ${skill.skill}`,
                                        level: skill.dots,
                                        type: 'bonus'
                                    });
                                });
                            }

                            return extras.length > 0 ? (
                                <div className="background-auto-section">
                                    <h3 className="background-auto-title">Antecedentes Automáticos</h3>
                                    <div className="background-auto-grid">
                                        {extras.map((extra, idx) => (
                                            <div key={idx} className={`background-item ${extra.type === 'negative' ? 'negative' : 'bonus'}`}>
                                                <label className={`background-auto-label ${extra.type === 'negative' ? 'is-negative' : 'is-bonus'}`}>
                                                    {extra.name}
                                                </label>
                                                <p className="background-desc">{extra.description}</p>
                                                <div className="background-controls">
                                                    <span className={`background-value ${extra.type === 'negative' ? 'is-negative' : 'is-bonus'}`}>
                                                        {'●'.repeat(extra.level)}{'○'.repeat(5 - extra.level)}
                                                    </span>
                                                </div>
                                                <span className={`background-note ${extra.type === 'negative' ? 'is-negative' : 'is-bonus'}`}>
                                                    {extra.type === 'negative' ? '⚠ Desvantagem' : '✓ Bônus'} da Linhagem/Afiliação
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : null;
                        })()}
                    </>
                )}

                {customBackgrounds.map(bg => (
                    <div key={bg.id} className="background-item custom">
                        <div className="custom-bg-header">
                            <label>{bg.name}</label>
                            <button
                                className="remove-custom-bg"
                                onClick={() => handleRemoveCustomBackground(bg.id)}
                                title="Remover"
                            >
                                ×
                            </button>
                        </div>
                        {bg.description && <p className="background-desc">{bg.description}</p>}
                        {(bg.naBonus || 0) > 0 && (
                            <p className="background-note" style={{ color: '#4a9bff' }}>
                                +{bg.naBonus} N.A. (bônus do antecedente)
                            </p>
                        )}
                        <div className="background-controls">
                            <button
                                className="bg-btn minus"
                                onClick={() => adjustCustomBackground(bg.id, -1)}
                                disabled={bg.points <= 1}
                            >
                                −
                            </button>
                            <span className="background-value">
                                {'●'.repeat(bg.points)}{'○'.repeat(5 - bg.points)}
                            </span>
                            <button
                                className="bg-btn plus"
                                onClick={() => adjustCustomBackground(bg.id, 1)}
                                disabled={bg.points >= 5}
                            >
                                +
                            </button>
                        </div>
                    </div>
                ))}

                {!isCreatingCustomBg && (
                    <div className="background-item add-custom">
                        <button
                            className="add-custom-bg-btn"
                            onClick={() => setIsCreatingCustomBg(true)}
                            disabled={getAvailableBackgroundPoints.used >= getAvailableBackgroundPoints.total}
                        >
                            + Criar Antecedente Personalizado
                        </button>
                    </div>
                )}

                {isCreatingCustomBg && (
                    <div className="background-item custom-form">
                        <h4>Novo Antecedente</h4>
                        <input
                            type="text"
                            placeholder="Nome do antecedente"
                            value={newBgName}
                            onChange={(e) => setNewBgName(e.target.value)}
                            className="custom-bg-input"
                        />
                        <textarea
                            placeholder="Descrição (opcional)"
                            value={newBgDesc}
                            onChange={(e) => setNewBgDesc(e.target.value)}
                            className="custom-bg-textarea"
                            rows={2}
                        />
                        <div className="custom-bg-points">
                            <label>Pontos iniciais:</label>
                            <div className="points-selector">
                                {[1, 2, 3, 4, 5].map(p => (
                                    <button
                                        key={p}
                                        className={`point-btn ${newBgPoints === p ? 'selected' : ''}`}
                                        onClick={() => setNewBgPoints(p)}
                                        disabled={getAvailableBackgroundPoints.used + p > getAvailableBackgroundPoints.total}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="custom-bg-points">
                            <label>Bônus de N.A.:</label>
                            <div className="points-selector">
                                {[0, 1, 2, 3, 4, 5].map(v => (
                                    <button
                                        key={`na-${v}`}
                                        className={`point-btn ${newBgNaBonus === v ? 'selected' : ''}`}
                                        onClick={() => setNewBgNaBonus(v)}
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="custom-bg-actions">
                            <button
                                className="wizard-btn secondary small"
                                onClick={() => {
                                    setIsCreatingCustomBg(false);
                                    setNewBgName('');
                                    setNewBgDesc('');
                                    setNewBgPoints(1);
                                    setNewBgNaBonus(0);
                                }}
                            >
                                Cancelar
                            </button>
                            <button
                                className="wizard-btn primary small"
                                onClick={handleCreateCustomBackground}
                                disabled={!newBgName.trim() || newBgPoints < 1}
                            >
                                Adicionar
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
