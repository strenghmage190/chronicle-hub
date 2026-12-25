import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Search, Package, Check } from 'lucide-react';

// Import real equipment data
import {
  ARMAS_UMA_MAO,
  ARMAS_HASTE,
  LAMINAS_PESADAS,
  ARMAS_ESMAGADORAS,
  ARMAS_EXOTICAS,
  ARMAS_DISPARO_UMA_MAO,
  ARMAS_DISPARO_DUAS_MAOS,
  ARMADURAS,
  ESCUDOS,
  MUNICAO,
  WEAPON_MODIFICATIONS,
  QUALITIES_GLOSSARY,
  type Weapon,
  type WeaponModification,
} from '../../../../data/equipment';
import { InventoryItem as SharedInventoryItem } from '../../../../types';

const RANGED_WEAPON_CATEGORIES = new Set<Weapon['category']>([
  'Arma de Disparo (1 Mão)',
  'Arma de Disparo (2 Mãos)',
]);

// Inventory item shape used by this modal
interface ModalInventoryItem {
  id: string;
  name: string;
  type: string; // normalized type used by tabs (e.g. 'Arma', 'Armadura', 'Munição')
  cost: number;
  description: string;
  na?: number;
  espacos?: number;
  grade?: 0 | 1 | 2 | 3;
  qualidades?: string[];
  weaponSource?: Weapon;
  armorSource?: any;
  shieldSource?: any;
  ammoSource?: any;
  modificationSource?: WeaponModification;
}

// Build a combined equipment list from the typed exports
const buildEquipmentList = (): ModalInventoryItem[] => {
  const weapons = [
    ...ARMAS_UMA_MAO,
    ...ARMAS_HASTE,
    ...LAMINAS_PESADAS,
    ...ARMAS_ESMAGADORAS,
    ...ARMAS_EXOTICAS,
    ...ARMAS_DISPARO_UMA_MAO,
    ...ARMAS_DISPARO_DUAS_MAOS,
  ];

  const armors = [...ARMADURAS];
  const shields = [...ESCUDOS];
  const ammo = [...MUNICAO];

  const mappedWeapons: ModalInventoryItem[] = weapons.map(w => ({
    id: String((w as any).id),
    name: w.name,
    type: 'Arma',
    cost: 0,
    description: w.descricao || (w as any).descricao || '',
    na: (w as any).na,
    espacos: (w as any).espacos,
    qualidades: (w as any).qualidades,
    weaponSource: w,
  }));

  const mappedArmors: ModalInventoryItem[] = armors.map(a => ({
    id: String((a as any).id),
    name: a.name,
    type: 'Armadura',
    cost: 0,
    description: a.descricao || '',
    na: (a as any).na,
    espacos: (a as any).espacos,
    qualidades: (a as any).qualidades,
    armorSource: a,
  }));

  const mappedShields: ModalInventoryItem[] = shields.map(s => ({
    id: String((s as any).id),
    name: s.name,
    type: 'Escudo',
    cost: 0,
    description: s.descricao || '',
    na: (s as any).na,
    espacos: (s as any).espacos,
    qualidades: (s as any).qualidades,
    shieldSource: s,
  }));

  const mappedAmmo: ModalInventoryItem[] = ammo.map(m => ({
    id: String((m as any).id),
    name: m.name,
    type: 'Munição',
    cost: 0,
    description: m.descricao || '',
    na: (m as any).na,
    espacos: (m as any).espacos,
    qualidades: (m as any).qualidades,
    ammoSource: m,
  }));

  const mappedMods: ModalInventoryItem[] = WEAPON_MODIFICATIONS.map(mod => ({
    id: String(mod.id),
    name: mod.name,
    type: 'Melhoria',
    cost: mod.custo,
    description: mod.efeito || mod.descricao || '',
    na: typeof mod.na === 'number' ? mod.na : undefined,
    espacos: mod.espacos,
    qualidades: mod.qualidades,
    modificationSource: mod,
  }));

  // Combine all and include any unique items
  return [
    ...mappedWeapons,
    ...mappedArmors,
    ...mappedShields,
    ...mappedAmmo,
    ...mappedMods,
  ];
};

const EQUIPMENT_DB: ModalInventoryItem[] = buildEquipmentList();

const CATEGORIES = ['Todos', 'Arma', 'Armadura', 'Escudo', 'Munição', 'Melhoria', 'Material', 'Acessório', 'Consumível', 'Artefato'];

interface AddEquipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (items: SharedInventoryItem[]) => void;
  onAddWeaponToCombat?: (weapon: any) => void;
}

export const AddEquipmentModal: React.FC<AddEquipmentModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [activeTab, setActiveTab] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState<ModalInventoryItem[]>([]);

  const handleClose = () => {
    setSelectedItems([]);
    onClose();
  };


  // Filtra itens usando o equipamento real
  const filteredItems = useMemo(() => {
    return EQUIPMENT_DB.filter(item => {
      const matchCategory = activeTab === 'Todos' || item.type === activeTab;
      const q = searchTerm.trim().toLowerCase();
      const matchText = !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      return matchCategory && matchText;
    });
  }, [activeTab, searchTerm]);

  const toggleSelection = (item: ModalInventoryItem) => {
    setSelectedItems(prev =>
      prev.find(i => i.id === item.id)
        ? prev.filter(i => i.id !== item.id)
        : [...prev, item]
    );
  };

  const handleConfirm = () => {
    if (typeof onAdd !== 'function') return;
    const selectedMods = selectedItems.filter(i => i.modificationSource);
    const selectedWeapons = selectedItems.filter(i => i.weaponSource);
    const shouldApplyModsToWeapons = selectedMods.length > 0 && selectedWeapons.length > 0;
    const mergedModQualities = Array.from(new Set(selectedMods.flatMap(i => i.qualidades || [])));
    const mergedModNames = selectedMods.map(i => i.name).join(', ');

    const itemsToPersist = shouldApplyModsToWeapons
      ? selectedItems.filter(i => !i.modificationSource)
      : selectedItems;

    const base = Date.now();
    const payload: SharedInventoryItem[] = itemsToPersist.map((i, idx) => {
      const newItem: SharedInventoryItem = {
        id: base + idx,
        name: i.name,
        quantity: 1,
        category: i.type,
        description: i.description,
        imageUrl: '',
        na: i.na,
        peso: i.espacos,
      };

      if (i.weaponSource) {
        const baseQualities = [i.weaponSource.tipo, ...(i.weaponSource.qualidades || [])];
        const specialQualities = shouldApplyModsToWeapons
          ? Array.from(new Set([...baseQualities, ...mergedModQualities])).filter(Boolean)
          : baseQualities.filter(Boolean);
        newItem.weaponData = {
          damageFormula: i.weaponSource.dano,
          skill: '',
          attribute: RANGED_WEAPON_CATEGORIES.has(i.weaponSource.category) ? 'destreza' : 'forca',
          secondaryAttribute: '',
          quality: 'Comum',
          bonusAttack: 0,
          range: i.weaponSource.alcance || '',
          specialQualities: specialQualities.join(', '),
          enhancements: shouldApplyModsToWeapons ? mergedModNames : '',
          ammo: i.weaponSource.municao || 0,
          maxAmmo: i.weaponSource.municao || 0,
        };

        if (shouldApplyModsToWeapons && mergedModNames) {
          newItem.description = [i.description, `Melhorias aplicadas: ${mergedModNames}`].filter(Boolean).join('\n');
        }
      }

      return newItem;
    });

    onAdd(payload);
    setSelectedItems([]);
    handleClose();
  };

  if (!isOpen) return null;

  const totalCost = selectedItems.reduce((acc, i) => acc + (i.cost || 0), 0);
  const selectedModsCount = selectedItems.filter(i => i.modificationSource).length;
  const selectedWeaponsCount = selectedItems.filter(i => i.weaponSource).length;
  const willAutoApplyMods = selectedModsCount > 0 && selectedWeaponsCount > 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-modal)] overflow-y-auto bg-black/80 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div className="flex min-h-full items-center justify-center p-3">
      <div
        className="w-full max-w-5xl flex flex-col bg-zinc-950 border border-zinc-800/70 rounded-2xl overflow-hidden shadow-2xl"
        style={{ maxHeight: 'min(90svh, 90vh)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/50 shrink-0">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-red-400" />
            <h3 className="text-sm font-semibold text-zinc-100" style={{ fontFamily: "'Cinzel', serif" }}>
              Arsenais da Igreja
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 rounded-lg bg-zinc-800/60 flex items-center justify-center text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* ── Category tabs + search ── */}
        <div className="px-5 pt-3 pb-2 border-b border-zinc-800/40 shrink-0 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                  activeTab === cat
                    ? 'bg-red-600 text-white'
                    : 'bg-zinc-800/60 text-zinc-500 hover:bg-zinc-700/60 border border-zinc-700/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar nos arquivos da Igreja..."
              className="w-full bg-zinc-900 border border-zinc-700/50 rounded-xl pl-9 pr-4 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-red-700/50 transition-colors"
            />
          </div>
        </div>

        {/* ── Body: item list + sidebar ── */}
        <div className="flex flex-1 overflow-hidden min-h-0">

          {/* Item list */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5">
            {filteredItems.length === 0 && (
              <p className="text-center py-12 text-zinc-600 text-sm" style={{ fontFamily: "'Cinzel', serif" }}>
                — Nenhum registro encontrado nos arquivos da Igreja —
              </p>
            )}
            {filteredItems.map(item => {
              const isSelected = selectedItems.some(i => i.id === item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleSelection(item)}
                  className={`w-full text-left flex items-start gap-3 px-4 py-3 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-red-950/30 border-red-700/50'
                      : 'bg-zinc-900/40 border-zinc-800/40 hover:border-zinc-700/60 hover:bg-zinc-800/30'
                  }`}
                >
                  {/* checkbox circle */}
                  <div className={`mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
                    isSelected ? 'border-red-500 bg-red-600' : 'border-zinc-600'
                  }`}>
                    {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-zinc-100">{item.name}</span>
                      {typeof item.na !== 'undefined' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-900/40 text-amber-400 border border-amber-800/40">
                          NA {item.na}
                        </span>
                      )}
                      {typeof item.espacos !== 'undefined' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                          {item.espacos} esp
                        </span>
                      )}
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/60 text-zinc-500">
                        {item.type}
                      </span>
                      {item.weaponSource && (
                        <>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-950/40 text-red-400 border border-red-900/40 font-mono">
                            {item.weaponSource.dano}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-950/40 text-blue-400 border border-blue-900/40">
                            {item.weaponSource.tipo}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">
                            Crít: {item.weaponSource.critico}
                          </span>
                          {item.weaponSource.alcance && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950/40 text-purple-400 border border-purple-900/40">
                              Alc: {item.weaponSource.alcance}
                            </span>
                          )}
                          {typeof item.weaponSource.municao === 'number' && item.weaponSource.municao > 0 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-950/40 text-yellow-400 border border-yellow-900/40">
                              Mun: {item.weaponSource.municao}
                            </span>
                          )}
                        </>
                      )}
                      {(item.armorSource || item.shieldSource) && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 font-mono">
                          +{item.armorSource?.bonusArmadura ?? item.shieldSource?.bonusArmadura ?? 0} Defesa
                        </span>
                      )}
                      {item.ammoSource && (
                        <>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-950/40 text-yellow-400 border border-yellow-900/40 font-mono">
                            Qtd: {item.ammoSource.quantidade}
                          </span>
                          {item.ammoSource.efeito && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
                              {item.ammoSource.efeito}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-zinc-400 leading-snug">{item.description}</p>
                    )}
                    {item.qualidades && item.qualidades.length > 0 && (
                      <div className="mt-1.5 pt-1.5 border-t border-zinc-800/40 space-y-1">
                        <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block">Qualidades:</span>
                        <div className="flex flex-wrap gap-1">
                          {item.qualidades.map(q => {
                            const trimmed = q.trim();
                            let desc = QUALITIES_GLOSSARY[trimmed] || '';
                            if (!desc) {
                              const key = Object.keys(QUALITIES_GLOSSARY).find(k => k.toLowerCase() === trimmed.toLowerCase());
                              if (key) desc = QUALITIES_GLOSSARY[key];
                            }
                            return (
                              <span
                                key={q}
                                title={desc}
                                className="cursor-help text-[10px] px-1.5 py-0.5 rounded bg-red-950/20 text-red-400 border border-red-900/30 transition-colors hover:bg-red-950/40"
                              >
                                <strong>{q}</strong>{desc ? `: ${desc}` : ''}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selection sidebar */}
          <div className="w-56 border-l border-zinc-800/50 flex flex-col shrink-0">
            <div className="px-4 py-3 border-b border-zinc-800/40 shrink-0">
              <p className="text-[10px] uppercase tracking-widest text-zinc-500" style={{ fontFamily: "'Cinzel', serif" }}>
                Selecionados
              </p>
              <p className="text-xl text-red-400 tabular-nums" style={{ fontFamily: "'Cinzel', serif" }}>
                {selectedItems.length}
                <span className="text-xs text-zinc-600 ml-1">iten(s)</span>
              </p>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
              {selectedItems.length === 0 && (
                <p className="text-xs text-zinc-600 italic text-center mt-4">O vazio permeia a lista...</p>
              )}
              {selectedItems.map(item => (
                <div key={item.id} className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg bg-zinc-900/40 border border-zinc-800/40 group">
                  <span className="text-xs text-zinc-300 truncate flex-1">{item.name}</span>
                  <button
                    onClick={() => toggleSelection(item)}
                    className="w-4 h-4 rounded flex items-center justify-center text-zinc-600 hover:text-red-400 transition-colors shrink-0"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            {totalCost > 0 && (
              <div className="px-4 py-2 border-t border-zinc-800/40 shrink-0">
                <p className="text-xs text-zinc-500">Total: <span className="text-amber-400">₤ {totalCost}</span></p>
              </div>
            )}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-zinc-800/50 shrink-0">
          {willAutoApplyMods && (
            <p className="text-xs text-amber-400/80">
              {selectedModsCount} melhoria(s) serao aplicadas automaticamente em {selectedWeaponsCount} arma(s).
            </p>
          )}
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-xl border border-zinc-700 text-zinc-400 text-sm hover:bg-zinc-800/60 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={selectedItems.length === 0}
            className="px-5 py-2 rounded-xl bg-red-900/40 border border-red-700/50 text-red-300 text-sm hover:bg-red-900/60 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Package className="w-3.5 h-3.5" />
            Adicionar ao Inventário ({selectedItems.length})
          </button>
        </div>
      </div>
      </div>
    </div>,
    document.querySelector(".beyonders-sheet") ?? document.body
  );
};
