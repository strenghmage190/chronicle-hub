import { useState, useMemo, memo } from "react";
import { Package, Scroll, Gem, Coins, Plus, Minus, ChevronRight, Trash2, Wrench, ChevronDown, X, Sword, Shield, Sparkles, Flame, Dice6, CheckCircle, Ban, AlertOctagon, AlertTriangle, Circle, ShieldCheck, Disc } from "lucide-react";
import { InventoryItem, Artifact, Money, WeaponCombatData, ItemCondition } from "../../../../../types";
import { AddEquipmentModal } from '../../../../../src/features/crafting/components/AddEquipmentModal';
import { Amuleto } from "../../../../../types";
import { MinorForgeModal, ForgeLearnedParticles } from '../../../../../src/features/crafting/components/MinorForgeModal';
import {
  ARMAS_UMA_MAO, ARMAS_HASTE, LAMINAS_PESADAS, ARMAS_ESMAGADORAS,
  ARMAS_EXOTICAS, ARMAS_DISPARO_UMA_MAO, ARMAS_DISPARO_DUAS_MAOS,
  type Weapon,
} from "../../../../../data/equipment";
import { CONDITION_CONFIG, normalizeCondition } from "../../../../../components/sheet/AdventureInventory";

function ConditionIcon({ condition, className }: { condition: ItemCondition; className?: string }) {
  const icons: Record<ItemCondition, React.ReactNode> = {
    'Quebrado': <Ban className={className} />,
    'Defeituoso': <AlertOctagon className={className} />,
    'Comprometido': <AlertTriangle className={className} />,
    'Padrão': <Circle className={className} />,
    'Superior': <ShieldCheck className={className} />,
    'Obra-Prima': <Gem className={className} />,
  };
  return <>{icons[condition]}</>;
}

export function isAmmoItem(item: InventoryItem): boolean {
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

const ALL_CATALOG_WEAPONS: Weapon[] = [
  ...ARMAS_UMA_MAO, ...ARMAS_HASTE, ...LAMINAS_PESADAS, ...ARMAS_ESMAGADORAS,
  ...ARMAS_EXOTICAS, ...ARMAS_DISPARO_UMA_MAO, ...ARMAS_DISPARO_DUAS_MAOS,
];

const RANGED_CATEGORIES = new Set(['Arma de Disparo (1 Mão)', 'Arma de Disparo (2 Mãos)']);

function findCatalogWeapon(name: string): Weapon | undefined {
  const norm = name.toLowerCase().trim();
  return ALL_CATALOG_WEAPONS.find(w => w.name.toLowerCase() === norm);
}

function catalogToWeaponData(w: Weapon): WeaponCombatData {
  const quals = [...w.qualidades];
  if (w.tipo) quals.unshift(w.tipo);
  return {
    damageFormula: w.dano,
    skill: '',
    attribute: RANGED_CATEGORIES.has(w.category) ? 'destreza' : 'forca',
    secondaryAttribute: '',
    quality: 'Comum',
    bonusAttack: 0,
    range: w.alcance ?? '',
    specialQualities: quals.join(', '),
    enhancements: '',
    ammo: w.municao ?? 0,
    maxAmmo: w.municao ?? 0,
  };
}

// ── constants ─────────────────────────────────────────────────────────────────

const LIBRAS_TO_PENNIES = 240;
const SOLI_TO_PENNIES = 12;

const WEAPON_ATTRS = ['forca', 'destreza', 'vigor', 'carisma', 'manipulacao',
  'autocontrole', 'percepcao', 'inteligencia', 'raciocinio', 'espiritualidade'];

const DEFAULT_WEAPON_DATA: WeaponCombatData = {
  damageFormula: '', skill: '', attribute: 'forca', secondaryAttribute: '',
  quality: 'Comum', bonusAttack: 0, range: '', specialQualities: '', enhancements: '', ammo: 0, maxAmmo: 0,
};

// ── types ─────────────────────────────────────────────────────────────────────

export interface DiagramEntry {
  id: number;
  name: string;
  integrity: number;
  level: number;
  xp: number;
  maxXp: number;
}

interface InventoryTabContentProps {
  workshop: React.ReactNode;
  characterId: string;
  saveWorkshop: import("../../../../../contract").SheetProps["saveWorkshop"];
  items: InventoryItem[];
  diagrams: DiagramEntry[];
  artifacts: Artifact[];
  money: Money;
  carryingCapacity?: number | null;
  onUpdateItems: (items: InventoryItem[]) => void;
  onUpdateDiagrams: (diagrams: DiagramEntry[]) => void;
  onUpdateArtifacts: (artifacts: Artifact[]) => void;
  onUpdateMoney: (money: Money) => void;
  character?: { amuletos?: Amuleto[]; sequence?: number; player?: string };
  /** Atributos para o Teste de Forja */
  inteligencia?: number;
  ocultismo?: number;
  /** Partículas aprendidas para filtrar o construtor de amuleto */
  learnedParticles?: ForgeLearnedParticles;
  onOpenNarrativeDiceRoller?: (config: {
    actionName: string;
    skillName?: string;
    attrPool: number;
    skillPool: number;
    bonusPool?: number;
    onRollComplete?: (sucessos: number, corrupcoes: number, atuacoes: number) => void;
  }) => void;
}


// ── money helpers ─────────────────────────────────────────────────────────────

function applyMoneyDelta(current: Money, dL: number, dS: number, dP: number): Money {
  let total =
    current.libras * LIBRAS_TO_PENNIES +
    current.soli * SOLI_TO_PENNIES +
    current.pennies +
    dL * LIBRAS_TO_PENNIES +
    dS * SOLI_TO_PENNIES +
    dP;
  total = Math.max(0, total);
  const libras = Math.floor(total / LIBRAS_TO_PENNIES);
  const rem = total % LIBRAS_TO_PENNIES;
  const soli = Math.floor(rem / SOLI_TO_PENNIES);
  const pennies = rem % SOLI_TO_PENNIES;
  return { libras, soli, pennies };
}

// ── add item form ─────────────────────────────────────────────────────────────

function AddItemForm({ onAdd, onCancel }: { onAdd: (item: Omit<InventoryItem, 'id'>) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState(1);
  const [category, setCategory] = useState('Geral');
  const [description, setDescription] = useState('');
  return (
    <div className="rounded-xl border border-emerald-800/30 bg-emerald-950/10 p-3 space-y-2">
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">Novo Item</p>
      <div className="flex gap-2">
        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nome do item..."
          className="flex-1 bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-700/50" />
        <input type="number" value={qty} min={1} onChange={e => setQty(Number(e.target.value))}
          className="w-16 bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-700/50" />
      </div>
      <div className="flex gap-2">
        <input type="text" value={category} onChange={e => setCategory(e.target.value)} placeholder="Categoria..."
          className="flex-1 bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-700/50" />
        <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Descrição (opcional)..."
          className="flex-1 bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-700/50" />
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={onCancel} className="flex-1 px-3 py-1.5 rounded-xl border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-800 transition-colors">Cancelar</button>
        <button onClick={() => { if (name.trim()) onAdd({ name: name.trim(), quantity: qty, category: category.trim() || 'Geral', description, imageUrl: '' }); }}
          disabled={!name.trim()}
          className="flex-1 px-3 py-1.5 rounded-xl bg-emerald-900/30 border border-emerald-700/50 text-emerald-300 text-xs hover:bg-emerald-900/50 transition-colors disabled:opacity-40">
          Adicionar
        </button>
      </div>
    </div>
  );
}

// ── add diagram form ──────────────────────────────────────────────────────────

function AddDiagramForm({ onAdd, onCancel }: { onAdd: (d: Omit<DiagramEntry, 'id'>) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [integrity, setIntegrity] = useState(100);
  return (
    <div className="rounded-xl border border-blue-800/30 bg-blue-950/10 p-3 space-y-2">
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">Novo Diagrama</p>
      <div className="flex gap-2">
        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nome do diagrama..."
          className="flex-1 bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-blue-700/50" />
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] text-zinc-500 whitespace-nowrap">Integr.%</label>
          <input type="number" value={integrity} min={0} max={100} onChange={e => setIntegrity(Number(e.target.value))}
            className="w-16 bg-zinc-900 border border-zinc-700/50 rounded-xl px-2 py-2 text-sm text-zinc-200 focus:outline-none focus:border-blue-700/50" />
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={onCancel} className="flex-1 px-3 py-1.5 rounded-xl border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-800 transition-colors">Cancelar</button>
        <button onClick={() => { if (name.trim()) onAdd({ name: name.trim(), integrity, level: 0, xp: 0, maxXp: 100 }); }}
          disabled={!name.trim()}
          className="flex-1 px-3 py-1.5 rounded-xl bg-blue-900/30 border border-blue-700/50 text-blue-300 text-xs hover:bg-blue-900/50 transition-colors disabled:opacity-40">
          Criar Diagrama
        </button>
      </div>
    </div>
  );
}

// ─── AmuletosList ─────────────────────────────────────────────────────────────

const METAL_LABEL_SHORT: Record<string, string> = {
  ouro: 'Ouro', prata: 'Prata', latao: 'Latão', cobre: 'Cobre',
  chumbo: 'Chumbo', osso: 'Osso', madeira: 'Madeira', cristal: 'Cristal',
  sangue: 'Sangue', joia: 'Joia', restos: 'Restos',
};

const METAL_COLOR: Record<string, string> = {
  ouro: '#fbbf24', prata: '#cbd5e1', latao: '#d97706', cobre: '#f97316',
  chumbo: '#94a3b8', osso: '#d6d3d1', madeira: '#84cc16', cristal: '#93c5fd',
  sangue: '#fca5a5', joia: '#c4b5fd', restos: '#f87171',
};

function AmuletosList({
  amuletos,
  onRemove,
}: {
  amuletos: Amuleto[];
  onRemove: (id: string) => void;
}) {
  if (!amuletos?.length) {
    return (
      <div className="text-center py-6 text-zinc-600 text-sm rounded-xl border border-dashed border-zinc-800">
        Nenhum amuleto forjado. O metal aguarda a intenção.
      </div>
    );
  }

  const now = Date.now();

  return (
    <div className="space-y-2">
      {amuletos.map(a => {
        const expirado = a.validade < now;
        const diasRestantes = Math.max(0, Math.ceil((a.validade - now) / (1000 * 60 * 60 * 24)));
        const corMetal = METAL_COLOR[a.metal] ?? '#94a3b8';
        const labelMetal = METAL_LABEL_SHORT[a.metal] ?? a.metal;

        return (
          <div
            key={a.id}
            className="rounded-xl border transition-all group"
            style={{
              background: expirado ? 'rgba(30,30,30,0.3)' : 'rgba(15,15,25,0.6)',
              borderColor: expirado ? 'rgba(71,85,105,0.3)' : 'rgba(124,58,237,0.25)',
              opacity: expirado ? 0.5 : 1,
            }}
          >
            <div className="p-3">
              {/* Header row */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-zinc-100 truncate" style={{ fontFamily: "'Cinzel', serif", letterSpacing: '0.03em' }}>
                    {a.frase}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {/* Metal badge */}
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                      style={{
                        background: `${corMetal}18`,
                        border: `1px solid ${corMetal}40`,
                        color: corMetal,
                      }}
                    >
                      {labelMetal}
                    </span>
                    {/* Nível */}
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-900/30 border border-violet-700/30 text-violet-300">
                      Nível {a.nivel}
                    </span>
                    {/* Expirado */}
                    {expirado ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500">
                        Expirado
                      </span>
                    ) : (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-900/20 border border-emerald-800/30 text-emerald-400">
                        {diasRestantes}d restantes
                      </span>
                    )}
                    {/* Falha inerente */}
                    {a.falhaInerente && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-900/20 border border-red-800/30 text-red-400">
                        ⚠ Defeituoso
                      </span>
                    )}
                  </div>
                </div>

                {/* Dano base */}
                <div className="text-right shrink-0">
                  <p className="text-[9px] text-zinc-600 uppercase tracking-wider">Dano Base</p>
                  <p className="text-lg font-black" style={{ color: '#f87171', fontFamily: "'Cinzel', serif", lineHeight: 1 }}>
                    {a.danoBas ?? (a.nivel + a.bonusMaestria)}
                  </p>
                  <p className="text-[9px] text-zinc-600">+ Potência</p>
                </div>
              </div>

              {/* Detalhes */}
              <div className="flex items-center gap-3 mt-2 pt-2 border-t border-zinc-800/40">
                <span className="text-[10px] text-zinc-500">
                  Maestria <span className="text-violet-400">+{a.bonusMaestria}</span>
                </span>
                {a.corrupcaoForja ? (
                  <span className="text-[10px] text-zinc-500">
                    Corrupção de Forja <span className="text-red-400">{a.corrupcaoForja}C</span>
                  </span>
                ) : null}
                <span className="text-[10px] text-zinc-600">
                  Seq. {a.sequenciaCriador ?? '?'} do criador
                </span>
                <div className="ml-auto">
                  <button
                    onClick={() => onRemove(a.id)}
                    title="Amuleto usado/destruído"
                    className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] text-zinc-600 hover:text-red-400 hover:bg-red-950/20 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-3 h-3" /> Destruído
                  </button>
                </div>
              </div>

              {/* Falha inerente detail */}
              {a.falhaInerente && (
                <div className="mt-2 px-2 py-1.5 rounded-lg bg-red-950/15 border border-red-900/20">
                  <p className="text-[10px] text-red-400/80"><span className="font-semibold">Falha:</span> {a.falhaInerente}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── main component ────────────────────────────────────────────────────────────

export const InventoryTabContent = memo(function InventoryTabContent(props: InventoryTabContentProps) {
  const {
    items,
    diagrams,
    artifacts,
    money,
    carryingCapacity = null,
    onUpdateItems,
    onUpdateDiagrams,
    onUpdateArtifacts,
    onUpdateMoney,
    character,
    workshop, characterId, saveWorkshop,
    inteligencia = 1,
    ocultismo = 1,
    learnedParticles,
    onOpenNarrativeDiceRoller,
  } = props;
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [openDiagram, setOpenDiagram] = useState<number | null>(null);
  const [openArtifact, setOpenArtifact] = useState<number | null>(null);
  const [editingArtifact, setEditingArtifact] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<number | null>(null);
  const [expandedItem, setExpandedItem] = useState<number | null>(null);
  const [addingItem, setAddingItem] = useState(false);
  const [addingDiagram, setAddingDiagram] = useState(false);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [showForgeModal, setShowForgeModal] = useState(false);
  const [condDropdown, setCondDropdown] = useState<number | null>(null);

  // Forja Menor (Amuletos)
  const [forgeError, setForgeError] = useState("");
  const handleForge = async (resultado: import("../../../../../types").ResultadoForja) => {
    try {
      if (resultado.amuleto) await saveWorkshop({ kind: "amulet", amulet: resultado.amuleto });
      setShowForgeModal(false);
      setForgeError("");
    } catch (error) {
      setForgeError(error instanceof Error ? error.message : "Erro ao salvar amuleto.");
      throw error;
    }
  };

  const [moneyAmounts, setMoneyAmounts] = useState({ libras: '', soli: '', pennies: '' });

  const categories = useMemo(() =>
    ["Todos", ...Array.from(new Set(items.map((i) => i.category)))],
    [items]
  );
  const filtered = useMemo(() =>
    activeFilter === "Todos" ? items : items.filter((i) => i.category === activeFilter),
    [items, activeFilter]
  );

  const maxItemNA = useMemo(() => {
    const values = items
      .filter((item) => item.na != null)
      .map((item) => item.na || 0);
    return values.length > 0 ? Math.max(...values) : 0;
  }, [items]);

  const equippedProtectionNA = useMemo(() => {
    const values = items
      .filter((item: any) => item?.equippedAsProtection)
      .filter((item) => item.na != null)
      .map((item) => item.na || 0);
    return values.length > 0 ? Math.max(...values) : 0;
  }, [items]);

  const totalWeight = useMemo(() => {
    return items.reduce((sum, item) => {
      const perUnitWeight = item.peso ?? (item as any).espacos ?? 0;
      return sum + perUnitWeight * Math.max(0, item.quantity || 0);
    }, 0);
  }, [items]);

  const remainingCapacity = useMemo(() => {
    if (carryingCapacity == null) return null;
    return carryingCapacity - totalWeight;
  }, [carryingCapacity, totalWeight]);

  const isOverloaded = useMemo(() => {
    if (carryingCapacity == null) return false;
    return totalWeight > carryingCapacity;
  }, [carryingCapacity, totalWeight]);

  // ── money ────────────────────────────────────────────────────────────────────

  const handleMoneyDelta = (dL: number, dS: number, dP: number) => {
    onUpdateMoney(applyMoneyDelta(money, dL, dS, dP));
  };

  const handleMoneyInput = (key: keyof Money, sign: 1 | -1) => {
    const val = parseInt(moneyAmounts[key], 10);
    const amount = isNaN(val) || val <= 0 ? 1 : val;
    handleMoneyDelta(
      key === 'libras'  ? sign * amount : 0,
      key === 'soli'    ? sign * amount : 0,
      key === 'pennies' ? sign * amount : 0,
    );
    setMoneyAmounts(prev => ({ ...prev, [key]: '' }));
  };

  // ── items ────────────────────────────────────────────────────────────────────

  const handleAddItem = (partial: Omit<InventoryItem, 'id'>) => {
    const existingIds = new Set(items.map(i => i.id));
    let id = Date.now();
    while (existingIds.has(id)) id++;
    onUpdateItems([...items, { ...partial, id }]);
    setAddingItem(false);
  };

  const handleEquipmentImport = (imported: InventoryItem[]) => {
    const existingIds = new Set(items.map(i => i.id));
    let base = Date.now();
    const fresh = imported.map((i) => {
      while (existingIds.has(base)) base++;
      existingIds.add(base);
      return { ...i, id: base++ };
    });
    if (fresh.length > 0) onUpdateItems([...items, ...fresh]);
  };

  const handleItemField = (id: number, field: keyof InventoryItem, value: any) => {
    onUpdateItems(items.map(i => {
      if (i.id !== id) return i;
      // Auto-fill weaponData from catalog when equipping in combat for the first time
      if (field === 'equippedInCombat' && value === true && !i.weaponData?.damageFormula) {
        const catalogMatch = findCatalogWeapon(i.name);
        if (catalogMatch) {
          return { ...i, [field]: value, weaponData: catalogToWeaponData(catalogMatch) };
        }
      }
      return { ...i, [field]: value };
    }));
  };

  const handleWeaponDataField = (id: number, field: keyof WeaponCombatData, value: any) => {
    onUpdateItems(items.map(i => i.id === id
      ? { ...i, weaponData: { ...DEFAULT_WEAPON_DATA, ...i.weaponData, [field]: value } }
      : i
    ));
  };

  const handleDeleteItem = (id: number) => {
    onUpdateItems(items.filter(i => i.id !== id));
    if (expandedItem === id) setExpandedItem(null);
    if (editingItem === id) setEditingItem(null);
  };

  // ── diagrams ─────────────────────────────────────────────────────────────────

  const handleAddDiagram = (partial: Omit<DiagramEntry, 'id'>) => {
    onUpdateDiagrams([...diagrams, { ...partial, id: Date.now() }]);
    setAddingDiagram(false);
  };

  const handleDeleteDiagram = (id: number) => {
    onUpdateDiagrams(diagrams.filter(d => d.id !== id));
    if (openDiagram === id) setOpenDiagram(null);
  };

  const handleDiagramXp = (id: number, delta: number) => {
    onUpdateDiagrams(diagrams.map(d => {
      if (d.id !== id) return d;
      const newXp = Math.max(0, d.xp + delta);
      const leveledUp = newXp >= d.maxXp;
      return {
        ...d,
        xp: leveledUp ? 0 : newXp,
        level: leveledUp ? d.level + 1 : d.level,
        maxXp: leveledUp ? Math.round(d.maxXp * 1.5) : d.maxXp,
      };
    }));
  };

  // ── artifacts ────────────────────────────────────────────────────────────────

  const handleAddArtifact = () => {
    const newArt: Artifact = {
      id: Date.now(), name: 'Novo Artefato', grau: 0,
      poderContido: '', maldicao: '', afinidade: '', ritualSelamento: '', imageUrl: '',
    };
    onUpdateArtifacts([...artifacts, newArt]);
    setOpenArtifact(newArt.id);
    setEditingArtifact(newArt.id);
  };

  const handleArtifactField = (id: number, field: keyof Artifact, value: any) => {
    onUpdateArtifacts(artifacts.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  const handleDeleteArtifact = (id: number) => {
    onUpdateArtifacts(artifacts.filter(a => a.id !== id));
    if (openArtifact === id) setOpenArtifact(null);
    if (editingArtifact === id) setEditingArtifact(null);
  };

  // ── render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      <AddEquipmentModal
        isOpen={showEquipmentModal}
        onClose={() => setShowEquipmentModal(false)}
        onAdd={handleEquipmentImport}
      />

      {showForgeModal && (
        <MinorForgeModal
          sequence={character?.sequence ?? 9}
          criadorId={characterId}
          inteligencia={inteligencia}
          ocultismo={ocultismo}
          learnedParticles={learnedParticles}
          onOpenNarrativeDiceRoller={onOpenNarrativeDiceRoller}
          onForge={handleForge}
          onCancel={() => setShowForgeModal(false)}
        />
      )}

      {workshop}
      {forgeError && <p role="alert">{forgeError}</p>}
      {/* ── Money Bar ── */}
      <div className="rounded-xl bg-amber-950/20 border border-amber-800/30 p-3 space-y-2">
        <div className="flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs text-amber-400/70 uppercase tracking-wider">Fundo Monetário</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {([
            { key: 'libras'  as const, label: '£', color: 'text-amber-300'  },
            { key: 'soli'    as const, label: 's', color: 'text-zinc-300'   },
            { key: 'pennies' as const, label: 'd', color: 'text-orange-300' },
          ]).map(({ key, label, color }) => (
            <div key={key} className="flex items-center gap-1.5">
              <span className={`tabular-nums text-sm font-semibold ${color} min-w-[2ch] text-right`} style={{ fontFamily: "'Cinzel', serif" }}>
                {money[key]}
              </span>
              <span className="text-xs text-zinc-600">{label}</span>
              <input
                type="number"
                value={moneyAmounts[key]}
                onChange={e => setMoneyAmounts(p => ({ ...p, [key]: e.target.value }))}
                placeholder="1"
                min="1"
                className="w-12 bg-zinc-900 border border-zinc-700/50 rounded-lg px-1.5 py-1 text-xs text-zinc-300 focus:outline-none focus:border-amber-700/50 placeholder:text-zinc-600"
              />
              <button onClick={() => handleMoneyInput(key, 1)}
                className="px-2 py-1 rounded bg-zinc-800 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors">+</button>
              <button onClick={() => handleMoneyInput(key, -1)}
                className="px-2 py-1 rounded bg-zinc-800 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors">−</button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Items ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
              Equipamentos & Itens
            </h4>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowEquipmentModal(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors"
            >
              <Sword className="w-3 h-3" /> Adicionar
            </button>
            {!addingItem && (
              <button
                onClick={() => setAddingItem(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-900/30 border border-red-800/40 text-red-400 text-xs hover:bg-red-900/50 transition-colors"
              >
                <Plus className="w-3 h-3" /> Novo Item
              </button>
            )}
          </div>
        </div>

        {/* Barra de Capacidade de Carga */}
        {(() => {
          const forca = (character as any)?.attributes?.forca ?? 6;
          const capacity = carryingCapacity ?? (5 + 2 * forca);
          const used = totalWeight;
          const pct = Math.min(100, Math.round((used / Math.max(1, capacity)) * 100));
          const overloaded = used > capacity;
          const barColor = pct <= 70 ? '#22c55e' : pct <= 90 ? '#eab308' : '#ef4444';
          return (
            <div className="mb-4 bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-zinc-400 font-medium">
                  <Package className="w-3.5 h-3.5 text-emerald-400" />
                  Capacidade de Carga
                </span>
                <span className={`font-bold tabular-nums ${overloaded ? 'text-red-400' : 'text-zinc-300'}`}>
                  {used.toFixed(1)} / {capacity.toFixed(1)} Espaços
                  {overloaded && (
                    <span className="ml-2 px-1.5 py-0.5 rounded-full bg-red-900/40 border border-red-700/50 text-red-300 text-[10px] uppercase tracking-wide">
                      Sobrecarregado
                    </span>
                  )}
                </span>
              </div>
              <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/40">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: barColor, boxShadow: overloaded ? `0 0 8px ${barColor}` : 'none' }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-zinc-500">
                <span>N.A. Itens: <strong className="text-amber-400">{maxItemNA}</strong></span>
                <span>Seu N.A. (Equipado): <strong className="text-blue-400">{equippedProtectionNA}</strong></span>
                <span>Restante: <strong className={overloaded ? 'text-red-400' : 'text-emerald-400'}>{(capacity - used).toFixed(1)}</strong></span>
              </div>
            </div>
          );
        })()}

        {/* Estoque de Munição no Inventário */}
        {(() => {
          const ammoList = items.filter(isAmmoItem);
          const totalAmmoCount = ammoList.reduce((sum, i) => {
            const qty = Math.max(0, i.quantity || 0);
            const perBox = (i as any).quantidade;
            return sum + (typeof perBox === 'number' && perBox > 1 ? qty * perBox : qty);
          }, 0);
          return (
            <div className="mb-4 p-3.5 rounded-2xl bg-gradient-to-br from-amber-950/30 via-zinc-900/90 to-zinc-950 border border-amber-800/40 space-y-2.5 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Disc className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Reserva de Munição no Inventário
                  </span>
                </div>
                <span className="text-xs font-bold font-mono tabular-nums text-amber-300 bg-zinc-950 border border-amber-800/50 px-3 py-1 rounded-full shadow-inner">
                  {totalAmmoCount} projéteis
                </span>
              </div>
              {ammoList.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {ammoList.map(it => {
                    const bullets = (typeof (it as any).quantidade === 'number' && (it as any).quantidade > 1)
                      ? (it.quantity || 0) * (it as any).quantidade
                      : (it.quantity || 0);
                    return (
                      <div key={it.id} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-950/80 border border-amber-900/40 text-xs shadow-sm">
                        <span className="text-zinc-200 font-semibold">{it.name}:</span>
                        <span className="text-amber-300 font-bold font-mono tabular-nums">{bullets} projéteis</span>
                        {it.quantity > 1 && (it as any).quantidade > 1 && (
                          <span className="text-[10px] text-zinc-500 font-mono">({it.quantity} caixas)</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 italic">
                  Nenhuma munição cadastrada no inventário. Adicione munição para recarregar armas de fogo no combate.
                </p>
              )}
            </div>
          );
        })()}

        {addingItem && <div className="mb-3"><AddItemForm onAdd={handleAddItem} onCancel={() => setAddingItem(false)} /></div>}

        <div className="flex flex-wrap gap-2 mb-4">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActiveFilter(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 shadow-sm ${
                activeFilter === c
                  ? "bg-gradient-to-r from-red-900 to-amber-900 border border-red-600/70 text-amber-200 shadow-[0_0_10px_rgba(185,28,28,0.25)]"
                  : "bg-zinc-900/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 border border-zinc-800/80"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filtered.length === 0 && (
            <p className="text-center py-6 text-zinc-600 text-sm">Nenhum item encontrado.</p>
          )}
          {filtered.map((item) => {
            const isEditing = editingItem !== null && editingItem === item.id;
            const isExpanded = expandedItem !== null && expandedItem === item.id;
            const isArma = item.category.toLowerCase().includes('arma');
            const isEscudoArmadura = item.category.toLowerCase().includes('escudo') || item.category.toLowerCase().includes('armadura');

            const currentCond = normalizeCondition(item.condition);
            const condConfig = CONDITION_CONFIG[currentCond];

            return (
              <div
                key={item.id}
                className={`rounded-xl border transition-all duration-200 group shadow-md ${
                  item.equippedInCombat
                    ? 'bg-gradient-to-r from-red-950/20 via-zinc-900/80 to-zinc-900/90 border-red-900/50 hover:border-red-700/60'
                    : item.equippedAsProtection
                    ? 'bg-gradient-to-r from-blue-950/20 via-zinc-900/80 to-zinc-900/90 border-blue-900/50 hover:border-blue-700/60'
                    : 'bg-gradient-to-r from-zinc-900/70 via-zinc-900/40 to-zinc-950/80 border-zinc-800/60 hover:border-zinc-700/70'
                }`}
              >
                {/* Always-visible header row */}
                <div
                  className="flex items-center gap-3 p-3 cursor-pointer"
                  onClick={() => {
                    if (isEditing) {
                      setEditingItem(null);
                      setExpandedItem(null);
                    } else {
                      setExpandedItem(prev => prev === item.id ? null : item.id);
                    }
                  }}
                >
                  <ChevronRight className={`w-3.5 h-3.5 text-zinc-600 shrink-0 transition-transform ${isExpanded || isEditing ? 'rotate-90' : ''}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-zinc-200 truncate">{item.name}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 shrink-0">
                        {item.category}
                      </span>

                      {/* Seletor de Condição (Badge Pill + Dropdown) */}
                      <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setCondDropdown(prev => prev === item.id ? null : item.id)}
                          title={condConfig.effect}
                          className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border transition-all hover:brightness-125 shadow-sm"
                          style={{
                            background: condConfig.bg,
                            color: condConfig.color,
                            borderColor: condConfig.border
                          }}
                        >
                          <ConditionIcon condition={currentCond} className="w-3 h-3" />
                          <span>{currentCond}</span>
                          <ChevronDown className="w-2.5 h-2.5 opacity-70" />
                        </button>

                        {condDropdown === item.id && (
                          <div className="absolute top-full left-0 mt-1 z-[100] bg-zinc-950 border border-zinc-700/80 rounded-xl shadow-2xl overflow-hidden min-w-[170px] p-1 space-y-0.5">
                            {(['Quebrado', 'Defeituoso', 'Comprometido', 'Padrão', 'Superior', 'Obra-Prima'] as ItemCondition[]).map(c => {
                              const cfg = CONDITION_CONFIG[c];
                              return (
                                <button
                                  key={c}
                                  type="button"
                                  onClick={() => {
                                    handleItemField(item.id, 'condition', c);
                                    setCondDropdown(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs hover:bg-zinc-800/80 transition-colors text-left"
                                  style={{ color: cfg.color }}
                                >
                                  <ConditionIcon condition={c} className="w-3.5 h-3.5 shrink-0" />
                                  <div className="flex-1 min-w-0">
                                    <div className="font-bold text-[11px] leading-tight">{c}</div>
                                    <div className="text-[9px] opacity-70 truncate">{cfg.effect}</div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      {item.equippedInCombat && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-900/30 text-red-400/80 border border-red-800/30 shrink-0">
                          Combate
                        </span>
                      )}
                      {item.equippedAsProtection && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-900/30 text-blue-400/80 border border-blue-800/30 shrink-0">
                          Proteção
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                    <button onClick={() => handleItemField(item.id, 'quantity', Math.max(0, item.quantity - 1))}
                      className="w-5 h-5 rounded bg-zinc-800 flex items-center justify-center hover:bg-zinc-700 transition-colors">
                      <Minus className="w-2.5 h-2.5 text-zinc-500" />
                    </button>
                    <span className="text-xs text-zinc-400 tabular-nums bg-zinc-800 px-2 py-1 rounded min-w-[2ch] text-center">
                      {item.quantity}
                    </span>
                    <button onClick={() => handleItemField(item.id, 'quantity', item.quantity + 1)}
                      className="w-5 h-5 rounded bg-zinc-800 flex items-center justify-center hover:bg-zinc-700 transition-colors">
                      <Plus className="w-2.5 h-2.5 text-zinc-500" />
                    </button>
                    {isArma && (
                      <button
                        onClick={() => handleItemField(item.id, 'equippedInCombat', !item.equippedInCombat)}
                        title={item.equippedInCombat ? 'Remover do Combate' : 'Equipar no Combate'}
                        className={`w-6 h-6 rounded flex items-center justify-center transition-all ${
                          item.equippedInCombat
                            ? 'text-red-400 bg-red-950/30 border border-red-800/40'
                            : 'text-zinc-600 hover:text-red-400 hover:bg-red-950/20'
                        }`}
                      >
                        <Sword className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {isEscudoArmadura && (
                      <button
                        onClick={() => handleItemField(item.id, 'equippedAsProtection', !item.equippedAsProtection)}
                        title={item.equippedAsProtection ? 'Remover das Proteções' : 'Equipar como Proteção'}
                        className={`w-6 h-6 rounded flex items-center justify-center transition-all ${
                          item.equippedAsProtection
                            ? 'text-blue-400 bg-blue-950/30 border border-blue-800/40'
                            : 'text-zinc-600 hover:text-blue-400 hover:bg-blue-950/20'
                        }`}
                      >
                        <Shield className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }}
                      className="w-6 h-6 ml-1 rounded flex items-center justify-center text-zinc-600 hover:text-red-400 hover:bg-red-950/30 opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {/* Expanded description panel */}
                {isExpanded && !isEditing && (
                  <div
                    className="px-4 pb-3 pt-2 border-t space-y-2 rounded-b-lg transition-all"
                    style={{
                      background: '#18181b',
                      borderColor: condConfig.border,
                      boxShadow: `inset 0 1px 0 ${condConfig.border}, 0 4px 16px -4px ${condConfig.border}40`
                    }}
                  >
                    {(() => {
                      const detailWeight = item.peso ?? (item as any).espacos;
                      return (
                        <>
                    {item.description ? (
                      <p className="text-xs text-zinc-400 whitespace-pre-wrap">{item.description}</p>
                    ) : (
                      <p className="text-xs text-zinc-600 italic">Sem descrição.</p>
                    )}
                    {(item.na != null || detailWeight != null) && (
                      <div className="flex flex-wrap gap-2">
                        {item.na != null && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">NA {item.na}</span>
                        )}
                        {detailWeight != null && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">{detailWeight} espaço{detailWeight !== 1 ? 's' : ''}</span>
                        )}
                      </div>
                    )}
                        </>
                      );
                    })()}
                    <div className="flex justify-end gap-2">
                      {onOpenNarrativeDiceRoller && (
                        <button
                          type="button"
                          onClick={() => {
                            const cond = normalizeCondition(item.condition);
                            onOpenNarrativeDiceRoller({
                              actionName: `Reparo: ${item.name} (${cond} → próximo)`,
                              skillName: 'Ofícios',
                              attrPool: (character as any)?.attributes?.inteligencia ?? 2,
                              skillPool: 2,
                              onRollComplete: (sucessos) => {
                                if (sucessos > 0) {
                                  const order: ItemCondition[] = ['Quebrado', 'Defeituoso', 'Comprometido', 'Padrão', 'Superior', 'Obra-Prima'];
                                  const idx = order.indexOf(cond);
                                  const next = order[Math.min(order.length - 1, idx + 1)];
                                  handleItemField(item.id, 'condition', next);
                                }
                              }
                            });
                          }}
                          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-950/40 border border-blue-800/50 text-blue-300 text-xs hover:bg-blue-900/50 transition-colors font-medium"
                        >
                          <Wrench className="w-3.5 h-3.5" /> Reparar
                        </button>
                      )}
                      <button onClick={() => setEditingItem(item.id)}
                        className="flex items-center gap-1 px-3 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors">
                        Editar
                      </button>
                    </div>
                  </div>
                )}
                {/* Edit panel */}
                {isEditing && (
                  <div className="p-3 space-y-2 border-t border-zinc-800/40">
                    <div className="flex gap-2">
                      <input type="text" value={item.name}
                        onChange={e => handleItemField(item.id, 'name', e.target.value)}
                        className="flex-1 bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-700/50" />
                      <input type="number" value={item.quantity} min={0}
                        onChange={e => handleItemField(item.id, 'quantity', Number(e.target.value))}
                        className="w-16 bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-700/50" />
                    </div>
                    <div className="flex gap-2">
                      <input type="text" value={item.category}
                        onChange={e => handleItemField(item.id, 'category', e.target.value)}
                        placeholder="Categoria" className="flex-1 bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-emerald-700/50" />
                      <input type="text" value={item.description}
                        onChange={e => handleItemField(item.id, 'description', e.target.value)}
                        placeholder="Descrição" className="flex-1 bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-emerald-700/50" />
                    </div>
                    {/* Weapon combat fields — only shown for 'Arma' category items */}
                    {isArma && (
                      <div className="space-y-2 border-t border-zinc-700/30 pt-2">
                        <p className="text-[10px] uppercase tracking-wider text-red-400/70">Dados de Combate</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-0.5">
                            <label className="text-[10px] text-zinc-600 uppercase">Dano</label>
                            <input type="text" value={item.weaponData?.damageFormula ?? ''}
                              onChange={e => handleWeaponDataField(item.id, 'damageFormula', e.target.value)}
                              placeholder="ex: 1d6"
                              className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-red-700/50" />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[10px] text-zinc-600 uppercase">Perícia</label>
                            <input type="text" value={item.weaponData?.skill ?? ''}
                              onChange={e => handleWeaponDataField(item.id, 'skill', e.target.value)}
                              placeholder="ex: Luta"
                              className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-red-700/50" />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[10px] text-zinc-600 uppercase">Atributo</label>
                            <select value={item.weaponData?.attribute ?? 'forca'}
                              onChange={e => handleWeaponDataField(item.id, 'attribute', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-red-700/50">
                              {WEAPON_ATTRS.map(a => <option key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>)}
                            </select>
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[10px] text-zinc-600 uppercase">Qualidade</label>
                            <select value={item.weaponData?.quality ?? 'Comum'}
                              onChange={e => handleWeaponDataField(item.id, 'quality', e.target.value as WeaponCombatData['quality'])}
                              className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-red-700/50">
                              <option value="Comum">Comum</option>
                              <option value="Superior">Superior (+1)</option>
                              <option value="Obra-Prima">Obra-Prima (+2)</option>
                            </select>
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[10px] text-zinc-600 uppercase">Alcance</label>
                            <input type="text" value={item.weaponData?.range ?? ''}
                              onChange={e => handleWeaponDataField(item.id, 'range', e.target.value)}
                              placeholder="ex: Corpo a Corpo"
                              className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-red-700/50" />
                          </div>
                          <div className="space-y-0.5">
                            <label className="text-[10px] text-zinc-600 uppercase">Bônus Ataque</label>
                            <input type="number" value={item.weaponData?.bonusAttack ?? 0}
                              onChange={e => handleWeaponDataField(item.id, 'bonusAttack', Number(e.target.value))}
                              className="w-full bg-zinc-900 border border-zinc-700/50 rounded-lg px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-red-700/50" />
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-0.5">
                          <span className="text-[10px] text-zinc-600">Equipar no Combate</span>
                          <button
                            onClick={() => handleItemField(item.id, 'equippedInCombat', !item.equippedInCombat)}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                              item.equippedInCombat ? 'bg-red-700' : 'bg-zinc-700'
                            }`}
                          >
                            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              item.equippedInCombat ? 'translate-x-4' : 'translate-x-1'
                            }`} />
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <button onClick={() => { setEditingItem(null); setExpandedItem(null); }}
                        className="px-3 py-1 rounded-lg border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-800 transition-colors">
                        Cancelar
                      </button>
                      <button onClick={() => { setEditingItem(null); setExpandedItem(null); }}
                        className="px-3 py-1 rounded-lg bg-emerald-900/30 border border-emerald-700/50 text-emerald-300 text-xs hover:bg-emerald-900/50 transition-colors">
                        Concluído
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Diagrams ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Scroll className="w-4 h-4 text-blue-400" />
            <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
              Diagramas Técnicos
            </h4>
          </div>
          {!addingDiagram && (
            <button onClick={() => setAddingDiagram(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors">
              <Wrench className="w-3 h-3" /> Novo Projeto
            </button>
          )}
        </div>

        {addingDiagram && <div className="mb-3"><AddDiagramForm onAdd={handleAddDiagram} onCancel={() => setAddingDiagram(false)} /></div>}

        {diagrams.length === 0 && !addingDiagram ? (
          <div className="text-center py-6 text-zinc-600 text-sm rounded-xl border border-dashed border-zinc-800">
            Nenhum diagrama traçado.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {diagrams.map((d) => {
              const isOpen = openDiagram === d.id;
              return (
                <div key={d.id} className="rounded-xl bg-zinc-900/30 border border-blue-900/30 hover:border-blue-800/40 transition-colors">
                  <button
                    onClick={() => setOpenDiagram(isOpen ? null : d.id)}
                    className="w-full p-3 text-left"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-zinc-200">{d.name}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-900/30 text-blue-400">
                          Nv.{d.level}
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 text-zinc-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-500 mb-2">
                      <span>Integridade: <span className={d.integrity >= 75 ? 'text-emerald-400' : d.integrity >= 40 ? 'text-amber-400' : 'text-red-400'}>{d.integrity}%</span></span>
                      <span>XP: {d.xp}/{d.maxXp}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div className="h-full rounded-full transition-all"
                        style={{ width: `${(d.xp / d.maxXp) * 100}%`, background: "linear-gradient(90deg, #2563eb, #3b82f6)" }} />
                    </div>
                  </button>
                  {isOpen && (
                    <div className="border-t border-blue-900/20 px-3 pb-3 pt-2 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500">XP:</span>
                        <button onClick={() => handleDiagramXp(d.id, -10)}
                          className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors">−10</button>
                        <button onClick={() => handleDiagramXp(d.id, 10)}
                          className="px-2 py-0.5 rounded bg-blue-900/30 text-blue-400 text-xs hover:bg-blue-900/50 transition-colors">+10</button>
                        <button onClick={() => handleDiagramXp(d.id, 25)}
                          className="px-2 py-0.5 rounded bg-blue-900/30 text-blue-400 text-xs hover:bg-blue-900/50 transition-colors">+25</button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500">Integridade:</span>
                        <button onClick={() => onUpdateDiagrams(diagrams.map(x => x.id === d.id ? { ...x, integrity: Math.max(0, x.integrity - 10) } : x))}
                          className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors">−10%</button>
                        <button onClick={() => onUpdateDiagrams(diagrams.map(x => x.id === d.id ? { ...x, integrity: Math.min(100, x.integrity + 10) } : x))}
                          className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors">+10%</button>
                      </div>
                      <div className="flex justify-end">
                        <button onClick={() => handleDeleteDiagram(d.id)}
                          className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs text-red-400/70 hover:text-red-300 hover:bg-red-950/20 transition-colors">
                          <Trash2 className="w-3 h-3" /> Remover
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Artifacts ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Gem className="w-4 h-4 text-purple-400" />
            <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
              Artefatos Selados
            </h4>
          </div>
          <button onClick={handleAddArtifact}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-900/30 border border-red-800/40 text-red-400 text-xs hover:bg-red-900/50 transition-colors">
            <Plus className="w-3 h-3" /> Novo Artefato
          </button>
        </div>

        <div className="space-y-2">
          {artifacts.length === 0 && (
            <p className="text-center py-6 text-zinc-600 text-sm">Nenhum artefato selado.</p>
          )}
          {artifacts.map((art) => {
            const isOpen = openArtifact === art.id;
            const isEditing = editingArtifact === art.id;
            return (
              <div key={art.id} className="rounded-xl border border-purple-900/30 bg-purple-950/10 overflow-hidden">
                <button
                  onClick={() => { setOpenArtifact(isOpen ? null : art.id); if (isOpen) setEditingArtifact(null); }}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-purple-900/10 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Gem className="w-4 h-4 text-purple-400" />
                    <span className="text-sm text-zinc-200">{art.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-900/30 text-purple-400">
                      Grau {art.grau}
                    </span>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-zinc-600 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 border-t border-purple-900/20 pt-3 space-y-2">
                    {isEditing ? (
                      <>
                        <div className="flex gap-2">
                          <input type="text" value={art.name}
                            onChange={e => handleArtifactField(art.id, 'name', e.target.value)}
                            className="flex-1 bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-purple-700/50" />
                          <div className="flex items-center gap-1.5">
                            <label className="text-[10px] text-zinc-500">Grau</label>
                            <input type="number" value={art.grau} min={0} max={9}
                              onChange={e => handleArtifactField(art.id, 'grau', Number(e.target.value))}
                              className="w-14 bg-zinc-900 border border-zinc-700/50 rounded-xl px-2 py-2 text-sm text-zinc-200 focus:outline-none focus:border-purple-700/50" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-wider text-purple-500">Poder Contido</label>
                          <textarea value={art.poderContido}
                            onChange={e => handleArtifactField(art.id, 'poderContido', e.target.value)}
                            rows={2} className="w-full bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-purple-700/50 resize-none" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-wider text-red-500">Maldição</label>
                          <textarea value={art.maldicao}
                            onChange={e => handleArtifactField(art.id, 'maldicao', e.target.value)}
                            rows={2} className="w-full bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-red-700/50 resize-none" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-wider text-zinc-500">Ritual de Selamento</label>
                          <input type="text" value={art.ritualSelamento}
                            onChange={e => handleArtifactField(art.id, 'ritualSelamento', e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-700/50 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700/50" />
                        </div>
                        <div className="flex justify-between">
                          <button onClick={() => handleDeleteArtifact(art.id)}
                            className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs text-red-400/70 hover:text-red-300 hover:bg-red-950/20 transition-colors">
                            <Trash2 className="w-3 h-3" /> Remover
                          </button>
                          <button onClick={() => setEditingArtifact(null)}
                            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-purple-900/30 border border-purple-700/50 text-purple-300 text-xs hover:bg-purple-900/50 transition-colors">
                            <X className="w-3 h-3" /> Concluído
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-3 rounded-lg bg-zinc-800/30">
                          <span className="text-xs text-purple-400 block mb-1">Poder Contido</span>
                          <p className="text-xs text-zinc-400 whitespace-pre-wrap">{art.poderContido || <span className="text-zinc-600 italic">Sem poder definido.</span>}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-red-950/20 border border-red-900/20">
                          <span className="text-xs text-red-400 block mb-1">Maldição</span>
                          <p className="text-xs text-zinc-400 whitespace-pre-wrap">{art.maldicao || <span className="text-zinc-600 italic">Sem maldição.</span>}</p>
                        </div>
                        {art.ritualSelamento && (
                          <div className="p-3 rounded-lg bg-zinc-800/30">
                            <span className="text-xs text-zinc-500 block mb-1">Ritual de Selamento</span>
                            <p className="text-xs text-zinc-400">{art.ritualSelamento}</p>
                          </div>
                        )}
                        <div className="flex justify-end">
                          <button onClick={() => setEditingArtifact(art.id)}
                            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs hover:bg-zinc-700 transition-colors">
                            Editar
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>


      {/* ── A Forja Menor (Amuletos) ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <h4 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
              A Forja Menor
            </h4>
          </div>
          <button
            onClick={() => setShowForgeModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: 'linear-gradient(135deg, rgba(109,40,217,0.25), rgba(124,58,237,0.15))',
              border: '1px solid rgba(139,92,246,0.4)',
              color: '#c4b5fd',
            }}
          >
            <Flame className="w-3.5 h-3.5" /> Forjar Amuleto
          </button>
        </div>

        <AmuletosList
          amuletos={character?.amuletos || []}
          onRemove={(id) => {
            void saveWorkshop({ kind: "removeAmulet", id }).catch(err => setForgeError(err.message));
          }}
        />
      </div>

    </div>
  );
});
