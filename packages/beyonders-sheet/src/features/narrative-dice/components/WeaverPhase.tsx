import React from 'react';
import { ResultadoFinal } from '../../../../utils/narrativeDice';

interface WeaverPhaseProps {
  resumo: ResultadoFinal;
  sucessosAdicionados: number;
  corrupcaoMitigada: number;
  vantagensNarrativas: string[];
  novaVantagem: string;
  errorMessage: string;
  onSetNovaVantagem: (valor: string) => void;
  onAdicionarSucesso: () => void;
  onMitigarCorrupcao: () => void;
  onAdicionarVantagem: () => void;
  onRemoverVantagem: (index: number) => void;
  onFinalizar: () => void;
}

export const WeaverPhase: React.FC<WeaverPhaseProps> = ({
  resumo,
  sucessosAdicionados,
  corrupcaoMitigada,
  vantagensNarrativas,
  novaVantagem,
  errorMessage,
  onSetNovaVantagem,
  onAdicionarSucesso,
  onMitigarCorrupcao,
  onAdicionarVantagem,
  onRemoverVantagem,
  onFinalizar,
}) => {
  const atuacaoRestante = resumo.atuacao - (corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length);

  return (
    <div className="tecelao-area">
      <div className="tecelao-header">
        <h3 className="tecelao-title">⚡ Tecelão do Destino ⚡</h3>
        <p className="tecelao-subtitle">
          Você possui o poder de manipular a realidade. Use sua Atuação para alterar o resultado da ação.
        </p>
      </div>

      <div className="power-balance">
        <div className="balance-column sucessos-col">
          <div className="balance-title">✦ Sucessos</div>
          <div className="balance-display">
            <div className="balance-value sucessos">{resumo.sucessos + sucessosAdicionados}</div>
            {sucessosAdicionados > 0 && <span className="balance-modifier">+{sucessosAdicionados}</span>}
          </div>
          <button className="balance-action-btn add-btn" onClick={onAdicionarSucesso} disabled={atuacaoRestante < 2}>
            + Adicionar Sucesso (2🎭)
          </button>
        </div>

        <div className="balance-column atuacao-col">
          <div className="balance-title">🎭 Atuação</div>
          <div className="balance-display">
            <div className="balance-value atuacao-display">{atuacaoRestante}</div>
            <div className="balance-total">de {resumo.atuacao}</div>
          </div>
          <div className="atuacao-spent">
            {corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length > 0 && (
              <span className="spent-label">Gasto: {corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length} 🎭</span>
            )}
          </div>
        </div>

        <div className="balance-column corrupcao-col">
          <div className="balance-title">👁️ Corrupção</div>
          <div className="balance-display">
            <div className="balance-value corrupcao">{Math.max(0, resumo.corrupcao - corrupcaoMitigada)}</div>
            {corrupcaoMitigada > 0 && <span className="balance-modifier mitigated">-{corrupcaoMitigada}</span>}
          </div>
          <button
            className="balance-action-btn mitigate-btn"
            onClick={onMitigarCorrupcao}
            disabled={atuacaoRestante < 1 || corrupcaoMitigada >= resumo.corrupcao}
          >
            - Mitigar Corrupção (1🎭)
          </button>
        </div>
      </div>

      <div className="narrative-advantages-section">
        <h4 className="advantages-title">📜 Criar Vantagem Narrativa</h4>
        <p className="advantages-desc">
          Gaste Atuação para declarar um fato que muda a cena a seu favor (ex: "Há uma corda pendurada", "O guarda está distraído").
        </p>
        <div className="advantage-creator">
          <input
            type="text"
            className="advantage-input"
            placeholder="Descreva a vantagem narrativa..."
            value={novaVantagem}
            onChange={e => onSetNovaVantagem(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && novaVantagem.trim()) {
                onAdicionarVantagem();
              }
            }}
          />
          <button className="advantage-add-btn" onClick={onAdicionarVantagem} disabled={!novaVantagem.trim() || atuacaoRestante < 1}>
            + Adicionar (1🎭)
          </button>
        </div>

        {vantagensNarrativas.length > 0 && (
          <div className="advantages-list">
            <strong>Vantagens Criadas:</strong>
            {vantagensNarrativas.map((vant, idx) => (
              <div key={idx} className="advantage-item">
                <span className="advantage-text">✓ {vant}</span>
                <button className="advantage-remove" onClick={() => onRemoverVantagem(idx)}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {errorMessage && <div className="dice-error-message">{errorMessage}</div>}

      <div className="tecelao-actions">
        <button className="tecelao-skip-btn" onClick={onFinalizar}>
          Pular (Não Gastar Atuação)
        </button>
        <button className="tecelao-confirm-btn" onClick={onFinalizar}>
          ⚡ Confirmar Destino ⚡
        </button>
      </div>
    </div>
  );
};
