import React from 'react';
import { Resultado } from '../../../../utils/narrativeDice';
import { CombatenteIniciativa, CombatenteIniciativaResultado } from './types';

interface InitiativeRollerProps {
  iniciativaCombatentes: CombatenteIniciativa[];
  iniciativaOrdem: CombatenteIniciativaResultado[] | null;
  onAtualizarCombatente: (index: number, patch: Partial<CombatenteIniciativa>) => void;
  onRemoverCombatente: (index: number) => void;
  onAdicionarCombatente: () => void;
  onDeterminarIniciativa: () => void;
  onConfirmarIniciativa?: () => void;
  renderDiceSymbols: (simbolos: Resultado[]) => React.ReactNode;
}

export const InitiativeRoller: React.FC<InitiativeRollerProps> = ({
  iniciativaCombatentes,
  iniciativaOrdem,
  onAtualizarCombatente,
  onRemoverCombatente,
  onAdicionarCombatente,
  onDeterminarIniciativa,
  onConfirmarIniciativa,
  renderDiceSymbols,
}) => {
  return (
    <div className="initiative-section">
      <p style={{ color: 'rgba(180,170,210,0.65)', fontSize: '0.82rem', marginBottom: '1rem', fontStyle: 'italic' }}>
        Rola os dados d6 narrativos do atributo <strong style={{ color: '#ffd700' }}>Raciocinio</strong> de cada combatente.
        Mais ✦ Sucessos = age primeiro. Empate desempatado por <strong style={{ color: '#ffd700' }}>Percepção</strong>.
      </p>
      <div className="initiative-inputs">
        {iniciativaCombatentes.map((c, idx) => (
          <div key={idx} className="initiative-combatant-row">
            <input
              type="text"
              placeholder="Nome"
              value={c.nome}
              onChange={e => onAtualizarCombatente(idx, { nome: e.target.value })}
            />
            <input
              type="number"
              min="0"
              title="Raciocinio"
              placeholder="Rac"
              value={c.raciocinio}
              onChange={e => onAtualizarCombatente(idx, { raciocinio: Math.max(0, parseInt(e.target.value, 10) || 0) })}
            />
            <input
              type="number"
              min="0"
              title="Percepção"
              placeholder="Per"
              value={c.percepcao}
              onChange={e => onAtualizarCombatente(idx, { percepcao: Math.max(0, parseInt(e.target.value, 10) || 0) })}
            />
            {iniciativaCombatentes.length > 1 && (
              <button className="remove-combatant" onClick={() => onRemoverCombatente(idx)}>
                ×
              </button>
            )}
          </div>
        ))}
        <button className="add-combatant-btn" onClick={onAdicionarCombatente}>
          + Adicionar Combatente
        </button>
      </div>

      {iniciativaOrdem && (
        <div className="initiative-results">
          <h4
            style={{
              color: '#ffd700',
              fontFamily: 'var(--fonte-titulo)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              fontSize: '0.85rem',
              marginBottom: '0.75rem',
            }}
          >
            Ordem de Iniciativa
          </h4>
          <div className="initiative-order-list">
            {iniciativaOrdem.map((c, idx) => (
              <div key={idx} className="initiative-order-item">
                <span className="initiative-rank">{idx + 1}</span>
                <span className="initiative-name">{c.nome || `Combatente ${idx + 1}`}</span>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                  <span className="initiative-stat">
                    <strong style={{ color: '#ffd700' }}>{c.iniciativaTotal}</strong> ✦
                    {c.corrupcao > 0 && <span style={{ color: '#ff4444', marginLeft: '0.5rem' }}>{c.corrupcao} 👁️</span>}
                  </span>
                  <div style={{ display: 'flex', gap: '0.2rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {c.dadosRolados.length === 0 ? (
                      <span style={{ color: 'rgba(180,170,210,0.4)', fontSize: '0.75rem' }}>sem dados</span>
                    ) : (
                      c.dadosRolados.map((d, di) => (
                        <span key={di} style={{ display: 'inline-flex' }}>
                          {renderDiceSymbols(d.simbolos)}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {onConfirmarIniciativa && (
            <button className="roll-dice-btn" onClick={onConfirmarIniciativa} style={{ marginTop: '1rem' }}>
              CONFIRMAR INICIATIVA
            </button>
          )}
        </div>
      )}

      <button
        className="roll-dice-btn"
        onClick={onDeterminarIniciativa}
        disabled={iniciativaCombatentes.filter(c => c.nome.trim()).length === 0}
      >
        DETERMINAR INICIATIVA
      </button>
    </div>
  );
};
