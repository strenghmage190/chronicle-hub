import React from 'react';
import Portal from '../../../../components/ui/Portal';
import { Resultado } from '../../../../utils/narrativeDice';
import { DiceChoicePhase } from './DiceChoicePhase';
import { ResultsPhase } from './ResultsPhase';
import { SetupPhase } from './SetupPhase';
import { useNarrativeDiceRoller } from './useNarrativeDiceRoller';
import { WeaverPhase } from './WeaverPhase';
import { NarrativeRollResult, SelecaoPool } from './types';

interface NarrativeDiceRollerProps {
  sequence: number;
  initialMode?: 'padrao' | 'controle';
  initialModifier?: number;
  inline?: boolean;
  corruptionStage?: number;
  toolbar?: React.ReactNode;
  alternateContent?: React.ReactNode;
  agentData?: any;
  clickedSkillName?: string | null;
  clickedSkillPool?: number | null;
  initialSkillBonus?: number;
  initialVantagem?: number;
  freeKeepsBonus?: number;
  rollBuffOptions?: Array<{
    id: string;
    name: string;
    skillBonus?: number;
    attributeBonus?: number;
    selected?: boolean;
  }>;
  payForSync?: () => Promise<{ whispers:number; willpower:number }>;
  onConsumeWhisperPoint?: () => boolean;
  atributoInicial?: SelecaoPool;
  periciaInicial?: SelecaoPool;
  actionName?: string;
  attributeValue?: number;
  skillValue?: number;
  autoRoll?: boolean;
  allowStandalone?: boolean;
  onRollComplete?: (sucessos: number, corrupcoes: number, atuacoes: number) => void;
  onResult?: (resultado: NarrativeRollResult) => void | Promise<void>;
  onClose?: () => void;
  addLiveToast?: (toast: any) => void;
  damageFormula?: string;
  damageFlatBonus?: number;
  initialArcaneDice?: number;
  forceArcaneOnly?: boolean;
  rollContext?: any;
}

export const NarrativeDiceRoller: React.FC<NarrativeDiceRollerProps> = props => {
  const {
    modo,
    confirming,
    confirmationError,
    fase,
    errorMessage,
    dados,
    resumo,
    dadosGratuitos,
    vantagemDados,
    limiteDadosGratuitos,
    nomeMaestria,
    atributoSelecionado,
    atributoSelecionado2,
    periciaSelecionada,
    invocarPoder,
    bonusAtrib,
    bonusPericia,
    setVantagemDados,
    rollBuffOptions,
    selectedRollBuffIds,
    setSelectedRollBuffIds,
    selectedRollAttributeBonus,
    selectedRollSkillBonus,
    sefirahAutoModifiers,
    livreDados,
    livreResultados,
    livreResolucaoNumerica,
    livreBonusNumerico,
    livreBonusNarrativo,
    modificadorDados,
    iniciativaCombatentes,
    iniciativaOrdem,
    sucessosAdicionados,
    corrupcaoMitigada,
    vantagensNarrativas,
    novaVantagem,
    dadosSelecionados,
    dadosGratuitosRestantes,
    formulaLivre,
    livreResultadosNarrativos,
    livreResumoNumerico,
    livreResumoNarrativo,
    descricaoResolucaoLivre,
    livreSucessosNarrativosFinais,
    setFase,
    setAtributoSelecionado,
    setAtributoSelecionado2,
    setPericiaSelecionada,
    setBonusAtrib,
    setBonusPericia,
    setLivreResolucaoNumerica,
    setLivreBonusNumerico,
    setLivreBonusNarrativo,
    setModificadorDados,
    setIniciativaCombatentes,
    setNovaVantagem,
    trySetInvocarPoder,
    adicionarDadoLivre,
    alterarQtdDadoLivre,
    removerDadoLivre,
    handleRolarDados,
    handleRolarIniciativa,
    handleConfirmarIniciativa,
    handleSelecionarDado,
    finalizarAcao,
    handleResetar,
    handleMudarModo,
    handleMitigarRapido,
    handleAdicionarSucessoRapido,
    handleAdicionarVantagemRapida,
    handleAdicionarSucessoTecelao,
    handleMitigarTecelao,
    handleAdicionarVantagemTecelao,
    handleRemoverVantagem,
    handleConfirmarRolagem,
    lutarSangrando,
    setLutarSangrando,
  } = useNarrativeDiceRoller(props);

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const getIconeSimbolo = (simbolo: Resultado) => {
    if (simbolo === 'S') {
      return (
        <svg width="24" height="24" viewBox="0 0 28 28" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
          <defs>
            <linearGradient id="astralGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF8E1" />
              <stop offset="30%" stopColor="#FFE082" />
              <stop offset="70%" stopColor="#FFB300" />
              <stop offset="100%" stopColor="#FF6F00" />
            </linearGradient>
            <radialGradient id="astralGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#1A237E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="14" cy="14" r="12" fill="url(#astralGlow)" />
          <circle cx="14" cy="14" r="10" stroke="url(#astralGold)" strokeWidth="0.75" strokeDasharray="4 3" opacity="0.5" />
          <circle cx="14" cy="14" r="6" stroke="url(#astralGold)" strokeWidth="0.5" opacity="0.3" />
          <path d="M14 2L16.2 11.8L26 14L16.2 16.2L14 26L11.8 16.2L2 14L11.8 11.8Z" fill="url(#astralGold)" />
          <path d="M14 6L15.6 12.4L22 14L15.6 15.6L14 22L12.4 15.6L6 14L12.4 12.4Z" fill="url(#astralGold)" opacity="0.75" />
          <circle cx="6" cy="6" r="0.75" fill="#FFE082" />
          <circle cx="22" cy="6" r="0.75" fill="#FFE082" />
          <circle cx="6" cy="22" r="0.75" fill="#FFE082" />
          <circle cx="22" cy="22" r="0.75" fill="#FFE082" />
          <circle cx="14" cy="14" r="1.5" fill="#FFFFFF" />
        </svg>
      );
    }
    if (simbolo === 'C') {
      return (
        <svg width="24" height="24" viewBox="0 0 28 28" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
          <defs>
            <linearGradient id="abyssCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF1744" />
              <stop offset="50%" stopColor="#880E4F" />
              <stop offset="100%" stopColor="#311B92" />
            </linearGradient>
            <filter id="corruptFilter">
              <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#FF1744" floodOpacity="0.8" />
            </filter>
          </defs>
          <path d="M14 6 C8 2, 6 12, 11 12 M14 22 C20 26, 22 16, 17 16" stroke="url(#abyssCrimson)" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.75" />
          <path d="M4 14 C4 8, 12 6, 11 11 M24 14 C24 20, 16 22, 17 17" stroke="url(#abyssCrimson)" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.75" />
          <path d="M7 7 C10 4, 12 12, 8 13 M21 21 C18 24, 16 16, 20 15" stroke="url(#abyssCrimson)" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.6" />
          <path
            d="M14 2C9 7, 9 21, 14 26C19 21, 19 7, 14 2Z"
            fill="#0A0514"
            stroke="url(#abyssCrimson)"
            strokeWidth="1.5"
            filter="url(#corruptFilter)"
          />
          <ellipse cx="14" cy="14" rx="4" ry="5.5" fill="url(#abyssCrimson)" />
          <path d="M14 9.5C14.8 12.5 14.8 15.5 14 18.5C13.2 15.5 13.2 12.5 14 9.5Z" fill="#000000" />
          <circle cx="15.5" cy="12.5" r="0.75" fill="#FFFFFF" opacity="0.9" />
        </svg>
      );
    }
    if (simbolo === 'A') {
      return (
        <svg width="24" height="24" viewBox="0 0 28 28" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
          <defs>
            <linearGradient id="maskWhite" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id="maskDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7E22CE" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
            <linearGradient id="amonGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#D4AF37" />
            </linearGradient>
            <filter id="amonGlow">
              <feDropShadow dx="0" dy="0" stdDeviation="1" floodColor="#FFE082" floodOpacity="0.7" />
            </filter>
          </defs>
          <path d="M8 2V6M14 1V5M20 2V6" stroke="#8B5CF6" strokeWidth="0.8" opacity="0.5" />
          <path d="M14 4C9 4, 5 7, 5 13C5 19, 8 24, 14 25.5V4Z" fill="url(#maskDark)" stroke="#8B5CF6" strokeWidth="0.5" />
          <path d="M14 4C19 4, 23 7, 23 13C23 19, 20 24, 14 25.5V4Z" fill="url(#maskWhite)" stroke="#64748B" strokeWidth="0.5" />
          <path d="M8.5 12.5C9.5 12 10.5 12 11 13C10.5 13.5 9.5 13.5 8.5 12.5Z" fill="#0A0514" />
          <path d="M17 12.5C17.5 12 18.5 12 19.5 12.5C19.5 13.5 18.5 13.5 17.5 13C17.2 12.8 17.1 12.6 17 12.5Z" fill="#0A0514" />
          <circle cx="18.5" cy="12.5" r="3.5" stroke="url(#amonGold)" strokeWidth="1" fill="rgba(255, 224, 130, 0.15)" filter="url(#amonGlow)" />
          <path d="M22 12.5 C24 13.5, 23 18, 21.5 20" stroke="url(#amonGold)" strokeWidth="0.75" strokeLinecap="round" fill="none" />
          <path d="M10 19C12 21.5 16 21.5 18 19" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    }

    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
        <defs>
          <linearGradient id="greyMist" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#1E293B" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="9" stroke="url(#greyMist)" strokeWidth="1.5" strokeDasharray="4 2" />
        <circle cx="12" cy="12" r="5" stroke="#334155" strokeWidth="0.75" strokeDasharray="2 2" opacity="0.5" />
        <path d="M6 18L18 6" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
      </svg>
    );
  };

  const renderDiceSymbols = (simbolos: Resultado[]) => {
    const simbolosVisiveis = simbolos.filter(s => s === 'S' || s === 'C' || s === 'A' || s === 'null');

    if (!simbolosVisiveis.length) {
      return <span className="dice-empty">∅</span>;
    }

    const isMultiple = simbolosVisiveis.length > 1;

    return (
      <div className="symbols">
        {simbolosVisiveis.map((s, i) => (
          <span
            key={i}
            className={`face-simbolo ${s === 'S' ? 'sucesso' : s === 'C' ? 'corrupcao' : s === 'A' ? 'atuacao' : 'vazio'} ${isMultiple ? 'small' : 'large'}`}
          >
            {getIconeSimbolo(s)}
          </span>
        ))}
      </div>
    );
  };

  const close = props.alternateContent == null && fase === 'finalizado' ? handleConfirmarRolagem : props.onClose;
  const modal = (
      <div className="narrative-dice-modal-overlay" onClick={confirming ? undefined : close}>
        <div className="narrative-dice-modal" role="dialog" aria-modal="true" aria-label="Tecelão do Destino" onClick={e => e.stopPropagation()} onKeyDown={event => {
          if (event.key === 'Escape' && props.inline) {
            event.stopPropagation();
            if (!confirming) close?.();
          }
        }}>
          {props.onClose && (
            <button className="modal-close" aria-label="Fechar rolador" autoFocus={props.inline} disabled={confirming} onClick={close}>
              ×
            </button>
          )}

          {props.toolbar && <div inert={confirming}>{props.toolbar}</div>}
          {props.alternateContent}
          {confirming && <p className="px-4 py-2" role="status">Registrando rolagem…</p>}
          {confirmationError && <p className="px-4 py-2" role="alert">{confirmationError}</p>}
          <div className="narrative-dice-container" inert={confirming} style={props.alternateContent != null ? { display: 'none' } : undefined}>
            {fase === 'setup' && (
              <SetupPhase
                modo={modo}
                nomeMaestria={nomeMaestria}
                dadosGratuitos={dadosGratuitos}
                agentData={props.agentData}
                lutarSangrando={lutarSangrando}
                onToggleLutarSangrando={setLutarSangrando}
                atributoSelecionado={atributoSelecionado}
                atributoSelecionado2={atributoSelecionado2}
                periciaSelecionada={periciaSelecionada}
                invocarPoder={invocarPoder}
                bonusAtrib={bonusAtrib}
                bonusPericia={bonusPericia}
                vantagemDados={vantagemDados}
                limiteDadosGratuitos={limiteDadosGratuitos}
                rollBuffOptions={rollBuffOptions}
                selectedRollBuffIds={selectedRollBuffIds}
                onToggleRollBuff={(buffId, checked) => {
                  setSelectedRollBuffIds(prev =>
                    checked ? [...prev, buffId] : prev.filter(id => id !== buffId)
                  );
                }}
                selectedRollAttributeBonus={selectedRollAttributeBonus}
                selectedRollSkillBonus={selectedRollSkillBonus}
                sefirahAutoModifiers={sefirahAutoModifiers}
                livreDados={livreDados}
                livreResolucaoNumerica={livreResolucaoNumerica}
                livreBonusNumerico={livreBonusNumerico}
                livreBonusNarrativo={livreBonusNarrativo}
                formulaLivre={formulaLivre}
                descricaoResolucaoLivre={descricaoResolucaoLivre}
                iniciativaCombatentes={iniciativaCombatentes}
                iniciativaOrdem={iniciativaOrdem}
                onMudarModo={handleMudarModo}
                onSelecionarAtributo={setAtributoSelecionado}
                onSelecionarAtributo2={setAtributoSelecionado2}
                onSelecionarPericia={setPericiaSelecionada}
                onToggleInvocarPoder={() => trySetInvocarPoder(!invocarPoder)}
                onSetBonusAtrib={setBonusAtrib}
                onSetBonusPericia={setBonusPericia}
                onSetVantagemDados={setVantagemDados}
                onAdicionarDadoLivre={adicionarDadoLivre}
                onAlterarQtdDadoLivre={alterarQtdDadoLivre}
                onRemoverDadoLivre={removerDadoLivre}
                onMudarResolucaoNumerica={setLivreResolucaoNumerica}
                onMudarBonusNumerico={setLivreBonusNumerico}
                onMudarBonusNarrativo={setLivreBonusNarrativo}
                onAtualizarCombatente={(index, patch) => {
                  setIniciativaCombatentes(prev => prev.map((c, i) => (i === index ? { ...c, ...patch } : c)));
                }}
                onRemoverCombatente={index => setIniciativaCombatentes(prev => prev.filter((_, i) => i !== index))}
                onAdicionarCombatente={() =>
                  setIniciativaCombatentes(prev => [...prev, { nome: '', raciocinio: 0, percepcao: 0 }])
                }
                onDeterminarIniciativa={handleRolarIniciativa}
                onConfirmarIniciativa={props.onClose ? handleConfirmarIniciativa : undefined}
                onRolarDados={handleRolarDados}
                renderDiceSymbols={renderDiceSymbols}
                modificadorDados={modificadorDados}
                onSetModificadorDados={setModificadorDados}
              />
            )}

            {fase === 'escolha' && (
              <DiceChoicePhase
                dados={dados}
                corruptionStage={props.corruptionStage}
                dadosGratuitos={dadosGratuitos}
                vantagemDados={vantagemDados}
                limiteDadosGratuitos={limiteDadosGratuitos}
                nomeMaestria={nomeMaestria}
                dadosGratuitosRestantes={dadosGratuitosRestantes}
                dadosSelecionados={dadosSelecionados}
                resumo={resumo}
                sucessosAdicionados={sucessosAdicionados}
                corrupcaoMitigada={corrupcaoMitigada}
                vantagensNarrativas={vantagensNarrativas}
                novaVantagem={novaVantagem}
                errorMessage={errorMessage}
                onSelecionarDado={handleSelecionarDado}
                onNovaVantagemChange={setNovaVantagem}
                onMitigarRapido={handleMitigarRapido}
                onAdicionarSucessoRapido={handleAdicionarSucessoRapido}
                onAdicionarVantagemRapida={handleAdicionarVantagemRapida}
                onConfirmarRealidade={finalizarAcao}
                onAbrirFerramentasAvancadas={() => setFase('tecelao')}
                renderDiceSymbols={renderDiceSymbols}
              />
            )}

            {fase === 'tecelao' && (
              <WeaverPhase
                resumo={resumo}
                sucessosAdicionados={sucessosAdicionados}
                corrupcaoMitigada={corrupcaoMitigada}
                vantagensNarrativas={vantagensNarrativas}
                novaVantagem={novaVantagem}
                errorMessage={errorMessage}
                onSetNovaVantagem={setNovaVantagem}
                onAdicionarSucesso={handleAdicionarSucessoTecelao}
                onMitigarCorrupcao={handleMitigarTecelao}
                onAdicionarVantagem={handleAdicionarVantagemTecelao}
                onRemoverVantagem={handleRemoverVantagem}
                onFinalizar={finalizarAcao}
              />
            )}

            {fase === 'finalizado' && (
              <ResultsPhase
                resumo={resumo}
                sucessosAdicionados={sucessosAdicionados}
                corrupcaoMitigada={corrupcaoMitigada}
                vantagensNarrativas={vantagensNarrativas}
                livreResultados={livreResultados}
                livreResultadosNarrativos={livreResultadosNarrativos}
                livreResumoNumerico={livreResumoNumerico}
                livreResumoNarrativo={livreResumoNarrativo}
                livreSucessosNarrativosFinais={livreSucessosNarrativosFinais}
                livreBonusNumerico={livreBonusNumerico}
                livreBonusNarrativo={livreBonusNarrativo}
                formulaLivre={formulaLivre}
                descricaoResolucaoLivre={descricaoResolucaoLivre}
                onClose={handleConfirmarRolagem}
                onResetar={handleResetar}
                renderDiceSymbols={renderDiceSymbols}
                damageFormula={props.damageFormula}
                damageFlatBonus={props.damageFlatBonus}
              />
            )}
          </div>
        </div>
      </div>
  );
  return props.inline ? modal : <Portal>{modal}</Portal>;
};
