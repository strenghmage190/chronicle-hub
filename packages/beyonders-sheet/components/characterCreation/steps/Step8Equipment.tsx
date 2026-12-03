import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Equipment, Weapon, Armor, Ammunition } from '../../../data/equipment';

interface Step8EquipmentProps {
    nivelAcesso: number;
    espacosUsados: number;
    capacidadeCarga: number;
    equipmentTab: string;
    setEquipmentTab: (tab: string) => void;
    equipmentTabLabels: Record<string, string>;
    catalog: Record<string, Equipment[]>;
    availableEquipment: Equipment[];
    inventory: Equipment[];
    replaceInventory: (items: Equipment[]) => void;
    selectedEquipmentIds: Set<string>;
    isWeaponEquipment: (item: Equipment) => item is Weapon;
    isProtectionEquipment: (item: Equipment) => item is Armor;
    isAmmunitionEquipment: (item: Equipment) => item is Ammunition;
    toggleEquipment: (item: Equipment) => void;
}

// Each slot lists catalog alternatives in descending order of preference.
const kits = {
    'Detetive de Tingen': [
        ['revolver_servico', 'pistola_pederneira', 'estilingue'],
        ['chumbo_padrao'],
        ['bengala_robusta', 'garrafa_quebrada'],
    ],
    'Combate / Batedor': [
        ['rifle_caca', 'mosquete', 'arco_curto'],
        ['chumbo_padrao'],
        ['facao_mato'],
        ['casaco_couro', 'broquel'],
    ],
    'Ocultista / Erudito': [
        ['bala_prata', 'cartucho_sal'],
        ['revolver_snub', 'pistola_pederneira', 'estilingue'],
        ['bastao_longo', 'garrafa_quebrada'],
    ],
    Aristocrata: [['bengala_espada', 'bengala_robusta', 'broquel'], ['pepperbox', 'estilingue'], ['chumbo_padrao']],
};
const silhouette = {
    sidearm: 'M5 12h10l2-3h8l2 2h18v5H28l-3 4h-7l-5 9-6-2 5-12H5z',
    blade: 'M6 27l6-6 3 1 4-4-3-3 2-2 4 2L39 3l-9 15-6 3-2 4-3-3-6 7z',
    rifle: 'M3 24l10-7 9-1 5-5h18v4l-17 2-4 4h-6L7 29z',
    coat: 'M18 4l6 3 6-3 6 4 7 15-5 2-6-10 3 15H13l3-15-6 10-5-2 7-15z',
    ammo: 'M10 27V14l4-9 4 9v13zm13 0V12l4-9 4 9v15zm13 0V15l3-7 3 7v12z',
    relic: 'M24 2l5 8 9 7-5 11H15l-5-11 9-7zm0 7-8 10 8 6 8-6z',
};
const button =
    'min-h-11 rounded-md border border-[#ac9165]/45 px-3 py-2 text-sm text-[#f2dbb6] hover:bg-[#3a322d] aria-pressed:bg-[#483b30]';
const fold = (s: string) =>
    s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

export function Step8Equipment({
    nivelAcesso,
    espacosUsados,
    capacidadeCarga,
    equipmentTab,
    setEquipmentTab,
    equipmentTabLabels,
    catalog,
    availableEquipment,
    inventory,
    replaceInventory,
    selectedEquipmentIds,
    isWeaponEquipment,
    isProtectionEquipment,
    isAmmunitionEquipment,
    toggleEquipment,
}: Step8EquipmentProps) {
    const [query, setQuery] = useState('');
    const [onlyPacked, setOnlyPacked] = useState(false);
    const reduce = useReducedMotion();
    const overloaded = espacosUsados > capacidadeCarga;
    const ink = overloaded ? '#e88288' : espacosUsados >= capacidadeCarga * 0.8 ? '#e4a453' : '#d2b780';
    const results = availableEquipment.filter(
        (i) => fold(i.name).includes(fold(query)) && (!onlyPacked || selectedEquipmentIds.has(i.id)),
    );
    const accessible = Object.values(catalog)
        .flat()
        .filter((i) => i.na <= nivelAcesso);
    function pack(slots: string[][]) {
        const items: Equipment[] = [];
        let space = capacidadeCarga;
        for (const slot of slots) {
            const item = slot.map((id) => accessible.find((i) => i.id === id)).find((i) => i && i.espacos <= space);
            if (item) {
                items.push(item);
                space -= item.espacos;
            }
        }
        replaceInventory(items);
    }
    return (
        <div className="space-y-5">
            <section
                aria-label="Conteúdo da maleta"
                className="space-y-4 rounded-md border-y-4 border-double border-[#a48c69] bg-[#211e20] p-4 sm:p-5"
            >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl">Capacidade de carga</h3>
                    <span className="text-sm text-[#e3d2b4]">N.A. disponível · {nivelAcesso}</span>
                </div>
                <p role="status" style={{ color: ink }}>
                    {espacosUsados} / {capacidadeCarga} espaços
                    {overloaded ? ' · Sobrecarga' : espacosUsados === capacidadeCarga ? ' · No limite' : ''}
                </p>
                <div aria-hidden className="flex gap-1">
                    {Array.from({ length: capacidadeCarga }, (_, i) => (
                        <span
                            key={i}
                            className="h-3 min-w-0 flex-1 overflow-hidden rounded-sm border border-[#877153]/80"
                        >
                            <motion.span
                                className="block h-full origin-left"
                                initial={false}
                                animate={{ scaleX: Math.max(0, Math.min(1, espacosUsados - i)), backgroundColor: ink }}
                                transition={{ duration: reduce ? 0 : 0.22 }}
                            />
                        </span>
                    ))}
                </div>
                {inventory.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {inventory.map((i) => (
                            <button
                                key={i.id}
                                aria-label={`Remover ${i.name}`}
                                onClick={() => toggleEquipment(i)}
                                className={button}
                            >
                                {i.name} ×
                            </button>
                        ))}
                    </div>
                )}
                <div className="border-t border-[#ad9774]/30 pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-display text-xl">Pacotes prontos</h4>
                        <button
                            disabled={!inventory.length}
                            className="min-h-11 text-sm underline disabled:opacity-40"
                            onClick={() => replaceInventory([])}
                        >
                            Limpar Maleta
                        </button>
                    </div>
                    <p className="mb-3 text-sm text-slate-300">
                        Cada pacote substitui o conteúdo da maleta com itens do seu nível de acesso.
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {Object.entries(kits).map(([name, slots]) => (
                            <button key={name} className={button} onClick={() => pack(slots)}>
                                {name}
                            </button>
                        ))}
                    </div>
                </div>
            </section>
            <div role="group" aria-label="Categorias do arsenal" className="flex flex-wrap gap-2">
                {Object.entries(equipmentTabLabels).map(([tab, label]) => (
                    <button
                        key={tab}
                        className={button}
                        aria-pressed={tab === equipmentTab}
                        onClick={() => setEquipmentTab(tab)}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <div className="flex flex-wrap gap-2">
                <input
                    type="search"
                    aria-label="Buscar equipamento"
                    placeholder="Buscar nesta categoria"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="min-h-11 min-w-0 flex-auto rounded border border-[#ac9165]/45 bg-[#14131a] px-3"
                />
                <button className={button} aria-pressed={onlyPacked} onClick={() => setOnlyPacked((v) => !v)}>
                    Só Equipados
                </button>
            </div>
            {!results.length && <p role="status">Nenhum equipamento disponível para estes filtros.</p>}
            <div className="grid gap-3 sm:grid-cols-2">
                {results.map((item) => {
                    const icon =
                        equipmentTab === 'armaduras'
                            ? 'coat'
                            : equipmentTab === 'municao'
                              ? 'ammo'
                              : equipmentTab === 'itens_especiais'
                                ? 'relic'
                                : item.category.includes('Disparo')
                                  ? equipmentTab === 'armas_longas'
                                      ? 'rifle'
                                      : 'sidearm'
                                  : 'blade';
                    const selected = selectedEquipmentIds.has(item.id);
                    const badges = [`N.A. ${item.na}`, `Espaços · ${item.espacos}`];
                    if (isWeaponEquipment(item)) badges.unshift(`Dano · ${item.dano}`);
                    if (isProtectionEquipment(item)) badges.unshift(`Proteção +${item.bonusArmadura}`);
                    return (
                        <article
                            key={item.id}
                            className={
                                'space-y-3 rounded border bg-[#181821] p-4 ' +
                                (selected ? 'border-[#cca96c]' : 'border-[#9b8767]/30')
                            }
                        >
                            <div className="flex items-center gap-3">
                                <svg aria-hidden viewBox="0 0 48 32" className="h-8 w-12 shrink-0 fill-[#caaa77]">
                                    <path fillRule="evenodd" d={silhouette[icon]} />
                                </svg>
                                <div>
                                    <h3 className="font-display text-xl">{item.name}</h3>
                                    <p className="text-xs text-slate-300">{item.category}</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {[...badges, ...item.qualidades].map((s, i) => (
                                    <span
                                        key={i}
                                        className="rounded border border-[#95805b]/40 px-2 py-1 text-xs text-[#e0cda9]"
                                    >
                                        {s}
                                    </span>
                                ))}
                            </div>
                            <p className="text-sm text-slate-300">{item.descricao}</p>
                            {isAmmunitionEquipment(item) && <p className="text-sm">{item.efeito}</p>}
                            <button aria-pressed={selected} className={button} onClick={() => toggleEquipment(item)}>
                                {selected ? '✓ Na Maleta' : 'Equipar'}
                            </button>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
