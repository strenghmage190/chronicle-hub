import React from 'react';

interface Step8EquipmentProps {
    nivelAcesso: number;
    espacosUsados: number;
    capacidadeCarga: number;
    equipmentTab: string;
    setEquipmentTab: (tab: any) => void;
    equipmentTabLabels: Record<string, string>;
    availableEquipment: any[];
    selectedEquipmentIds: Set<string>;
    isWeaponEquipment: (item: any) => boolean;
    isProtectionEquipment: (item: any) => boolean;
    isAmmunitionEquipment: (item: any) => boolean;
    toggleEquipment: (item: any) => void;
}

export const Step8Equipment: React.FC<Step8EquipmentProps> = ({
    nivelAcesso,
    espacosUsados,
    capacidadeCarga,
    equipmentTab,
    setEquipmentTab,
    equipmentTabLabels,
    availableEquipment,
    selectedEquipmentIds,
    isWeaponEquipment,
    isProtectionEquipment,
    isAmmunitionEquipment,
    toggleEquipment
}) => {
    const [query, setQuery] = React.useState("");
    const results = availableEquipment.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));
    const isOverCapacity = espacosUsados > capacidadeCarga;
    const capacityPercent = capacidadeCarga > 0
        ? Math.min((espacosUsados / capacidadeCarga) * 100, 100)
        : 0;

    return (
        <div className="space-y-4">
            <h2 className="font-display text-2xl text-[#dfbf85]">Arsenal vitoriano</h2>
            <p className="text-sm leading-relaxed text-slate-300">
                Nível de Acesso e Capacidade de Carga definem o que você consegue levar para a missão.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                    <div>N.A. Disponível</div>
                    <div>{nivelAcesso}</div>
                    <div>Status + Recursos + bônus de Antecedente</div>
                </div>

                <div className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3">
                    <div>
                        Espaços: {espacosUsados} / {capacidadeCarga}
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700" role="progressbar" aria-valuemin={0} aria-valuemax={capacidadeCarga} aria-valuenow={espacosUsados}>
                        <div
                            className={isOverCapacity ? "h-full bg-rose-400" : "h-full bg-[#d6aa5e]"}
                            style={{ width: `${capacityPercent}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {Object.keys(equipmentTabLabels).map(tab => {
                    const isActive = equipmentTab === tab;
                    return (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setEquipmentTab(tab)}
                            className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${isActive ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                        >
                            {equipmentTabLabels[tab]}
                        </button>
                    );
                })}
            </div>

            <input className="input-dark block w-full rounded-lg border border-slate-500/60 bg-[#080a12] px-3 py-2.5 text-slate-100" aria-label="Buscar equipamento" placeholder="Buscar equipamento" value={query} onChange={e => setQuery(e.target.value)} />
            {results.length === 0 ? (
                <div>
                    Nenhum item corresponde à busca nesta categoria e nível de acesso.
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                    {results.map(item => {
                        const isSelected = selectedEquipmentIds.has(item.id);
                        const weaponItem = isWeaponEquipment(item) ? item : null;
                        const protectionItem = isProtectionEquipment(item) ? item : null;
                        const ammoItem = isAmmunitionEquipment(item) ? item : null;
                        return (
                            <div
                                key={item.id}
                                className={`rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 space-y-3 ${isSelected ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                            >
                                <div className="font-display text-lg text-amber-100">{item.name}</div>
                                <div className="text-xs uppercase text-slate-400">{item.category}</div>
                                {weaponItem && <div className="inline-flex rounded-full bg-indigo-300/10 px-2 py-1 text-xs">Dano: {weaponItem.dano}</div>}
                                {protectionItem && <div className="inline-flex rounded-full bg-indigo-300/10 px-2 py-1 text-xs">Proteção: +{protectionItem.bonusArmadura}</div>}
                                {ammoItem && <div className="inline-flex rounded-full bg-indigo-300/10 px-2 py-1 text-xs">Efeito: {ammoItem.efeito}</div>}
                                <div className="inline-flex rounded-full bg-amber-300/10 px-2 py-1 text-xs">N.A.: {item.na}</div>
                                <div className="inline-flex rounded-full bg-amber-300/10 px-2 py-1 text-xs">Espaços: {item.espacos}</div>
                                <div className="text-sm leading-relaxed text-slate-300">{item.descricao}</div>
                                {item.qualidades?.length > 0 && <p className="text-xs text-amber-200">{item.qualidades.join(" · ")}</p>}
                                <button
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => toggleEquipment(item)}
                                    className={`rounded-lg border border-amber-200/30 px-3 py-2 text-sm hover:bg-amber-100/10 ${isSelected ? 'ring-2 ring-[#d6aa5e] bg-amber-300/10' : ''}`}
                                >
                                    {isSelected ? '✓ Equipado' : 'Equipar'}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
