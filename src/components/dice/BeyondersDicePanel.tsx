"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { Dices, History, Sparkles } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { SheetProps } from "../../../packages/beyonders-sheet";
import { NarrativeDiceRoller } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/NarrativeDiceRoller";
import type { NarrativeRollResult } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/types";
import { RollFeed } from "@/components/storyteller/SessionRollFeed";
import { useToast } from "@/components/ui/ToastProvider";
import { useActiveCharacter } from "@/lib/dice/activeCharacter";
import { beyondersSheetOptions } from "@/lib/dice/sheetOptions";
import { payBeyondersRoll } from "@/lib/firebase/beyondersDice";
import { subscribeCharacter } from "@/lib/firebase/characters";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { logDiceRoll, logSecretDiceRoll, subscribeSecretDiceLogs } from "@/lib/firebase/dice";
import { decodeAgent } from "@/lib/systems/beyonders";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type { DiceLogEntry } from "@/lib/v5/types";
import type { DiceDrawerPanelProps } from "./DiceDrawerPanel";
import { TarotOracle } from "./TarotOracle";

const tabs = [
  { id: "dice", label: "Tecelão (Original)", Icon: Dices },
  { id: "tarot", label: "Oráculo de Tarô (78)", Icon: Sparkles },
  { id: "history", label: "Histórico da Mesa", Icon: History },
] as const;

export function BeyondersDicePanel(props: DiceDrawerPanelProps) {
  const active = useActiveCharacter();
  const params = useParams<{ characterId?: string }>();
  const context = active?.campaignId === props.campaign.id && active.system === "beyonders" ? active : null;
  const request = props.rollRequest?.detail;
  const characterId = request?.npcRoll ? undefined : request?.characterId ?? params?.characterId ?? context?.id;
  return (
    <BeyondersRoller
      key={characterId ?? "standalone"}
      {...props}
      characterId={characterId}
      initialSecret={request?.secret ?? (characterId === context?.id && context?.beyonders?.secret)}
    />
  );
}

function BeyondersRoller({
  campaign,
  member,
  logs,
  rollRequest,
  onClose,
  characterId,
  initialSecret,
}: DiceDrawerPanelProps & { characterId?: string; initialSecret?: boolean }) {
  const { pushToast } = useToast();
  const storyteller = isCampaignStoryteller(campaign, member, member.uid);
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("dice");
  const [secret, setSecret] = useState(Boolean(initialSecret && storyteller));
  const [secretLogs, setSecretLogs] = useState<DiceLogEntry[]>([]);
  const [agent, setAgent] = useState<SheetProps["agent"] | null>(null);
  const [loading, setLoading] = useState(Boolean(characterId));
  const request = rollRequest?.detail;

  useEffect(() => {
    if (!characterId) return;
    let unsubscribeSheet: (() => void) | undefined;
    const unavailable = () => {
      unsubscribeSheet?.();
      unsubscribeSheet = undefined;
      setAgent(null);
      setLoading(false);
    };
    const unsubscribeCharacter = subscribeCharacter(campaign.id, characterId, (character) => {
      // The full Beyonders sheet is private to the owner and primary storyteller.
      if (character?.system !== "beyonders" ||
          (character.userId !== member.uid && campaign.storytellerId !== member.uid)) {
        unavailable();
        return;
      }
      if (unsubscribeSheet) return;
      const sheetRef = doc(requireFirebaseDb(), "campaigns", campaign.id, "characters", characterId, "beyonders", "sheet");
      unsubscribeSheet = onSnapshot(sheetRef, (snapshot) => {
        const data = snapshot.get("agent");
        setAgent(data ? { ...decodeAgent(data), id: characterId } : null);
        setLoading(false);
      }, unavailable);
    }, unavailable);
    return () => {
      unsubscribeCharacter();
      unsubscribeSheet?.();
    };
  }, [campaign.id, campaign.storytellerId, characterId, member.uid]);

  useEffect(() => {
    if (!storyteller || tab !== "history") return;
    return subscribeSecretDiceLogs(campaign.id, setSecretLogs, () => {
      pushToast({ title: "Histórico secreto indisponível", variant: "error" });
    });
  }, [campaign.id, storyteller, tab, pushToast]);

  const context = agent ? beyondersSheetOptions(agent) : undefined;
  const characterName = request?.characterName ?? agent?.character?.name;
  const attributePool = request?.beyondersAttribute ?? context?.attrs.find((item) => item.key === request?.attributeKey)?.value;
  const skillPool = request?.beyondersSkill ?? context?.skills.find((item) => item.key === request?.skillKey)?.value;
  const secretRoll = storyteller && secret;
  const corruptionStage = agent?.character?.corruptionStage ?? agent?.character?.controlStage ?? 0;

  async function recordResult(result: NarrativeRollResult) {
    const dice = (result.dadosRolados ?? result.dadosSelecionados).map((die) => ({
      value: die.valorNumerico,
      sides: Number(die.tipo.slice(1)),
      ...("categoria" in die && die.categoria === "normal" ? {} : { symbols: die.simbolos }),
      kept: "selecionado" in die ? die.selecionado : true,
    }));
    const narrative = `${result.sucessos} sucessos · ${result.corrupcao} de corrupção · ${result.atuacao} de atuação`;
    const totals = result.totalNumerico;
    const initiative = result.iniciativa?.map(({ nome, iniciativaTotal }) => ({ name: nome, total: iniciativaTotal }));
    let summary = narrative;
    if (initiative) {
      summary = initiative.map(({ name, total }) => `${name} (${total})`).join(" · ");
    } else if (totals !== undefined) {
      const mixed = result.dadosRolados?.some((die) => "categoria" in die && die.categoria === "narrativo");
      summary = mixed ? `Total numérico ${totals} · ${narrative}` : `Total numérico ${totals}`;
    }
    const logRoll = secretRoll ? logSecretDiceRoll : logDiceRoll;
    await logRoll(campaign.id, {
      rollerUid: member.uid,
      rollerName: member.displayName,
      system: "beyonders",
      rollType: result.mode ?? "narrative",
      label: request?.label.trim() || (initiative ? "Ordem de Iniciativa" : result.mode === "livre" ? "Rolagem Livre" : "Teste Narrativo"),
      summary: characterName ? `${characterName} · ${summary}` : summary,
      outcome: "concluída",
      details: {
        dice,
        ...(agent && characterId ? { characterId } : {}),
        ...(characterName ? { characterName } : {}),
        ...(initiative ? { initiative } : {}),
        ...(totals !== undefined ? { total: totals } : {}),
        successes: result.sucessos,
        corruption: result.corrupcao,
        performance: result.atuacao,
        advantages: result.narrativeAdvantages ?? [],
        cost: { whispers: result.whisperCost ?? 0, willpower: result.willCost ?? 0 },
      },
    });
  }

  const toolbar = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/10 py-2 pl-3 pr-16 text-sm text-zinc-200">
      <nav aria-label="Opções de dados Beyonders" className="flex flex-wrap gap-1">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 hover:bg-white/10", tab === id && "bg-white/10 font-semibold")}
          >
            <Icon size={15} aria-hidden />
            {label}
          </button>
        ))}
      </nav>
      {storyteller && (
        <label className="inline-flex min-h-8 items-center gap-2">
          <input type="checkbox" checked={secretRoll} onChange={(event) => setSecret(event.target.checked)} />
          Rolagem secreta
        </label>
      )}
      {tab === "dice" && !loading && <span>{agent?.character?.name || "Mesa livre"}</span>}
    </div>
  );

  return createPortal(
    <div
      className="beyonders-sheet"
      data-corruption={corruptionStage}
      style={{ "--cor-tema-jogador": agent?.customization?.highlightColor ?? agent?.character?.pathwayColor } as CSSProperties}
    >
      <NarrativeDiceRoller
        key={loading ? "loading" : "ready"}
        inline
        corruptionStage={corruptionStage}
        toolbar={toolbar}
        alternateContent={
          tab === "tarot" ? <div className="p-4"><TarotOracle secret={secretRoll} /></div> :
          tab === "history" ? <div className="p-4"><RollFeed title="Histórico da Mesa" entries={storyteller ? [...logs, ...secretLogs] : logs} /></div> :
          loading ? <p className="p-4" role="status">Carregando ficha Beyonders…</p> : undefined
        }
        sequence={context?.sequence ?? 9}
        agentData={agent ?? undefined}
        allowStandalone
        initialMode={request?.beyondersMode}
        initialModifier={request?.beyondersModifier}
        actionName={request?.label}
        attributeValue={attributePool ?? undefined}
        skillValue={skillPool ?? undefined}
        autoRoll={!loading && request?.autoRoll}
        rollBuffOptions={request?.beyondersBuffs}
        payForSync={agent && characterId ? () => payBeyondersRoll(campaign.id, characterId, true, 0, false) : undefined}
        onResult={recordResult}
        onClose={onClose}
      />
    </div>,
    document.body,
  );
}
