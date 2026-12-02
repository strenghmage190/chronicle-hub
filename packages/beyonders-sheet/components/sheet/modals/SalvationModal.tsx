import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Character, Attributes, Habilidades } from '../../../types';
import { MUTILATIONS, MutilationData } from '../../../utils/agoniaLogic';

interface SalvationModalProps {
  isOpen: boolean;
  character: Character;
  attributes: Attributes;
  habilidades: Habilidades;
  onChange: (update: { character?: Partial<Character> }) => void;
  addLogEntry: (log: any) => void;
  addLiveToast: (toast: any) => void;
}

export const SalvationModal: React.FC<SalvationModalProps> = ({
  isOpen,
  character,
  attributes,
  habilidades,
  onChange,
  addLogEntry,
  addLiveToast,
}) => {
  const [returnType, setReturnType] = useState<'coma' | 'trauma'>('coma');
  const [traumaType, setTraumaType] = useState<'mente' | 'corpo' | 'simbiose' | 'mutilacao'>('mente');
  const [selectedMutilation, setSelectedMutilation] = useState<string>('ruina_do_braco');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const charUpdate: Partial<Character> = {
      inAgonia: false,
      cantoDoCisne: false,
      // Clear death clock ticks fields
      deathClockTicks: undefined,
      deathClockMaxTicks: undefined,
    };

    if (returnType === 'coma') {
      charUpdate.comaProtetor = true;
      onChange({ character: charUpdate });

      addLogEntry({
        type: 'warning',
        title: 'Silêncio Clínico',
        message: `${character.name} entrou em Coma Protetor pela cena para se salvar da morte.`
      });
      addLiveToast({
        type: 'info',
        title: 'Silêncio Clínico',
        message: 'Entrou em Coma Protetor.'
      });
    } else {
      // Trauma-based recovery
      const currentTraumas = character.activeTraumas ? [...character.activeTraumas] : [];
      const currentMutilations = character.mutilations ? [...character.mutilations] : [];

      if (traumaType === 'mente') {
        const rolledD3 = Math.floor(Math.random() * 3) + 1;
        const currentWill = character.willPoints ?? 0;
        const newWill = Math.max(0, currentWill - rolledD3);
        charUpdate.willPoints = newWill;

        addLogEntry({
          type: 'failure',
          title: 'Mente Estilhaçada',
          message: `${character.name} acordou com a Mente Estilhaçada. Perdeu ${rolledD3} Pontos de Vontade (Restante: ${newWill}).`
        });
        addLiveToast({
          type: 'danger',
          title: 'Mente Estilhaçada',
          message: `-${rolledD3} Pontos de Vontade.`
        });
      } else if (traumaType === 'corpo') {
        if (!currentTraumas.includes('corpo_rejeitado')) {
          currentTraumas.push('corpo_rejeitado');
        }
        charUpdate.activeTraumas = currentTraumas;

        addLogEntry({
          type: 'failure',
          title: 'Corpo Rejeitado',
          message: `${character.name} acordou com o Corpo Rejeitado (Condição Debilitado: -2 em Instinto e metade da velocidade).`
        });
        addLiveToast({
          type: 'danger',
          title: 'Corpo Rejeitado',
          message: 'Condição Debilitado adicionada.'
        });
      } else if (traumaType === 'simbiose') {
        if (!currentTraumas.includes('simbiose_profana')) {
          currentTraumas.push('simbiose_profana');
        }
        charUpdate.activeTraumas = currentTraumas;

        addLogEntry({
          type: 'failure',
          title: 'Simbiose Profana',
          message: `${character.name} estabeleceu uma Simbiose Profana. Próxima ação rola d12s; cada Corrupção causa 1 de dano letal.`
        });
        addLiveToast({
          type: 'danger',
          title: 'Simbiose Profana',
          message: 'Simbiose Profana ativada.'
        });
      } else if (traumaType === 'mutilacao') {
        if (!currentMutilations.includes(selectedMutilation)) {
          currentMutilations.push(selectedMutilation);
        }
        charUpdate.mutilations = currentMutilations;

        const mutInfo = MUTILATIONS.find(m => m.id === selectedMutilation);
        addLogEntry({
          type: 'failure',
          title: `Mutilação: ${mutInfo?.name ?? selectedMutilation}`,
          message: `${character.name} sofreu mutilação permanente: ${mutInfo?.name}. Efeito: ${mutInfo?.weight}`
        });
        addLiveToast({
          type: 'danger',
          title: 'Mutilação Permanente',
          message: mutInfo?.name ?? 'Mutilação aplicada.'
        });
      }

      onChange({ character: charUpdate });
    }
  };

  const selectedMutilationData = MUTILATIONS.find(m => m.id === selectedMutilation);

  const modal = (
    <div
      className="modal-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5000,
        padding: '16px'
      }}
    >
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{
          background: 'linear-gradient(135deg, #160e0e 0%, #0c0808 100%)',
          border: '2px solid #b8860b',
          boxShadow: '0 0 25px rgba(184, 134, 11, 0.4), inset 0 0 20px rgba(255, 0, 0, 0.15)',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          color: '#e5e5e5',
          fontFamily: "system-ui, -apple-system, sans-serif"
        }}
      >
        <div
          className="modal-header"
          style={{
            borderBottom: '1px solid rgba(184, 134, 11, 0.25)',
            padding: '16px 20px',
            textAlign: 'center'
          }}
        >
          <h3
            className="title-font"
            style={{
              fontFamily: "'Cinzel', serif",
              color: '#d4af37',
              fontSize: '1.4rem',
              letterSpacing: '2px',
              textShadow: '0 0 8px rgba(184, 134, 11, 0.5)',
              margin: 0,
              textTransform: 'uppercase'
            }}
          >
            Salvação da Carne
          </h3>
          <p style={{ fontSize: '0.8rem', color: '#cbbaba', margin: '6px 0 0 0', fontStyle: 'italic' }}>
            "A poção ferve e sua vitalidade retorna, mas o milagre cobra o seu preço."
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: '#b8860b', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>
              Escolha o Caminho de Retorno
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* Option: Silêncio Clínico */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '10px',
                  border: `1px solid ${returnType === 'coma' ? '#b8860b' : 'rgba(255,255,255,0.05)'}`,
                  background: returnType === 'coma' ? 'rgba(184, 134, 11, 0.08)' : 'rgba(0,0,0,0.25)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <input
                  type="radio"
                  name="returnType"
                  checked={returnType === 'coma'}
                  onChange={() => setReturnType('coma')}
                  style={{ marginTop: '3px', accentColor: '#b8860b' }}
                />
                <div>
                  <span style={{ display: 'block', fontWeight: 'bold', color: returnType === 'coma' ? '#fff' : '#ccc', fontSize: '0.9rem' }}>
                    Silêncio Clínico (Coma Protetor)
                  </span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#aaa', marginTop: '2px' }}>
                    Seu personagem cai inconsciente pela cena atual. É a escolha mais segura para o corpo físico, mas impede qualquer ação imediata.
                  </span>
                </div>
              </label>

              {/* Option: Despertar Traumático */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '10px',
                  border: `1px solid ${returnType === 'trauma' ? '#ff3333' : 'rgba(255,255,255,0.05)'}`,
                  background: returnType === 'trauma' ? 'rgba(255, 51, 51, 0.05)' : 'rgba(0,0,0,0.25)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <input
                  type="radio"
                  name="returnType"
                  checked={returnType === 'trauma'}
                  onChange={() => setReturnType('trauma')}
                  style={{ marginTop: '3px', accentColor: '#ff3333' }}
                />
                <div>
                  <span style={{ display: 'block', fontWeight: 'bold', color: returnType === 'trauma' ? '#fff' : '#ccc', fontSize: '0.9rem' }}>
                    Despertar Traumático
                  </span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#aaa', marginTop: '2px' }}>
                    Você acorda no calor do combate através de pura adrenalina e loucura, mas carrega uma sequela duradoura.
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Traumas Selection (only if Despertar Traumático is selected) */}
          {returnType === 'trauma' && (
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#ff8888', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.5px' }}>
                Escolha o Trauma Correspondente
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
                {/* Trauma: Mente Estilhaçada */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '10px',
                    borderRadius: '8px',
                    border: `1px solid ${traumaType === 'mente' ? '#ff4444' : 'rgba(255,255,255,0.03)'}`,
                    background: traumaType === 'mente' ? 'rgba(255, 68, 68, 0.05)' : 'rgba(0,0,0,0.15)',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="traumaType"
                    checked={traumaType === 'mente'}
                    onChange={() => setTraumaType('mente')}
                    style={{ marginTop: '3px', accentColor: '#ff4444' }}
                  />
                  <div>
                    <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold' }}>Mente Estilhaçada</span>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: '#aaa' }}>
                      Perda permanente de 1d3 Pontos de Vontade. Se sua Vontade chegar a zero, você entra em estado de loucura absoluta (Rampager).
                    </span>
                  </div>
                </label>

                {/* Trauma: Corpo Rejeitado */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '10px',
                    borderRadius: '8px',
                    border: `1px solid ${traumaType === 'corpo' ? '#ff4444' : 'rgba(255,255,255,0.03)'}`,
                    background: traumaType === 'corpo' ? 'rgba(255, 68, 68, 0.05)' : 'rgba(0,0,0,0.15)',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="traumaType"
                    checked={traumaType === 'corpo'}
                    onChange={() => setTraumaType('corpo')}
                    style={{ marginTop: '3px', accentColor: '#ff4444' }}
                  />
                  <div>
                    <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold' }}>Corpo Rejeitado (Debilitado)</span>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: '#aaa' }}>
                      Adquire a condição Debilitado permanentemente: penalidade de -2 dados em todas as rolagens de Instinto (d6) e metade da velocidade de movimentação.
                    </span>
                  </div>
                </label>

                {/* Trauma: Simbiose Profana */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '10px',
                    borderRadius: '8px',
                    border: `1px solid ${traumaType === 'simbiose' ? '#ff4444' : 'rgba(255,255,255,0.03)'}`,
                    background: traumaType === 'simbiose' ? 'rgba(255, 68, 68, 0.05)' : 'rgba(0,0,0,0.15)',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="traumaType"
                    checked={traumaType === 'simbiose'}
                    onChange={() => setTraumaType('simbiose')}
                    style={{ marginTop: '3px', accentColor: '#ff4444' }}
                  />
                  <div>
                    <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold' }}>Simbiose Profana</span>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: '#aaa' }}>
                      Sua próxima ação/ataque rola apenas dados d12 (Arcano). Cada resultado de Corrupção [C] obtido causará 1 de dano letal direto ao seu próprio corpo.
                    </span>
                  </div>
                </label>

                {/* Trauma: Dízimo da Carne (Mutilação) */}
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '10px',
                    borderRadius: '8px',
                    border: `1px solid ${traumaType === 'mutilacao' ? '#ff4444' : 'rgba(255,255,255,0.03)'}`,
                    background: traumaType === 'mutilacao' ? 'rgba(255, 68, 68, 0.05)' : 'rgba(0,0,0,0.15)',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="traumaType"
                    checked={traumaType === 'mutilacao'}
                    onChange={() => setTraumaType('mutilacao')}
                    style={{ marginTop: '3px', accentColor: '#ff4444' }}
                  />
                  <div>
                    <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold' }}>Dízimo da Carne (Mutilação Permanente)</span>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: '#aaa' }}>
                      Sua conexão com o divino exige um dízimo físico. Sofre uma mutilação permanente a sua escolha.
                    </span>
                  </div>
                </label>
              </div>

              {/* Mutilations Select dropdown */}
              {traumaType === 'mutilacao' && (
                <div style={{ marginTop: '10px', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(184, 134, 11, 0.2)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.8rem', color: '#d4af37', fontWeight: 'bold' }}>Selecione a Mutilação Física</label>
                  <select
                    value={selectedMutilation}
                    onChange={e => setSelectedMutilation(e.target.value)}
                    style={{
                      background: '#1a1313',
                      border: '1px solid #b8860b',
                      borderRadius: '6px',
                      color: '#fff',
                      padding: '8px',
                      fontSize: '0.85rem',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {MUTILATIONS.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>

                  {selectedMutilationData && (
                    <div style={{ marginTop: '6px', padding: '8px', background: 'rgba(255,0,0,0.03)', borderLeft: '3px solid #ff3333', borderRadius: '4px' }}>
                      <strong style={{ display: 'block', fontSize: '0.75rem', color: '#ff6666' }}>{selectedMutilationData.price}</strong>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#cbbaba', marginTop: '2px', fontStyle: 'italic' }}>
                        {selectedMutilationData.description}
                      </span>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#ff8888', marginTop: '4px' }}>
                        <strong>Peso Mecânico:</strong> {selectedMutilationData.weight}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div
            className="modal-footer"
            style={{
              borderTop: '1px solid rgba(184, 134, 11, 0.15)',
              paddingTop: '16px',
              display: 'flex',
              justifyContent: 'flex-end',
              marginTop: '10px'
            }}
          >
            <button
              type="submit"
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: '0.85rem',
                fontWeight: 'bold',
                letterSpacing: '1px',
                padding: '10px 24px',
                background: returnType === 'trauma' ? 'linear-gradient(180deg, #8b0000, #4a0000)' : 'linear-gradient(180deg, #b8860b, #705407)',
                color: '#fff',
                border: `1px solid ${returnType === 'trauma' ? '#ff3333' : '#d4af37'}`,
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: `0 4px 12px ${returnType === 'trauma' ? 'rgba(255,0,0,0.2)' : 'rgba(184, 134, 11, 0.2)'}`
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = `0 6px 16px ${returnType === 'trauma' ? 'rgba(255,0,0,0.35)' : 'rgba(184, 134, 11, 0.35)'}`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = `0 4px 12px ${returnType === 'trauma' ? 'rgba(255,0,0,0.2)' : 'rgba(184, 134, 11, 0.2)'}`;
              }}
            >
              Confirmar Retorno
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modal, document.querySelector(".beyonders-sheet") ?? document.body);
};
