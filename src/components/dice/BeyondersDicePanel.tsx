"use client";

import "../../../packages/beyonders-sheet/styles/css/novo/styles/index.css";

import { doc, onSnapshot } from "firebase/firestore";
import { Dices, EyeOff, History, Sparkles } from "lucide-react";
import { useParams } from "next/navigation";
import { cloneElement, useEffect, useState, type ReactElement, type ReactNode, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { SheetProps } from "../../../packages/beyonders-sheet";
import { NarrativeDiceRoller } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/NarrativeDiceRoller";
import type { NarrativeRollResult } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/types";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { RollFeed } from "@/components/storyteller/SessionRollFeed";
import { useToast } from "@/components/ui/ToastProvider";
import { useActiveCharacter } from "@/lib/dice/activeCharacter";
import { beyondersSheetOptions } from "@/lib/dice/sheetOptions";
import { payBeyondersRoll } from "@/lib/firebase/beyondersDice";
import { subscribeCampaignCharacters, subscribeCharacter } from "@/lib/firebase/characters";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { subscribeDiceLogs, logDiceRoll, logSecretDiceRoll, subscribeSecretDiceLogs } from "@/lib/firebase/dice";
import { resolvePendingChallenge } from "@/lib/firebase/beyondersCombat";
import { combatRollDetails } from "@/lib/systems/beyondersCombatV2";
import { decodeAgent } from "@/lib/systems/beyonders";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import type { DiceDrawerPanelProps } from "./DiceDrawerPanel";
import { TarotOracle } from "./TarotOracle";

const tabs = [
  { id: "dice", label: "Tecelão", Icon: Dices },
  { id: "tarot", label: "Oráculo de Tarô (78)", Icon: Sparkles },
  { id: "history", label: "Histórico da Mesa", Icon: History },
] as const;

export function BeyondersDicePanel(props: DiceDrawerPanelProps) {
  const active = useActiveCharacter();
  const params = useParams<{ characterId?: string }>();
  const context = active?.campaignId === props.campaign.id && active.system === "beyonders" ? active : null;
  const request = props.rollRequest?.detail;
  const sheetId = params?.characterId;
  const initialId = request?.npcRoll ? undefined : request?.characterId ?? sheetId;
  const [selection, setSelection] = useState<string>();
  const characterId = request?.challengeId ? request.characterId : sheetId ?? selection ?? initialId;
  const [secret, setSecret] = useState(Boolean(request?.secret ?? (initialId && initialId === context?.id && context.beyonders?.secret)));
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const { pushToast } = useToast();
  useEffect(() => {
    if (sheetId) return;
    return subscribeCampaignCharacters(props.campaign.id, setCharacters, () => {
      pushToast({ title: "Lista de personagens indisponível", variant: "error" });
    });
  }, [props.campaign.id, sheetId, pushToast]);

  return (
    <BeyondersRoller
      key={characterId || "standalone"}
      {...props}
      rollRequest={selection === undefined ? props.rollRequest : null}
      characterId={characterId}
      characters={characters}
      secret={secret}
      setSecret={setSecret}
      selector={!sheetId && !request?.challengeId && (
        <ChoiceChips label="Ficha para rolagem" value={characterId ?? ""} onChange={setSelection}
          choices={[{ value: "", label: "Mesa livre" }, ...characters.filter(character => character.system === "beyonders" &&
            (props.campaign.storytellerId === props.member.uid || character.userId === props.member.uid))
            .map(character => ({ value: character.id, label: character.name }))]}
        />
      )}
    />
  );
}

function BeyondersRoller({
  campaign, member, logs, rollRequest, onClose, characterId, characters, secret, setSecret, selector,
}: DiceDrawerPanelProps & {
  characterId?: string;
  characters: CharacterData[];
  secret: boolean;
  setSecret: (value: boolean) => void;
  selector: React.ReactNode;
}) {
  const storyteller = isCampaignStoryteller(campaign, member, member.uid);
  const [agent, setAgent] = useState<SheetProps["agent"] | null>(null);
  const [linked, setLinked] = useState<CharacterData>();
  const [loading, setLoading] = useState(Boolean(characterId));
  const request = rollRequest?.detail;

  useEffect(() => {
    if (!characterId) return;
    let unsubscribeSheet: (() => void) | undefined;
    const unavailable = () => {
      unsubscribeSheet?.();
      unsubscribeSheet = undefined;
      setLinked(undefined);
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
      setLinked(character);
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

  const context = agent ? beyondersSheetOptions(agent) : undefined;
  const characterName = request?.characterName ?? agent?.character?.name;
  const matches = (item: {key:string; label:string}, key?:string, label?:string) => item.key === key || (!!label && [item.key,item.label].some(v => v.localeCompare(label,"pt-BR",{sensitivity:"base"}) === 0));
  const attributePool = request?.beyondersAttribute ?? context?.attrs.find((item) => matches(item, request?.attributeKey, request?.weaponTraits?.attribute))?.value;
  const secondary = context?.attrs.find(item => matches(item,undefined, request?.weaponTraits?.secondaryAttribute))?.value ?? 0;
  const skillPool = request?.beyondersSkill ?? context?.skills.find((item) => matches(item, request?.skillKey, request?.weaponTraits?.skill))?.value;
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
    const challengeId = request?.challengeId;
    if (challengeId && (!agent || (result.mode && result.mode !== "padrao"))) throw Error("Use o teste narrativo da ficha para resolver o decreto.");
    const logRoll = challengeId
      ? (id: string, input: Parameters<typeof logDiceRoll>[1]) => resolvePendingChallenge(id, challengeId, input)
      : secretRoll ? logSecretDiceRoll : logDiceRoll;
    await logRoll(campaign.id, {
      rollerUid: member.uid,
      rollerName: member.displayName,
      system: "beyonders",
      rollType: result.mode ?? "narrative",
      label: request?.label.trim() || (initiative ? "Ordem de Iniciativa" : result.mode === "livre" ? "Rolagem Livre" : "Teste Narrativo"),
      summary: characterName ? `${characterName} · ${summary}` : summary,
      outcome: "concluída",
      details: {
        ...combatRollDetails(result, request?.rollContext, request?.damageFormula),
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

  return createPortal(
    <div
      className="beyonders-sheet"
      data-corruption={corruptionStage}
      style={{ "--cor-tema-jogador": agent?.customization?.highlightColor ?? agent?.character?.pathwayColor } as CSSProperties}
    >
      <BeyondersDiceFrame characters={linked ? [linked, ...characters] : characters} campaignId={campaign.id} logs={logs} secretRoll={secretRoll} onSecretChange={storyteller ? setSecret : undefined}
        identity={selector || (agent && <span className="loom-sheet-badge">{agent.character.name}</span>)}>
        <NarrativeDiceRoller
          key={loading ? "loading" : "ready"}
          inline
          corruptionStage={corruptionStage}
          alternateContent={
            loading ? <p className="p-4" role="status">Carregando ficha Beyonders…</p> :
            characterId && !agent ? <p className="p-4 text-zinc-300" role="status">Ficha Beyonders indisponível.</p> : undefined
          }
          initialMythicSync={request?.rollContext?.isMythicSync}
          combatAttack={request?.rollContext?.kind === "attack" || !!request?.weaponTraits}
          damageFormula={request?.damageFormula}
          sequence={request?.rollContext?.sequence ?? context?.sequence ?? 9}
          agentData={agent ?? undefined}
          allowStandalone
          initialMode={request?.beyondersMode}
          initialModifier={request?.beyondersModifier}
          actionName={request?.label}
          attributeValue={attributePool === undefined || attributePool === null ? undefined : attributePool + secondary}
          skillValue={skillPool ?? undefined}
          autoRoll={!loading && request?.autoRoll}
          rollBuffOptions={request?.beyondersBuffs}
          payForSync={agent && characterId ? () => payBeyondersRoll(campaign.id, characterId, true, 0, false) : undefined}
          onResult={recordResult}
          onClose={onClose}
        />
      </BeyondersDiceFrame>
    </div>,
    document.body,
  );
}

export function BeyondersDiceFrame({ campaignId, characters, logs, secretRoll, onSecretChange, identity, children }: {
  campaignId: string;
  characters?: import("@/lib/dice/rollHistory").HistoryCharacter[];
  logs?: DiceLogEntry[];
  secretRoll: boolean;
  onSecretChange?: (value: boolean) => void;
  identity: ReactNode;
  children: ReactElement<{ toolbar?: ReactNode; alternateContent?: ReactNode }>;
}) {
  const { pushToast } = useToast();
  const storyteller = Boolean(onSecretChange);
  const [sheetLogs, setSheetLogs] = useState<DiceLogEntry[]>([]);
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("dice");
  const [secretLogs, setSecretLogs] = useState<DiceLogEntry[]>([]);
  useEffect(() => {
    if (!storyteller || tab !== "history") return;
    return subscribeSecretDiceLogs(campaignId, setSecretLogs, () => {
      pushToast({ title: "Histórico secreto indisponível", variant: "error" });
    });
  }, [campaignId, storyteller, tab, pushToast]);

  useEffect(() => {
    if (logs || tab !== "history") return;
    return subscribeDiceLogs(campaignId, setSheetLogs, () => {
      pushToast({ title: "Histórico da mesa indisponível", variant: "error" });
    });
  }, [campaignId, logs, tab, pushToast]);

  const toolbar = (
    <div className="loom-drawer-toolbar">
      <nav aria-label="Opções de dados Beyonders" className="loom-segments">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
          >
            <Icon size={15} aria-hidden />
            {label}
          </button>
        ))}
      </nav>
      <div className="loom-header-controls">
        {onSecretChange && (
          <label className="loom-secret-toggle">
            <input className="native-checkbox" type="checkbox" checked={secretRoll} onChange={(event) => onSecretChange(event.target.checked)} />
            <EyeOff size={14} aria-hidden /> Rolagem Secreta
          </label>
        )}
        {tab === "dice" && identity}
      </div>
    </div>
  );

  const publicLogs = logs ?? sheetLogs;
  return cloneElement(children, {
    toolbar,
    alternateContent: tab === "tarot" ? <div className="loom-drawer-view"><TarotOracle modal secret={secretRoll} onSecretChange={onSecretChange} /></div> :
      tab === "history" ? <div className="loom-drawer-view"><RollFeed characters={characters} system="beyonders" modal secretFilter={storyteller} title="Histórico da Mesa" entries={storyteller ? [...publicLogs, ...secretLogs] : publicLogs} /></div> :
      children.props.alternateContent,
  });
}
