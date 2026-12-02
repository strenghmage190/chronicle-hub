import React from 'react';
import { Sparkles, Eye, Theater, RotateCcw, CheckCircle2, History } from 'lucide-react';
import { Resultado, ResultadoFinal } from '../../../../utils/narrativeDice';
import { ResumoNumericoLivre, ResultadoLivre } from './types';

interface ResultsPhaseProps {
  resumo: ResultadoFinal;
  sucessosAdicionados: number;
  corrupcaoMitigada: number;
  vantagensNarrativas: string[];
  livreResultados: ResultadoLivre[];
  livreResultadosNarrativos: ResultadoLivre[];
  livreResumoNumerico: ResumoNumericoLivre;
  livreResumoNarrativo: { sucessos: number; corrupcao: number; atuacao: number };
  livreSucessosNarrativosFinais: number;
  livreBonusNumerico: number;
  livreBonusNarrativo: number;
  formulaLivre: string;
  descricaoResolucaoLivre: string;
  onClose?: () => void;
  onResetar: () => void;
  renderDiceSymbols: (simbolos: Resultado[]) => React.ReactNode;
  damageFormula?: string;
  damageFlatBonus?: number;
}

export const ResultsPhase: React.FC<ResultsPhaseProps> = ({
  resumo,
  sucessosAdicionados,
  corrupcaoMitigada,
  vantagensNarrativas,
  livreResultados,
  livreResultadosNarrativos,
  livreResumoNumerico,
  livreResumoNarrativo,
  livreSucessosNarrativosFinais,
  livreBonusNumerico,
  livreBonusNarrativo,
  formulaLivre,
  descricaoResolucaoLivre,
  onClose,
  onResetar,
  renderDiceSymbols,
  damageFormula,
  damageFlatBonus = 0,
}) => {
  const livreCorrupcaoNarrativaFinal = Math.max(0, livreResumoNarrativo.corrupcao - corrupcaoMitigada);

  return (
    <div className="dice-summary finalizado">
      <h4 className="summary-title">
        <Sparkles size={20} className="title-icon" />
        DESTINO TECIDO
      </h4>

      {livreResultados.length > 0 ? (
        <div className="livre-results">
          <div className="livre-roll-label">{formulaLivre || 'Rolagem Livre'}</div>

          <div className="livre-dice-grid">
            {livreResultados.map((resultado, i) => (
              <div
                key={`${resultado.id}-${i}`}
                className={`livre-die ${resultado.categoria === 'narrativo' ? `narrative ${resultado.tipo}` : ''} ${
                  livreResumoNumerico.consideradosIds.includes(resultado.id) ? 'applied' : ''
                } ${livreResumoNumerico.descartadosIds.includes(resultado.id) ? 'discarded' : ''}`}
              >
                {resultado.categoria === 'narrativo' ? (
                  <>
                    <div className="livre-die-symbols">{renderDiceSymbols(resultado.simbolos)}</div>
                    <div className="livre-die-footer">
                      {resultado.tipo} • {resultado.valorNumerico}
                    </div>
                  </>
                ) : (
                  <>
                    <div>{resultado.valorNumerico}</div>
                    <div className="livre-die-footer">{resultado.tipo}</div>
                  </>
                )}
              </div>
            ))}
          </div>

          {livreResumoNumerico.possuiDados && (
            <>
              <div className="livre-total">
                {descricaoResolucaoLivre}: <strong>{livreResumoNumerico.base}</strong>
              </div>
              {livreBonusNumerico !== 0 && (
                <div className="livre-total">
                  Bonus Numerico: <strong>{livreBonusNumerico > 0 ? `+${livreBonusNumerico}` : livreBonusNumerico}</strong>
                </div>
              )}
              <div className="livre-final-result">
                Resultado Final: <strong>{livreResumoNumerico.final}</strong>
              </div>
            </>
          )}

          {livreResultadosNarrativos.length > 0 && (
            <>
              {(sucessosAdicionados > 0 || corrupcaoMitigada > 0 || vantagensNarrativas.length > 0) && (
                <div className="tecelao-summary" style={{ marginTop: '0.6rem' }}>
                  <div className="tecelao-summary-title">Atos do Tecelao (Livre)</div>
                  <div className="tecelao-modifications">
                    {sucessosAdicionados > 0 && (
                      <div className="modification-item success">
                        +{sucessosAdicionados} Sucesso{sucessosAdicionados > 1 ? 's' : ''}
                      </div>
                    )}
                    {corrupcaoMitigada > 0 && (
                      <div className="modification-item mitigated">-{corrupcaoMitigada} Corrupcao</div>
                    )}
                    {vantagensNarrativas.map((vant, idx) => (
                      <div key={idx} className="modification-item advantage">
                        {vant}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="livre-narrative-summary">
                <span>
                  S {livreSucessosNarrativosFinais}
                  {(livreBonusNarrativo !== 0 || sucessosAdicionados > 0) && (
                    <small>
                      ({livreResumoNarrativo.sucessos}
                      {livreBonusNarrativo !== 0 &&
                        (livreBonusNarrativo > 0 ? `+${livreBonusNarrativo}` : `${livreBonusNarrativo}`)}
                      {sucessosAdicionados > 0 && `+${sucessosAdicionados}`})
                    </small>
                  )}
                </span>
                <span>
                  C {livreCorrupcaoNarrativaFinal}
                  {corrupcaoMitigada > 0 && <small>({livreResumoNarrativo.corrupcao}-{corrupcaoMitigada})</small>}
                </span>
                <span>A {livreResumoNarrativo.atuacao}</span>
              </div>
            </>
          )}

          {onClose && (
            <button className="roll-dice-btn results-primary-btn" onClick={onClose}>
              Confirmar Rolagem
            </button>
          )}
          <button className="roll-dice-btn secondary results-secondary-btn" onClick={onResetar}>
            Nova Rolagem
          </button>
        </div>
      ) : (
        <>
          {(sucessosAdicionados > 0 || corrupcaoMitigada > 0 || vantagensNarrativas.length > 0) && (
            <div className="tecelao-summary">
              <div className="tecelao-summary-title">Atos do Tecelao:</div>
              <div className="tecelao-modifications">
                {sucessosAdicionados > 0 && (
                  <div className="modification-item success">
                    Forcou +{sucessosAdicionados} Sucesso{sucessosAdicionados > 1 ? 's' : ''} na realidade
                  </div>
                )}
                {corrupcaoMitigada > 0 && (
                  <div className="modification-item mitigated">
                    Mitigou {corrupcaoMitigada} ponto{corrupcaoMitigada > 1 ? 's' : ''} de Corrupcao
                  </div>
                )}
                {vantagensNarrativas.map((vant, idx) => (
                  <div key={idx} className="modification-item advantage">
                    Criou vantagem: "{vant}"
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="summary-results">
            <div className="summary-item success">
              <Sparkles className="summary-icon" />
              <div className="summary-label">Sucessos</div>
              <div className="summary-value sucessos">
                {resumo.sucessos + sucessosAdicionados}
                {sucessosAdicionados > 0 && <span className="value-modifier">({resumo.sucessos}+{sucessosAdicionados})</span>}
              </div>
            </div>

            <div className="summary-item corruption">
              <Eye className="summary-icon" />
              <div className="summary-label">Corrupcao</div>
              <div className="summary-value corrupcao">
                {Math.max(0, resumo.corrupcao - corrupcaoMitigada)}
                {corrupcaoMitigada > 0 && <span className="value-modifier">({resumo.corrupcao}-{corrupcaoMitigada})</span>}
              </div>
            </div>

            <div className="summary-item acting">
              <Theater className="summary-icon" />
              <div className="summary-label">Atos Gastos</div>
              <div className="summary-value atuacao">
                {corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length}/{resumo.atuacao}
              </div>
            </div>

            {damageFormula && (resumo.sucessos + sucessosAdicionados) > 0 && (
              <div className="summary-item damage damage-card">
                <CheckCircle2 className="summary-icon damage-icon" />
                <div className="summary-label damage-label">Dano Causado (FPS)</div>

                <div className="damage-details">
                  <div className="damage-formula-steps">
                    <History size={12} />
                    <span>
                      Passo Final: <strong className="damage-formula-strong">{resumo.finalDamageFormula || damageFormula}</strong>
                    </span>
                  </div>

                  <div className="damage-dice-row">
                    {resumo.damageDiceRolls?.map((d, i) => (
                      <div key={i} className="damage-die-badge">
                        {d}
                      </div>
                    ))}

                    {((resumo.damageTotal || 0) - (resumo.damageDiceRolls?.reduce((a, b) => a + b, 0) || 0)) !== 0 && (
                      <div className="damage-bonus-inline">
                        + {(resumo.damageTotal || 0) - (resumo.damageDiceRolls?.reduce((a, b) => a + b, 0) || 0)}
                      </div>
                    )}
                  </div>

                  <div className="summary-value damage-total-value">{resumo.damageTotal ?? 0}</div>
                </div>
              </div>
            )}
          </div>

          {onClose && (
            <button className="roll-dice-btn results-primary-btn" onClick={onClose}>
              <CheckCircle2 size={18} /> Confirmar Rolagem
            </button>
          )}

          <button className="roll-dice-btn secondary results-secondary-btn" onClick={onResetar}>
            <RotateCcw size={18} /> Nova Rolagem
          </button>
        </>
      )}
    </div>
  );
};
