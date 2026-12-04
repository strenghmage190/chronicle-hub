"use client";

import { useEffect, useRef, useState } from "react";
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

const button = "rounded-lg border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)] disabled:opacity-40";
const symbolNames = { S: "Sucesso", C: "Corrupção", A: "Atuação", null: "Vazio" };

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
          characterId: sheetId ?? "", characterName: request?.characterName || (sheetId ? rollerName : ""),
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

  return <section aria-label="Dados narrativos de Beyonders" className="space-y-3">
    {roller.fase === "setup" ? <>
      <label className="block text-sm">Nome do teste
        <input value={label} maxLength={160} className="input-dark mt-1 w-full" onChange={e => setLabel(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <Count label="Instinto (d6)" value={roller.atributoSelecionado?.quantidade ?? 0}
          onChange={quantidade => roller.setAtributoSelecionado({ nome: "Atributo", tipo: "d6", quantidade })} />
        <Count label="Razão (d10)" value={roller.periciaSelecionada?.quantidade ?? 0}
          onChange={quantidade => roller.setPericiaSelecionada({ nome: "Perícia", tipo: "d10", quantidade })} />
        <Count label="Arcano (d12)" value={d12} onChange={setD12} />
        <Count label="Sequência" value={sequence} max={9} onChange={setManualSequence} />
      </div>
      <button className={button} disabled={(!!sheetId && sheetSequence === undefined && manualSequence === undefined) || !((roller.atributoSelecionado?.quantidade ?? 0) + (roller.periciaSelecionada?.quantidade ?? 0) + d12)}
        onClick={() => { setRollSequence(sequence); roller.handleRolarDados(); }}>Rolar dados</button>
    </> : <>
      <h3 className="font-semibold">{label || "Teste narrativo"} · {roller.fase === "escolha" ? "Escolha" : roller.fase === "tecelao" ? "Tecelão" : "Resultado"}</h3>
      {roller.fase === "escolha" && <>
        <p className="text-sm">Escolha os dados para manter. Seleções gratuitas restantes: {roller.dadosGratuitosRestantes}.</p>
        <div className="flex flex-wrap gap-2">{roller.dados.map(die =>
          <button key={die.id} aria-pressed={die.selecionado} className={button + " aria-pressed:bg-[var(--accent-soft)] aria-pressed:border-[var(--accent)]"}
            onClick={() => roller.handleSelecionarDado(die.id)}>
            {die.tipo} · {die.valorNumerico} · {die.simbolos.map(symbol => symbolNames[symbol]).join(" + ")}
            {die.selecionado && " ✓"}
          </button>
        )}</div>
        <button className={button} disabled={!roller.dadosSelecionados} onClick={() => roller.setFase("tecelao")}>Continuar para Tecelão</button>
      </>}
      {roller.fase === "tecelao" && <>
        <p>Atuação disponível: {remaining}</p>
        <div className="flex flex-wrap gap-2">
          <button className={button} disabled={remaining < 2} onClick={roller.handleAdicionarSucessoTecelao}>Adicionar sucesso (2)</button>
          <button className={button} disabled={remaining < 1 || totals.corrupcao < 1} onClick={roller.handleMitigarTecelao}>Mitigar corrupção (1)</button>
        </div>
        <input aria-label="Vantagem narrativa" placeholder="Vantagem narrativa" className="input-dark w-full" maxLength={160}
          value={roller.novaVantagem} onChange={e => roller.setNovaVantagem(e.target.value)} />
        <button className={button} disabled={remaining < 1 || !roller.novaVantagem.trim()} onClick={roller.handleAdicionarVantagemTecelao}>Criar vantagem (1)</button>
        {roller.vantagensNarrativas.map((name, i) => <button className={button} key={i} onClick={() => roller.handleRemoverVantagem(i)}>Remover {name}</button>)}
        <button className={button} onClick={roller.finalizarAcao}>Concluir Tecelão</button>
      </>}
      <p aria-live="polite">{summarizeBeyondersRoll(totals)}</p>
      {roller.fase === "finalizado" && (saved ? <>
        <p role="status">Resultado salvo no histórico.</p>
        <button className={button} onClick={() => { setSaved(false); setRollSequence(undefined); roller.handleResetar(); }}>Nova rolagem</button>
      </> : <button className={button} disabled={busy} onClick={roller.handleConfirmarRolagem}>{busy ? "Salvando…" : "Salvar resultado"}</button>)}
    </>}
    {(error || roller.errorMessage) && <p role="alert">{error || roller.errorMessage}</p>}
  </section>;
}

function Count({ label, value, max = 99, onChange }: { label: string; value: number; max?: number; onChange(value: number): void }) {
  return <label className="text-sm">{label}
    <input type="number" className="input-dark mt-1 w-full" min={0} max={max} value={value}
      onChange={e => onChange(Math.min(max, Math.max(0, Math.floor(Number(e.target.value) || 0))))} />
  </label>;
}
