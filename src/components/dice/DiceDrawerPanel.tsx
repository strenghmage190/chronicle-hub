"use client";

import { requestDiceRoll } from "@/lib/dice/dispatch";
import {pairedDice} from "@/lib/v5/nightRituals";
import { evaluateDiceFormula } from "@/lib/dice/formula";
import { getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { RollFeed } from "@/components/storyteller/SessionRollFeed";
import { BeyondersDicePanel } from "./BeyondersDicePanel";
import { ResonanceOracle } from "./ResonanceOracle";
import "../character/wizard/blood-ritual.css";
import "../storyteller/session-tension.css";
import "./dice-tray-base.css";
import "./assimilacao/assim-dice-tray.css";
import { FieldDecision } from "../character/AssimFieldDialog";
import "./v5/v5-dice-tray.css";
import { GlobalVampDiceTray, type VampSource } from "./v5/GlobalVampDiceTray";
import { exampleSettings, tableDestination, tableVerdict } from "@/lib/dice/v5Table";
import { sheetRollOptions, type RollOption } from "@/lib/dice/sheetOptions";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { normalizeV20Data, V20_ABILITIES } from "@/lib/systems/v20";
import { ORDEM_ATTRIBUTES, ORDEM_SKILL_ATTRIBUTE, type OrdemElement } from "@/lib/systems/ordem";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { normalizeAssimilacaoData, resolveAssimilationTestOutcome } from "@/lib/systems/assimilacao";
import { AssimRollHand } from "./assimilacao/AssimRollHand";
import { RolledDie } from "./assimilacao/AssimDie";
import { AssimRollForm, type RollMode } from "./assimilacao/AssimRollForm";

import { V5PoolSelector } from "./v5/V5PoolSelector";
import { V5TrayStepper } from "./v5/V5TrayStepper";
import { AssimilationGlyph } from "./AssimilationGlyph";
import { AssimilationAdaptationSpend } from "./AssimilationAdaptationSpend";
import { spendableAssimilationSymbols } from "@/lib/systems/assimilationRollSymbols";
import {
  AlertTriangle,
  Check,
  Dices,
  Droplet,
  EyeOff,
  Flame,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { AssimilationEventDeck } from "./AssimilationEventDeck";
import { confirmAssimilation } from "@/lib/firebase/confirmAssimilation";
import { rollCost, selectionTotals, healthLevel, healthPenalty, type AssimilationTray } from "@/lib/dice/pendingAssimilation";
import { usePendingAssimilation } from "./usePendingAssimilation";
import { useCallback, useLayoutEffect, useEffect, useMemo, useRef, useState } from "react";
import { DiceFace } from "@/components/dice/DiceFace";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { V5_CLAN_COMPENDIUM } from "@/lib/compendium/vtm-v5";
import { useActiveCharacter } from "@/lib/dice/activeCharacter";
import type { DiceRollRequest } from "@/lib/dice/dispatch";
import {
  rerollV5WithWillpower,
  rollAssimilacaoPool,

  rollGenericDice,
  rollOrdemCheck,
  rollV20Pool,
  rollV5Pool,
  rollV5RouseCheck,
  type GenericRollResult,
  type OrdemRollResult,
  type V20RollResult,
  type V5RollResult,
} from "@/lib/dice/engine";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  adjustCharacterTracker,
  adjustOrdemResource,
  spendRerollWillpower,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  deleteDiceLog,
  deleteSecretDiceLog,
  confirmV5Judgment,
  logDiceRoll,
  logV20WillpowerRoll,
  logSecretDiceRoll,
  subscribeSecretDiceLogs,
} from "@/lib/firebase/dice";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn, safeUuid } from "@/lib/utils";
import { getBloodPotencyInfo, getV5RemorsePool, getV5SkillPool } from "@/lib/v5/rules";
import type { Campaign, CampaignMember, CharacterData, DiceLogEntry } from "@/lib/v5/types";

const EtmosTray = dynamic(()=>import("../character/etmos/Tray"));
const BeyondersDiceTray = dynamic(() => import("./BeyondersDiceTray"));

export interface QueuedDiceRollRequest {
  seq: number;
  detail: DiceRollRequest;
}

export interface DiceDrawerPanelProps {
  campaign: Campaign;
  member: CampaignMember;
  logs: DiceLogEntry[];
  rollRequest: QueuedDiceRollRequest | null;
  onClose: () => void;
}

const GENERAL_COMPULSIONS = [
  {
    name: "Fome",
    desc: "A Besta exige sangue agora: -2 dados em ações que não envolvam se alimentar até saciar pelo menos 1 ponto de Fome.",
  },
  {
    name: "Dominância",
    desc: "Precisa impor sua vontade sobre o alvo ou cena; -2 dados até subjugar alguém ou forçar submissão.",
  },
  {
    name: "Dano",
    desc: "Impulso violento: busca causar dor ou destruição física imediata antes de retomar o controle.",
  },
  {
    name: "Paranoia",
    desc: "Desconfia de todos ao redor; evita qualquer cooperação ou exposição até garantir uma rota de fuga.",
  },
];

type TrayResult =
  | { kind: "v5"; free?: boolean; label: string; res: V5RollResult; rollId:string; mode:string; bloodSurge: boolean; rerolled: boolean; confirmed:boolean; secret:boolean; owner:string; sheetId?:string }
  | { kind: "rouse"; label: string; die: number; passed: boolean; summary: string; hungerApplied: boolean }
  | { kind: "v20"; label: string; res: V20RollResult }
  | { kind: "ordem"; label: string; res: OrdemRollResult }
  | AssimilationTray
  | { kind: "generic"; label: string; res: GenericRollResult };

export function DiceDrawerPanel(props: DiceDrawerPanelProps) {
  if (props.campaign.system === "beyonders" && !props.rollRequest?.detail.beyondersPool && !props.rollRequest?.detail.formulaMode) return <BeyondersDicePanel key={props.campaign.id + ":" + (props.rollRequest?.seq ?? 0)} {...props} />;
  const { campaign, member } = props;
  const scope = [campaign.id, campaign.system, member.uid, isCampaignStoryteller(campaign, member, member.uid),
    !!props.rollRequest?.detail.npcRoll, !!props.rollRequest?.detail.formulaMode];
  return <StandardRollAccess key={JSON.stringify(scope)} {...props} />;
}

// Autorize antes de montar a bandeja. Favoritas e atalhos podem rolar já no primeiro efeito.
function StandardRollAccess(props: DiceDrawerPanelProps) {
  const { campaign, rollRequest } = props;
  const active = useActiveCharacter();
  const route = useParams<{ characterId?: string }>();
  const detail = rollRequest?.detail;
  const id = detail?.characterId ?? (detail?.npcRoll ? undefined : route?.characterId ??
    (active?.campaignId === campaign.id ? active.id : undefined));
  if ((campaign.system ?? "vtm_v5") === "vtm_v5" && !(detail?.npcRoll && detail.formulaMode)) {
    return <GlobalVampDiceTray key={props.rollRequest?.seq} panel={props} initialId={detail?.characterId ?? (detail?.npcRoll || route?.characterId==="new" ? undefined : route?.characterId)}>
      {(sheet, source, original) => <StandardDiceDrawer {...props} key={source.id}
        rollRequest={original || detail?.v5Example ? rollRequest : null} currentSheet={sheet} source={source}/>}
    </GlobalVampDiceTray>;
  }
  if (!id) return <StandardDiceDrawer {...props} currentSheet={null} />;
  return <LinkedRoll key={campaign.id + "/" + id} {...props} characterId={id} />;
}

function LinkedRoll({ characterId, ...props }: DiceDrawerPanelProps & { characterId: string }) {
  const { campaign, member, onClose } = props;
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [sheet, setSheet] = useState<CharacterData | null>();
  useEffect(() => subscribeCharacter(campaign.id, characterId, setSheet, () => setSheet(null)),
    [campaign.id, characterId]);

  const allowed = sheet && user && !sheet.assimilationMemorialAt &&
    (sheet.userId === user.uid || isCampaignStoryteller(campaign, member, user.uid));
  useEffect(() => {
    if (sheet === undefined || allowed) return;
    onClose();
    pushToast({
      title: sheet?.assimilationMemorialAt ? "Ficha arquivada no Memorial" :
        sheet ? "Só o dono da ficha ou o Mestre pode rolar por ela." : "Ficha indisponível",
      variant: "error",
    });
  }, [allowed, sheet, onClose, pushToast]);

  return allowed ? <StandardDiceDrawer {...props} currentSheet={sheet} /> : null;
}

function StandardDiceDrawer({
  campaign,
  member,
  logs,
  rollRequest,
  onClose,
  currentSheet, source,
}: DiceDrawerPanelProps & { source?: VampSource; currentSheet: CharacterData | null }) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const activeCharacter = useActiveCharacter();

  const [secretLogs, setSecretLogs] = useState<DiceLogEntry[]>([]);

  const [rolling, setRolling] = useState(false);
  const [mobileTab, setMobileTab] = useState<"tray" | "feed">("tray");

  // Active character context from sheet
  const [characterName, setCharacterName] = useState<string | undefined>(undefined);
  const [bloodPotency, setBloodPotency] = useState<number>(1);
  const [willpowerAvailable, setWillpowerAvailable] = useState<number>(0);

  // V5 controls
  const [folded,fold]=useState(false);
  const [live,street]=useState(true);
  const [ignore,ignoreHunger]=useState(false);
  const [sticker,pin]=useState(false);
  const [v5Label, setV5Label] = useState("Teste de Atributo + Perícia");
  const [v5Pool, setV5Pool] = useState(5);
  const [v5Mode,setV5Mode]=useState("Padrão");
  const [oracle,setOracle]=useState(false);
  const [v5SkillCat, setV5SkillCat] = useState<"all" | "physical" | "social" | "mental">("all");
  const [specialty,setSpecialty]=useState(false);
  const [tribute,setTribute]=useState<"hunger"|"stains"|undefined>();
  const [v5Hunger, setV5Hunger] = useState(1);
  const [v5Diff, setV5Diff] = useState(2);
  const [v5BloodSurge, setV5BloodSurge] = useState(false);

  // V20 controls
  const [v20Label, setV20Label] = useState("Teste de Atributo + Habilidade");
  const [v20Pool, setV20Pool] = useState(6);
  const [v20Diff, setV20Diff] = useState(6);
  const [v20Specialty, setV20Specialty] = useState(false);
  const [v20Willpower, setV20Willpower] = useState(false);
  const v20Busy = useRef(false);

  // Ordem Paranormal controls
  const [ordemLabel, setOrdemLabel] = useState("Teste de Perícia");
  const [ordemAttr, setOrdemAttr] = useState(2);
  const [ordemBonus, setOrdemBonus] = useState(5);
  const [ordemElement, setOrdemElement] = useState<OrdemElement | undefined>(undefined);
  const [ordemPeCost, setOrdemPeCost] = useState<number>(0);
  const payingRequest = useRef(false);
  const [ordemExtraDice, setOrdemExtraDice] = useState(0);
  const [ordemExtraBonus, setOrdemExtraBonus] = useState(0);
  const [ordemAttackMode, setOrdemAttackMode] = useState(false);
  const [ordemThreatRange, setOrdemThreatRange] = useState(20);
  const [ordemCritMult, setOrdemCritMult] = useState(2);
  const [ordemPeSpent, setOrdemPeSpent] = useState(false);

  // Assimilação controls
  const sheetId = currentSheet?.id;
  const currentRoute = useParams<{ characterId?: string }>();
  const dock = useRef<HTMLElement>(null);
  useEffect(() => {
    if (campaign.system === "assimilacao" || (campaign.system ?? "vtm_v5")==="vtm_v5") dock.current?.focus({preventScroll:true});
  }, [campaign.system, rollRequest?.seq]);
  const sheet = useMemo(() => currentSheet && campaign.system === "assimilacao"
    ? { id: currentSheet.id, name: currentSheet.name, data: normalizeAssimilacaoData(currentSheet.systemData) }
    : null, [currentSheet, campaign.system]);
  const [mode, setMode] = useState<RollMode>(rollRequest?.detail.isAssimilationTest ? "Assimilação" : "Teste");
  const appliedRequest = useRef<number | undefined>(undefined);
  const assimBusy = useRef(false);
  const isStoryteller = isCampaignStoryteller(campaign, member, user?.uid);
  const pending = usePendingAssimilation(campaign.system === "assimilacao" && !rollRequest?.detail.formulaMode,
    campaign.id, member.uid, sheetId, isStoryteller);
  const [otherSecret, setSecretRoll] = useState(pending.initial?.roll.secret ?? false);
  const secretRoll = source ? source.destination === "Secreta" : otherSecret;
  const local = source?.destination === "Local";
  const [tableDie, setTableDie] = useState("");
  const [remorseDice, setRemorseDice] = useState(1);
  const [assimKeptIndices, setAssimKeptIndices] = useState<number[]>(pending.initial?.kept ?? []);

  // Generic / Damage controls
  const [genLabel, setGenLabel] = useState("Rolagem Livre");
  const [genCount, setGenCount] = useState(1);
  const [genSides, setGenSides] = useState(20);
  const [genMod, setGenMod] = useState(0);

  // Tray & Interactive Willpower Reroll state
  const [trayResult, setTrayResult] = useState<TrayResult | null>(pending.initial?.roll ?? null);
  const assimilation = trayResult?.kind === "assimilacao" ? trayResult : null;
  const pendingRoll = assimilation && !assimilation.confirmed ? assimilation : null;
  const activeMode = !assimilation ? mode : assimilation.damage ? "Dano" : assimilation.isAssimilationTest ? "Assimilação" : "Teste";
  const cost = pendingRoll ? rollCost(pendingRoll) : null;
  useLayoutEffect(() => {
    pending.save(assimilation, assimKeptIndices);
  }, [assimilation, assimKeptIndices, pending.save]);

  const [discardTarget, setDiscardTarget] = useState<RollMode | "close">();
  function closeTray() {
    if (assimBusy.current) return;
    if (pendingRoll && pending.unavailable) return setDiscardTarget("close");
    onClose();
  }

  function startRoll(next: RollMode) {
    setMode(next);
    setTrayResult(null);
    setAssimKeptIndices([]);
    setMobileTab("tray");
  }

  function newRoll(next: RollMode) {
    if (assimBusy.current) return;
    if (pendingRoll) return setDiscardTarget(next);
    startRoll(next);
  }
  const [rollAnimKey, setRollAnimKey] = useState(0);
  const bloodBusy=useRef(false);
  const [planWillpower, setPlanWillpower] = useState(false);
  const [willpowerMode, setWillpowerMode] = useState(false);
  const [selectedNormalIndices, setSelectedNormalIndices] = useState<number[]>([]);
  const [compulsionModal, setCompulsionModal] = useState<{
    title: string;
    desc: string;
  } | null>(null);

  const lastAutoRollSeqRef = useRef<number>(0);

  useEffect(() => {
    if (!activeCharacter || activeCharacter.id !== sheetId || activeCharacter.campaignId !== campaign.id) return;
    setCharacterName(activeCharacter.name);
    if (activeCharacter.v5Hunger !== undefined) {
      setV5Hunger(Math.max(0, Math.min(5, activeCharacter.v5Hunger)));
    }
    if (activeCharacter.v5BloodPotency !== undefined) {
      setBloodPotency(activeCharacter.v5BloodPotency);
    }
    if (activeCharacter.v5WillpowerFree !== undefined) {
      setWillpowerAvailable(Math.max(0, activeCharacter.v5WillpowerFree));
    }
  }, [activeCharacter, campaign.id, sheetId]);

  const system = rollRequest?.detail.npcRoll && rollRequest.detail.formulaMode ? "generic" : campaign.system ?? "vtm_v5";
  const [attributeKey, setAttributeKey] = useState("");
  const [skillKey, setSkillKey] = useState("");
  const options = useMemo(() => currentSheet ? sheetRollOptions(system, currentSheet) : null, [currentSheet, system]);
  const v20HasWillpower = system === "vtm_v20" && currentSheet && (currentSheet.system ?? campaign.system) === "vtm_v20"
    && normalizeV20Data(currentSheet.systemData, currentSheet.generation).willpowerTemp > 0;
  const v20Ability = system === "vtm_v20" && !rollRequest?.detail.npcRoll
    ? V20_ABILITIES.find((ability) => ability.key === skillKey)
    : undefined;
  const v20AbilityValue = options?.skills.find((ability) => ability.key === skillKey)?.value;
  const v20UntrainedSkill = v20Ability?.category === "skills" && v20AbilityValue === 0;
  const v20UntrainedKnowledge = v20Ability?.category === "knowledges" && v20AbilityValue === 0;
  const v20NeedsAttribute = Boolean(v20Ability && (!attributeKey || v20AbilityValue == null));
  const v20EffectiveDifficulty = Math.min(10, v20Diff + (v20UntrainedSkill ? 1 : 0));


  const v5NeedsAttribute = system === "vtm_v5" && Boolean(skillKey && !attributeKey);

  const sheetHunger = currentSheet?.hunger;
  const sheetPotency = currentSheet?.bloodPotency;
  const sheetWillpower = currentSheet
    ? Math.max(0, currentSheet.willpowerMax - currentSheet.willpowerSuperficial - currentSheet.willpowerAggravated)
    : undefined;
  useEffect(() => {
    if (system !== "vtm_v5") return;
    if (sheetHunger !== undefined) setV5Hunger(sheetHunger);
    if (sheetPotency !== undefined) setBloodPotency(sheetPotency);
    if (sheetWillpower !== undefined) setWillpowerAvailable(sheetWillpower);
  }, [system, sheetId, sheetHunger, sheetPotency, sheetWillpower]);
  function chooseTraits(attribute: string, skill: string) {
    if (!options) return;
    ignoreHunger(false);
    setAttributeKey(attribute);
    setSkillKey(skill);
    const a = options.attrs.find(item => item.key === attribute);
    const b = options.skills.find(item => item.key === skill);
    const label = [a?.label, b?.label].filter(Boolean).join(" + ");
    const sum = (a?.value ?? 0) + (b?.value ?? 0);
    if (system === "vtm_v5") {
      setV5Label(label);
      const pool = getV5SkillPool(a?.value ?? undefined, b?.value ?? 0);
      if (pool !== undefined) setV5Pool(pool);
    } else if (system === "vtm_v20") {
      setV20Label(label);
      setV20Pool(sum);
      setV20Specialty(false);
    } else if (system === "ordem_paranormal") {
      setOrdemLabel(label);
      setOrdemAttr(a?.value ?? 1);
      setOrdemBonus(b?.value ?? 0);
    } else if (system === "generic") {
      setGenLabel(label);
      setGenMod(sum);
    }
  }

  const bpInfo = useMemo(() => getBloodPotencyInfo(bloodPotency), [bloodPotency]);
  const bloodSurgeBonus = useMemo(() => {
    const m = /\d+/.exec(bpInfo.bloodSurge);
    return m ? Number(m[0]) : 0;
  }, [bpInfo.bloodSurge]);

  useEffect(() => {
    if (!isStoryteller) {
      setSecretLogs([]);
      return;
    }
    return subscribeSecretDiceLogs(campaign.id, setSecretLogs, error=>{
      setSecretLogs([]);
      if (system==="vtm_v5") pushToast({title:"Histórico secreto indisponível",description:formatFirebaseError(error),variant:"error"});
    },system==="vtm_v5");
  }, [campaign.id, isStoryteller,system,pushToast]);

  const rollerName = currentSheet?.name || source?.npc || characterName || member.displayName || user?.displayName || "Mesa";
  const saveRoll = useCallback(
    (input: Parameters<typeof logDiceRoll>[1]) =>
      local ? Promise.resolve("") : isStoryteller && secretRoll
        ? logSecretDiceRoll(campaign.id, input)
        : logDiceRoll(campaign.id, input),
    [campaign.id, isStoryteller, secretRoll, local]
  );

  const ordemWeapon = rollRequest?.detail.ordemWeapon;
  const executeOrdemRoll = useCallback(async (attribute: number, bonus: number, requestedLabel: string, name: string, extraDice = 0, threatRange?: number) => {
    if (!user) return;
    setRolling(true);
    try {
      const res = rollOrdemCheck(attribute, bonus, Math.random, ordemWeapon?.criticalThreshold ?? threatRange ?? 20, extraDice);
      ordemWeapon?.onAttackResult(res.outcome === "critical");
      const label = requestedLabel.trim() || `${attribute}d20 + ${bonus}`;
      setTrayResult({ kind: "ordem", label, res });
      setRollAnimKey((k) => k + 1);
      setMobileTab("tray");
      await saveRoll({
        rollerUid: user.uid,
        rollerName: name,
        system: "ordem_paranormal",
        rollType: rollRequest?.detail.ordemElement && rollRequest.detail.ordemElement !== "Nenhum" ? "ordem_ritual" : "ordem_check",
        label,
        summary: res.summary,
        details: {
          characterId: sheetId,
          dice: res.dice,
          chosen: res.chosen,
          bonus: res.bonus,
          total: res.total,
        },
        outcome: res.outcome,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao rolar teste",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setRolling(false);
    }
  }, [user, saveRoll, sheetId, pushToast, ordemWeapon, rollRequest?.detail.ordemElement]);

  const resonanceData=currentSheet?.systemData?.activeResonance as {bonus?:string}|undefined;
  const resonanceBonus=!!resonanceData?.bonus?.startsWith("+1") && sticker;
  const resistancePool=v5Mode==="Remorso" ? (currentSheet ? getV5RemorsePool(currentSheet.humanity, currentSheet.stains) : remorseDice) :Math.max(1,(currentSheet?currentSheet.willpowerMax-currentSheet.willpowerSuperficial-currentSheet.willpowerAggravated:willpowerAvailable)+Math.floor((currentSheet?.humanity??7)/3));
  const executeV5Roll = useCallback(
    async (opts?: { pool?: number; hunger?: number; diff?: number; label?: string; surge?: boolean; owner?:string; mode?: "Remorso"; impaired?: boolean }) => {
      if (!user) return;
      const mode = opts ? opts.mode ?? "Padrão" : v5Mode;
      const resistance=mode==="Frenesi"||mode==="Remorso";
      const basePool = opts?.pool ?? (resistance ? resistancePool : v5Pool);
      let hunger = resistance || ignore?0:opts?.hunger ?? v5Hunger;
      const diff = mode==="Remorso"?1:opts?.diff ?? v5Diff;
      const labelText = resistance?mode:(opts?.label ?? v5Label).trim() || `Parada ${basePool}d10`;
      const surge = !local && !!sheetId && !resistance && (opts?.surge ?? v5BloodSurge);
      const impaired = opts?.impaired ?? currentSheet?.humanityImpaired ?? false;
      const penalty = mode !== "Remorso" && impaired ? 2 : 0;
      const effectivePool = basePool + (surge ? bloodSurgeBonus : 0) + (!opts && !resistance ? Number(specialty)+Number(resonanceBonus) : 0) - penalty;

      setRolling(true);
      setWillpowerMode(false);
      setSelectedNormalIndices([]);
      setCompulsionModal(null);
      try {
        setTribute(undefined);
        if(surge){
          const rouse=rollV5RouseCheck();
          await confirmV5Judgment(campaign.id,isStoryteller&&secretRoll,{rollerUid:user.uid,rollerName:opts?.owner??rollerName,system:"vtm_v5",rollType:"v5_rouse",label:"Despertar do Surto",summary:rouse.summary,details:{characterId:sheetId,die:rouse.die,passed:rouse.passed},outcome:rouse.passed?"success":"failure"},sheetId,rouse.passed?undefined:"hunger");
          if(!rouse.passed){const next=Math.min(5,v5Hunger+1);setV5Hunger(next);if(!ignore)hunger=next;}
        }
        const res = rollV5Pool(effectivePool, hunger, diff);
        setWillpowerMode(!opts && !resistance && planWillpower && willpowerAvailable > 0 && res.normalDice.length > 0);
        setTrayResult({
          kind: "v5",
          label: surge ? `${labelText} (+${bloodSurgeBonus} Surto)` : labelText,
          res,
          rollId:safeUuid(), free:diff===0, mode, bloodSurge: surge,
          rerolled: false, confirmed:false, secret:isStoryteller && secretRoll, owner:opts?.owner ?? rollerName, sheetId,
        });
        setRollAnimKey((k) => k + 1);
        setMobileTab("tray");

      } catch (err) {
        pushToast({
          title: "Erro ao rolar dados",
          description: formatFirebaseError(err),
          variant: "error",
        });
      } finally {
        setRolling(false);
      }
    },
    [ignore,resonanceBonus,local,v5Mode,resistancePool,currentSheet?.humanityImpaired,specialty,campaign.id,planWillpower,willpowerAvailable,sheetId,isStoryteller,secretRoll,bloodSurgeBonus, pushToast, rollerName, user, v5BloodSurge, v5Diff, v5Hunger, v5Label, v5Pool]
  );

  const presentAssimilacaoRoll = useCallback((result: Extract<TrayResult, { kind: "assimilacao" }>) => {
    setTrayResult(result);
    const { dice, keepCount } = result.res;
    setAssimKeptIndices(dice.length <= keepCount ? dice.map((_, index) => index) : []);
    setRollAnimKey((key) => key + 1);
    setMobileTab("tray");
  }, []);

  useEffect(() => {
    if (!rollRequest) return;
    const { detail, seq } = rollRequest;
    if (appliedRequest.current === seq) return;
    if (system === "assimilacao" && detail.assimGear && (!user || sheetId !== detail.characterId)) return;
    appliedRequest.current = seq;
    if (system === "vtm_v5") { setTrayResult(null); setPlanWillpower(false);setSpecialty(false);setOracle(detail.v5OpenOracle === true);setV5Mode(detail.v5Mode ?? "Padrão"); }
    setAttributeKey(detail.attributeKey ?? "");
    setSkillKey(detail.skillKey ?? "");
    if (system === "assimilacao" && !pendingRoll) {
      setMode(detail.assimDamage || detail.assimNpcDamage ? "Dano" : detail.isAssimilationTest ? "Assimilação" : "Teste");
      setTrayResult(null);
      setAssimKeptIndices([]);
    }
    if (detail.onBeyondersSaved) setSecretRoll(isStoryteller && detail.secret === true);
    if (detail.npcRoll) {
      setSecretRoll(isStoryteller && detail.secret === true);
      setV5BloodSurge(false);
      setV20Specialty(false);
    }
    setCharacterName(detail.characterName);
    if (detail.v5BloodPotency !== undefined) setBloodPotency(detail.v5BloodPotency);
    if (detail.v5WillpowerAvailable !== undefined) {
      setWillpowerAvailable(Math.max(0, detail.v5WillpowerAvailable));
    }
    if (detail.v5Pool !== undefined) setV5Pool(Math.max(1, detail.v5Pool));
    if (detail.v5Hunger !== undefined && !(detail.v5Example && sheetId)) setV5Hunger(Math.max(0, Math.min(5, detail.v5Hunger)));
    if (detail.v20RollType === "v20_frenzy") setV20Specialty(false);
    if (detail.v20Pool !== undefined) setV20Pool(Math.max(1, detail.v20Pool));
    if (detail.v20Diff !== undefined) setV20Diff(Math.max(2, Math.min(10, detail.v20Diff)));
    else if (system === "vtm_v20" && detail.skillKey) {
      setV20Diff(6);
      setV20Specialty(false);
    }
    if (detail.ordemAttr !== undefined) setOrdemAttr(Math.max(0, detail.ordemAttr));
    if (detail.ordemBonus !== undefined) setOrdemBonus(detail.ordemBonus);
    setOrdemElement(detail.ordemElement);
    setOrdemPeCost(detail.ordemPeCost ?? 0);
    setOrdemPeSpent(false);
    setOrdemExtraDice(0);
    setOrdemExtraBonus(0);
    setOrdemAttackMode(Boolean(detail.ordemWeapon));
    if (detail.ordemWeapon) setOrdemThreatRange(detail.ordemWeapon.criticalThreshold);
    setV20Willpower(false);
    if (detail.genCount !== undefined) setGenCount(Math.max(1, detail.genCount));
    if (detail.genSides !== undefined) setGenSides(Math.max(2, detail.genSides));
    if (detail.genMod !== undefined) setGenMod(detail.genMod);
    if (system === "vtm_v5") {
      setV5Label(detail.label);
      if(detail.v5Difficulty!==undefined)setV5Diff(detail.v5Difficulty);
      ignoreHunger(["Humanidade","Vontade","Força de Vontade"].includes(detail.label));
      setV5BloodSurge(!!detail.v5Surge);
      if (detail.v5Example) {
        const settings = exampleSettings(detail.v5Example, options ? [...options.attrs, ...options.skills] : []);
        if (settings.pool !== undefined) setV5Pool(settings.pool);
        if (settings.difficulty !== undefined) setV5Diff(settings.difficulty);
      }
    }
    else if (system === "vtm_v20") setV20Label(detail.label);
    else if (system === "ordem_paranormal") setOrdemLabel(detail.label);

    else setGenLabel(detail.label);

    setMobileTab("tray");
    setWillpowerMode(false);
    setSelectedNormalIndices([]);

    if (detail.autoRoll && system === "ordem_paranormal" && lastAutoRollSeqRef.current !== seq) {
      lastAutoRollSeqRef.current = seq;
      void executeOrdemRoll(detail.ordemAttr ?? 1, detail.ordemBonus ?? 0, detail.label, currentSheet?.name || detail.characterName || rollerName);
    }
    const npcDamage = detail.npcRoll && detail.assimNpcDamage && isStoryteller && !sheetId;
    const damage = detail.assimDamage;
    const damageDice = npcDamage
      ? [detail.assimD6 ?? 0, detail.assimD10 ?? 0, detail.assimD12 ?? 0]
      : sheetId && damage && damage.die !== "fixo"
        ? [0, damage.die === "d10" ? damage.count : 0, damage.die === "d12" ? damage.count : 0]
        : [];
    if (system === "assimilacao" && user && detail.autoRoll && !pendingRoll && !assimBusy.current
      && damageDice.some(Boolean) && damageDice.every(n => Number.isInteger(n) && n >= 0 && n <= 15)) {
      const [d6Count, d10Count, d12Count] = damageDice;
      const res = rollAssimilacaoPool({ d6Count, d10Count, d12Count, keepAll: true });
      presentAssimilacaoRoll({
        kind: "assimilacao", id: safeUuid(), edition: 2, label: detail.label,
        res, damage: true, keepAll: true, confirmed: false, sheetId,
        owner: currentSheet?.name || detail.characterName || rollerName, secret: isStoryteller && (npcDamage ? !!detail.secret : secretRoll),
      });
    }
    if (
      detail.autoRoll &&
      system === "assimilacao" &&
      user &&
      !pendingRoll &&
      !assimBusy.current &&
      detail.assimInstinct &&
      detail.assimAptitude &&
      sheetId &&
      (detail.assimD6 ?? 0) + (detail.assimD10 ?? 0) > 0
    ) {
      const res = rollAssimilacaoPool({
        d6Count: detail.assimD6 ?? 0,
        d10Count: detail.assimD10 ?? 0,
        d12Count: 0,
        keepCount: detail.assimKeep ?? 1,
        secondInstinct: detail.assimSecondInstinct ? detail.assimSecondValue : undefined,
      });
      presentAssimilacaoRoll({
        kind: "assimilacao", id: safeUuid(),
        label: detail.label,
        byInstinct: !!detail.assimSecondInstinct, edition: 2,
        substitute: !!detail.assimSecondInstinct && !sheet?.data.assimilationPoints,
        penalty: healthPenalty(sheet?.data), critical: healthLevel(sheet?.data) === 1,
        res,
        confirmed: false,
        owner: currentSheet?.name || detail.characterName || rollerName,
        secret: isStoryteller && secretRoll,
        sheetId,
        keepAll: false,
      });
    }
    if (detail.autoRoll && system === "vtm_v5" && (!detail.skillKey || detail.attributeKey) && lastAutoRollSeqRef.current !== seq) {
      lastAutoRollSeqRef.current = seq;
      void executeV5Roll({
        owner:currentSheet?.name ?? detail.characterName,
        pool: detail.v5Pool ?? v5Pool,
        hunger: detail.v5Hunger ?? v5Hunger,
        label: detail.label,
        mode: detail.v5Mode === "Remorso" ? detail.v5Mode : undefined,
        impaired: detail.npcRoll ? false : detail.v5HumanityImpaired,
        surge: detail.v5Mode === "Remorso" || detail.npcRoll ? false : undefined,
      });
    }
  }, [rollRequest, options, sheetId, currentSheet?.name, system, executeV5Roll, executeOrdemRoll, rollerName, v5Pool, v5Hunger, user, isStoryteller, secretRoll, presentAssimilacaoRoll, pendingRoll]);

  const combinedLogs = useMemo(() => {
    if (!isStoryteller || secretLogs.length === 0) return logs;
    const stamp = (v: unknown) => {
      const ts = v as { toMillis?: () => number; seconds?: number } | null | undefined;
      if (ts && typeof ts.toMillis === "function") return ts.toMillis();
      if (ts && typeof ts.seconds === "number") return ts.seconds * 1000;
      return 0;
    };
    return [...logs, ...secretLogs].sort((a, b) => stamp(b.createdAt) - stamp(a.createdAt));
  }, [logs, secretLogs, isStoryteller]);

  // A ficha pode chegar depois que a bandeja já recebeu o pedido de ataque.
  const appliedWeapon = useRef<number | null>(null);
  useEffect(() => {
    const traits = rollRequest?.detail.weaponTraits;
    if (!rollRequest || !traits || !options || appliedWeapon.current === rollRequest.seq) return;
    appliedWeapon.current = rollRequest.seq;
    const matches = (trait: {key: string; label: string}, name: string) =>
      [trait.key, trait.label].some(value => value.toLowerCase() === name.toLowerCase());
    const attr = options.attrs.find(a => matches(a, traits.attribute));
    const skill = options.skills.find(s => matches(s, traits.skill));
    setAttributeKey(attr?.key ?? "");
    setSkillKey(skill?.key ?? "");
    const sum = (attr?.value ?? 0) + (skill?.value ?? 0) + (traits.bonus ?? 0);
    if (system === "vtm_v5") setV5Pool(Math.max(1, sum));
    if (system === "vtm_v20") setV20Pool(Math.max(1, sum));
    if (system === "ordem_paranormal") {
      setOrdemAttr(attr?.value ?? 1);
      setOrdemBonus((skill?.value ?? 0) + (traits.bonus ?? 0));
    }
    if (system === "generic") setGenMod(sum);
  }, [rollRequest, options, system]);

  async function rollTableDie(sides: number) {
    if (!user || rolling) return;
    setRolling(true);
    const result = rollGenericDice(1,sides);
    setTableDie(result.summary);
    try {
      await saveRoll({rollerUid:user.uid, rollerName, system:"vtm_v5", rollType:"v5_table",
        label:"Tabela · 1d"+sides, summary:result.summary, outcome:"free", details:{sides,dice:result.dice}});
    } catch (error) {
      pushToast({title:"Rolagem não enviada",description:formatFirebaseError(error),variant:"error"});
    } finally { setRolling(false); }
  }

  const handleRouseCheck = async () => {
    if (!user) return;
    setRolling(true);
    setWillpowerMode(false);
    setSelectedNormalIndices([]);
    try {
      const res = rollV5RouseCheck();
      setTrayResult({
        kind: "rouse",
        label: "Teste de Sangue (Rouse Check)",
        die: res.die,
        passed: res.passed,
        summary: res.summary,
        hungerApplied: false,
      });
      setRollAnimKey((k) => k + 1);
      setMobileTab("tray");
      await saveRoll({
        rollerUid: user.uid,
        rollerName,
        system: "vtm_v5",
        rollType: "v5_rouse",
        label: "Teste de Sangue (Rouse Check)",
        summary: res.summary,
        details: { characterId: sheetId, die: res.die, passed: res.passed },
        outcome: res.passed ? "success" : "failure",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao rolar Teste de Sangue",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setRolling(false);
    }
  };

  const handleApplyRouseHunger = async () => {
    if (bloodBusy.current || !sheetId || trayResult?.kind !== "rouse" || trayResult.passed || trayResult.hungerApplied) {
      return;
    }
    bloodBusy.current=true;setRolling(true);
    try {
      await adjustCharacterTracker(campaign.id, sheetId, "hunger", 1);
      const nextHunger = Math.min(5, v5Hunger + 1);
      setV5Hunger(nextHunger);
      setTrayResult({ ...trayResult, hungerApplied: true });
      pushToast({
        title: "+1 Fome aplicada",
        description: `${characterName ?? "Personagem"} agora está com Fome ${nextHunger}/5.`,
        variant: "blood",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao aplicar Fome",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      bloodBusy.current=false;setRolling(false);
    }
  };

  const toggleSelectNormalDie = (idx: number) => {
    setSelectedNormalIndices((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx);
      if (prev.length >= 3) {
        pushToast({
          title: "Máximo de 3 dados",
          description: "Força de Vontade permite re-rolar até 3 dados normais.",
          variant: "info",
        });
        return prev;
      }
      return [...prev, idx];
    });
  };

  const handleConfirmWillpowerReroll = async () => {
    if (!user || trayResult?.kind !== "v5" || selectedNormalIndices.length === 0 || trayResult.confirmed || trayResult.rerolled || bloodBusy.current) return;
    if (trayResult.sheetId && willpowerAvailable <= 0) {
      pushToast({
        title: "Sem Força de Vontade disponível",
        description: "Todas as caixas de Força de Vontade estão preenchidas.",
        variant: "error",
      });
      return;
    }

    bloodBusy.current=true;
    setRolling(true);
    try {
      if (trayResult.sheetId) await spendRerollWillpower(campaign.id, trayResult.sheetId);

      setCompulsionModal(null);setTribute(undefined);
      const rerolled = rerollV5WithWillpower({
        normalDice: trayResult.res.normalDice,
        hungerDice: trayResult.res.hungerDice,
        difficulty: trayResult.res.difficulty,
        selectedNormalIndices,
      });

      setTrayResult({
        ...trayResult,
        label: trayResult.label,
        res: rerolled,
        bloodSurge: trayResult.bloodSurge,
        rerolled: true,
      });
      setRollAnimKey((k) => k + 1);
      setWillpowerMode(false);
      setSelectedNormalIndices([]);

      pushToast({
        title: trayResult.sheetId ? "1 Força de Vontade gasta" : "Dados rerrolados",
        description: "Dados selecionados re-rolados com sucesso.",
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao gastar Força de Vontade",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      bloodBusy.current=false;
      setRolling(false);
    }
  };

  async function confirmBloodRoll() {
    if(!user || trayResult?.kind!=="v5" || trayResult.confirmed || bloodBusy.current) return;
    bloodBusy.current=true; setRolling(true);
    try {
      const {res,label,rerolled,owner,secret}=trayResult;
      const verdict = tableVerdict(res, !!trayResult.free, rerolled && !!trayResult.sheetId);
      if (!local) await confirmV5Judgment(campaign.id,secret,{rollerUid:user.uid,rollerName:owner,system:"vtm_v5",rollType:"v5_pool",label,
        summary:verdict.summary,details:{characterId:trayResult.sheetId,normalDice:res.normalDice,hungerDice:res.hungerDice,successes:res.successes,difficulty:trayResult.free ? 0 : res.difficulty,
          rerolledWithWillpower:rerolled && !!trayResult.sheetId,bloodSurge:trayResult.bloodSurge,compulsion:compulsionModal?.title,tributo:tribute,modo:trayResult.mode},outcome:verdict.outcome},trayResult.sheetId,trayResult.mode==="Remorso"?(res.successes?"remorsePass":"remorseFail"):tribute,trayResult.rollId);
      setTrayResult(current=>current===trayResult?{...trayResult,confirmed:true}:current);
      if(!local && !trayResult.free && trayResult.mode==="Padrão" && res.successes>=res.difficulty && rollRequest?.detail.onHunt){
        rollRequest.detail.onHunt();
        onClose();
      }
    }catch(error){pushToast({title:"Falha ao confirmar destino",description:formatFirebaseError(error),variant:"error"});}
    finally{bloodBusy.current=false;setRolling(false);}
  }

  const handleDrawCompulsion = () => {
    const clanPool = V5_CLAN_COMPENDIUM.map((c) => ({
      title: `Compulsão (${c.name})`,
      desc: c.compulsion,
    }));
    const all = [
      ...GENERAL_COMPULSIONS.map((g) => ({ title: `Compulsão: ${g.name}`, desc: g.desc })),
      ...clanPool,
    ];
    const picked = clanPool.find(c=>c.title===`Compulsão (${currentSheet?.clan})`)??all[Math.floor(Math.random() * all.length)];
    setTribute(undefined);
    setCompulsionModal(picked);
  };

  const handleRollV20 = async () => {
    if (!user || v20Busy.current || v20NeedsAttribute || v20UntrainedKnowledge || v20Pool < 1) return;
    if (v20Willpower && (!v20HasWillpower || !currentSheet)) return;
    v20Busy.current = true;
    setRolling(true);
    try {
      const res = rollV20Pool(v20Pool, v20EffectiveDifficulty, v20Specialty, Math.random, v20Willpower);
      const label = v20Label.trim() || `Parada ${v20Pool}d10 (Dif ${v20EffectiveDifficulty})`;
      const entry: Parameters<typeof logDiceRoll>[1] = {
        rollerUid: user.uid,
        rollerName,
        system: "vtm_v20",
        rollType: rollRequest?.detail.v20RollType ?? "v20_pool",
        label,
        summary: res.summary,
        details: {
          characterId: sheetId,
          dice: res.dice,
          difficulty: res.difficulty,
          successes: res.successes,
          ones: res.ones,
          specialty: res.specialty,
          willpower: v20Willpower,
        },
        outcome: res.outcome,
      };
      if (v20Willpower && currentSheet) {
        await logV20WillpowerRoll(campaign.id, currentSheet.id, isStoryteller && secretRoll, entry);
        setV20Willpower(false);
      } else {
        await saveRoll(entry);
      }
      setTrayResult({ kind: "v20", label, res });
      setRollAnimKey(k => k + 1);
      setMobileTab("tray");
    } catch (err) {
      pushToast({
        title: "Erro ao rolar dados",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      v20Busy.current = false;
      setRolling(false);
    }
  };

  const handleAssimSelection = async (empenho = false) => {
    if (!user || trayResult?.kind !== "assimilacao" || trayResult.confirmed || assimBusy.current) return;
    const { res } = trayResult;
    if (empenho) {
      if (!sheet || !cost || cost.determination >= sheet.data.determinationPoints ||
          res.keepCount >= 2 + Number(!!trayResult.byInstinct) + Number(!!trayResult.origin) ||
          trayResult.keepAll || res.keepCount >= Math.min(4, res.dice.length)) return;
      setTrayResult({ ...trayResult, res: { ...res, keepCount: res.keepCount + 1 } });
      return;
    }
    if (!assimKeptIndices.length) return;
    assimBusy.current = true;
    setRolling(true);
    try {
      const saved = await confirmAssimilation(campaign.id, user.uid, trayResult, assimKeptIndices);
      setTrayResult({ ...trayResult, confirmed: true, ...saved });
    } catch (err) {
      pushToast({ title: "Erro ao confirmar seleção", description: formatFirebaseError(err), variant: "error" });
    } finally {
      assimBusy.current = false;
      setRolling(false);
    }
  };

  const handleRollGeneric = async (
    customCount?: number,
    customSides?: number,
    customMod?: number,
    customLabel?: string
  ) => {
    if (!user) return;
    setRolling(true);
    try {
      const c = customCount ?? genCount;
      const s = customSides ?? genSides;
      const m = customMod ?? genMod;
      const formula = customCount === undefined && system === "generic" && rollRequest?.detail.attackFormula;
      const variables = Object.fromEntries([...(options?.attrs ?? []), ...(options?.skills ?? [])].flatMap(o => [[o.key,o.value ?? 0],[o.label,o.value ?? 0]]));
      const rolled = formula ? evaluateDiceFormula(formula, {variables}) : undefined;
      const bonus = rollRequest?.detail.weaponTraits?.bonus ?? 0;
      const res = rolled ? {total:rolled.total + bonus, dice:rolled.diceTerms.flatMap(term => term.rolls),
        sides:rolled.diceTerms[0]?.sides ?? s, modifier:rolled.flatBonus + bonus, summary:rolled.summary + (bonus ? " · Ataque " + (rolled.total + bonus) : "")}
        : rollGenericDice(c, s, m);
      const label = customLabel ?? (genLabel.trim() || `${c}d${s}`);
      setTrayResult({ kind: "generic", label, res });
      setRollAnimKey((k) => k + 1);
      setMobileTab("tray");
      await saveRoll({
        rollerUid: user.uid,
        rollerName,
        system,
        rollType: "generic",
        label,
        summary: res.summary,
        details: { characterId: sheetId, dice: res.dice, sides: res.sides, modifier: res.modifier, total: res.total },
        outcome: "normal",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao rolar dados",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setRolling(false);
    }
  };

  const handleDeleteLog = async (entry: DiceLogEntry) => {
    if (!isStoryteller) return;
    try {
      if (entry.isSecret) {
        await deleteSecretDiceLog(campaign.id, entry.id);
      } else {
        await deleteDiceLog(campaign.id, entry.id);
      }
    } catch (err) {
      pushToast({
        title: "Erro ao remover rolagem",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const hasVampSource = Boolean(source);
  useEffect(()=>{
    if (!hasVampSource) return;
    try { street(localStorage.getItem("v5-beast-effects")!=="off"); } catch {}
    const sync=(e:Event)=>street((e as CustomEvent<boolean>).detail);
    window.addEventListener("v5-street",sync);
    return ()=>window.removeEventListener("v5-street",sync);
  },[hasVampSource]);
  const effectiveV5Pool = Math.max(1, Math.min(30, v5Pool + Number(specialty) + Number(resonanceBonus) + (!local && sheetId && v5BloodSurge ? bloodSurgeBonus : 0) - (currentSheet?.humanityImpaired ? 2 : 0)));

  if (system === "etmos") return (
    <EtmosTray
      key={[campaign.id, member.uid, isStoryteller, sheetId, rollRequest?.seq].join("/")}
      sheet={currentSheet} request={rollRequest?.detail}
      campaign={campaign.id} proezas={!!campaign.etmosProezas}
      uid={member.uid} roller={rollerName}
      logs={combinedLogs} onClose={closeTray}
      onDelete={isStoryteller ? handleDeleteLog : undefined}
    />
  );

  const panels = <>
        <nav className="edition-dice-tabs shrink-0" aria-label="Painéis de dados">
          {system === "assimilacao" ? (["Teste","Dano","Assimilação"] as const).map(tab =>
            <button key={tab} type="button" aria-current={mobileTab==="tray" && activeMode===tab ? "page" : undefined}
              disabled={rolling} onClick={() => {
                if (activeMode !== tab) newRoll(tab);
                else setMobileTab("tray");
              }}>{tab}</button>
          ) : <button type="button" aria-current={mobileTab==="tray"&&(system!=="vtm_v5"||!oracle)?"page":undefined} onClick={()=>{setOracle(false);setMobileTab("tray");}}>Bandeja</button>}
          {system==="vtm_v5" && <button type="button" aria-current={mobileTab==="tray"&&oracle?"page":undefined} onClick={()=>{setOracle(true);setMobileTab("tray");}}>Oráculo de ressonância</button>}
          <button type="button" aria-current={mobileTab==="feed"?"page":undefined} onClick={()=>setMobileTab("feed")}>Histórico ({combinedLogs.length})</button>
        </nav>
        <div className="grid min-h-0 flex-auto grid-rows-[minmax(0,1fr)] overflow-hidden">
          {/* Left Column: Controls + Visual Dice Tray */}
          <div
            className={cn(
              system === "assimilacao" || system === "vtm_v5"
                ? "flex min-h-0 flex-col overflow-hidden p-0"
                : "flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain p-4 sm:p-5 [&>*]:shrink-0",
              mobileTab !== "tray" && "hidden"
            )}
          >
            {options && system !== "beyonders" && system !== "vtm_v5" && system !== "ordem_paranormal" && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <TraitChips label="Atributos" options={options.attrs} value={attributeKey} onChange={key => chooseTraits(key, skillKey)} />
                <TraitChips label={system === "vtm_v20" ? "Habilidades" : "Perícias"} options={options.skills} value={skillKey} onChange={key => {
                  chooseTraits(attributeKey, key);
                }} />
                {system === "generic" && <p className="col-span-2 text-[var(--text-muted)]">Os valores inteiros selecionados somam ao modificador da rolagem.</p>}
              </div>
            )}
            {system === "vtm_v5" ? (
              <div className="v5-tray-shell flex min-h-0 flex-1 flex-col overflow-hidden">
                {oracle ? (
                  <div className="v5-tray-body chronicle-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
                    <ResonanceOracle
                      campaignId={campaign.id}
                      uid={member.uid}
                      canProject={isStoryteller}
                      characterName={currentSheet?.name ?? characterName}
                      onApplyResonance={currentSheet ? async (resonance) => {
                        await updateCharacter(campaign.id, currentSheet.id, {
                          systemDataPatch: {
                            activeResonance: resonance,
                          },
                        });
                        pushToast({
                          title: `Ressonância ${resonance.humor} aplicada`,
                          description: resonance.bonus,
                          variant: "blood",
                        });
                      } : undefined}
                    />
                  </div>
                ) : trayResult?.kind === "v5" || trayResult?.kind === "rouse" ? (
                  <div className="v5-tray-body chronicle-scroll min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          {trayResult.kind === "rouse" ? "Despertar o Sangue" : "II · O julgamento da Besta"}
                        </p>
                        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {trayResult.kind === "rouse" ? "Teste de Sangue (Rouse Check)" : trayResult.label}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTrayResult(null);
                          setWillpowerMode(false);
                          setSelectedNormalIndices([]);
                          setCompulsionModal(null);
                        }}
                        className="v5-new-roll-btn"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Nova rolagem
                      </button>
                    </div>

                    <div
                      className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)] p-4 shadow-inner"
                      style={{
                        backgroundImage: "url('/images/dice/tray-texture.png')",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    >
                      <div className="relative z-10 space-y-4">
                        {trayResult.kind === "v5" ? (
                          <>
                            <div key={"stamp"+rollAnimKey} data-stamp={trayResult.free?"free":trayResult.res.outcome}
                              className={cn(
                                "flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5",
                                trayResult.res.outcome === "messy_critical" ||
                                  trayResult.res.outcome === "bestial_failure"
                                  ? "vtm-beast-verdict border-red-600/80 bg-red-950/70 text-red-100"
                                  : trayResult.res.outcome === "critical"
                                    ? "border-amber-400/70 bg-amber-950/50 text-amber-100"
                                    : trayResult.res.outcome === "success"
                                      ? "border-[var(--accent)]/60 bg-[var(--bg-surface-elevated)]/90 text-[var(--text-primary)]"
                                      : "border-[var(--border)] bg-[var(--bg-surface)]/90 text-[var(--text-secondary)]"
                              )}
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono-num text-2xl font-extrabold">
                                  {trayResult.res.successes}
                                </span>
                                <div className="text-xs leading-tight">
                                  <p className="font-bold">
                                    {tableVerdict(trayResult.res, !!trayResult.free, false).title}
                                  </p>
                                  <p className="text-[11px] opacity-80">
                                    {trayResult.label} · {trayResult.free ? "Livre" : "DT "+trayResult.res.difficulty}
                                    {trayResult.rerolled ? (trayResult.sheetId ? " · 1 Vontade" : " · Rerrolado") : ""}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {!trayResult.free && <div className="edition-verdict">
                              <span><b>{trayResult.res.successes}</b> sucessos</span>
                              <span>Besta · {trayResult.res.outcome === "messy_critical" ? "Crítico bestial" : trayResult.res.outcome === "bestial_failure" ? "Falha bestial" : "Calma"}</span>
                              <span>Margem <b>{trayResult.res.successes>=trayResult.res.difficulty?"+":""}{trayResult.res.successes - trayResult.res.difficulty}</b></span>
                            </div>}

                            <div key={rollAnimKey} className="noir-dice">
                              {pairedDice(trayResult.res.normalDice,trayResult.res.hungerDice).map((group,i)=>
                                <span key={i} data-pair={group.length===2?(group[0].hunger?"blood":"brass"):undefined}>
                                  {group.map(({face,index,hunger})=>
                                    <button type="button" key={String(hunger)+index} data-blood={hunger}
                                      style={{transform:"rotate("+((index*7+face)%20-9)+"deg)"}}
                                      aria-label={(hunger?"Fome ":"Normal ")+(index+1)+" · "+face}
                                      disabled={hunger||!willpowerMode}
                                      aria-pressed={!hunger&&selectedNormalIndices.includes(index)}
                                      onClick={()=>toggleSelectNormalDie(index)}>
                                      <b>{face}</b><i aria-hidden>3<br/>8<br/>5<br/>2<br/>9</i>{hunger&&willpowerMode&&<small>🔒</small>}
                                    </button>)}
                                </span>)}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                              {!willpowerMode ? (
                                <button
                                  type="button"
                                  disabled={
                                    rolling || trayResult.mode !== "Padrão" ||
                                    trayResult.res.normalDice.length === 0 ||
                                    trayResult.rerolled || trayResult.confirmed || (!!trayResult.sheetId && willpowerAvailable <= 0)
                                  }
                                  onClick={() => {
                                    setWillpowerMode(true);
                                    setSelectedNormalIndices([]);
                                  }}
                                  title={
                                    !trayResult.sheetId
                                      ? "Rerrolar até três dados normais"
                                      : willpowerAvailable <= 0
                                        ? "Sem Força de Vontade disponível"
                                        : "Selecionar até 3 dados normais para re-rolar"
                                  }
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-950/40 px-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-900/50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  {trayResult.sheetId ? "Gastar 1 Vontade (até 3 dados)" : "Rerrolar normais (até 3)"}
                                </button>
                              ) : (
                                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs text-amber-200">
                                    Selecione até 3 dados normais ({selectedNormalIndices.length}/3)
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setWillpowerMode(false);
                                        setSelectedNormalIndices([]);
                                      }}
                                      className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-secondary)]"
                                    >
                                      Cancelar
                                    </button>
                                    <button
                                      type="button"
                                      disabled={rolling || selectedNormalIndices.length === 0}
                                      onClick={() => void handleConfirmWillpowerReroll()}
                                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-amber-500 px-3 text-xs font-bold text-black hover:bg-amber-400 disabled:opacity-50"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                      {trayResult.sheetId ? "Confirmar (+1 superficial)" : "Confirmar rerrolagem"}
                                    </button>
                                  </div>
                                </div>
                              )}

                              {!trayResult.free && (trayResult.res.outcome === "messy_critical" ||
                                trayResult.res.outcome === "bestial_failure") && (
                                <div className="space-y-1.5">
                                  <p className="text-xs text-red-200">A Besta exige seu tributo.</p>
                                  {!local && trayResult.sheetId && (
                                    <div className="blood-chips">
                                      {(["hunger", "stains"] as const).map((v) => (
                                        <button
                                          type="button"
                                          key={v}
                                          disabled={trayResult.confirmed}
                                          aria-pressed={tribute === v}
                                          onClick={() => {
                                            setTribute(tribute === v ? undefined : v);
                                            setCompulsionModal(null);
                                          }}
                                        >
                                          {v === "hunger" ? "+1 Fome" : "+1 Mancha"}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                  <button
                                    type="button"
                                    disabled={trayResult.confirmed || !!compulsionModal}
                                    onClick={async()=>{
                                      try{
                                        if(sheetId&&!local)await updateCharacter(campaign.id,sheetId,{systemDataPatch:{compulsion:"Clã"}});
                                        handleDrawCompulsion();
                                      }catch(error){pushToast({title:"Compulsão não aplicada",description:formatFirebaseError(error),variant:"error"})}
                                    }}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-600/60 bg-red-950/60 px-3 text-xs font-semibold text-red-200 hover:bg-red-900/70"
                                  >
                                    <ShieldAlert className="h-3.5 w-3.5" />
                                    {sheetId&&!local?"Ativar compulsão do clã":"Sortear compulsão"}
                                  </button>
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={rolling || willpowerMode || trayResult.confirmed}
                              className="btn-accent w-full rounded-lg p-3"
                              onClick={() => void confirmBloodRoll()}
                            >
                              {trayResult.confirmed ? "Destino confirmado" : local ? "Concluir localmente" : "Confirmar destino · "+source?.destination}
                            </button>

                            {compulsionModal ? (
                              <div className="rounded-xl border border-red-700/60 bg-red-950/50 p-3 text-xs text-red-100">
                                <p className="font-bold">{compulsionModal.title}</p>
                                <p className="mt-1 text-red-200/90">{compulsionModal.desc}</p>
                              </div>
                            ) : null}
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-3 py-2 text-center">
                            <div key={rollAnimKey}>
                              <DiceFace value={trayResult.die} kind="v5-hunger" animate />
                            </div>
                            <p
                              className={cn(
                                "text-sm font-bold",
                                trayResult.passed ? "text-emerald-300" : "text-red-300"
                              )}
                            >
                              {trayResult.summary}
                            </p>
                            {!local && !trayResult.passed && sheetId ? (
                              <button
                                type="button"
                                disabled={rolling || trayResult.hungerApplied}
                                onClick={() => void handleApplyRouseHunger()}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-600/70 bg-red-700 px-4 text-xs font-bold text-white transition hover:bg-red-600 disabled:opacity-60"
                              >
                                <Flame className="h-4 w-4" />
                                {trayResult.hungerApplied
                                  ? "Fome aplicada (+1)"
                                  : `Aplicar +1 Fome em ${characterName ?? "Ficha"}`}
                              </button>
                            ) : null}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="v5-tray-body flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden p-3 sm:p-4">
                      <div className="v5-mode-bar">
                        <div className="v5-segmented" role="group" aria-label="Tipo de teste V5">
                          {["Padrão", "Despertar o Sangue", "Frenesi", "Remorso"].map((m) => (
                            <button
                              type="button"
                              key={m}
                              className="v5-segmented__btn"
                              aria-pressed={v5Mode === m}
                              onClick={() => setV5Mode(m)}
                            >
                              {m === "Despertar o Sangue" ? "Rouse 1d10" : m}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rollRequest?.detail.v5Example && <p className="night-example">{rollRequest.detail.v5Example}</p>}
                      {v5Mode !== "Padrão" ? (
                        <div className="v5-special-mode">
                          <div className="v5-special-mode__card">
                            <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                              {v5Mode}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">
                              {v5Mode === "Despertar o Sangue"
                                ? "Rola 1d10 de Sangue. Resultados de 1 a 5 aumentam a Fome em +1."
                                : v5Mode === "Frenesi"
                                  ? `Teste de resistência usando ${resistancePool}d10 normais (Força de Vontade + 1/3 da Humanidade).`
                                  : `Teste de Remorso usando ${resistancePool}d10 normais ao fim da sessão.`}
                            </p>

                            {v5Mode === "Remorso" && !currentSheet && <V5TrayStepper label="Dados de Remorso" tone="pool" min={1} max={10} value={remorseDice} onChange={setRemorseDice}/>}
                            {v5Mode === "Frenesi" && (
                              <div className="max-w-[180px]">
                                <V5TrayStepper
                                  label="Dificuldade"
                                  tone="diff"
                                  value={v5Diff}
                                  min={1}
                                  max={15}
                                  onChange={setV5Diff}
                                />
                              </div>
                            )}

                            {v5Mode === "Remorso" && currentSheet && !currentSheet.stains && !currentSheet?.humanityImpaired && (
                              <p className="rounded-lg border border-red-900/50 bg-red-950/30 px-3 py-2 text-xs text-red-200">
                                O teste exige uma ficha com Manchas.
                              </p>
                            )}

                            <button
                              type="button"
                              className="v5-cta-primary w-full sm:w-auto"
                              disabled={
                                rolling ||
                                (v5Mode === "Remorso" && !!currentSheet && !currentSheet.stains && !currentSheet.humanityImpaired) ||
                                (v5Mode === "Frenesi" && !currentSheet)
                              }
                              onClick={() => (v5Mode === "Despertar o Sangue" ? void handleRouseCheck() : void executeV5Roll())}
                            >
                              <Droplet className="h-4 w-4 shrink-0" />
                              <span>
                                {v5Mode === "Despertar o Sangue"
                                  ? "Testar o sangue · 1d10"
                                  : `${v5Mode} · ${resistancePool}d10 normais`}
                              </span>
                            </button>
                          </div>
                        </div>
                      ) : options ? (
                        <><div className="noir-traits">
                          <select aria-label="Atributo" value={attributeKey} onChange={e=>chooseTraits(e.target.value,skillKey)}><option value="">Atributo</option>{options.attrs.map(a=><option key={a.key} value={a.key}>{a.label} · {a.value}</option>)}</select>
                          <select aria-label="Perícia" value={skillKey} onChange={e=>chooseTraits(attributeKey,e.target.value)}><option value="">Perícia</option>{options.skills.map(a=><option key={a.key} value={a.key}>{a.label} · {a.value}</option>)}</select>
                        </div><div className="night-pool" aria-hidden="true">
                          {Array.from({length:effectiveV5Pool},(_,i)=><i key={i} data-hunger={!ignore&&i<v5Hunger || undefined}/>)}
                        </div><V5PoolSelector
                          attrs={options.attrs}
                          skills={options.skills}
                          attributeKey={attributeKey}
                          skillKey={skillKey}
                          skillCategory={v5SkillCat}
                          onSkillCategory={setV5SkillCat}
                          onSelect={chooseTraits}
                        /></>
                      ) : (
                        <div className="v5-table-tools">
                          {source?.pools && (["physical","social","mental"] as const).map((key,i)=>{
                            const n=source.pools![key];
                            const label=["Física","Social","Mental"][i];
                            return <button key={key} type="button" disabled={!n} onClick={()=>{setV5Label(label);setV5Pool(n)}}>{label} · {n}</button>;
                          })}
                          <button type="button" disabled={rolling} onClick={()=>void rollTableDie(10)}>1d10</button>
                          <button type="button" disabled={rolling} onClick={()=>void rollTableDie(100)}>1d100</button>
                          <output>{tableDie}</output>
                          <div className="night-pool" aria-hidden="true">
                            {Array.from({length:effectiveV5Pool},(_,i)=><i key={i} data-hunger={!ignore&&i<v5Hunger || undefined}/>)}
                          </div>
                        </div>
                      )}
                    </div>

                    {v5Mode === "Padrão" && (
                      <footer className="v5-tray-footer shrink-0">
                        {attributeKey&&skillKey&&<output className="nb-combo">{v5Label} · {effectiveV5Pool}d10</output>}
                        <div className="v5-label-and-mods">
                          <input
                            type="text"
                            value={v5Label}
                            onChange={(e) => setV5Label(e.target.value)}
                            placeholder="Nome do teste (ex.: Destreza + Furtividade)"
                            aria-label="Nome do teste"
                            className="v5-formula-input"
                          />
                          <div className="v5-mod-pills" role="group" aria-label="Modificadores da parada">
                            {sheetId && <button
                              type="button"
                              className="v5-mod-pill"
                              disabled={local || !sheetId} aria-pressed={!local && v5BloodSurge}
                              onClick={() => setV5BloodSurge((v) => !v)}
                            >
                              Surto (+{bloodSurgeBonus}d)
                            </button>}
                            {sheetId && <button
                              type="button"
                              className="v5-mod-pill"
                              aria-pressed={planWillpower}
                              disabled={willpowerAvailable <= 0 || !sheetId}
                              onClick={() => setPlanWillpower((v) => !v)}
                            >
                              Força de Vontade
                            </button>}
                            <button
                              type="button"
                              className="v5-mod-pill"
                              aria-pressed={specialty}
                              onClick={() => setSpecialty((v) => !v)}
                            >
                              Especialidade (+1d)
                            </button>
                          </div>
                        </div>

                        <div className="nb-mods">
                          <button type="button" aria-pressed={ignore} onClick={()=>ignoreHunger(!ignore)}>Ignorar Fome</button>
                          {resonanceData?.bonus?.startsWith("+1")&&<button type="button" aria-pressed={sticker} onClick={()=>pin(!sticker)}>Ressonância +1</button>}
                        </div>
                        <div className="v5-steppers-grid">
                          <V5TrayStepper
                            label={sheetId ? "Parada" : "Normais"}
                            tone="pool"
                            min={sheetId || !v5Hunger ? 1 : 0}
                            max={25}
                            disabled={v5NeedsAttribute}
                            value={sheetId ? v5Pool : Math.max(0,v5Pool-v5Hunger)}
                            emptyDisplay={v5NeedsAttribute ? "—" : undefined}
                            onChange={n=>setV5Pool(sheetId ? n : n+v5Hunger)}
                          />
                          <V5TrayStepper
                            label="Fome"
                            tone="hunger"
                            min={!sheetId && v5Pool===v5Hunger ? 1 : 0}
                            max={5}
                            value={v5Hunger}
                            onChange={n=>{
                              if (!sheetId) setV5Pool(Math.max(1,Math.max(0,v5Pool-v5Hunger)+n));
                              setV5Hunger(n);
                            }}
                          />
                          <V5TrayStepper
                            label="DT"
                            tone="diff"
                            min={0}
                            emptyDisplay={v5Diff===0 ? "Livre" : undefined}
                            max={12}
                            value={v5Diff}
                            onChange={setV5Diff}
                          />
                        </div>

                        <div className="v5-cta-row">
                          <button
                            type="button"
                            disabled={rolling || v5NeedsAttribute}
                            onClick={() => void executeV5Roll()}
                            className="v5-cta-primary"
                          >
                            <Dices className="h-4 w-4 shrink-0" />
                            <span>
                              {v5NeedsAttribute
                                ? "Selecione o atributo do teste"
                                : `Rolar ${Math.max(0, effectiveV5Pool - (ignore?0:v5Hunger))} normais + ${Math.min(effectiveV5Pool, ignore?0:v5Hunger)} de Fome`}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={rolling}
                            onClick={handleRouseCheck}
                            className="v5-cta-secondary"
                          >
                            <Droplet className="h-4 w-4 shrink-0" />
                            <span>Rouse 1d10</span>
                          </button>
                        </div>
                      </footer>
                    )}
                  </>
                )}
              </div>
            ) : system === "vtm_v20" ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={v20Label}
                  onChange={(e) => setV20Label(e.target.value)}
                  placeholder="Nome do teste (ex.: Destreza + Furtividade)"
                  className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
                <div className="grid gap-2">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-2 text-center">
                    <label className="text-[10px] text-[var(--text-muted)] uppercase">
                      Parada (d10)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={v20Pool}
                      onChange={(e) => setV20Pool(Math.max(1, Number(e.target.value) || 1))}
                      className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-[var(--text-primary)]"
                    />
                  </div>
                </div>
                <ChoiceChips label="Dificuldade base" value={v20Diff}
                  choices={[4, 5, 6, 7, 8, 9, ...([4, 5, 6, 7, 8, 9].includes(v20Diff) ? [] : [v20Diff])]
                    .map(value => ({ value, label: value }))}
                  onChange={setV20Diff}
                />
                <button type="button" className="btn-ghost-glass min-h-11 px-2 text-xs"
                  aria-pressed={v20Willpower}
                  disabled={(!v20HasWillpower && !v20Willpower) || rolling || rollRequest?.detail.v20RollType === "v20_frenzy"}
                  onClick={() => setV20Willpower(value => !value)}
                >Gastar 1 FdV (+1 sucesso automático)</button>
                <label className="flex min-h-[36px] items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={v20Specialty}
                    onChange={(e) => setV20Specialty(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  Especialização ativa (10 conta 2 sucessos)
                </label>
                {v20NeedsAttribute ? (
                  <p className="text-xs text-[var(--text-secondary)]">Selecione o atributo do teste.</p>
                ) : v20UntrainedKnowledge ? (
                  <p className="text-xs text-amber-300">Este Conhecimento exige pelo menos 1 ponto. Para uma exceção autorizada pelo Narrador, limpe a Habilidade e prepare a parada manualmente.</p>
                ) : v20UntrainedSkill ? (
                  <p className="text-xs text-amber-300">Perícia sem pontos. A dificuldade aumenta em 1.</p>
                ) : null}
                <button
                  type="button"
                  disabled={rolling || (v20Willpower && !v20HasWillpower) || v20NeedsAttribute || v20UntrainedKnowledge || v20Pool < 1}
                  onClick={handleRollV20}
                  className="btn-accent min-h-[44px] w-full rounded-xl text-xs font-bold"
                >
                  Rolar {v20Pool}d10 (Dif {v20EffectiveDifficulty})
                </button>
              </div>
            ) : system === "ordem_paranormal" ? (
              <div className="space-y-2">
                {/* Linha 1: 5 Atributos + Livre + Contador inline de d20 */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="grid flex-1 grid-cols-6 gap-1">
                    {([
                      { key: "agi", short: "AGI" },
                      { key: "for", short: "FOR" },
                      { key: "int", short: "INT" },
                      { key: "pre", short: "PRE" },
                      { key: "vig", short: "VIG" },
                    ] as const).map((attr) => {
                      const sheetAttrs = (currentSheet?.systemData as { attributes?: Record<string, number> } | undefined)?.attributes;
                      const val = typeof sheetAttrs?.[attr.key] === "number" ? sheetAttrs[attr.key] : undefined;
                      const active = attributeKey === attr.key;
                      return (
                        <button
                          key={attr.key}
                          type="button"
                          onClick={() => {
                            setAttributeKey(attr.key);
                            if (typeof val === "number") setOrdemAttr(val);
                            if (!skillKey) setOrdemLabel(attr.short);
                          }}
                          className={cn(
                            "flex h-9 flex-col items-center justify-center rounded-lg border px-1 text-center transition",
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[#ece7de]"
                              : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--accent)]/60"
                          )}
                        >
                          <span className="text-[8px] font-bold tracking-wider opacity-80">{attr.short}</span>
                          <span className="font-mono-num text-[11px] font-bold leading-none">{val ?? "—"}</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setAttributeKey("");
                        setSkillKey("");
                      }}
                      className={cn(
                        "flex h-9 items-center justify-center rounded-lg border px-1 text-[10px] font-semibold",
                        !attributeKey
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[#ece7de]"
                          : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                      )}
                    >
                      Livre
                    </button>
                  </div>

                  {/* Stepper inline compacto */}
                  <div className="flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-1.5">
                    <button
                      type="button"
                      aria-label="Menos 1 dado"
                      onClick={() => setOrdemAttr((v) => Math.max(0, v - 1))}
                      className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-[var(--text-secondary)] hover:bg-white/5"
                    >
                      −
                    </button>
                    <span className="font-mono-num min-w-[44px] text-center text-xs font-bold text-[#e6dfd3]">
                      {ordemAttr <= 0 ? "2d20↓" : `${ordemAttr}d20`}
                    </span>
                    <button
                      type="button"
                      aria-label="Mais 1 dado"
                      onClick={() => setOrdemAttr((v) => Math.min(8, v + 1))}
                      className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-[var(--text-secondary)] hover:bg-white/5"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Linha 2: Perícia / Rótulo compacto + Pílulas de perícias treinadas */}
                <div className="space-y-1">
                  <input
                    type="text"
                    value={ordemLabel}
                    onChange={(e) => setOrdemLabel(e.target.value)}
                    placeholder="Perícia ou teste (ex.: Investigação, Pontaria)..."
                    className="h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  {options?.skills && options.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {options.skills
                        .filter((sk) => {
                          const q = ordemLabel.trim().toLowerCase();
                          if (q && sk.label.toLowerCase().includes(q)) return true;
                          return (sk.value ?? 0) > 0;
                        })
                        .slice(0, 8)
                        .map((sk) => (
                          <button
                            key={sk.key}
                            type="button"
                            onClick={() => {
                              const attr = ORDEM_SKILL_ATTRIBUTE[sk.key] ?? "int";
                              chooseTraits(attr, sk.key);
                              setOrdemLabel(sk.label);
                              setOrdemBonus(sk.value ?? 0);
                            }}
                            className={cn(
                              "rounded border px-2 py-0.5 text-[10px] font-medium transition",
                              skillKey === sk.key
                                ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[#ece7de]"
                                : "border-[var(--border)] bg-[var(--bg-base)]/70 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            )}
                          >
                            {sk.label} {sk.value ? `+${sk.value}` : ""}
                          </button>
                        ))}
                    </div>
                  ) : null}
                </div>

                {/* Linha 3: Modificador de Dados & Treinamento/Bônus lado a lado */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="space-y-1">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Modificador
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { value: -1, label: "−1d20" },
                        { value: 0, label: "Normal" },
                        { value: 1, label: "+1d20" },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setOrdemExtraDice(opt.value)}
                          className={cn(
                            "h-8 rounded-lg border text-[11px] font-semibold transition",
                            ordemExtraDice === opt.value
                              ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[#ece7de]"
                              : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Treino & Extra
                      </span>
                      <span className="font-mono-num text-[10px] font-bold text-[#d4af37]">
                        {ordemExtraBonus >= 0 ? `+${ordemExtraBonus}` : ordemExtraBonus} extra
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="grid flex-1 grid-cols-4 gap-1">
                        {[0, 5, 10, 15].map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setOrdemBonus(value)}
                            className={cn(
                              "font-mono-num h-8 rounded-lg border text-[11px] font-semibold transition",
                              ordemBonus === value
                                ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[#ece7de]"
                                : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                            )}
                          >
                            +{value}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setOrdemExtraBonus((b) => b - 1)}
                        className="h-8 w-7 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] text-xs font-bold text-[var(--text-secondary)]"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrdemExtraBonus((b) => b + 1)}
                        className="h-8 w-7 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] text-xs font-bold text-[var(--text-secondary)]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Linha 4: Ação Principal + Gastar PE inline + Toggle Ataque/Crítico */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={rolling}
                    onClick={() => {
                      const totalBonus = ordemBonus + ordemExtraBonus;
                      const critTag =
                        ordemAttackMode && (ordemThreatRange < 20 || ordemCritMult > 2)
                          ? ` (${ordemThreatRange}/×${ordemCritMult})`
                          : "";
                      void executeOrdemRoll(
                        ordemAttr,
                        totalBonus,
                        `${ordemLabel || "Teste"}${critTag}`,
                        rollerName,
                        ordemExtraDice,
                        ordemAttackMode ? ordemThreatRange : 20
                      );
                    }}
                    className="btn-accent ordem-tactical-btn min-h-9 flex-1 px-3 text-xs font-bold"
                  >
                    Rolar {Math.max(1, (ordemAttr <= 0 ? 2 : ordemAttr) + ordemExtraDice) + (ordemAttr <= 0 ? "d20↓" : "d20")} {ordemBonus + ordemExtraBonus >= 0 ? `+ ${ordemBonus + ordemExtraBonus}` : `− ${Math.abs(ordemBonus + ordemExtraBonus)}`}
                  </button>

                  {currentSheet && (
                    <button
                      type="button"
                      className="btn-ghost-glass inline-flex h-9 items-center gap-1 px-2.5 text-xs"
                      disabled={ordemPeSpent || rolling}
                      onClick={async () => {
                        if (payingRequest.current) return;
                        payingRequest.current = true;
                        const request = appliedRequest.current;
                        const cost = ordemPeCost || 1;
                        setOrdemPeSpent(true);
                        try {
                          await adjustOrdemResource(campaign.id, currentSheet.id, "pe", -cost, true);
                          pushToast({ title: "PE descontados da ficha", variant: "success" });
                        } catch (err) {
                          if (appliedRequest.current === request) setOrdemPeSpent(false);
                          pushToast({ title: "Erro ao gastar PE", description: formatFirebaseError(err), variant: "error" });
                        } finally {
                          payingRequest.current = false;
                        }
                      }}
                    >
                      {ordemElement && ordemElement !== "Nenhum" ? <OrdemElementSymbol element={ordemElement} size="sm" className="h-3.5 w-3.5" /> : null}
                      {ordemPeSpent ? "PE gasto" : `-${ordemPeCost || 1} PE`}
                    </button>
                  )}

                  <button
                    type="button"
                    aria-pressed={ordemAttackMode}
                    onClick={() => setOrdemAttackMode((v) => !v)}
                    className={cn(
                      "inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition",
                      ordemAttackMode
                        ? "border-rose-500/60 bg-rose-950/45 text-rose-200"
                        : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Swords className="h-3.5 w-3.5" />
                    Ataque
                  </button>
                </div>

                {ordemAttackMode ? (
                  <div className="grid grid-cols-2 gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-base)]/60 p-2">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-[var(--text-muted)]">Margem</span>
                      {[20, 19, 18, 17].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setOrdemThreatRange(v)}
                          className={cn(
                            "font-mono-num h-7 flex-1 rounded border text-[10px] font-bold",
                            ordemThreatRange === v
                              ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[#ece7de]"
                              : "border-[var(--border)] text-[var(--text-muted)]"
                          )}
                        >
                          {v}+
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-[var(--text-muted)]">Crítico</span>
                      {[2, 3, 4].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setOrdemCritMult(v)}
                          className={cn(
                            "font-mono-num h-7 flex-1 rounded border text-[10px] font-bold",
                            ordemCritMult === v
                              ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[#ece7de]"
                              : "border-[var(--border)] text-[var(--text-muted)]"
                          )}
                        >
                          ×{v}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Linha 5: Dados Livres Compactos */}
                <div className="grid grid-cols-6 gap-1 pt-0.5">
                  {[4, 6, 8, 10, 12, 100].map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={rolling}
                      onClick={() => handleRollGeneric(1, s, 0, `Dano / Rolagem 1d${s}`)}
                      className="font-mono-num h-8 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)]"
                    >
                      1d{s}
                    </button>
                  ))}
                </div>
              </div>
            ) : system === "assimilacao" ? (
              <div className="assim-tray-shell flex min-h-0 flex-1 flex-col overflow-hidden">
                {trayResult?.kind === "assimilacao" ? (
                  <>
                    <div className="assim-tray-body ar-results chronicle-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            {pendingRoll ? "Rolagem pendente" : "Resultado da rolagem"}
                          </p>
                          <p className="break-words text-sm font-semibold text-[var(--text-primary)]">
                            {trayResult.label}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => newRoll(activeMode)}
                          disabled={rolling}
                          aria-label="Nova rolagem"
                          title="Nova rolagem"
                          className="assim-new-roll-btn"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Nova rolagem
                        </button>
                      </div>

                      <div className="ar-stack">
                          {(() => {
                            const { sucesso: sumS, adaptacao: sumA, pressao: sumP, damage, adapted } = selectionTotals(trayResult, assimKeptIndices);
                            const rolledPressure = trayResult.res.totalPressao;
                            const projected = trayResult.testOutcome?.projectedPressures ?? (sheet && !trayResult.confirmed && trayResult.isAssimilationTest
                              ? resolveAssimilationTestOutcome(sheet.data, { sucesso:sumS, adaptacao:sumA, pressao:sumP }).projectedPressures : undefined);
                            const saved = trayResult.logId && combinedLogs.find((entry) =>
                              entry.id === trayResult.logId && Boolean(entry.isSecret) === trayResult.secret,
                            );
                            return (
                              <>
                                <div className="ar-keep" aria-live="polite">
                                  <span>{trayResult.secret && "Secreta · "}{trayResult.confirmed ? "Seleção confirmada" : trayResult.keepAll ? "Todos os dados mantidos" : "Escolha os dados para manter"}</span>
                                  <strong>{assimKeptIndices.length} / {trayResult.res.keepCount}</strong>
                                </div>
                                <div key={rollAnimKey} className="assim-result-dice">
                                  {trayResult.res.dice.map((die, idx) => (
                                    <RolledDie key={idx} die={die} index={idx}
                                      kept={assimKeptIndices.includes(idx)}
                                      disabled={rolling || trayResult.confirmed || trayResult.keepAll}
                                      toggle={() => setAssimKeptIndices(prev =>
                                        prev.includes(idx) ? prev.filter(i=>i!==idx)
                                        : prev.length < trayResult.res.keepCount ? [...prev,idx] : [...prev.slice(1),idx]
                                      )}
                                    />
                                  ))}
                                </div>
                                <div className="ar-totals" data-critical={trayResult.critical || undefined} aria-live="polite">
                                  <span className="assim-result-count" data-kind="sucesso">
                                    <AssimilationGlyph kind="sucesso" /> <b>{sumS}</b> <span>Sucesso{sumS === 1 ? "" : "s"}</span>
                                  </span>
                                  <span className="assim-result-count" data-kind="adaptacao">
                                    <AssimilationGlyph kind="adaptacao" /> <b>{sumA}</b> <span>Adaptaç{sumA === 1 ? "ão" : "ões"}</span>
                                  </span>
                                  <span className="assim-result-count" data-kind="pressao" title="1 menor · 2 relevante · 3 séria · 4 grave · 5 gravíssima · 6 devastadora">
                                    <AssimilationGlyph kind="pressao" /> <b>{sumP}</b> <span>Press{sumP === 1 ? "ão" : "ões"}</span>
                                  </span>
                                </div>
                                {trayResult.damage && <strong className="ar-total" aria-live="polite">{damage} de dano</strong>}
                                {!!trayResult.penalty && <div className="text-center text-xs">
                                  <p>Saúde · {adapted ? "Penalidade anulada com " + adapted + " de Adaptação"
                                    : trayResult.perseverance ? "Penalidade ignorada"
                                    : trayResult.critical ? "São necessárias 2 Adaptações para ter sucesso" : "−" + trayResult.penalty + " em Sucessos"}</p>
                                  {!trayResult.confirmed && !trayResult.perseverance && <button className="assim-cta-secondary mt-2"
                                    disabled={rolling || (!adapted && sumA < (trayResult.critical ? 2 : 1))}
                                    aria-pressed={!!adapted} onClick={()=>setTrayResult({...trayResult,adaptHealth:!adapted})}>
                                    {adapted ? "Desfazer adaptação" : "Anular com " + (trayResult.critical ? "2 Adaptações" : "1 Adaptação")}
                                  </button>}
                                </div>}
                                {trayResult.origin && <p className="text-center text-xs">Origem · {trayResult.origin === "ocupacao" ? "Ocupação" : "Evento marcante"} · +1 mantido</p>}
                                {trayResult.isAssimilationTest && (
                                  <div className="space-y-2 rounded-xl border border-cyan-500/40 bg-cyan-950/25 p-3 text-xs">
                                    {projected !== undefined && <p className="ar-pressure" data-risk={projected >= 10}>
                                      Pressões {projected}/10 {projected >= 10 && "· Perda definitiva"}
                                    </p>}
                                    {sheet && rolledPressure > 0 && !trayResult.confirmed && (() => {
                                      const purpose = sheet.data.purposes.find((p) => p.state === "ativo");
                                      const hasActivePurpose = !!purpose;
                                      return (
                                        <button
                                          type="button"
                                          className={cn(
                                            "ar-clarity w-full px-2.5 py-1.5 text-left text-xs font-semibold",
                                            trayResult.clarity && "border-cyan-400/70 bg-cyan-500/20 text-cyan-100"
                                          )}
                                          disabled={rolling || !!trayResult.testOutcome || (!trayResult.clarity && !hasActivePurpose)}
                                          aria-pressed={!!trayResult.clarity}
                                          onClick={() => setTrayResult({ ...trayResult, clarity: !trayResult.clarity })}
                                        >
                                          {trayResult.clarity
                                            ? "✓ Clareza de Propósito Aplicada (Corujas Anuladas)"
                                            : hasActivePurpose
                                              ? "Clareza · Anular Corujas com “" + purpose?.text + "”"
                                              : "Sem Propósito ativo disponível para Clareza"}
                                        </button>
                                      );
                                    })()}
                                    <p className="font-semibold text-cyan-200">
                                      {!sheet ? "Símbolos do teste" : trayResult.confirmed
                                        ? "Resultado do teste"
                                        : "Ao confirmar, este Teste de Assimilação gera:"}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                                      <span className="rounded-md border border-lime-500/40 bg-lime-950/40 px-2 py-0.5 text-lime-300">
                                        +{sumS} Evolutiva ♥
                                      </span>
                                      <span className="rounded-md border border-cyan-500/40 bg-cyan-950/40 px-2 py-0.5 text-cyan-300">
                                        +{sumA} Adaptativa ♦
                                      </span>
                                      <span className="rounded-md border border-rose-500/40 bg-rose-950/40 px-2 py-0.5 text-rose-300">
                                        +{sumP} Inoportuna ♠
                                      </span>
                                    </div>
                                    {trayResult.confirmed && sheet && !sheet.data.lostToAssimilation && !trayResult.testOutcome?.lostToAssimilation &&
                                      <AssimRollHand campaign={campaign.id} character={sheet.id} data={sheet.data} gm={isStoryteller}/>}
                                    {trayResult.confirmed && sheet && currentRoute?.characterId === sheet.id && !sheet.data.lostToAssimilation && !trayResult.testOutcome?.lostToAssimilation &&
                                      <button className="assim-cta-secondary" onClick={()=>{
                                        window.dispatchEvent(new CustomEvent("assim:archive", {detail:{campaign:campaign.id, character:sheet.id}}));
                                        closeTray();
                                      }}>Abrir cartas na ficha</button>}
                                    {trayResult.testOutcome?.lostToAssimilation ? (
                                      <p className="rounded-lg border border-rose-500/60 bg-rose-950/60 px-2.5 py-1.5 font-bold text-rose-200">
                                        ⚠ Perda Definitiva! Pressões acumuladas atingiram {trayResult.testOutcome.projectedPressures}/10 — o personagem foi perdido para a Assimilação.
                                      </p>
                                    ) : null}
                                  </div>
                                )}
                                {saved && !trayResult.keepAll && sumA > 0 && (
                                  <AssimilationAdaptationSpend key={saved.id} campaignId={campaign.id} rollId={saved.id}
                                    secret={saved.isSecret} total={sumA} spent={saved.adaptationsSpent ?? 0} />
                                )}
                                {!trayResult.keepAll && (sumA > 0 || sumP > 0) && (
                                  <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/80 p-2.5 text-[11px]">
                                    {sumA > 0 && (
                                      <p className="text-sky-200">
                                        <strong className="text-sky-300">Cervo ({sumA} Adaptaç{sumA === 1 ? "ão" : "ões"}):</strong>{" "}
                                        Ajudar aliado · Reduzir desgaste · Melhorar posição na cena.
                                      </p>
                                    )}
                                    {sumP > 0 && (
                                      <p className="text-rose-200">
                                        <strong className="text-rose-300">Coruja ({sumP} Press{sumP === 1 ? "ão" : "ões"}):</strong>{" "}
                                        Consequência {["", "menor", "relevante", "séria", "grave", "gravíssima", "devastadora"][Math.min(sumP,6)]} · consulte o Assimilador.
                                      </p>
                                    )}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                      </div>

                      {isStoryteller && <AssimilationEventDeck />}
                    </div>
                    {pendingRoll && <footer className="ar-commit">
                      {pending.unavailable && <p role="alert">Sem armazenamento. Mantenha a bandeja aberta.</p>}
                      {cost && (cost.determination > 0 || cost.assimilation > 0) && <p role="status">
                        Ao confirmar · {[cost.determination && cost.determination + " de Determinação",
                        cost.assimilation && cost.assimilation + " de Assimilação"].filter(Boolean).join(" · ")}
                      </p>}
                      <div className="ar-buttons">
                        {trayResult.sheetId && !trayResult.keepAll && trayResult.res.keepCount < Math.min(
                          2 + Number(!!trayResult.byInstinct) + Number(!!trayResult.origin), trayResult.res.dice.length
                        ) && (
                          <button type="button" className="assim-cta-secondary"
                            disabled={rolling || !sheet || (cost?.determination ?? 0) >= sheet.data.determinationPoints}
                            onClick={() => void handleAssimSelection(true)}>
                            +1 Manter (Empenho)
                          </button>
                        )}
                        <button type="button" disabled={rolling || !assimKeptIndices.length}
                          onClick={() => void handleAssimSelection()} className="assim-cta-primary">
                          Confirmar Seleção
                        </button>
                      </div>
                    </footer>}
                  </>
                ) : (
                  <div className="assim-tray-body chronicle-scroll min-h-0 overflow-y-auto overscroll-contain">
                    <AssimRollForm key={rollRequest?.seq} mode={mode} data={sheet?.data} request={rollRequest?.detail}
                      submit={setup => presentAssimilacaoRoll({
                        ...setup, kind:"assimilacao", edition:2, id:safeUuid(), owner:sheet?.name ?? rollerName,
                        sheetId, secret:isStoryteller && secretRoll, confirmed:false,
                      })} />
                    {isStoryteller && <AssimilationEventDeck />}
                  </div>
                )}
              </div>
            ) : system === "beyonders" ? (
              <BeyondersDiceTray
                key={[campaign.id, sheetId, rollRequest?.seq].join("/")}
                campaignId={campaign.id} sheetId={sheetId} request={rollRequest?.detail}
                rollerName={rollRequest?.detail.characterName || currentSheet?.name || rollerName}
                rollerUid={member.uid} saveRoll={saveRoll} onCommitted={onClose}
              />
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={genLabel}
                  onChange={(e) => setGenLabel(e.target.value)}
                  placeholder="Nome do teste..."
                  className="min-h-[40px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
                {rollRequest?.detail.attackFormula ? <p className="font-mono-num">{rollRequest.detail.attackFormula}</p> : <>
                <ChoiceChips label="Dado" value={genSides}
                  choices={[4, 6, 8, 10, 12, 20, 100].map(value => ({ value, label: "d" + value }))}
                  onChange={setGenSides}
                />
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-2 text-center">
                    <label className="text-[10px] text-[var(--text-muted)] uppercase">Qtd</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={genCount}
                      onChange={(e) => setGenCount(Math.max(1, Number(e.target.value) || 1))}
                      className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-[var(--text-primary)]"
                    />
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-2 text-center">
                    <label className="text-[10px] text-[var(--text-muted)] uppercase">Mod</label>
                    <input
                      type="number"
                      value={genMod}
                      onChange={(e) => setGenMod(Number(e.target.value) || 0)}
                      className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-[var(--text-primary)]"
                    />
                  </div>
                </div></>}
                <button
                  type="button"
                  disabled={rolling}
                  onClick={() => handleRollGeneric()}
                  className="btn-accent min-h-[44px] w-full rounded-xl text-xs font-bold"
                >
                  Rolar {rollRequest?.detail.attackFormula || (genCount + "d" + genSides + (genMod ? " " + (genMod > 0 ? "+" : "") + genMod : ""))}
                </button>
              </div>
            )}

            {/* Visual Dice Tray Stage */}
            {system !== "beyonders" && system !== "assimilacao" && system !== "vtm_v5" && <div
              className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)] p-4 shadow-inner"
              style={{
                backgroundImage: "url('/images/dice/tray-texture.png')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="relative z-10 space-y-4">
                {!trayResult ? (
                  <div className="flex min-h-[140px] flex-col items-center justify-center gap-2 text-center">
                    <Dices className="h-8 w-8 text-[var(--text-muted)]/60" />
                    <p className="text-xs text-[var(--text-muted)]">
                      Clique em <strong>Rolar</strong> para lançar os dados na bandeja.
                    </p>
                  </div>
                ) : trayResult.kind === "v5" || trayResult.kind === "rouse" ? null : trayResult.kind === "v20" ? (
                  <div className="space-y-3">
                    {trayResult.res.outcome === "botch" && <strong role="status" className="block text-center text-rose-300">Falha Crítica (Botch)</strong>}
                    <p className="text-center text-xs font-semibold text-[var(--text-primary)]">
                      {trayResult.res.summary}
                    </p>
                    <div key={rollAnimKey} className="flex flex-wrap justify-center gap-2">
                      {trayResult.res.dice.map((val, idx) => (
                        <DiceFace
                          key={`v20-${idx}`}
                          value={val}
                          kind="v20"
                          animate
                          delayMs={idx * 40}
                        />
                      ))}
                    </div>
                  </div>
                ) : trayResult.kind === "ordem" ? (
                  (() => {
                    const keptIdx = trayResult.res.dice.indexOf(trayResult.res.chosen);
                    const isNat20 = trayResult.res.chosen === 20;
                    const isCrit = trayResult.res.outcome === "critical";
                    const isFumble = trayResult.res.outcome === "fumble";
                    const bonusVal = trayResult.res.bonus;
                    const bonusText = bonusVal >= 0 ? `+ ${bonusVal}` : `− ${Math.abs(bonusVal)}`;

                    return (
                      <div key={rollAnimKey} className={cn("space-y-3", isCrit && "ordem-crit-shake")}>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <span className="font-mono-num rounded-[2px] border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                            {trayResult.res.disadvantage ? "Menor mantido · Atrib. 0" : "Maior mantido"}
                          </span>
                          {isNat20 ? (
                            <span className="ordem-crit-stamp text-[#f3d478]">
                              <Zap className="h-3 w-3" /> 20 Natural // Crítico!
                            </span>
                          ) : isCrit ? (
                            <span className="ordem-crit-stamp text-[#f3d478]">
                              <Zap className="h-3 w-3" /> Crítico! · Margem {ordemThreatRange}+
                            </span>
                          ) : isFumble ? (
                            <span className="ordem-crit-stamp text-rose-300">
                              <AlertTriangle className="h-3 w-3" /> 1 Natural // Desastre
                            </span>
                          ) : null}
                        </div>

                        <div key={rollAnimKey} className="flex flex-wrap justify-center gap-2.5">
                          {trayResult.res.dice.map((val, idx) => {
                            const isKept = idx === keptIdx;
                            return (
                              <div
                                key={`ord-${idx}`}
                                className={cn(
                                  "flex flex-col items-center gap-1 transition-opacity",
                                  !isKept && trayResult.res.dice.length > 1 && "scale-95 opacity-55"
                                )}
                              >
                                <DiceFace
                                  value={val}
                                  kind="ordem"
                                  selected={isKept}
                                  title={isKept ? "Dado mantido" : "Dado descartado"}
                                  animate
                                  delayMs={idx * 55}
                                />
                                {isKept && trayResult.res.dice.length > 1 ? (
                                  <span className="font-mono-num rounded-[2px] border border-[var(--accent)]/60 bg-[var(--accent)]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#ece7de]">
                                    Mantido
                                  </span>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>

                        <p className="font-mono-num text-center text-sm font-bold text-[#ece7de]">
                          <span className="text-[var(--text-secondary)]">
                            {trayResult.res.chosen} {bonusText} ={" "}
                          </span>
                          <span className={cn("text-lg", isCrit ? "text-[#f3d478]" : isFumble ? "text-rose-300" : "text-cyan-200")}>
                            {trayResult.res.total}
                          </span>
                        </p>

                        {isCrit && ordemAttackMode ? (
                          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-[2px] border border-[#d4af37]/45 bg-[#d4af37]/10 px-2.5 py-2">
                            <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#f3d478]">
                              Rolar Dano Crítico (×{ordemCritMult}):
                            </span>
                            {[6, 8, 10, 12].map((sides) => (
                              <button
                                key={sides}
                                type="button"
                                disabled={rolling}
                                onClick={() =>
                                  handleRollGeneric(
                                    ordemCritMult,
                                    sides,
                                    0,
                                    `Dano Crítico (${ordemCritMult}d${sides})`
                                  )
                                }
                                className="ordem-tactical-btn font-mono-num rounded-[2px] border border-[#d4af37]/60 bg-black/40 px-2 py-1 text-[10.5px] font-bold text-[#f3d478] hover:bg-[#d4af37]/20"
                              >
                                {ordemCritMult}d{sides}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })()
                ) : trayResult.kind === "assimilacao" ? null : (
                  <div className="space-y-3">
                    <p className="text-center text-xs font-semibold text-[var(--text-primary)]">
                      {trayResult.res.summary}
                    </p>
                    <div key={rollAnimKey} className="flex flex-wrap justify-center gap-2">
                      {trayResult.res.dice.map((val, idx) => (
                        <DiceFace
                          key={`gen-${idx}`}
                          value={val}
                          kind="generic"
                          animate
                          delayMs={idx * 40}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>}
          </div>

          {/* Right Column: Live Table Feed */}
          <div
            className={cn(
              "flex min-h-0 flex-col overflow-y-auto overscroll-contain border-t border-[var(--border)] bg-[var(--bg-base)]/60 md:border-t-0 md:border-l",
              mobileTab !== "feed" && "hidden"
            )}
          >
            {campaign.system === "beyonders" ? (
              <RollFeed system="beyonders" title="Histórico da Mesa" entries={combinedLogs} limit={combinedLogs.length}
                onDelete={isStoryteller ? handleDeleteLog : undefined} />
            ) : <>
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5">
              <span className="font-display tracking-wide inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                {source?"Histórico da Noite":"Histórico da Mesa"}
              </span>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {combinedLogs.length} registros
              </span>
            </div>
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-3 sm:p-4">
              {combinedLogs.length === 0 ? (
                <p className="py-10 text-center text-xs text-[var(--text-muted)]">
                  {source ? <>Nenhuma rolagem registrada nesta sessão.<button type="button" className="v5-new-roll-btn mx-auto mt-3" onClick={()=>{setOracle(false);setMobileTab("tray")}}>Abrir bandeja</button></> : "Nenhuma rolagem registrada nesta sessão ainda."}
                </p>
              ) : (
                combinedLogs.map((entry) => {
                  const normalDice = Array.isArray(entry.details?.normalDice)
                    ? (entry.details.normalDice as number[])
                    : null;
                  const hungerDice = Array.isArray(entry.details?.hungerDice)
                    ? (entry.details.hungerDice as number[])
                    : null;
                  const v20Dice =
                    entry.rollType === "v20_pool" && Array.isArray(entry.details?.dice)
                      ? (entry.details.dice as number[])
                      : null;

                  const { adaptations } = spendableAssimilationSymbols(entry);
                  const isMessy = entry.outcome === "messy_critical";
                  const isBestial =
                    entry.outcome === "bestial_failure" || entry.outcome === "botch";

                  return (
                    <div
                      key={String(!!entry.isSecret) + entry.id}
                      data-v5-secret={system==="vtm_v5" && entry.isSecret || undefined}
                      data-field-roll={system === "assimilacao" ? entry.outcome ?? "normal" : undefined}
                      className={cn(
                        "space-y-1.5 rounded-xl border bg-[var(--bg-surface)] p-3",
                        isMessy || isBestial
                          ? "border-red-700/70 bg-red-950/20"
                          : entry.outcome === "critical"
                            ? "border-amber-500/60"
                            : "border-[var(--border)]"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                            <span>{entry.rollerName}</span>
                            <span className="font-normal text-[var(--text-muted)]">
                              · {entry.label}
                            </span>
                            {entry.isSecret ? (
                              <span className="roll-private inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                                <Lock className="h-2.5 w-2.5" /> Secreta
                              </span>
                            ) : null}
                          </p>
                          <p className="font-mono-num mt-0.5 text-xs font-medium text-[var(--text-secondary)]">
                            {(isMessy || isBestial) && (
                              <Flame className="mr-1 inline h-3.5 w-3.5 text-red-400" />
                            )}
                            {entry.summary}
                          </p>
                        </div>
                        {isStoryteller ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteLog(entry)}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-400"
                            title="Remover do log"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>

                      {adaptations > 0 && (entry.rollerUid === user?.uid ? (
                        <AssimilationAdaptationSpend campaignId={campaign.id} rollId={entry.id}
                          secret={entry.isSecret} total={adaptations} spent={entry.adaptationsSpent ?? 0} />
                      ) : (
                        <p className="text-xs text-[var(--text-secondary)]">
                          Adaptações gastas <span className="font-mono-num">{entry.adaptationsSpent ?? 0}/{adaptations}</span>
                        </p>
                      ))}
                      {source&&normalDice&&hungerDice&&!trayResult&&entry.details?.modo!=="Remorso"&&<button type="button" className="nb-repeat" onClick={()=>{
                        requestDiceRoll({label:entry.label,npcRoll:true,v5Pool:normalDice.length+hungerDice.length,v5Hunger:hungerDice.length,secret:!!entry.isSecret,v5Difficulty:Number(entry.details?.difficulty??2)});
                      }}>↻ Rolar de novo</button>}
                      {normalDice || hungerDice ? (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {(normalDice ?? []).map((d, i) => (
                            <DiceFace key={`n-${i}`} value={d} kind="v5-normal" size="sm" />
                          ))}
                          {(hungerDice ?? []).map((d, i) => (
                            <DiceFace key={`h-${i}`} value={d} kind="v5-hunger" size="sm" />
                          ))}
                        </div>
                      ) : v20Dice ? (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {v20Dice.map((d, i) => (
                            <DiceFace key={`v20-${i}`} value={d} kind="v20" size="sm" />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
            </>}
          </div>
        </div>
  </>;
  return (
    <div
      data-night-dock={!!source || undefined}
      data-folded={source&&folded||undefined}
      data-street={source?(live?"on":"off"):undefined}
      className={system === "assimilacao" ? "ar-dock fixed inset-0 z-50" : "fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm md:items-center md:p-4"}
      onKeyDown={e=>{if((system==="assimilacao" || source) && e.key==="Escape" && !document.querySelector("dialog[open]")){e.stopPropagation(); closeTray()}}}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeTray();
      }}
    >
      {pendingRoll && discardTarget && (
        <FieldDecision key={pendingRoll.id} section="Bandeja de dados" title="Descartar rolagem?"
          accept="Descartar" danger onClose={() => setDiscardTarget(undefined)}
          onAccept={() => {
            setDiscardTarget(undefined);
            if (discardTarget === "close") onClose();
            else startRoll(discardTarget);
          }}>
          {discardTarget === "close" && <p>Não foi possível guardar a rolagem neste dispositivo.</p>}
          <p>Os dados serão descartados sem gastar pontos nem registrar o resultado no histórico.</p>
        </FieldDecision>
      )}
      <section
        role="dialog"
        ref={dock}
        tabIndex={system === "assimilacao" || source ? -1 : undefined}
        aria-modal={!source && system !== "assimilacao"}
        aria-label="Rolador de Dados e Feed da Mesa"
        data-edition={system==="beyonders"?undefined:system}
        data-loom={system === "beyonders" || undefined}
        className="system-surface session-dice edition-dice flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl md:max-h-[88dvh] md:max-w-4xl md:rounded-[var(--radius-card)]"
      >
        {/* Modal Header */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Dices className="h-5 w-5 shrink-0 text-[var(--accent)]" strokeWidth={1.75} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display truncate text-base font-semibold text-[var(--text-primary)]">
                  {system==="vtm_v5"?"Tecelão do Sangue":system==="assimilacao"?"Rolador de Assimilação":"Bandeja de Dados"}
                </h2>
                {characterName ? (
                  <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]">
                    {system === "beyonders" && typeof currentSheet?.systemData?.pathway === "string" && getPathwaySymbolSrc(currentSheet.systemData.pathway) && <img className="mr-1 inline size-5" alt="" src={getPathwaySymbolSrc(currentSheet.systemData.pathway)!}/>}
                    Vinculado: {characterName}
                    {system === "vtm_v5" ? ` · Fome ${v5Hunger}` : ""}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {source&&<button type="button" className="nb-fold" aria-expanded={!folded} aria-label={folded?"Abrir bandeja":"Recolher bandeja"} onClick={()=>fold(!folded)}>{folded?"+":"−"}</button>}
            {isStoryteller && !source ? (
              <label
                className={cn(
                  "flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs transition",
                  secretRoll
                    ? system==="assimilacao" ? "border-cyan-500 bg-cyan-950 text-cyan-100" : "border-amber-500/60 bg-amber-950/40 text-amber-200"
                    : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                )}
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Secreta</span>
                <input
                  type="checkbox"
                  disabled={!!assimilation}
                  checked={assimilation?.secret ?? secretRoll}
                  onChange={(e) => setSecretRoll(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent)]"
                />
              </label>
            ) : null}
            <button
              type="button"
              onClick={closeTray}
              disabled={!!assimilation && rolling}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:bg-[var(--bg-base)] hover:text-[var(--text-primary)]"
              aria-label="Fechar rolador de dados"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {source && <div className="v5-origin">
          <fieldset disabled={rolling || !!trayResult}>{source.picker}</fieldset>
          <div role="group" aria-label="Destino da rolagem">
            {(["Pública","Secreta","Local"] as const).map(destination =>
              (destination !== "Secreta" || isStoryteller) && <button type="button" key={destination}
                disabled={rolling || !!trayResult} aria-pressed={destination === tableDestination(isStoryteller,secretRoll,local)}
                onClick={()=>source.change(destination)}>{destination === "Secreta" ? "Secreta · Narrador" : destination}</button>)}
          </div>
          {local && <small>Sem envio ao histórico.{sheetId && " Rerrolar ainda gasta Vontade na ficha."}</small>}
        </div>}
        {panels}
      </section>
    </div>
  );
}

function TraitChips({ label, options, value, onChange, showBonus = false }: {
  label: string;
  options: RollOption[];
  value: string;
  onChange: (value: string) => void;
  showBonus?: boolean;
}) {
  if (!options.length) return <p className="text-[var(--text-secondary)]">{label} sem valores na ficha.</p>;
  return <ChoiceChips label={label} value={value} onChange={onChange} scroll
    choices={[{ value: "", label: "Nenhum" }, ...options.map(item => ({
      value: item.key,
      label: <><span className="min-w-0 flex-1">{item.label}</span><b className="font-mono-num shrink-0">{showBonus && item.value !== null && item.value >= 0 ? "+" : ""}{item.display || "—"}</b></>,
    }))]}
  />;
}
