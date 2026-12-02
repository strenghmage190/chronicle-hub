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
    const isOverCapacity = espacosUsados > capacidadeCarga;
    const capacityPercent = capacidadeCarga > 0
        ? Math.min((espacosUsados / capacidadeCarga) * 100, 100)
        : 0;

    return (
        <div className="wizard-step-content equipment-step">
            <h2 className="step-title">Seleção de Equipamentos</h2>
            <p className="step-description">
                Nível de Acesso e Capacidade de Carga definem o que você consegue levar para a missão.
            </p>

            <div className="equipment-step__stats">
                <div className="equipment-stat-card equipment-stat-card--access">
                    <div className="equipment-stat-card__label">N.A. Disponível</div>
                    <div className="equipment-stat-card__value">{nivelAcesso}</div>
                    <div className="equipment-stat-card__meta">Status + Recursos + bônus de Antecedente</div>
                </div>

                <div className={`equipment-stat-card equipment-stat-card--capacity ${isOverCapacity ? 'is-warning' : 'is-ok'}`}>
                    <div className="equipment-stat-card__label">
                        Espaços: {espacosUsados} / {capacidadeCarga}
                    </div>
                    <div className="equipment-capacity-bar" role="progressbar" aria-valuemin={0} aria-valuemax={capacidadeCarga} aria-valuenow={espacosUsados}>
                        <div
                            className="equipment-capacity-bar__fill"
                            style={{ width: `${capacityPercent}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="equipment-tabs">
                {Object.keys(equipmentTabLabels).map(tab => {
                    const isActive = equipmentTab === tab;
                    return (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setEquipmentTab(tab)}
                            className={`equipment-tab-btn ${isActive ? 'is-active' : ''}`}
                        >
                            {equipmentTabLabels[tab]}
                        </button>
                    );
                })}
            </div>

            {availableEquipment.length === 0 ? (
                <div className="equipment-empty-state">
                    Nenhum item disponível para o N.A. atual nesta categoria.
                </div>
            ) : (
                <div className="equipment-grid">
                    {availableEquipment.map(item => {
                        const isSelected = selectedEquipmentIds.has(item.id);
                        const weaponItem = isWeaponEquipment(item) ? item : null;
                        const protectionItem = isProtectionEquipment(item) ? item : null;
                        const ammoItem = isAmmunitionEquipment(item) ? item : null;
                        return (
                            <div
                                key={item.id}
                                className={`equipment-card ${isSelected ? 'is-selected' : ''}`}
                            >
                                <div className="equipment-card__name">{item.name}</div>
                                <div className="equipment-card__category">{item.category}</div>
                                {weaponItem && <div className="equipment-card__stat equipment-card__stat--weapon">Dano: {weaponItem.dano}</div>}
                                {protectionItem && <div className="equipment-card__stat equipment-card__stat--protection">Proteção: +{protectionItem.bonusArmadura}</div>}
                                {ammoItem && <div className="equipment-card__stat equipment-card__stat--ammo">Efeito: {ammoItem.efeito}</div>}
                                <div className="equipment-card__meta">N.A.: {item.na}</div>
                                <div className="equipment-card__meta">Espaços: {item.espacos}</div>
                                <div className="equipment-card__description">{item.descricao}</div>
                                <button
                                    type="button"
                                    onClick={() => toggleEquipment(item)}
                                    className={`equipment-card__toggle-btn ${isSelected ? 'is-remove' : 'is-equip'}`}
                                >
                                    {isSelected ? 'Remover' : 'Equipar'}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
