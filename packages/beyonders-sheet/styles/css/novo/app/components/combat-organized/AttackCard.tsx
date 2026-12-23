import React from "react";
import { Target, ChevronRight, ChevronDown, Dice6, Edit2, Trash2, Package, RotateCcw, Flame, Plus, Disc, Sparkles, Check } from "lucide-react";
import { Attack, AttackDraft, CINZEL_STYLE, InventoryItem } from "./types";
import { cap, qualityBonus } from "./utils";
import { QUALITIES_GLOSSARY } from "../../../../../../data/equipment";
import { resolveAttackRuntime } from "../../../../../../utils/combatLogic";

function isAmmoItem(item: InventoryItem): boolean {
  const cat = (item.category || '').toLowerCase();
  const name = (item.name || '').toLowerCase();
  return (
    cat.includes('munição') ||
    cat.includes('municao') ||
    name.includes('munição') ||
    name.includes('municao') ||
    name.includes('chumbo') ||
    name.includes('cartucho') ||
    name.includes('bala') ||
    name.includes('pente') ||
    name.includes('flecha') ||
    name.includes('projétil') ||
    name.includes('projetil')
  );
}

export interface UpgradePreset {
  id: string;
  name: string;
  poolBonus?: number;
  fixedDamageBonus?: number;
  damageFormula?: string;
  damageMode?: 'add' | 'replace';
  description: string;
}

export const PRESET_WEAPON_UPGRADES: UpgradePreset[] = [
  {
    id: 'mira_precisao',
    name: 'Mira Telescópica (+2 d10)',
    poolBonus: 2,
    fixedDamageBonus: 0,
    description: '+2 dados de Ataque na Parada',
  },
  {
    id: 'grip_ergonomico',
    name: 'Grip Ergonômico (+1 d10)',
    poolBonus: 1,
    fixedDamageBonus: 0,
    description: '+1 dado de Ataque na Parada',
  },
  {
    id: 'lamina_corte',
    name: 'Encantamento de Corte / Lâmina Afiada (+2 Dano)',
    poolBonus: 0,
    fixedDamageBonus: 2,
    description: '+2 Dano Fixo',
  },
  {
    id: 'reforco_calibre',
    name: 'Reforço de Calibre / Cano Longo (+1 d10, +1 Dano)',
    poolBonus: 1,
    fixedDamageBonus: 1,
    description: '+1 Dado de Ataque e +1 Dano Fixo',
  },
  {
    id: 'municao_perfurante',
    name: 'Munição Perfurante Extra (+1d6 Dano)',
    poolBonus: 0,
    fixedDamageBonus: 0,
    damageFormula: '1d6',
    damageMode: 'add',
    description: '+1d6 Dano Extra (Soma na rolagem)',
  },
  {
    id: 'sobrenatural_fogo',
    name: 'Lâmina / Tiro Incendiário (+1d8 Fogo)',
    poolBonus: 0,
    fixedDamageBonus: 0,
    damageFormula: '1d8',
    damageMode: 'add',
    description: '+1d8 Dano Elemental Místico',
  },
  {
    id: 'sobrescrever_dano',
    name: 'Melhoria Arcana (Substituir para 2d10 Dano)',
    poolBonus: 0,
    fixedDamageBonus: 0,
    damageFormula: '2d10',
    damageMode: 'replace',
    description: 'Substitui o dano base da arma por 2d10',
  },
];

export interface AttackCardProps {
  atk: Attack;
  pool: number;
  isOpen: boolean;
  rolling: string | null;
  setWeaponModal: (draft: AttackDraft) => void;
  setOpenAttack: (id: string | null) => void;
  mythicCost?: string;
  rollAttack: (atk: Attack, mythic?: boolean) => void;
  getAttr: (name: string) => number;
  getSkill: (name: string) => number;
  addUpgradeToAttack: (id: string) => void;
  updateUpgradeOnAttack: (id: string, upId: string, patch: Partial<NonNullable<Attack["upgrades"]>[number]>) => void;
  removeUpgradeFromAttack: (id: string, upId: string) => void;
  handleDeleteAttack: (id: string) => void;
  updateAttackById?: (id: string, updater: (a: Attack) => Attack) => void;
  inventoryItems?: InventoryItem[];
  onUpdateInventoryItems?: (items: InventoryItem[]) => void;
}

export function AttackCard({
  atk,
  pool,
  isOpen,
  rolling,
  setWeaponModal,
  setOpenAttack,
  mythicCost,
  rollAttack,
  getAttr,
  getSkill,
  addUpgradeToAttack,
  updateUpgradeOnAttack,
  removeUpgradeFromAttack,
  handleDeleteAttack,
  updateAttackById,
  inventoryItems,
  onUpdateInventoryItems,
}: AttackCardProps) {
  const [expandedUpgradeIds, setExpandedUpgradeIds] = React.useState<Record<string, boolean>>({});

  const toggleUpgradeExpanded = (upId: string) => {
    setExpandedUpgradeIds(prev => ({ ...prev, [upId]: !prev[upId] }));
  };

  const ammoReserveItems = (inventoryItems || []).filter(isAmmoItem);
  const totalReserveAmmo = ammoReserveItems.reduce((acc, item) => acc + Math.max(0, item.quantity || 0), 0);

  const handleReload = () => {
    const max = atk.maxAmmo || 6;
    const current = atk.ammo ?? max;
    const needed = Math.max(0, max - current);

    if (needed > 0 && ammoReserveItems.length > 0 && onUpdateInventoryItems && inventoryItems) {
      let remainingNeeded = needed;
      const updatedInv = inventoryItems.map(item => {
        if (remainingNeeded <= 0 || !isAmmoItem(item)) return item;
        const qty = Math.max(0, item.quantity || 0);
        if (qty <= 0) return item;
        const take = Math.min(qty, remainingNeeded);
        remainingNeeded -= take;
        return { ...item, quantity: qty - take };
      });
      onUpdateInventoryItems(updatedInv);
    }

    updateAttackById?.(atk.id, (a) => ({ ...a, ammo: max }));
  };

  const runtime = resolveAttackRuntime({
    attack: atk,
    attributeValue: getAttr(atk.attribute),
    secondaryAttributeValue: atk.secondaryAttribute ? getAttr(atk.secondaryAttribute) : 0,
    skillValue: getSkill(atk.skill),
  });

  const calculatedDamageDisplay = (() => {
    let base = runtime.damageFormula || atk.damageFormula || "1d6";
    if (runtime.damageFlatBonus > 0) {
      base = `${base} + ${runtime.damageFlatBonus}`;
    }
    return base;
  })();

  const maxSlots = (() => {
    const q = (atk.quality || '').toLowerCase();
    if (q.includes('místico') || q.includes('mistico') || q.includes('lendário') || q.includes('lendario')) return 3;
    if (q.includes('épico') || q.includes('epico') || q.includes('raro')) return 2;
    return 1;
  })();

  const rarityClass = (() => {
    const q = (atk.quality || '').toLowerCase();
    if (q.includes('místico') || q.includes('mistico') || q.includes('lendário')) return 'weapon-rarity--mystic';
    if (q.includes('épico') || q.includes('epico')) return 'weapon-rarity--epic';
    if (q.includes('raro')) return 'weapon-rarity--rare';
    if (q.includes('incomum')) return 'weapon-rarity--uncommon';
    return 'weapon-rarity--common';
  })();

  const activeUpgrades = (atk.upgrades || []).filter(u => u.unlocked !== false);

  return (
    <div className={`weapon-card weapon-card--glass ${rarityClass} rounded-xl overflow-hidden`}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          setOpenAttack(isOpen ? null : atk.id);
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpenAttack(isOpen ? null : atk.id);
          }
        }}
        className="p-3.5 flex flex-wrap items-center justify-between cursor-pointer hover:bg-zinc-800/30 transition-colors gap-2.5 sm:gap-3"
      >
        <div className="flex min-w-0 grow basis-40 items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-950/40 border border-red-900/40 flex items-center justify-center text-red-400 shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-zinc-100 wrap-anywhere">{atk.name}</span>
              {atk.inventoryItemId != null && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-950/50 border border-emerald-800/50 text-emerald-300 font-medium">
                  Inventário
                </span>
              )}
              {Boolean(atk.maxAmmo && atk.maxAmmo > 0) && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono border flex items-center gap-1.5 shadow-sm ${
                    (atk.ammo ?? atk.maxAmmo) <= 0
                      ? "bg-red-950/80 border-red-800/90 text-red-300 font-extrabold animate-pulse"
                      : (atk.ammo ?? atk.maxAmmo) <= Math.ceil(atk.maxAmmo / 3)
                      ? "bg-amber-950/80 border-amber-700/80 text-amber-300 font-bold"
                      : "bg-zinc-900/90 border-zinc-700/70 text-amber-300"
                  }`}
                >
                  <Disc className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>{atk.ammo ?? atk.maxAmmo} / {atk.maxAmmo}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Dano: <strong className="text-amber-300 font-bold">{calculatedDamageDisplay}</strong>
            </p>
          </div>
        </div>

        <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              rollAttack(atk);
            }}
            disabled={rolling === atk.id}
            className="w-8 h-8 rounded-lg bg-red-950/50 border border-red-800/60 text-red-300 hover:bg-red-900/60 flex items-center justify-center transition-colors disabled:opacity-40"
            title="Rolar Ataque"
          >
            <Dice6 className="w-4 h-4" />
          </button>
          {mythicCost && <button type="button" disabled={rolling === atk.id}
            className="order-last min-h-8 max-w-full whitespace-normal rounded-lg border border-violet-700 px-2 py-1 text-xs text-violet-200 sm:order-none"
            onClick={event => { event.stopPropagation(); rollAttack(atk, true); }}>
            Sincronia Mítica · {mythicCost}
          </button>}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setWeaponModal(atk);
            }}
            className="w-8 h-8 rounded-lg bg-zinc-800/80 border border-zinc-700/60 text-zinc-300 hover:bg-zinc-700 flex items-center justify-center transition-colors"
            title="Editar Arma"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <ChevronRight className={`w-4 h-4 text-zinc-500 transition-transform ${isOpen ? "rotate-90" : ""}`} />
        </div>
      </div>

      {isOpen && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-zinc-800/40 bg-zinc-950/40">
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-2.5">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Parada de Ataque</span>
              <span className="text-lg font-bold text-zinc-100">{runtime.attackPool}</span>
            </div>
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-2.5">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Qualidade</span>
              <span className="text-sm font-semibold text-zinc-200">{atk.quality || "Comum"}</span>
            </div>
          </div>

          {/* Slots de Melhoria Rúnicos */}
          <div className="weapon-slots-container">
            <div className="weapon-slots-header">
              <span className="weapon-slots-title">Slots ({activeUpgrades.length}/{maxSlots}):</span>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: maxSlots }).map((_, i) => {
                  const up = activeUpgrades[i];
                  const isActive = Boolean(up);
                  return (
                    <div
                      key={i}
                      title={up ? `Slot ${i + 1}: ${up.name}` : `Slot ${i + 1}: Vazio`}
                      className={`weapon-slot ${isActive ? 'weapon-slot--active' : 'weapon-slot--empty'}`}
                    >
                      {isActive ? <Sparkles className="weapon-slot__icon" /> : <span className="text-[10px] text-zinc-600">⬡</span>}
                    </div>
                  );
                })}
              </div>
            </div>
            {activeUpgrades.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-zinc-800/40">
                {activeUpgrades.map(up => (
                  <div key={up.id} className="weapon-upgrade-badge">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{up.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Gerenciamento de Munição / Pente */}
          {Boolean(atk.maxAmmo && atk.maxAmmo > 0) && (
            <div className="rounded-xl border border-amber-900/30 bg-gradient-to-br from-amber-950/20 via-zinc-900/80 to-zinc-950 p-3.5 space-y-3 shadow-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                {/* Esquerda: Status do Tambor + Reserva */}
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <Disc className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[11px] font-bold text-amber-400/90 uppercase tracking-wider">
                      Tambor:
                    </span>
                    <span className={`text-xs font-mono font-extrabold px-2 py-0.5 rounded-md bg-zinc-950 border shadow-inner ${
                      (atk.ammo ?? atk.maxAmmo) <= 0 ? "text-red-400 border-red-800/80" : "text-amber-300 border-amber-800/50"
                    }`}>
                      {atk.ammo ?? atk.maxAmmo} / {atk.maxAmmo}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950/80 border border-zinc-800 text-xs text-zinc-300">
                    <Package className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-zinc-400">Reserva:</span>
                    <strong className={`font-mono font-bold ${totalReserveAmmo > 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {totalReserveAmmo}
                    </strong>
                  </div>
                </div>

                {/* Direita: Botões de Ação */}
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => updateAttackById?.(atk.id, (a) => ({ ...a, ammo: Math.max(0, (a.ammo ?? a.maxAmmo ?? 6) - 1) }))}
                    disabled={(atk.ammo ?? atk.maxAmmo) <= 0}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 text-xs font-semibold hover:bg-red-900/60 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none shadow-sm"
                    title="Gastar 1 bala"
                  >
                    <Flame className="w-3.5 h-3.5 text-red-400" />
                    <span>-1</span>
                  </button>

                  <button
                    onClick={() => updateAttackById?.(atk.id, (a) => ({ ...a, ammo: Math.min(a.maxAmmo || 99, (a.ammo ?? 0) + 1) }))}
                    disabled={(atk.ammo ?? atk.maxAmmo) >= atk.maxAmmo}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800/80 border border-zinc-700/60 text-zinc-300 text-xs font-semibold hover:bg-zinc-700/80 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none shadow-sm"
                    title="Adicionar 1 bala"
                  >
                    <Plus className="w-3.5 h-3.5 text-zinc-400" />
                    <span>+1</span>
                  </button>

                  <button
                    onClick={handleReload}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-950/80 to-amber-900/70 border border-amber-700/60 text-amber-300 text-xs font-bold hover:from-amber-900 hover:to-amber-800 active:scale-95 transition-all shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                    title="Recarregar e consumir do inventário"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Recarregar ({atk.maxAmmo})</span>
                  </button>
                </div>
              </div>

              {/* Detalhamento dos Tipos de Munição no Estoque */}
              {ammoReserveItems.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-zinc-400 pt-0.5">
                  <span className="text-zinc-500 font-medium">Tipos no inventário:</span>
                  {ammoReserveItems.map(it => (
                    <span key={it.id} className="px-2 py-0.5 rounded-md bg-zinc-950/90 text-amber-300/90 border border-amber-900/30 font-mono">
                      {it.name} ({it.quantity})
                    </span>
                  ))}
                </div>
              )}

              {/* Indicadores Visuais de Balas Sleek */}
              {(atk.maxAmmo || 0) <= 18 ? (
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {Array.from({ length: atk.maxAmmo || 0 }).map((_, idx) => {
                    const isLoaded = idx < (atk.ammo ?? atk.maxAmmo ?? 0);
                    return (
                      <div
                        key={idx}
                        title={isLoaded ? `Bala ${idx + 1} Carregada` : `Bala ${idx + 1} Vazia`}
                        className={`w-3.5 h-5 rounded-[3px] border transition-all duration-300 flex items-center justify-center ${
                          isLoaded
                            ? "bg-gradient-to-t from-amber-700 via-amber-500 to-yellow-300 border-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                            : "bg-zinc-950 border-zinc-800/80 opacity-30"
                        }`}
                      >
                        {isLoaded && <div className="w-1 h-2 rounded-full bg-yellow-100/60" />}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="w-full bg-zinc-950 h-2.5 rounded-full overflow-hidden border border-zinc-800 p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-300 transition-all duration-300 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                    style={{ width: `${Math.min(100, Math.max(0, (((atk.ammo ?? atk.maxAmmo) / (atk.maxAmmo || 1)) * 100)))}%` }}
                  />
                </div>
              )}
            </div>
          )}
          <p className="text-xs text-zinc-500">
            {cap(atk.attribute)} {getAttr(atk.attribute)}
            {atk.skill ? ` + ${atk.skill} ${getSkill(atk.skill)}` : ""}
            {atk.bonusAttack > 0 ? ` + Bônus ${atk.bonusAttack}` : ""}
            {qualityBonus(atk.quality) > 0 ? ` + Qualidade ${qualityBonus(atk.quality)}` : ""}
            {atk.secondaryAttribute
              ? ` + ${cap(atk.secondaryAttribute)} ${getAttr(atk.secondaryAttribute)}`
              : ""}
          </p>
          {/* Qualidades Especiais */}
          {atk.specialQualities && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-amber-400/90">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Qualidades Especiais</span>
              </div>
              <div className="space-y-2">
                {atk.specialQualities.split(',').map((q, idx) => {
                  const trimmed = q.trim();
                  if (!trimmed) return null;

                  let title = trimmed;
                  let inlineDesc = '';
                  if (trimmed.includes(':')) {
                    const parts = trimmed.split(':');
                    title = parts[0].trim();
                    inlineDesc = parts.slice(1).join(':').trim();
                  }

                  let desc = inlineDesc || QUALITIES_GLOSSARY[title] || '';
                  if (!desc && !inlineDesc) {
                    const key = Object.keys(QUALITIES_GLOSSARY).find(k => k.toLowerCase() === title.toLowerCase());
                    if (key) desc = QUALITIES_GLOSSARY[key];
                  }

                  if (desc) {
                    return (
                      <div key={idx} className="border-l-2 border-amber-600/70 pl-3 py-1 space-y-0.5">
                        <div className="flex items-center gap-1.5 font-bold text-xs text-amber-300">
                          <span>{title}</span>
                        </div>
                        <p className="text-xs text-zinc-300/90 leading-relaxed">
                          {desc}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div key={idx} className="inline-flex items-center mr-1.5 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/40 text-amber-300 border border-amber-800/40 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{title}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {atk.enhancements && (
            <p className="text-xs text-zinc-500">
              <span className="text-zinc-400">Aprimoramentos:</span> {atk.enhancements}
            </p>
          )}

          {atk.id !== 'unarmed_dynamic' && (
            <div className="space-y-2.5 pt-2 border-t border-zinc-800/60">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-amber-400">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Upgrades de Ataque</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap flex-1 sm:flex-none justify-end">
                  <div className="relative inline-flex items-center flex-1 sm:flex-none min-w-[210px]">
                    <Sparkles className="absolute left-3 w-3.5 h-3.5 text-amber-400 pointer-events-none z-10" />
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        const presetId = e.target.value;
                        if (!presetId) return;
                        const preset = PRESET_WEAPON_UPGRADES.find(p => p.id === presetId);
                        if (preset && updateAttackById) {
                          const newUpId = `up_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
                          const newUp = {
                            id: newUpId,
                            name: preset.name,
                            unlocked: true,
                            currentLevel: 1,
                            maxLevel: 5,
                            poolBonus: preset.poolBonus ?? 0,
                            fixedDamageBonus: preset.fixedDamageBonus ?? 0,
                            damageFormula: preset.damageFormula ?? '',
                            damageMode: preset.damageMode ?? 'add',
                            note: preset.description,
                          };
                          updateAttackById(atk.id, (a) => ({
                            ...a,
                            upgrades: [...(a.upgrades || []), newUp],
                          }));
                          setExpandedUpgradeIds(prev => ({ ...prev, [newUpId]: true }));
                        }
                        e.target.value = "";
                      }}
                      className="weapon-upgrade-select w-full"
                    >
                      <option value="" disabled>Adicionar Melhoria Pronta...</option>
                      {PRESET_WEAPON_UPGRADES.map(p => (
                        <option key={p.id} value={p.id} style={{ background: '#121218', color: '#fcd34d' }}>
                          {p.name} — {p.description}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 w-3.5 h-3.5 text-amber-400/80 pointer-events-none z-10" />
                  </div>

                  <button
                    onClick={() => {
                      if (addUpgradeToAttack) {
                        addUpgradeToAttack(atk.id);
                      }
                    }}
                    className="weapon-upgrade-btn shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Novo Customizado</span>
                  </button>
                </div>
              </div>

              {(atk.upgrades || []).length > 0 && (
                <div className="space-y-2.5">
                  {(atk.upgrades || []).map((up) => {
                    const isExpanded = expandedUpgradeIds[up.id] ?? false;
                    return (
                      <div key={up.id} className="weapon-upgrade-card space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => toggleUpgradeExpanded(up.id)}
                            className="p-1 rounded text-amber-400 hover:bg-amber-950/40 transition-colors flex items-center gap-1 cursor-pointer"
                            title={isExpanded ? "Recolher melhoria" : "Expandir melhoria"}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-amber-400" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-amber-400" />
                            )}
                          </button>

                          <input
                            value={up.name}
                            onChange={(e) => updateUpgradeOnAttack(atk.id, up.id, { name: e.target.value })}
                            placeholder="Nome da Melhoria"
                            className="flex-1 min-w-[140px] bg-transparent border-b border-zinc-700/60 px-1.5 py-0.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                          />

                          {!isExpanded && (
                            <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-400 bg-zinc-950/60 px-2 py-0.5 rounded border border-zinc-800/60">
                              {Boolean(up.poolBonus) && <span className="text-emerald-400">+{up.poolBonus} d10</span>}
                              {Boolean(up.fixedDamageBonus) && <span className="text-amber-400">+{up.fixedDamageBonus} Dano</span>}
                              {Boolean(up.damageFormula) && <span className="text-amber-300">{up.damageFormula}</span>}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => updateUpgradeOnAttack(atk.id, up.id, { unlocked: !(up.unlocked !== false) })}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1 transition-all cursor-pointer ${
                              up.unlocked !== false
                                ? "bg-amber-950/80 border-amber-500/80 text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.3)]"
                                : "bg-zinc-950 border-zinc-800 text-zinc-500 opacity-60"
                            }`}
                          >
                            <Check className={`w-3 h-3 ${up.unlocked !== false ? "opacity-100" : "opacity-0"}`} />
                            <span>{up.unlocked !== false ? "Ativo" : "Inativo"}</span>
                          </button>

                          <button
                            onClick={() => removeUpgradeFromAttack(atk.id, up.id)}
                            className="p-1 text-red-400/80 hover:text-red-300 hover:bg-red-950/50 rounded transition-colors"
                            title="Remover melhoria"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="flex items-center gap-2 flex-wrap text-xs text-zinc-400 pt-2 border-t border-zinc-800/50">
                            <div className="weapon-upgrade-input-box">
                              <label>Nível</label>
                              <input
                                type="number"
                                value={up.currentLevel || 1}
                                onChange={(e) => updateUpgradeOnAttack(atk.id, up.id, { currentLevel: Math.max(1, Number(e.target.value || 1)) })}
                              />
                            </div>

                            <div className="weapon-upgrade-input-box">
                              <label>+d10</label>
                              <input
                                type="number"
                                value={up.poolBonus || 0}
                                onChange={(e) => updateUpgradeOnAttack(atk.id, up.id, { poolBonus: Number(e.target.value || 0) })}
                                style={{ color: '#4ade80' }}
                              />
                            </div>

                            <div className="weapon-upgrade-input-box">
                              <label>+Dano</label>
                              <input
                                type="number"
                                value={up.fixedDamageBonus || 0}
                                onChange={(e) => updateUpgradeOnAttack(atk.id, up.id, { fixedDamageBonus: Number(e.target.value || 0) })}
                                style={{ color: '#fbbf24' }}
                              />
                            </div>

                            <select
                              value={up.damageMode || "add"}
                              onChange={(e) => updateUpgradeOnAttack(atk.id, up.id, { damageMode: e.target.value as "add" | "replace" })}
                              className="weapon-upgrade-select"
                            >
                              <option value="add">Somar Dano (+)</option>
                              <option value="replace">Substituir Dano (:=)</option>
                            </select>

                            <input
                              value={up.damageFormula || ""}
                              onChange={(e) => updateUpgradeOnAttack(atk.id, up.id, { damageFormula: e.target.value })}
                              placeholder="Fórmula extra (ex: 1d6, 1d8...)"
                              className="weapon-modal-input flex-1 min-w-[160px]"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {atk.id !== 'unarmed_dynamic' && (
            <div className="flex justify-end pt-1 border-t border-zinc-800/40">
              <button
                onClick={() => handleDeleteAttack(atk.id)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-red-400/80 hover:text-red-300 hover:bg-red-950/40 transition-colors font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" /> Excluir Arma
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
