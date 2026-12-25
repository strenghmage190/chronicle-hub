"use client";

import { DieIcon, OrnamentDivider } from "../storyteller/beyonders/BeyondersShieldOrnaments";
import { useEffect, useRef, useState } from "react";
import { DiceChoiceTile } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/DiceChoiceTile";
import { useNarrativeDiceRoller } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/useNarrativeDiceRoller";
import type { ResultadoFinal } from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";
import type { DiceRollRequest } from "@/lib/dice/dispatch";
import { summarizeBeyondersRoll } from "@/lib/dice/engine";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeBeyondersResources } from "@/lib/firebase/beyondersResources";
import type { logDiceRoll } from "@/lib/firebase/dice";
import { combatRollDetails } from "@/lib/systems/beyondersCombatV2";
import { cleanSheetValue } from "@/lib/systems/beyonders";

type Props = {
  campaignId: string;
  sheetId?: string;
  request?: DiceRollRequest;
  rollerUid: string;
  rollerName: string;
  onCommitted?: () => void;
  saveRoll: (input: Parameters<typeof logDiceRoll>[1]) => Promise<string>;
};


export default function BeyondersDiceTray({ campaignId, sheetId, request, rollerUid, rollerName, saveRoll, onCommitted }: Props) {
  const pool = request?.beyondersPool;
  const [label, setLabel] = useState(request?.label || "Teste narrativo");
  const [d12, setD12] = useState(pool?.d12 ?? 0);
  const [sheetSequence, setSheetSequence] = useState<number | null>();
  const [manualSequence, setManualSequence] = useState(pool?.sequence);
  const sequence = manualSequence ?? sheetSequence ?? 9;
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const writing = useRef(false);
  const [rollSequence, setRollSequence] = useState<number>();
  useEffect(() => {
    if (sheetId) return subscribeBeyondersResources(campaignId, sheetId, stats => setSheetSequence(stats?.sequence ?? null));
  }, [campaignId, sheetId]);

  async function record(result: ResultadoFinal) {
    if (writing.current || saved) return;
    writing.current = true;
    setBusy(true);
    setError("");
    try {
      await saveRoll({
        rollerUid, rollerName, system: "beyonders", rollType: "narrative",
        label: label.trim() || "Teste narrativo", outcome: "concluída", summary: summarizeBeyondersRoll(result),
        details: {
          ...combatRollDetails(result, request?.rollContext),
          ...(sheetId ? { characterId: sheetId } : {}),
          characterName: request?.characterName || (sheetId ? rollerName : ""),
          sequence: rollSequence ?? sequence, dice: cleanSheetValue(roller.dados),
          totals: { sucessos: result.sucessos, corrupcao: result.corrupcao, atuacao: result.atuacao },
          narrative: cleanSheetValue(result),
        },
      });
      setSaved(true);
      if (request?.onBeyondersSaved) {
        if (request.onBeyondersSaved(result.sucessos, result.corrupcao, result.atuacao)) onCommitted?.();
      }
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  const roller = useNarrativeDiceRoller({
    sequence: rollSequence ?? sequence, attributeValue: pool?.d6 ?? 2, skillValue: pool?.d10 ?? 1,
    initialArcaneDice: d12, onResult: record,
  });
  const remaining = roller.atuacaoRestante;
  const totals = {
    sucessos: roller.resumo.sucessos + roller.sucessosAdicionados,
    corrupcao: roller.resumo.corrupcao - roller.corrupcaoMitigada,
    atuacao: roller.resumo.atuacao, atuacaoGasta: roller.resumo.atuacao - remaining,
  };

  const preview = [[roller.atributoSelecionado?.quantidade, "d6"], [roller.periciaSelecionada?.quantidade, "d10"], [d12, "d12"]]
    .filter(([quantity]) => quantity).map(([quantity, face]) => String(quantity) + face).join(" + ");
  return <section aria-label="Dados narrativos de Beyonders" className="woven-tray space-y-3">
    {roller.fase === "setup" ? <>
      <label className="block text-sm">Nome do teste
        <input value={label} maxLength={160} className="input-dark mt-1 w-full" onChange={e => setLabel(e.target.value)} />
      </label>
      <OrnamentDivider/><div className="dice-triptych">
        <Count face="d6" label="Instinto" value={roller.atributoSelecionado?.quantidade ?? 0}
          onChange={quantidade => roller.setAtributoSelecionado({ nome: "Atributo", tipo: "d6", quantidade })} />
        <Count face="d10" label="Razão" value={roller.periciaSelecionada?.quantidade ?? 0}
          onChange={quantidade => roller.setPericiaSelecionada({ nome: "Perícia", tipo: "d10", quantidade })} />
        <Count face="d12" label="Arcano" value={d12} onChange={setD12} />
      </div>
      <div className="tray-mastery"><Count label="Sequência" value={sequence} max={9} onChange={setManualSequence} /><p>Maestria <strong>{roller.nomeMaestria}</strong></p>
      </div>
      <div className="pool-preview"><span>Parada <b>{preview || "0 dados"}</b></span><span>Seq. {sequence} · {roller.limiteDadosGratuitos} grátis</span></div>
      <button className="woven-roll" disabled={(!!sheetId && sheetSequence === undefined && manualSequence === undefined) || !((roller.atributoSelecionado?.quantidade ?? 0) + (roller.periciaSelecionada?.quantidade ?? 0) + d12)}
        onClick={() => { setRollSequence(sequence); roller.handleRolarDados(); }}>Rolar dados</button>
    </> : <>
      <h3 className="font-semibold">{label || "Teste narrativo"} · {roller.fase === "escolha" ? "Escolha" : roller.fase === "tecelao" ? "Tecelão" : "Resultado"}</h3>
      {roller.fase === "escolha" && <>
        <p className="text-sm">Escolha os dados para manter. Seleções gratuitas restantes: {roller.dadosGratuitosRestantes}.</p>
        <div className="shield-pool">{roller.dados.map(die =>
          <DiceChoiceTile key={die.id} die={die} select={roller.handleSelecionarDado} />
        )}</div>
        <p className="shield-symbols"><span data-symbol="S">Sucesso {totals.sucessos}</span><span data-symbol="A">Atuação {totals.atuacao}</span><span data-symbol="C">Corrupção {totals.corrupcao}</span></p>
        <button className="btn-accent" disabled={!roller.dadosSelecionados} onClick={() => roller.setFase("tecelao")}>Continuar para Tecelão</button>
      </>}
      {roller.fase === "tecelao" && <>
        <p>Atuação disponível: {remaining}</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost-glass min-h-10 max-sm:min-h-11 px-3 text-sm" disabled={remaining < 2} onClick={roller.handleAdicionarSucessoTecelao}>Adicionar sucesso (2)</button>
          <button className="btn-ghost-glass min-h-10 max-sm:min-h-11 px-3 text-sm" disabled={remaining < 1 || totals.corrupcao < 1} onClick={roller.handleMitigarTecelao}>Mitigar corrupção (1)</button>
        </div>
        <input aria-label="Vantagem narrativa" placeholder="Vantagem narrativa" className="input-dark w-full" maxLength={160}
          value={roller.novaVantagem} onChange={e => roller.setNovaVantagem(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost-glass min-h-10 max-sm:min-h-11 px-3 text-sm" disabled={remaining < 1 || !roller.novaVantagem.trim()} onClick={roller.handleAdicionarVantagemTecelao}>Criar vantagem (1)</button>
          <button className="btn-accent min-h-10 max-sm:min-h-11 px-4 text-sm" onClick={roller.finalizarAcao}>Concluir Tecelão</button>
        </div>
        {roller.vantagensNarrativas.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {roller.vantagensNarrativas.map((name, i) => <button className="btn-ghost-glass min-h-9 max-sm:min-h-11 px-2.5 text-xs" key={i} onClick={() => roller.handleRemoverVantagem(i)}>Remover {name}</button>)}
          </div>
        )}
      </>}
      <p aria-live="polite">{summarizeBeyondersRoll(totals)}</p>
      {roller.fase === "finalizado" && (saved ? <>
        <p role="status">Resultado salvo no histórico.</p>
        <button className="btn-accent min-h-10 max-sm:min-h-11 px-4 text-sm" onClick={() => { setSaved(false); setRollSequence(undefined); roller.handleResetar(); }}>Nova rolagem</button>
      </> : <button className="btn-accent min-h-10 max-sm:min-h-11 px-4 text-sm" disabled={busy} onClick={roller.handleConfirmarRolagem}>{busy ? "Salvando…" : "Salvar resultado"}</button>)}
    </>}
    {(error || roller.errorMessage) && <p role="alert">{error || roller.errorMessage}</p>}
  </section>;
}

function Count({ label, face, value, max = 99, onChange }: { label: string; face?: "d6" | "d10" | "d12"; value: number; max?: number; onChange(value: number): void }) {
  return <div className="die-counter" data-face={face} role="group" aria-label={label}>
    {face && <DieIcon type={face}/>}<strong>{label}</strong>{face && <small>{face}</small>}
    <div className="die-step"><button type="button" aria-label={`Diminuir ${label}`} disabled={value <= 0} onClick={() => onChange(value-1)}>−</button>
      <output aria-label={label}>{value}</output>
      <button type="button" aria-label={`Aumentar ${label}`} disabled={value >= max} onClick={() => onChange(value+1)}>+</button></div>
  </div>;
}
