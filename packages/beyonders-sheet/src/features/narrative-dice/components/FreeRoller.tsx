import React from 'react';
import {
  DADOS_LIVRES_DISPONIVEIS,
  DADOS_NARRATIVOS_LIVRES,
  DadoLivreConfig,
  OPCOES_RESOLUCAO_LIVRE,
  ResolucaoNumericaLivre,
} from './types';

interface FreeRollerProps {
  livreDados: DadoLivreConfig[];
  livreResolucaoNumerica: ResolucaoNumericaLivre;
  livreBonusNumerico: number;
  livreBonusNarrativo: number;
  formulaLivre: string;
  descricaoResolucaoLivre: string;
  onAdicionarDadoLivre: (novoDado: Omit<DadoLivreConfig, 'qtd'>) => void;
  onAlterarQtdDadoLivre: (tipo: string, categoria: DadoLivreConfig['categoria'], delta: number) => void;
  onRemoverDadoLivre: (tipo: string, categoria: DadoLivreConfig['categoria']) => void;
  onMudarResolucaoNumerica: (resolucao: ResolucaoNumericaLivre) => void;
  onMudarBonusNumerico: (valor: number) => void;
  onMudarBonusNarrativo: (valor: number) => void;
}

export const FreeRoller: React.FC<FreeRollerProps> = ({
  livreDados,
  livreResolucaoNumerica,
  livreBonusNumerico,
  livreBonusNarrativo,
  formulaLivre,
  descricaoResolucaoLivre,
  onAdicionarDadoLivre,
  onAlterarQtdDadoLivre,
  onRemoverDadoLivre,
  onMudarResolucaoNumerica,
  onMudarBonusNumerico,
  onMudarBonusNarrativo,
}) => {
  return (
    <div className="loom-livre-section">
      <p className="loom-livre-desc">Monte uma sacola hibrida com dados normais e narrativos na mesma rolagem.</p>
      <div className="loom-livre-controls">
        <div className="loom-livre-field">
          <label>Dados Normais</label>
          <div className="loom-dice-type-grid">
            {DADOS_LIVRES_DISPONIVEIS.map(t => (
              <button
                key={`${t.categoria}-${t.tipo}`}
                className="loom-dtype-btn"
                onClick={() => onAdicionarDadoLivre(t)}
              >
                + {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="loom-livre-field">
          <label>Dados Narrativos</label>
          <div className="loom-dice-type-grid">
            {DADOS_NARRATIVOS_LIVRES.map(t => (
              <button
                key={`${t.categoria}-${t.tipo}`}
                className="loom-dtype-btn narrative"
                onClick={() => onAdicionarDadoLivre(t)}
              >
                + {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="loom-livre-field">
          <label>Sacola de Dados</label>
          <div className="loom-livre-bag-list">
            {livreDados.length === 0 ? (
              <div className="loom-livre-empty">Nenhum dado adicionado ainda.</div>
            ) : (
              livreDados.map(dado => (
                <div key={`${dado.categoria}-${dado.tipo}`} className="loom-livre-bag-item">
                  <div className="loom-livre-bag-info">
                    <span className="loom-livre-bag-label">{dado.qtd}x {dado.label}</span>
                    <span className="loom-livre-bag-meta">{dado.categoria === 'narrativo' ? 'Narrativo' : 'Normal'}</span>
                  </div>
                  <div className="loom-stepper small">
                    <button onClick={() => onAlterarQtdDadoLivre(dado.tipo, dado.categoria, -1)}>−</button>
                    <span>{dado.qtd}</span>
                    <button onClick={() => onAlterarQtdDadoLivre(dado.tipo, dado.categoria, 1)}>+</button>
                  </div>
                  <button className="loom-livre-remove-btn" onClick={() => onRemoverDadoLivre(dado.tipo, dado.categoria)}>×</button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="loom-livre-field">
          <label>Resolução Numérica</label>
          <div className="loom-dice-type-grid">
            {OPCOES_RESOLUCAO_LIVRE.map(opcao => (
              <button
                key={opcao.valor}
                className={`loom-dtype-btn ${livreResolucaoNumerica === opcao.valor ? 'active' : ''}`}
                onClick={() => onMudarResolucaoNumerica(opcao.valor)}
              >
                {opcao.label}
              </button>
            ))}
          </div>
        </div>

        <div className="loom-livre-field">
          <label>Bônus Numérico</label>
          <div className="loom-stepper">
            <button onClick={() => onMudarBonusNumerico(livreBonusNumerico - 1)}>−</button>
            <input
              type="number"
              value={livreBonusNumerico}
              onChange={e => onMudarBonusNumerico(parseInt(e.target.value, 10) || 0)}
            />
            <button onClick={() => onMudarBonusNumerico(livreBonusNumerico + 1)}>+</button>
          </div>
        </div>

        <div className="loom-livre-field">
          <label>Bônus Narrativo</label>
          <div className="loom-stepper">
            <button onClick={() => onMudarBonusNarrativo(livreBonusNarrativo - 1)}>−</button>
            <input
              type="number"
              value={livreBonusNarrativo}
              onChange={e => onMudarBonusNarrativo(parseInt(e.target.value, 10) || 0)}
            />
            <button onClick={() => onMudarBonusNarrativo(livreBonusNarrativo + 1)}>+</button>
          </div>
        </div>
      </div>

      <div className="loom-livre-preview">
        {formulaLivre ? (
          <>
            Rolar: <strong>{formulaLivre}</strong>
          </>
        ) : (
          'Adicione dados para montar sua rolagem.'
        )}
      </div>

      {(livreDados.length > 0 || livreBonusNumerico !== 0 || livreBonusNarrativo !== 0) && (
        <div className="loom-livre-preview-subline">
          Resolução numérica: <strong>{descricaoResolucaoLivre}</strong>
          {livreBonusNumerico !== 0 && (
            <>
              {' '}
              | Bônus numérico: <strong>{livreBonusNumerico > 0 ? `+${livreBonusNumerico}` : livreBonusNumerico}</strong>
            </>
          )}
          {livreBonusNarrativo !== 0 && (
            <>
              {' '}
              | Bônus narrativo: <strong>{livreBonusNarrativo > 0 ? `+${livreBonusNarrativo}` : livreBonusNarrativo}</strong>
            </>
          )}
        </div>
      )}
    </div>
  );
};
