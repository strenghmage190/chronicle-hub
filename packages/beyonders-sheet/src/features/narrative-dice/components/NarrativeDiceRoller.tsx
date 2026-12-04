import React from 'react';
import Portal from '../../../../components/ui/Portal';
import { NarrativeSymbol } from "./NarrativeSymbol";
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
  initialMythicSync?: boolean;
  combatAttack?: boolean;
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
            <NarrativeSymbol simbolo={s} />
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
          {props.toolbar ? (
            <header className="loom-drawer-header" inert={confirming}>
              {props.toolbar}
              {props.onClose && <button className="loom-drawer-close" aria-label="Fechar rolador" autoFocus={props.inline} disabled={confirming} onClick={close}>×</button>}
            </header>
          ) : props.onClose && (
            <button className="modal-close" aria-label="Fechar rolador" autoFocus={props.inline} disabled={confirming} onClick={close}>×</button>
          )}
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
