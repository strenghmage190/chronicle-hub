import React from 'react';
import { Sparkles, Eye, Theater, ShieldCheck, PlusCircle, ScrollText, BookOpen } from 'lucide-react';
import { DadoRolado, Resultado, ResultadoFinal } from '../../../../utils/narrativeDice';

interface DiceChoicePhaseProps {
  dados: DadoRolado[];
  corruptionStage?: number;
  dadosGratuitos: number;
  vantagemDados: number;
  limiteDadosGratuitos: number;
  nomeMaestria: string;
  dadosGratuitosRestantes: number;
  dadosSelecionados: number;
  resumo: ResultadoFinal;
  sucessosAdicionados: number;
  corrupcaoMitigada: number;
  vantagensNarrativas: string[];
  novaVantagem: string;
  errorMessage: string;
  onSelecionarDado: (dadoId: string) => void;
  onNovaVantagemChange: (valor: string) => void;
  onMitigarRapido: () => void;
  onAdicionarSucessoRapido: () => void;
  onAdicionarVantagemRapida: () => void;
  onConfirmarRealidade: () => void;
  onAbrirFerramentasAvancadas: () => void;
  renderDiceSymbols: (simbolos: Resultado[]) => React.ReactNode;
}

export const DiceChoicePhase: React.FC<DiceChoicePhaseProps> = ({
  dados,
  corruptionStage,
  dadosGratuitos,
  vantagemDados,
  limiteDadosGratuitos,
  nomeMaestria,
  dadosGratuitosRestantes,
  dadosSelecionados,
  resumo,
  sucessosAdicionados,
  corrupcaoMitigada,
  vantagensNarrativas,
  novaVantagem,
  errorMessage,
  onSelecionarDado,
  onNovaVantagemChange,
  onMitigarRapido,
  onAdicionarSucessoRapido,
  onAdicionarVantagemRapida,
  onConfirmarRealidade,
  onAbrirFerramentasAvancadas,
  renderDiceSymbols,
}) => {
  const atuacaoRestante = resumo.atuacao - (corrupcaoMitigada + sucessosAdicionados * 2 + vantagensNarrativas.length);

  return (
    <div className="fate-table">
      <div className="loom-roll-legend">
        <div className="legend-item success">
          <Sparkles size={16} />
          <span>Sucesso</span>
        </div>
        <div className="legend-item corruption">
          <Eye size={16} />
          <span>Corrupção</span>
        </div>
        <div className="legend-item acting">
          <Theater size={16} />
          <span>Atuação</span>
        </div>
        <div className="legend-item empty">
          <span className="phi">∅</span>
          <span>Vazio</span>
        </div>
      </div>

      <div className="dice-maestria-info">
        <div className="maestria-text">
          Você pode manter {limiteDadosGratuitos} {limiteDadosGratuitos === 1 ? 'dado' : 'dados'} gratuitamente (Maestria: {nomeMaestria}
          {vantagemDados > 0 ? ` + Vantagem: +${vantagemDados}` : ''})
        </div>
        <div className="maestria-counter">
          Gratuitos Restantes: <strong>{dadosGratuitosRestantes}</strong> | Selecionados: <strong>{dadosSelecionados}/{dados.length}</strong>
        </div>

        {dadosSelecionados === 0 && (
          <div className="dice-choice-guide">
            <strong>📖 Como Funciona:</strong>
            <ol className="dice-choice-guide-list">
              <li>Clique nos dados para <strong>mantê-los</strong></li>
              <li>
                Os primeiros {limiteDadosGratuitos} dados são <span style={{ color: '#d4af37' }}>GRÁTIS</span>
              </li>
              <li>
                Dados extras exigem <span style={{ color: '#ff00ff' }}>ACEITAR CORRUPÇÃO 👁️</span> (clique em um dado com olho)
              </li>
              <li>Depois, clique em "Confirmar Ação"</li>
            </ol>
          </div>
        )}

        <div className="dice-choice-legend-row">
          <div className="dice-choice-legend-item">
            <div className="dice-choice-legend-swatch free"></div>
            <span className="dice-choice-legend-label free">Grátis</span>
          </div>
          <div className="dice-choice-legend-item">
            <div className="dice-choice-legend-swatch corruption"></div>
            <span className="dice-choice-legend-label corruption">Com Custo (Corrupção)</span>
          </div>
        </div>
      </div>

      <div className={`dice-pool-area ${dados.length ? 'has-dice' : ''}`}>
        {dados.map(d => {
          const dieClass = d.tipo === 'd6' ? 'd6 physical' : d.tipo === 'd12' ? 'd12 arcane' : 'd10 mental';
          const stage = corruptionStage ?? Number(document.querySelector('.beyonders-sheet')?.getAttribute('data-corruption') || '0');
          const hasCorr = Array.isArray(d.simbolos) && (d.simbolos as Array<string>).includes('C');
          const isGlitched = hasCorr && stage >= 2;
          const dieStateClasses = [
            d.selecionado ? 'dice--picked' : '',
            d.custoCorrupcao ? 'dice--corruption-cost' : '',
            (d as any).erro ? 'dice--error' : '',
            isGlitched ? 'dice--glitched' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <div key={d.id} className={`dice ${dieClass} ${dieStateClasses}`.trim()} onClick={() => onSelecionarDado(d.id)}>
              {d.selecionado && <span className="picked-badge" title="Selecionado">✦</span>}
              {renderDiceSymbols(d.simbolos)}
            </div>
          );
        })}
      </div>

      {Number(document.querySelector('.beyonders-sheet')?.getAttribute('data-corruption') || '0') >= 2 && resumo.corrupcao > 0 && (
        <div className="dice-corruption-warning">ELES ESTÃO OLHANDO — O VÉU SE AFINOU</div>
      )}

      <div className="fate-threads"></div>

      <div className={`kept-dice-area ${dadosSelecionados ? 'has-dice' : ''}`}>
        {!dadosSelecionados && <span className="placeholder-text">Clique nos dados acima para tecer seu destino…</span>}
        {dados
          .filter(d => d.selecionado)
          .map(d => {
            const dieClass = d.tipo === 'd6' ? 'd6 physical' : d.tipo === 'd12' ? 'd12 arcane' : 'd10 mental';
            return (
              <div key={d.id} className={`dice ${dieClass}`} onClick={() => onSelecionarDado(d.id)}>
                {renderDiceSymbols(d.simbolos)}
              </div>
            );
          })}
      </div>

      {errorMessage && <div className="dice-error-message">{errorMessage}</div>}

      <div className="outcome-dashboard">
        <div className="outcome-card success">
          <Sparkles className="icon" />
          <div className="score">{resumo.sucessos + sucessosAdicionados}</div>
          <label>Sucessos</label>
        </div>
        <div className="outcome-card corruption">
          <Eye className="icon" />
          <div className="score">{Math.max(0, resumo.corrupcao - corrupcaoMitigada)}</div>
          <label>Corrupção</label>
        </div>
        <div className="outcome-card acting">
          <Theater className="icon" />
          <div className="score">{atuacaoRestante}</div>
          <label>Atuação</label>
        </div>

        <div className="inline-loom-actions">
          <button
            className="mitigate-btn"
            onClick={onMitigarRapido}
            disabled={atuacaoRestante < 1 || corrupcaoMitigada >= resumo.corrupcao}
          >
            <ShieldCheck size={14} /> Mitigar (-1🎭)
          </button>

          <button
            className="add-success-btn"
            onClick={onAdicionarSucessoRapido}
            disabled={atuacaoRestante < 2}
          >
            <PlusCircle size={14} /> + Sucesso (-2🎭)
          </button>

          <div className="inline-advantage">
            <input
              type="text"
              placeholder="Vantagem narrativa..."
              value={novaVantagem}
              onChange={e => onNovaVantagemChange(e.target.value)}
            />
            <button
              className="add-advantage-btn"
              onClick={onAdicionarVantagemRapida}
              disabled={!novaVantagem.trim() || atuacaoRestante < 1}
            >
              <ScrollText size={14} /> + Vantagem (-1🎭)
            </button>
          </div>
        </div>

        <div className="confirm-actions">
          <button className="confirm-fate-btn" onClick={onConfirmarRealidade} disabled={dadosSelecionados === 0}>
            {dadosSelecionados === 0 ? 'Selecione Dados' : 'CONFIRMAR REALIDADE'}
          </button>
          {resumo.atuacao > 0 && (
            <button className="advanced-tools-btn" onClick={onAbrirFerramentasAvancadas}>
              Ferramentas Avançadas
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
