import { BEYONDERS_STARTING_BACKGROUND_CAP } from '../../../lib/creationRules';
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
    floors: Step7BackgroundsProps['backgrounds'];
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
    floors,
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
        <div className="space-y-4">
            <h2 className="font-display text-2xl text-[#dfbf85]">Antecedentes</h2>
            <p className="text-sm leading-relaxed text-slate-300">
                Você tem {getAvailableBackgroundPoints.total} pontos para distribuir nos seus Antecedentes.
                {selectedBloodline === 'augustus' && ' (Linhagem Augustus concede Status 3 e Recursos 3 gratuitamente)'}
                {selectedAffiliation !== 'none' && ' (Afiliação concede 1 ponto gratuito de Status)'}
            </p>

            <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                <h3 className="font-display text-xl">
                    Pontos de Antecedentes
                </h3>
                <p>
                    {getAvailableBackgroundPoints.used} / {getAvailableBackgroundPoints.total}
                </p>
                <p>
                    {getAvailableBackgroundPoints.used < getAvailableBackgroundPoints.total
                        ? `Faltam ${getAvailableBackgroundPoints.total - getAvailableBackgroundPoints.used} pontos para alocar`
                        : '✓ Todos os pontos alocados!'}
                </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                    <label>Aliados</label>
                    <p className="text-sm leading-relaxed text-slate-300">Amigos e contatos que o ajudarão quando precisar</p>
                    <div className="flex items-center gap-3">
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('aliados', -1)}
                            disabled={backgrounds.aliados <= floors.aliados}
                        >
                            −
                        </button>
                        <span>
                            {'●'.repeat(backgrounds.aliados)}{'○'.repeat(5 - backgrounds.aliados)}
                        </span>
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('aliados', 1)}
                            disabled={backgrounds.aliados >= BEYONDERS_STARTING_BACKGROUND_CAP}
                        >
                            +
                        </button>
                    </div>
                </div>

                <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                    <label>Recursos</label>
                    <p className="text-sm leading-relaxed text-slate-300">Riqueza, propriedades e bens materiais</p>
                    <div className="flex items-center gap-3">
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('recursos', -1)}
                            disabled={backgrounds.recursos <= floors.recursos}
                        >
                            −
                        </button>
                        <span>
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
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('recursos', 1)}
                            disabled={backgrounds.recursos >= BEYONDERS_STARTING_BACKGROUND_CAP}
                        >
                            +
                        </button>
                    </div>
                    {getAvailableBackgroundPoints.freeResources > 0 && (
                        <span className="text-xs text-amber-200">
                            ✓ Primeiros {getAvailableBackgroundPoints.freeResources} pontos gratuitos
                        </span>
                    )}
                </div>

                <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                    <label>Contatos</label>
                    <p className="text-sm leading-relaxed text-slate-300">Fontes de informação e conhecimento</p>
                    <div className="flex items-center gap-3">
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('contatos', -1)}
                            disabled={backgrounds.contatos <= floors.contatos}
                        >
                            −
                        </button>
                        <span>
                            {'●'.repeat(backgrounds.contatos)}{'○'.repeat(5 - backgrounds.contatos)}
                        </span>
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('contatos', 1)}
                            disabled={backgrounds.contatos >= BEYONDERS_STARTING_BACKGROUND_CAP}
                        >
                            +
                        </button>
                    </div>
                </div>

                <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                    <label>Mentor</label>
                    <p className="text-sm leading-relaxed text-slate-300">Um professor ou guia poderoso</p>
                    <div className="flex items-center gap-3">
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('mentor', -1)}
                            disabled={backgrounds.mentor <= floors.mentor}
                        >
                            −
                        </button>
                        <span>
                            {'●'.repeat(backgrounds.mentor)}{'○'.repeat(5 - backgrounds.mentor)}
                        </span>
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('mentor', 1)}
                            disabled={backgrounds.mentor >= BEYONDERS_STARTING_BACKGROUND_CAP}
                        >
                            +
                        </button>
                    </div>
                </div>

                <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                    <label>Status (Hierarquia)</label>
                    <p className="text-sm leading-relaxed text-slate-300">Posição social e influência</p>
                    <div className="flex items-center gap-3">
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('status', -1)}
                            disabled={backgrounds.status <= floors.status}
                        >
                            −
                        </button>
                        <span>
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
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => adjustBackground('status', 1)}
                            disabled={backgrounds.status >= BEYONDERS_STARTING_BACKGROUND_CAP}
                        >
                            +
                        </button>
                    </div>
                    {getAvailableBackgroundPoints.freeStatus > 0 && (
                        <span className="text-xs text-amber-200">
                            {getAvailableBackgroundPoints.freeStatus === 1
                                ? '✓ Primeiro ponto gratuito'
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
                                <div className="col-span-full space-y-3">
                                    <h3>Antecedentes Automáticos</h3>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {extras.map((extra, idx) => (
                                            <div key={idx} className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                                                <label className="text-sm text-amber-200">
                                                    {extra.name}
                                                </label>
                                                <p className="text-sm leading-relaxed text-slate-300">{extra.description}</p>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm text-amber-200">
                                                        {'●'.repeat(extra.level)}{'○'.repeat(5 - extra.level)}
                                                    </span>
                                                </div>
                                                <span className={extra.type === "negative" ? "text-xs text-rose-300" : "text-xs text-emerald-300"}>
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
                    <div key={bg.id} className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                        <div>
                            <label>{bg.name}</label>
                            <button
                                className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                                onClick={() => handleRemoveCustomBackground(bg.id)}
                                title="Remover"
                            >
                                ×
                            </button>
                        </div>
                        {bg.description && <p className="text-sm leading-relaxed text-slate-300">{bg.description}</p>}
                        {(bg.naBonus || 0) > 0 && (
                            <p className="text-xs text-amber-200" style={{ color: '#4a9bff' }}>
                                +{bg.naBonus} N.A. (bônus do antecedente)
                            </p>
                        )}
                        <div className="flex items-center gap-3">
                            <button
                                className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                                onClick={() => adjustCustomBackground(bg.id, -1)}
                                disabled={bg.points <= 1}
                            >
                                −
                            </button>
                            <span>
                                {'●'.repeat(bg.points)}{'○'.repeat(5 - bg.points)}
                            </span>
                            <button
                                className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                                onClick={() => adjustCustomBackground(bg.id, 1)}
                                disabled={bg.points >= BEYONDERS_STARTING_BACKGROUND_CAP}
                            >
                                +
                            </button>
                        </div>
                    </div>
                ))}

                {!isCreatingCustomBg && (
                    <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                        <button
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
                            onClick={() => setIsCreatingCustomBg(true)}
                            disabled={getAvailableBackgroundPoints.used >= getAvailableBackgroundPoints.total}
                        >
                            + Criar Antecedente Personalizado
                        </button>
                    </div>
                )}

                {isCreatingCustomBg && (
                    <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                        <h4>Novo Antecedente</h4>
                        <input
                            type="text"
                            placeholder="Nome do antecedente"
                            value={newBgName}
                            onChange={(e) => setNewBgName(e.target.value)}
                            className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                        />
                        <textarea
                            placeholder="Descrição (opcional)"
                            value={newBgDesc}
                            onChange={(e) => setNewBgDesc(e.target.value)}
                            className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100"
                            rows={2}
                        />
                        <div>
                            <label>Pontos iniciais:</label>
                            <div className="flex flex-wrap gap-1">
                                {Array.from({ length: BEYONDERS_STARTING_BACKGROUND_CAP }, (_, index) => index + 1).map(p => (
                                    <button
                                        key={p}
                                        className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${newBgPoints === p ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                        onClick={() => setNewBgPoints(p)}
                                        disabled={getAvailableBackgroundPoints.used + p > getAvailableBackgroundPoints.total}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label>Bônus de N.A.:</label>
                            <div className="flex flex-wrap gap-1">
                                {[0, 1, 2, 3, 4, 5].map(v => (
                                    <button
                                        key={`na-${v}`}
                                        className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${newBgNaBonus === v ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                        onClick={() => setNewBgNaBonus(v)}
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <button
                                className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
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
                                className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10"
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
