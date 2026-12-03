import React from 'react';
import { Sword, Shield, Dice5, Zap, Sparkles, AlertCircle } from 'lucide-react';
import { Resultado, TipoDado } from '../../../../utils/narrativeDice';
import { FreeRoller } from './FreeRoller';
import { InitiativeRoller } from './InitiativeRoller';
import {
  CombatenteIniciativa,
  CombatenteIniciativaResultado,
  DadoLivreConfig,
  ModoNarrativeRoller,
  ResolucaoNumericaLivre,
  SelecaoPool,
} from './types';

interface SetupPhaseProps {
  modo: ModoNarrativeRoller;
  nomeMaestria: string;
  dadosGratuitos: number;
  agentData?: any;
  lutarSangrando?: boolean;
  onToggleLutarSangrando?: (val: boolean) => void;
  atributoSelecionado: SelecaoPool | null;
  atributoSelecionado2: SelecaoPool | null;
  periciaSelecionada: SelecaoPool | null;
  invocarPoder: boolean;
  bonusAtrib: number;
  bonusPericia: number;
  vantagemDados: number;
  limiteDadosGratuitos: number;
  rollBuffOptions?: Array<{
    id: string;
    name: string;
    skillBonus?: number;
    attributeBonus?: number;
    selected?: boolean;
  }>;
  selectedRollBuffIds?: string[];
  onToggleRollBuff?: (buffId: string, checked: boolean) => void;
  selectedRollAttributeBonus?: number;
  selectedRollSkillBonus?: number;
  sefirahAutoModifiers?: {
    autoBonusAtrib: number;
    autoBonusPericia: number;
    extraCorrupcao: number;
    notes: string[];
  };
  livreDados: DadoLivreConfig[];
  livreResolucaoNumerica: ResolucaoNumericaLivre;
  livreBonusNumerico: number;
  livreBonusNarrativo: number;
  formulaLivre: string;
  descricaoResolucaoLivre: string;
  iniciativaCombatentes: CombatenteIniciativa[];
  iniciativaOrdem: CombatenteIniciativaResultado[] | null;
  onMudarModo: (modo: ModoNarrativeRoller) => void;
  onSelecionarAtributo: (pool: SelecaoPool | null) => void;
  onSelecionarAtributo2: (pool: SelecaoPool | null) => void;
  onSelecionarPericia: (pool: SelecaoPool | null) => void;
  onToggleInvocarPoder: () => void;
  onSetBonusAtrib: (valor: number) => void;
  onSetBonusPericia: (valor: number) => void;
    onSetVantagemDados: (valor: number) => void;
  onAdicionarDadoLivre: (novoDado: Omit<DadoLivreConfig, 'qtd'>) => void;
  onAlterarQtdDadoLivre: (tipo: string, categoria: DadoLivreConfig['categoria'], delta: number) => void;
  onRemoverDadoLivre: (tipo: string, categoria: DadoLivreConfig['categoria']) => void;
  onMudarResolucaoNumerica: (resolucao: ResolucaoNumericaLivre) => void;
  onMudarBonusNumerico: (valor: number) => void;
  onMudarBonusNarrativo: (valor: number) => void;
  onAtualizarCombatente: (index: number, patch: Partial<CombatenteIniciativa>) => void;
  onRemoverCombatente: (index: number) => void;
  onAdicionarCombatente: () => void;
  onDeterminarIniciativa: () => void;
  onConfirmarIniciativa?: () => void;
  onRolarDados: () => void;
  renderDiceSymbols: (simbolos: Resultado[]) => React.ReactNode;
  modificadorDados?: number;
  onSetModificadorDados?: (valor: number) => void;
}

export const SetupPhase: React.FC<SetupPhaseProps> = ({
  modo,
  nomeMaestria,
  dadosGratuitos,
  agentData,
  lutarSangrando = false,
  onToggleLutarSangrando,
  atributoSelecionado,
  atributoSelecionado2,
  periciaSelecionada,
  invocarPoder,
  bonusAtrib,
  bonusPericia,
  vantagemDados,
  limiteDadosGratuitos,
  rollBuffOptions,
  selectedRollBuffIds,
  onToggleRollBuff,
  selectedRollAttributeBonus,
  selectedRollSkillBonus,
  sefirahAutoModifiers,
  livreDados,
  livreResolucaoNumerica,
  livreBonusNumerico,
  livreBonusNarrativo,
  formulaLivre,
  descricaoResolucaoLivre,
  iniciativaCombatentes,
  iniciativaOrdem,
  onMudarModo,
  onSelecionarAtributo,
  onSelecionarAtributo2,
  onSelecionarPericia,
  onToggleInvocarPoder,
  onSetBonusAtrib,
  onSetBonusPericia,
  onSetVantagemDados,
  onAdicionarDadoLivre,
  onAlterarQtdDadoLivre,
  onRemoverDadoLivre,
  onMudarResolucaoNumerica,
  onMudarBonusNumerico,
  onMudarBonusNarrativo,
  onAtualizarCombatente,
  onRemoverCombatente,
  onAdicionarCombatente,
  onDeterminarIniciativa,
  onConfirmarIniciativa,
  onRolarDados,
  renderDiceSymbols,
  modificadorDados = 0,
  onSetModificadorDados,
}) => {
  const attrs = agentData?.attributes || {};
  const safeRollBuffOptions = Array.isArray(rollBuffOptions) ? rollBuffOptions : [];
  const atributosDisponiveis: Array<{ key: string; label: string; value: number }> = [
    { key: 'forca', label: 'Força', value: Math.max(1, attrs.forca || 1) },
    { key: 'destreza', label: 'Destreza', value: Math.max(1, attrs.destreza || 1) },
    { key: 'vigor', label: 'Vigor', value: Math.max(1, attrs.vigor || 1) },
    { key: 'percepcao', label: 'Percepção', value: Math.max(1, attrs.percepcao || 1) },
    { key: 'inteligencia', label: 'Inteligência', value: Math.max(1, attrs.inteligencia || 1) },
    { key: 'raciocinio', label: 'Raciocínio', value: Math.max(1, attrs.raciocinio || 1) },
    { key: 'carisma', label: 'Carisma', value: Math.max(1, attrs.carisma || 1) },
    { key: 'manipulacao', label: 'Manipulação', value: Math.max(1, attrs.manipulacao || 1) },
    { key: 'autocontrole', label: 'Autocontrole', value: Math.max(1, attrs.autocontrole || 1) },
    { key: 'espiritualidade', label: 'Espiritualidade', value: Math.max(1, attrs.espiritualidade || 1) },
  ];

  return (
    <div className="fate-loom-setup">
      <header className="loom-header">
        <h3>Tecelão do Destino</h3>
        <p>
          Maestria:{' '}
          <span className="gold">
            {nomeMaestria} ({dadosGratuitos} {dadosGratuitos === 1 ? 'Dado Gratuito' : 'Dados Gratuitos'})
          </span>
        </p>
        {sefirahAutoModifiers && (sefirahAutoModifiers.autoBonusAtrib > 0 || sefirahAutoModifiers.autoBonusPericia > 0 || sefirahAutoModifiers.extraCorrupcao > 0) && (
          <div className="loom-sefirah-active">
            <Sparkles size={14} className="sparkle-icon" />
            <span>
              Sefirah ativa: <strong className="gold">+{sefirahAutoModifiers.autoBonusAtrib}d6</strong> atributo, <strong className="gold">+{sefirahAutoModifiers.autoBonusPericia}d10</strong> pericia, <strong className="danger">+{sefirahAutoModifiers.extraCorrupcao}</strong> Corrupcao.
            </span>
          </div>
        )}
        <div className="loom-buff-panel" data-testid="roll-buff-panel">
          <p className="loom-buff-title">Buffs Selecionados</p>

          {safeRollBuffOptions.length === 0 ? (
            <div className="loom-buff-empty">
              <AlertCircle size={16} />
              <span>Nenhum buff aplicável para esta rolagem.</span>
            </div>
          ) : (
            <div className="loom-buff-grid custom-scroll">
              {safeRollBuffOptions.map((buff) => {
                const checked = (selectedRollBuffIds || []).includes(buff.id);
                const hasNumericBonus = Number(buff.attributeBonus || 0) !== 0 || Number(buff.skillBonus || 0) !== 0;
                return (
                  <div
                    key={buff.id}
                    className={`loom-buff-card ${checked ? 'active' : ''}`}
                    onClick={() => onToggleRollBuff?.(buff.id, !checked)}
                  >
                    <div className="loom-buff-name">{buff.name}</div>
                    <div className="loom-buff-bonus">
                      {buff.attributeBonus ? <span className="highlight">+{buff.attributeBonus} Attr </span> : ''}
                      {buff.skillBonus ? <span className="highlight">+{buff.skillBonus} Per </span> : ''}
                      {!hasNumericBonus && <span className="situational">Situacional</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {((selectedRollAttributeBonus || 0) !== 0 || (selectedRollSkillBonus || 0) !== 0) && (
            <div className="loom-buff-summary">
              <Zap size={12} className="zap-icon" />
              <span>Bônus Total: <strong className="gold">+{selectedRollAttributeBonus || 0}d Attr</strong> e <strong className="gold">+{selectedRollSkillBonus || 0}d Per</strong></span>
            </div>
          )}
        </div>
      </header>

      <div className="loom-mode-selector">
        <button className={`loom-mode-btn ${modo === 'padrao' ? 'active' : ''}`} onClick={() => onMudarModo('padrao')}>
          <Sword size={16} /> <span>Padrão</span>
        </button>
        <button className={`loom-mode-btn ${modo === 'controle' ? 'active' : ''}`} onClick={() => onMudarModo('controle')}>
          <Shield size={16} /> <span>Controle</span>
        </button>
        <button className={`loom-mode-btn ${modo === 'livre' ? 'active' : ''}`} onClick={() => onMudarModo('livre')}>
          <Dice5 size={16} /> <span>Livre</span>
        </button>
        <button className={`loom-mode-btn ${modo === 'iniciativa' ? 'active' : ''}`} onClick={() => onMudarModo('iniciativa')}>
          <Zap size={16} /> <span>Iniciativa</span>
        </button>
      </div>

      {agentData?.character?.inAgonia && (modo === 'padrao' || modo === 'controle') && (
        <div
          className={`lutar-sangrando-toggle-card ${lutarSangrando ? 'active' : ''}`}
          onClick={() => onToggleLutarSangrando?.(!lutarSangrando)}
          style={{
            background: lutarSangrando
              ? 'linear-gradient(135deg, rgba(75, 26, 108, 0.4) 0%, rgba(139, 0, 0, 0.4) 100%)'
              : 'rgba(255, 255, 255, 0.02)',
            border: `2px solid ${lutarSangrando ? '#ffd700' : 'rgba(255,255,255,0.08)'}`,
            borderRadius: '12px',
            padding: '12px 16px',
            margin: '12px 0',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: lutarSangrando
              ? '0 0 15px rgba(139, 0, 0, 0.35), inset 0 0 10px rgba(184, 134, 11, 0.2)'
              : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            userSelect: 'none'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
            <span style={{
              fontFamily: "'Cinzel', serif",
              color: lutarSangrando ? '#ffd700' : '#ff4444',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              letterSpacing: '1px',
              textShadow: lutarSangrando ? '0 0 8px rgba(255, 215, 0, 0.4)' : 'none'
            }}>
              Lutar Sangrando (O Esforço Amaldiçoado)
            </span>
            <span style={{ fontSize: '0.78rem', color: '#cbbaba', lineHeight: '1.3' }}>
              Substitui TODA a parada de dados por <strong>Dados do Arcano (d12)</strong>.
              Cada Corrupção <strong style={{ color: '#ff6666' }}>[C]</strong> rolar consome 1 Tique do Relógio da Morte.
            </span>
          </div>
          <div
            style={{
              width: '40px',
              height: '20px',
              borderRadius: '10px',
              background: lutarSangrando ? '#8b0000' : 'rgba(255,255,255,0.1)',
              position: 'relative',
              transition: 'background-color 0.3s',
              border: '1px solid rgba(255,255,255,0.15)',
              flexShrink: 0
            }}
          >
            <div
              style={{
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                background: lutarSangrando ? '#ffd700' : '#aaa',
                position: 'absolute',
                top: '2px',
                left: lutarSangrando ? '22px' : '2px',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.4)'
              }}
            />
          </div>
        </div>
      )}

      {modo === 'livre' && (
        <FreeRoller
          livreDados={livreDados}
          livreResolucaoNumerica={livreResolucaoNumerica}
          livreBonusNumerico={livreBonusNumerico}
          livreBonusNarrativo={livreBonusNarrativo}
          formulaLivre={formulaLivre}
          descricaoResolucaoLivre={descricaoResolucaoLivre}
          onAdicionarDadoLivre={onAdicionarDadoLivre}
          onAlterarQtdDadoLivre={onAlterarQtdDadoLivre}
          onRemoverDadoLivre={onRemoverDadoLivre}
          onMudarResolucaoNumerica={onMudarResolucaoNumerica}
          onMudarBonusNumerico={onMudarBonusNumerico}
          onMudarBonusNarrativo={onMudarBonusNarrativo}
        />
      )}

      {modo === 'iniciativa' && (
        <InitiativeRoller
          iniciativaCombatentes={iniciativaCombatentes}
          iniciativaOrdem={iniciativaOrdem}
          onAtualizarCombatente={onAtualizarCombatente}
          onRemoverCombatente={onRemoverCombatente}
          onAdicionarCombatente={onAdicionarCombatente}
          onDeterminarIniciativa={onDeterminarIniciativa}
          onConfirmarIniciativa={onConfirmarIniciativa}
          renderDiceSymbols={renderDiceSymbols}
        />
      )}

      {modo !== 'livre' && modo !== 'iniciativa' && (
        <div className="loom-bonus-row" style={{ margin: '0.75rem 0 1rem', display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="loom-bonus-label">Vantagem (dados mantidos)</span>
            <div className="loom-stepper small">
              <button onClick={() => onSetVantagemDados(Math.max(0, vantagemDados - 1))}>−</button>
              <span>{vantagemDados}</span>
              <button onClick={() => onSetVantagemDados(vantagemDados + 1)}>+</button>
            </div>
            <span style={{ marginLeft: '0.5rem', fontSize: '0.78rem', color: 'var(--texto-secundario)' }}>
              (Gratuitos: {limiteDadosGratuitos})
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="loom-bonus-label" style={{ color: modificadorDados < 0 ? '#ff5252' : 'var(--texto-principal)' }}>
              Penalidade / Modif. (dados rolados)
            </span>
            <div className="loom-stepper small">
              <button onClick={() => onSetModificadorDados && onSetModificadorDados(modificadorDados - 1)}>−</button>
              <span style={{ color: modificadorDados < 0 ? '#ff5252' : modificadorDados > 0 ? '#4caf50' : 'inherit', minWidth: '1.2rem', textAlign: 'center' }}>
                {modificadorDados > 0 ? `+${modificadorDados}` : modificadorDados}
              </span>
              <button onClick={() => onSetModificadorDados && onSetModificadorDados(modificadorDados + 1)}>+</button>
            </div>
          </div>
        </div>
      )}

      {modo !== 'livre' && modo !== 'iniciativa' && (
        <div className="loom-columns-container">
          <div className="loom-column instinct">
            <div className="loom-column-title">{modo === 'controle' ? `Base Mental • ${lutarSangrando ? 'd12' : 'd6'}` : `Instinto • ${lutarSangrando ? 'd12' : 'd6'}`}</div>
            {modo === 'controle' && (
              <div className="loom-bonus-row" style={{ marginBottom: '0.5rem' }}>
                <button
                  type="button"
                  className="loom-mode-btn"
                  onClick={() => {
                    onSelecionarAtributo({ nome: 'Raciocínio', tipo: (lutarSangrando ? 'd12' : 'd6') as TipoDado, quantidade: attrs.raciocinio ?? 0 });
                    onSelecionarAtributo2({ nome: 'Autocontrole', tipo: (lutarSangrando ? 'd12' : 'd6') as TipoDado, quantidade: attrs.autocontrole ?? 0 });
                  }}
                >
                  Vontade (RAC + AUT)
                </button>
                <button
                  type="button"
                  className="loom-mode-btn"
                  onClick={() => {
                    onSelecionarAtributo({ nome: 'Espiritualidade', tipo: (lutarSangrando ? 'd12' : 'd6') as TipoDado, quantidade: attrs.espiritualidade ?? 0 });
                    onSelecionarAtributo2({ nome: 'Autocontrole', tipo: (lutarSangrando ? 'd12' : 'd6') as TipoDado, quantidade: attrs.autocontrole ?? 0 });
                  }}
                >
                  Alma (ESP + AUT)
                </button>
              </div>
            )}
            <div className="loom-option-list grid-list grid-2 custom-scroll">
              {atributosDisponiveis
                .filter(a => a.value > 0)
                .filter(a => (modo === 'controle' ? a.key === 'raciocinio' || a.key === 'espiritualidade' : true))
                .filter(a => invocarPoder || a.label !== atributoSelecionado2?.nome)
                .map(a => (
                  <div
                    key={a.key}
                    className={`loom-option-item compact instinct ${atributoSelecionado?.nome === a.label ? 'selected' : ''}`}
                    onClick={() => {
                      onSelecionarAtributo(
                        atributoSelecionado?.nome === a.label
                          ? null
                          : { nome: a.label, tipo: (invocarPoder && modo !== 'controle' ? 'd12' : (lutarSangrando ? 'd12' : 'd6')) as TipoDado, quantidade: a.value }
                      );
                    }}
                  >
                    <span className="loom-option-name">{a.label}</span>
                    <span className="loom-option-value dice-badge">
                      {a.value}
                      {(selectedRollAttributeBonus || 0) + (sefirahAutoModifiers?.autoBonusAtrib || 0) > 0 && (
                        <span className="bonus-qty" style={{ color: '#fbbf24', marginLeft: '2px' }}>
                          +{(selectedRollAttributeBonus || 0) + (sefirahAutoModifiers?.autoBonusAtrib || 0)}
                        </span>
                      )}
                      {(invocarPoder && modo !== 'controle') || lutarSangrando ? 'd12' : 'd6'}
                    </span>
                  </div>
                ))}
            </div>

            {modo !== 'controle' && (
              <details className="loom-second-attribute" open={invocarPoder || undefined}>
                <summary className="loom-column-title">Segundo atributo • {invocarPoder || lutarSangrando ? 'd12' : 'd6'}{atributoSelecionado2 && ` · ${atributoSelecionado2.nome}`}</summary>
                <div className="loom-option-list grid-list grid-2 custom-scroll">
                  {atributosDisponiveis
                    .filter(a => a.value > 0)
                    .filter(a => invocarPoder || a.label !== atributoSelecionado?.nome)
                    .map(a => (
                      <div
                        key={a.key}
                        className={`loom-option-item compact instinct ${atributoSelecionado2?.nome === a.label ? 'selected' : ''}`}
                        onClick={() => {
                          onSelecionarAtributo2(
                            atributoSelecionado2?.nome === a.label
                              ? null
                              : { nome: a.label, tipo: (invocarPoder || lutarSangrando ? 'd12' : 'd6') as TipoDado, quantidade: a.value }
                          );
                          if (invocarPoder) {
                            onSelecionarPericia(null);
                          }
                        }}
                      >
                        <span className="loom-option-name">{a.label}</span>
                        <span className="loom-option-value dice-badge">
                          {a.value}
                          {((selectedRollAttributeBonus || 0) > 0) && (
                            <span className="bonus-qty" style={{ color: '#fbbf24', marginLeft: '2px' }}>
                              +{(selectedRollAttributeBonus || 0)}
                            </span>
                          )}
                          {invocarPoder || lutarSangrando ? 'd12' : 'd6'}
                        </span>
                      </div>
                    ))}
                </div>
              </details>
            )}

            <div className="loom-bonus-row">
              <span className="loom-bonus-label">Dados Bônus ({(invocarPoder && modo !== 'controle') || lutarSangrando ? 'd12' : 'd6'})</span>
              <div className="loom-stepper small">
                <button onClick={() => onSetBonusAtrib(Math.max(0, bonusAtrib - 1))}>−</button>
                <span>{bonusAtrib}</span>
                <button onClick={() => onSetBonusAtrib(bonusAtrib + 1)}>+</button>
              </div>
            </div>
            {(sefirahAutoModifiers?.autoBonusAtrib || 0) > 0 && (
              <p style={{ marginTop: '0.3rem', fontSize: '0.75rem', color: '#9fcbff' }}>
                Bonus automatico da Sefirah: +{sefirahAutoModifiers?.autoBonusAtrib}{(invocarPoder && modo !== 'controle') || lutarSangrando ? 'd12' : 'd6'}
              </p>
            )}
          </div>

          {modo === 'controle' ? (
            <div className="loom-column instinct">
              <div className="loom-column-title">Segundo atributo • {lutarSangrando ? 'd12' : 'd6'}</div>
              <div className="loom-option-list grid-list grid-2 custom-scroll">
                {atributosDisponiveis
                  .filter(a => a.value > 0)
                  .filter(a => a.label !== atributoSelecionado?.nome)
                  .map(a => (
                    <div
                      key={a.key}
                      className={`loom-option-item compact instinct ${atributoSelecionado2?.nome === a.label ? 'selected' : ''}`}
                      onClick={() =>
                        onSelecionarAtributo2(
                          atributoSelecionado2?.nome === a.label
                            ? null
                            : { nome: a.label, tipo: (lutarSangrando ? 'd12' : 'd6') as TipoDado, quantidade: a.value }
                        )
                      }
                    >
                      <span className="loom-option-name">{a.label}</span>
                      <span className="loom-option-value dice-badge">
                        {a.value}
                        {((selectedRollAttributeBonus || 0) > 0) && (
                          <span className="bonus-qty" style={{ color: '#fbbf24', marginLeft: '2px' }}>
                            +{(selectedRollAttributeBonus || 0)}
                          </span>
                        )}
                        {lutarSangrando ? 'd12' : 'd6'}
                      </span>
                    </div>
                  ))}
              </div>
              <p style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: 'var(--texto-secundario)' }}>
                Escolha um segundo atributo diferente do primeiro.
              </p>
            </div>
          ) : (
            <div className={`loom-column method ${invocarPoder ? 'arcane-active' : ''}`}>
              <div className="loom-column-title">Perícia • {lutarSangrando ? 'd12' : 'd10'}</div>

              <div
                className={`beyonder-toggle-container compact ${invocarPoder ? 'active' : ''}`}
                onClick={onToggleInvocarPoder}
                title="SINCRONIA MÍTICA"
              >
                <div className={`beyonder-switch ${invocarPoder ? 'active' : ''}`}>
                  <div className="beyonder-switch-slider"></div>
                </div>
                <div className="beyonder-toggle-label">
                  <div className="beyonder-toggle-title">SINCRONIA MÍTICA</div>
                  <div className="beyonder-toggle-subtitle">Substitui d6 por d12 Arcano • 1 Sussurro / 2 Vontade</div>
                </div>
              </div>

              <div className="loom-option-list grid-list grid-3 custom-scroll">
                {agentData?.habilidades ? (
                  Array.isArray(agentData.habilidades) ? (
                    agentData.habilidades.map((skill: any) => {
                      const skillQty = Number(skill.level ?? skill.pts ?? skill.points ?? 0);
                      return (
                        <div
                          key={skill.name}
                          className={`loom-option-item compact method ${periciaSelecionada?.nome === skill.name ? 'selected' : ''}`}
                          onClick={() => {
                            onSelecionarPericia({
                              nome: skill.name,
                              tipo: 'd10',
                              quantidade: skillQty,
                            });
                            if (invocarPoder) {
                              onSelecionarAtributo2(null);
                            }
                          }}
                        >
                          <span className="loom-option-name">{skill.name}</span>
                          <span className="loom-option-value dice-badge">
                            {skillQty > 0 ? skillQty : ''}
                            {(selectedRollSkillBonus || 0) + (sefirahAutoModifiers?.autoBonusPericia || 0) > 0 && (
                              <span className="bonus-qty" style={{ color: '#fbbf24', marginLeft: '2px' }}>
                                +{(selectedRollSkillBonus || 0) + (sefirahAutoModifiers?.autoBonusPericia || 0)}
                              </span>
                            )}
                            {lutarSangrando ? 'd12' : 'd10'}
                          </span>
                        </div>
                      );
                    })
                  ) : typeof agentData.habilidades === 'object' ? (
                    Object.entries(agentData.habilidades).map(([, skills]: any) => {
                      if (!Array.isArray(skills)) return null;
                      return skills.map((skill: any) => {
                        const skillQty = Number(skill.level ?? skill.pts ?? skill.points ?? 0);
                        return (
                          <div
                            key={skill.name}
                            className={`loom-option-item compact method ${periciaSelecionada?.nome === skill.name ? 'selected' : ''}`}
                            onClick={() => {
                              onSelecionarPericia({
                                nome: skill.name,
                                tipo: 'd10',
                                quantidade: skillQty,
                              });
                              if (invocarPoder) {
                                onSelecionarAtributo2(null);
                              }
                            }}
                          >
                            <span className="loom-option-name">{skill.name}</span>
                            <span className="loom-option-value dice-badge">
                              {skillQty > 0 ? skillQty : ''}
                              {(selectedRollSkillBonus || 0) + (sefirahAutoModifiers?.autoBonusPericia || 0) > 0 && (
                                <span className="bonus-qty" style={{ color: '#fbbf24', marginLeft: '2px' }}>
                                  +{(selectedRollSkillBonus || 0) + (sefirahAutoModifiers?.autoBonusPericia || 0)}
                                </span>
                              )}
                              {lutarSangrando ? 'd12' : 'd10'}
                            </span>
                          </div>
                        );
                      });
                    })
                  ) : null
                ) : (
                  <div className="loom-skill-hint">
                    {agentData ? "Ajuste os dados de perícia abaixo." : "Mesa livre: ajuste os dados de perícia abaixo ou escolha uma ficha no topo."}
                  </div>
                )}
              </div>

              <div className="loom-bonus-row">
                <span className="loom-bonus-label">Dados Bônus ({invocarPoder || lutarSangrando ? 'd12' : 'd10'})</span>
                <div className="loom-stepper small">
                  <button onClick={() => onSetBonusPericia(Math.max(0, bonusPericia - 1))}>−</button>
                  <span>{bonusPericia}</span>
                  <button onClick={() => onSetBonusPericia(bonusPericia + 1)}>+</button>
                </div>
              </div>
              {(sefirahAutoModifiers?.autoBonusPericia || 0) > 0 && (
                <p style={{ marginTop: '0.3rem', fontSize: '0.75rem', color: '#9fcbff' }}>
                  Bonus automatico da Sefirah: +{sefirahAutoModifiers?.autoBonusPericia}{invocarPoder || lutarSangrando ? 'd12' : 'd10'}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {modo !== 'livre' &&
        modo !== 'iniciativa' &&
        (atributoSelecionado || atributoSelecionado2 || periciaSelecionada || bonusAtrib > 0 || bonusPericia > 0) && (
          <div className="loom-pool-summary">
            {atributoSelecionado && <span>{atributoSelecionado.quantidade}{lutarSangrando ? 'd12' : 'd6'} {atributoSelecionado.nome}</span>}
            {atributoSelecionado2 && <span>+ {atributoSelecionado2.quantidade}{lutarSangrando ? 'd12' : 'd6'} {atributoSelecionado2.nome}</span>}
            {bonusAtrib > 0 && <span>+ {bonusAtrib}{lutarSangrando ? 'd12' : 'd6'} bônus</span>}
            {(sefirahAutoModifiers?.autoBonusAtrib || 0) > 0 && <span>+ {sefirahAutoModifiers?.autoBonusAtrib}{lutarSangrando ? 'd12' : 'd6'} sefirah</span>}
            {periciaSelecionada && modo !== 'controle' && (
              <span>
                + {periciaSelecionada.quantidade}
                {invocarPoder || lutarSangrando ? 'd12' : 'd10'} {periciaSelecionada.nome}
              </span>
            )}
            {bonusPericia > 0 && modo !== 'controle' && <span>+ {bonusPericia}{invocarPoder || lutarSangrando ? 'd12' : 'd10'} bônus</span>}
            {(sefirahAutoModifiers?.autoBonusPericia || 0) > 0 && modo !== 'controle' && <span>+ {sefirahAutoModifiers?.autoBonusPericia}{invocarPoder || lutarSangrando ? 'd12' : 'd10'} sefirah</span>}
          </div>
        )}

      {modo !== 'iniciativa' && (
        <button
          className="roll-dice-btn"
          onClick={onRolarDados}
          disabled={
            modo === 'livre'
              ? livreDados.length === 0
              : !periciaSelecionada &&
                !atributoSelecionado &&
                !atributoSelecionado2 &&
                bonusAtrib === 0 &&
                bonusPericia === 0 &&
                (selectedRollAttributeBonus || 0) === 0 &&
                (selectedRollSkillBonus || 0) === 0 &&
                (sefirahAutoModifiers?.autoBonusAtrib || 0) === 0 &&
                (sefirahAutoModifiers?.autoBonusPericia || 0) === 0
          }
        >
          ROLAR DADOS
        </button>
      )}
    </div>
  );
};
