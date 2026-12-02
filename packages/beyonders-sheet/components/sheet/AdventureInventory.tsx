import React from 'react';
import { InventoryItem, Money, Attributes, ItemCondition } from '../../types';
import { AddEquipmentModal } from '../../src/features/crafting/components/AddEquipmentModal';

export const CONDITION_CONFIG: Record<ItemCondition, { label: string; color: string; bg: string; border: string; effect: string }> = {
  'Quebrado': { label: 'Quebrado', color: '#ff4d4d', bg: 'rgba(255, 77, 77, 0.18)', border: '#ff4d4d', effect: 'O item está inutilizável até ser consertado.' },
  'Defeituoso': { label: 'Defeituoso', color: '#ff7675', bg: 'rgba(255, 118, 117, 0.18)', border: '#ff7675', effect: 'Toda vez que você usa o item, ele gera 1 Corrupção automática.' },
  'Comprometido': { label: 'Comprometido', color: '#fdcb6e', bg: 'rgba(253, 203, 110, 0.18)', border: '#fdcb6e', effect: '-1 dado em todos os testes feitos com o item.' },
  'Padrão': { label: 'Padrão', color: '#74b9ff', bg: 'rgba(116, 185, 255, 0.18)', border: '#74b9ff', effect: 'Funciona normalmente, sem bônus ou penalidades.' },
  'Superior': { label: 'Superior', color: '#a29bfe', bg: 'rgba(162, 155, 254, 0.18)', border: '#a29bfe', effect: 'Confiável e bem-cuidado.' },
  'Obra-Prima': { label: 'Obra-Prima', color: '#ffeaa7', bg: 'rgba(255, 234, 167, 0.22)', border: '#ffeaa7', effect: 'Uma vez por sessão, ao usá-lo, você pode gerar 1 Atuação gratuita.' },
};

export function normalizeCondition(cond?: ItemCondition | number): ItemCondition {
  if (typeof cond === 'string' && CONDITION_CONFIG[cond]) return cond;
  if (typeof cond === 'number') {
    if (cond === 0) return 'Quebrado';
    if (cond === 1) return 'Defeituoso';
    if (cond === 2) return 'Comprometido';
    if (cond === 3) return 'Padrão';
    if (cond === 4) return 'Superior';
    if (cond >= 5) return 'Obra-Prima';
  }
  return 'Padrão';
}

const CONDITION_ORDER: ItemCondition[] = ['Quebrado', 'Defeituoso', 'Comprometido', 'Padrão', 'Superior', 'Obra-Prima'];

const AdventureInventory: React.FC<{ itens: InventoryItem[]; money: Money; onMoneyChange?: (m: Money) => void; attributes?: Attributes | null }> = ({ itens = [], money, onMoneyChange, attributes = null }) => {
  const [amounts, setAmounts] = React.useState({ libras: '', soli: '', pennies: '' });
  const [showImportModal, setShowImportModal] = React.useState(false);
  const [repairModalItem, setRepairModalItem] = React.useState<InventoryItem | null>(null);
  const [selectedEffectTooltip, setSelectedEffectTooltip] = React.useState<string | null>(null);

  const handleAmountChange = (currency: keyof Money, value: string) => {
    setAmounts(prev => ({ ...prev, [currency]: value }));
  };

  const LIBRAS_TO_PENNIES = 240;
  const SOLI_TO_PENNIES = 12;

  const handleUpdateMoney = (changeLibras: number, changeSoli: number, changePennies: number) => {
    const currentMoney = money || { libras: 0, soli: 0, pennies: 0 };
    let totalPennies = (currentMoney.libras * LIBRAS_TO_PENNIES) + (currentMoney.soli * SOLI_TO_PENNIES) + currentMoney.pennies;
    totalPennies += (changeLibras * LIBRAS_TO_PENNIES) + (changeSoli * SOLI_TO_PENNIES) + changePennies;
    totalPennies = Math.max(0, totalPennies);
    const libras = Math.floor(totalPennies / LIBRAS_TO_PENNIES);
    const remainingAfterLibras = totalPennies % LIBRAS_TO_PENNIES;
    const soli = Math.floor(remainingAfterLibras / SOLI_TO_PENNIES);
    const pennies = remainingAfterLibras % SOLI_TO_PENNIES;
    const next = { libras, soli, pennies };
    if (onMoneyChange) onMoneyChange(next);
  };

  const handleAddMoney = (currency: keyof Money) => {
    const value = parseInt(amounts[currency], 10);
    if (isNaN(value) || value <= 0) return;
    if (currency === 'libras') handleUpdateMoney(value, 0, 0);
    if (currency === 'soli') handleUpdateMoney(0, value, 0);
    if (currency === 'pennies') handleUpdateMoney(0, 0, value);
    handleAmountChange(currency, '');
  };

  const handleRemoveMoney = (currency: keyof Money) => {
    const value = parseInt(amounts[currency], 10);
    if (isNaN(value) || value <= 0) return;
    if (currency === 'libras') handleUpdateMoney(-value, 0, 0);
    if (currency === 'soli') handleUpdateMoney(0, -value, 0);
    if (currency === 'pennies') handleUpdateMoney(0, 0, -value);
    handleAmountChange(currency, '');
  };

  const handleUpdateItemCondition = (itemId: number, newCondition: ItemCondition) => {
    try {
      const raw = localStorage.getItem('currentAgent') || '{}';
      const parsed = JSON.parse(raw);
      const inv: InventoryItem[] = parsed.inventory || [];
      const updated = inv.map(it => it.id === itemId ? { ...it, condition: newCondition } : it);
      parsed.inventory = updated;
      localStorage.setItem('currentAgent', JSON.stringify(parsed));
      localStorage.setItem('beyonders_inventory_update', JSON.stringify({ ts: Date.now() }));
      window.dispatchEvent(new Event('beyonders_inventory_update'));
    } catch (e) {
      console.error('Erro ao atualizar condição do item', e);
    }
  };

  const itensDeMochila = itens.filter(i => {
    const cat = (i.category || '').toString().toLowerCase();
    return !(cat.includes('diagrama') || cat.includes('recurso') || cat.includes('material') || cat.includes('criação'));
  });

  // Compute weight (spaces) used
  const totalSpacesUsed = itensDeMochila.reduce((acc, it) => {
    const peso = typeof (it as any).peso === 'number' ? (it as any).peso : (it.peso ? Number(it.peso) : 0);
    return acc + (peso * (it.quantity || 1));
  }, 0);

  const capacity = attributes ? (5 + 2 * (attributes.forca || 0)) : null;
  const overloaded = capacity !== null ? totalSpacesUsed > (capacity as number) : false;

  return (
    <div className="inventory-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div className="section-header"><h3>🎒 Mochila de Viagem</h3></div>
        <div style={{ marginLeft: 12 }}>
          <button className="lotm-btn-ghost" onClick={() => setShowImportModal(true)}>Importar Itens</button>
        </div>
      </div>

      {showImportModal && (
        <AddEquipmentModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          onAdd={(items) => {
            console.debug('[AdventureInventory] onAdd called with items:', items);
            try {
              const raw = localStorage.getItem('currentAgent') || '{}';
              const parsed = JSON.parse(raw);
              const existing: any[] = parsed.inventory || [];
              const existingNames = new Set(existing.map(e => (e.name || '').toString().toLowerCase()));
              let filtered = items.filter(i => !existingNames.has((i.name || '').toString().toLowerCase()));

              if (filtered.length === 0 && items.length > 0) {
                const force = window.confirm(`Nenhum dos itens selecionados foi adicionado porque já existem ${existing.length} itens com os mesmos nomes. Deseja forçar a importação mesmo assim (criar entradas novas)?`);
                if (force) {
                  const nextIdBase = Date.now();
                  filtered = items.map((it, idx) => ({
                    ...it,
                    id: nextIdBase + idx,
                  }));
                }
              }

              parsed.inventory = [...existing, ...filtered];
              localStorage.setItem('currentAgent', JSON.stringify(parsed));
              localStorage.setItem('beyonders_inventory_update', JSON.stringify({ ts: Date.now() }));
              window.dispatchEvent(new Event('beyonders_inventory_update'));
              setShowImportModal(false);
              alert(`Importados ${filtered.length} itens selecionados.`);
            } catch (e) {
              console.error('Erro ao importar equipamentos', e);
              alert('Falha ao importar equipamentos (veja console).');
            }
          }}
        />
      )}

      {/* Capacity & Weight Bar */}
      <div style={{
        marginBottom: 16,
        background: 'rgba(15, 20, 30, 0.6)',
        padding: '12px 14px',
        borderRadius: 8,
        border: overloaded ? '1px solid #ff4d4d' : '1px solid rgba(255,255,255,0.1)',
        boxShadow: overloaded ? '0 0 12px rgba(255, 77, 77, 0.25)' : 'none'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ color: '#aaa', fontSize: 12, fontWeight: 600, letterSpacing: '0.5px' }}>CAPACIDADE DE CARGA (5 + 2x FORÇA)</span>
          <span style={{ fontSize: 13, fontWeight: 'bold', color: overloaded ? '#ff4d4d' : '#ffd700' }}>
            Espaços Usados: {totalSpacesUsed}{capacity ? ` / ${capacity}` : ''}
          </span>
        </div>
        {capacity !== null && (
          <div style={{ height: 8, width: '100%', background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${Math.min(100, (totalSpacesUsed / capacity) * 100)}%`,
              background: overloaded ? 'linear-gradient(90deg, #ff7675, #d63031)' : 'linear-gradient(90deg, #74b9ff, #0984e3)',
              borderRadius: 4,
              transition: 'width 0.3s ease'
            }} />
          </div>
        )}
        {overloaded && (
          <div style={{ marginTop: 8, color: '#ff7675', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>🚨</span> <strong>SOBRECARREGADO:</strong> O peso total ultrapassa a capacidade máxima do personagem!
          </div>
        )}
      </div>

      <div className="inventory-grid">
        {itensDeMochila.map(item => {
          const currentCond = normalizeCondition(item.condition);
          const condConfig = CONDITION_CONFIG[currentCond];

          return (
            <div key={item.id} className="item-card-simple" style={{ position: 'relative' }}>
              <div className="item-card-row" style={{ flexWrap: 'wrap', gap: 10 }}>
                <div className="item-icon">📦</div>
                <div className="item-card-body" style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong className="item-name">{item.name}</strong>

                    {/* Condition Badge Selector */}
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <select
                        value={currentCond}
                        onChange={(e) => handleUpdateItemCondition(item.id, e.target.value as ItemCondition)}
                        title={condConfig.effect}
                        style={{
                          background: condConfig.bg,
                          color: condConfig.color,
                          border: `1px solid ${condConfig.border}`,
                          borderRadius: 12,
                          padding: '2px 8px',
                          fontSize: 11,
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          outline: 'none'
                        }}
                      >
                        {CONDITION_ORDER.map(c => (
                          <option key={c} value={c} style={{ background: '#1a1a2e', color: CONDITION_CONFIG[c].color }}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 10, marginTop: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                    <small className="item-cat">{item.category}</small>
                    <small style={{ color: '#999' }}>N.A.: <strong style={{ color: '#ffd700' }}>{(item as any).na ?? '-'}</strong></small>
                    <small style={{ color: '#999' }}>Espaços: <strong style={{ color: '#a8d0e6' }}>{(item as any).peso ?? '-'}</strong></small>
                  </div>

                  <div style={{ marginTop: 6, fontSize: 11, color: '#aaa', fontStyle: 'italic', background: 'rgba(0,0,0,0.2)', padding: '4px 6px', borderRadius: 4 }}>
                    <strong style={{ color: condConfig.color }}>Efeito:</strong> {condConfig.effect}
                  </div>
                </div>

                <div className="item-actions-col" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button
                    className="lotm-btn-ghost"
                    onClick={() => setRepairModalItem(item)}
                    style={{ fontSize: 12, padding: '4px 8px' }}
                    title="Teste Estendido de Inteligência + Ofícios para restaurar a condição do item"
                  >
                    🛠️ Reparar
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {itensDeMochila.length === 0 && (
          <div className="empty-msg">Mochila vazia.</div>
        )}
      </div>

      {/* Modal de Reparo e Melhoria */}
      {repairModalItem && (
        <RepairItemModal
          item={repairModalItem}
          attributes={attributes}
          onClose={() => setRepairModalItem(null)}
          onSuccess={(newCond) => {
            handleUpdateItemCondition(repairModalItem.id, newCond);
            setRepairModalItem(null);
          }}
        />
      )}

      <div className="money-section" style={{ marginTop: 18, borderTop: '1px solid #333', paddingTop: 14 }}>
        <div className="money-title" style={{ fontSize: 12, color: '#999', marginBottom: 10 }}>Carteira</div>

        <div className="money-container-responsive">
          <div className="money-card">
            <div className="money-header">
              <span>Libras</span>
              <strong style={{ color: '#a978f8', fontSize: '1.1rem' }}>{money.libras}</strong>
            </div>
            <div className="money-controls">
              <button className="btn-money-action minus" onClick={() => handleRemoveMoney('libras')}>-</button>
              <input className="money-input" type="number" value={amounts.libras} onChange={e => handleAmountChange('libras', e.target.value)} placeholder="0" />
              <button className="btn-money-action plus" onClick={() => handleAddMoney('libras')}>+</button>
            </div>
          </div>

          <div className="money-card">
            <div className="money-header">
              <span>Solis</span>
              <strong style={{ color: '#4ecdc4', fontSize: '1.1rem' }}>{money.soli}</strong>
            </div>
            <div className="money-controls">
              <button className="btn-money-action minus" onClick={() => handleRemoveMoney('soli')}>-</button>
              <input className="money-input" type="number" value={amounts.soli} onChange={e => handleAmountChange('soli', e.target.value)} placeholder="0" />
              <button className="btn-money-action plus" onClick={() => handleAddMoney('soli')}>+</button>
            </div>
          </div>

          <div className="money-card">
            <div className="money-header">
              <span>Pennies</span>
              <strong style={{ color: '#ffd93d', fontSize: '1.1rem' }}>{money.pennies}</strong>
            </div>
            <div className="money-controls">
              <button className="btn-money-action minus" onClick={() => handleRemoveMoney('pennies')}>-</button>
              <input className="money-input" type="number" value={amounts.pennies} onChange={e => handleAmountChange('pennies', e.target.value)} placeholder="0" />
              <button className="btn-money-action plus" onClick={() => handleAddMoney('pennies')}>+</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Componente Modal de Teste de Reparo/Melhoria */
const RepairItemModal: React.FC<{
  item: InventoryItem;
  attributes?: Attributes | null;
  onClose: () => void;
  onSuccess: (nextCond: ItemCondition) => void;
}> = ({ item, attributes, onClose, onSuccess }) => {
  const currentCond = normalizeCondition(item.condition);
  const currentIndex = CONDITION_ORDER.indexOf(currentCond);
  const targetCond = CONDITION_ORDER[Math.min(CONDITION_ORDER.length - 1, currentIndex + 1)];

  const [intVal, setIntVal] = React.useState<number>(attributes?.inteligencia ?? 2);
  const [oficioVal, setOficioVal] = React.useState<number>(2);
  const [rollResult, setRollResult] = React.useState<{ rollsInt: number[]; rollsOfi: number[]; totalSuccesses: number } | null>(null);

  const handleRollRepair = () => {
    const rollsInt: number[] = [];
    for (let i = 0; i < Math.max(1, intVal); i++) {
      rollsInt.push(Math.floor(Math.random() * 10) + 1);
    }
    const rollsOfi: number[] = [];
    for (let i = 0; i < Math.max(1, oficioVal); i++) {
      rollsOfi.push(Math.floor(Math.random() * 10) + 1);
    }

    const successesInt = rollsInt.filter(r => r >= 6).length;
    const successesOfi = rollsOfi.filter(r => r >= 6).length;
    const totalSuccesses = successesInt + successesOfi;

    setRollResult({ rollsInt, rollsOfi, totalSuccesses });
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: 16
    }}>
      <div style={{
        background: '#16192b',
        border: '1px solid #74b9ff',
        borderRadius: 12,
        maxWidth: 460,
        width: '100%',
        padding: 20,
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        color: '#fff'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h4 style={{ margin: 0, color: '#74b9ff', fontSize: 16 }}>🛠️ Reparo & Melhoria de Equipamento</h4>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#888', fontSize: 18, cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ fontSize: 13, color: '#ccc', marginBottom: 14 }}>
          Item: <strong style={{ color: '#ffd700' }}>{item.name}</strong><br />
          Condição Atual: <span style={{ color: CONDITION_CONFIG[currentCond].color, fontWeight: 'bold' }}>{currentCond}</span> → Alvo: <span style={{ color: CONDITION_CONFIG[targetCond].color, fontWeight: 'bold' }}>{targetCond}</span>
        </div>

        <div style={{ background: 'rgba(0,0,0,0.3)', padding: 10, borderRadius: 6, marginBottom: 14, fontSize: 12, color: '#aaa' }}>
          <strong>Teste Estendido:</strong> Inteligência (d10) + Ofícios (d10). Requer 6+ em cada dado para contabilizar sucessos.
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 11, color: '#aaa', display: 'block', marginBottom: 4 }}>Dados Inteligência (d10):</label>
            <input
              type="number"
              min={1}
              max={10}
              value={intVal}
              onChange={e => setIntVal(Number(e.target.value))}
              style={{ width: '100%', background: '#0d0f1d', border: '1px solid #333', color: '#fff', padding: '6px 8px', borderRadius: 4 }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 11, color: '#aaa', display: 'block', marginBottom: 4 }}>Dados Ofícios (d10):</label>
            <input
              type="number"
              min={1}
              max={10}
              value={oficioVal}
              onChange={e => setOficioVal(Number(e.target.value))}
              style={{ width: '100%', background: '#0d0f1d', border: '1px solid #333', color: '#fff', padding: '6px 8px', borderRadius: 4 }}
            />
          </div>
        </div>

        <button
          onClick={handleRollRepair}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #0984e3, #6c5ce7)',
            color: '#fff',
            border: 'none',
            padding: '10px',
            borderRadius: 6,
            fontWeight: 'bold',
            cursor: 'pointer',
            marginBottom: rollResult ? 14 : 0
          }}
        >
          🎲 Rolar Teste de Reparo
        </button>

        {rollResult && (
          <div style={{ background: 'rgba(0,0,0,0.4)', padding: 12, borderRadius: 8, marginTop: 12, border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: 12, color: '#bbb', marginBottom: 6 }}>
              Inteligência: [{rollResult.rollsInt.join(', ')}]<br />
              Ofícios: [{rollResult.rollsOfi.join(', ')}]
            </div>
            <div style={{ fontSize: 14, fontWeight: 'bold', color: rollResult.totalSuccesses > 0 ? '#55efc4' : '#ff7675' }}>
              Sucessos Totais (≥6): {rollResult.totalSuccesses}
            </div>

            {rollResult.totalSuccesses > 0 ? (
              <button
                onClick={() => onSuccess(targetCond)}
                style={{
                  marginTop: 10,
                  width: '100%',
                  background: '#2ed573',
                  color: '#000',
                  border: 'none',
                  padding: '8px',
                  borderRadius: 6,
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                ✅ Confirmar Reparo ({currentCond} → {targetCond})
              </button>
            ) : (
              <div style={{ color: '#ff7675', fontSize: 12, marginTop: 6 }}>
                Nenhum sucesso obtido nesta tentativa de reparo.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdventureInventory;
