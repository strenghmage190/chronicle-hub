"use client";
import { Stamp, type StampKind } from "../character/etmos/Stamp";

import { navigateShieldTabs, ShieldActions } from "./ShieldActions";
import "./session-tension.css";
import "./ordem-session.css";
import "./assim-shield.css";
import { fieldInput } from "../character/AssimFieldTheme";
import { classQueue, classView } from "./etmosClassQueue";
import { commitClass } from "@/lib/firebase/etmos";
import { useOrdemLayout } from "./useOrdemLayout";
import { OrdemAppearance } from "./ordemAppearance";
import { InitiativeProvider } from "../live/useInitiative";
import { forceRouseCheck } from "@/lib/firebase/dice";
import { RollBridge } from "./RollBridge";
import { Check, Clock, Copy, Dices, Focus, Moon, Sun, Maximize, Minimize, PanelRightClose, PanelRightOpen, KeyRound, Shield, UserPlus } from "lucide-react";
import dynamic from "next/dynamic";
import "./v20-desk.css";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { useCampaign } from "@/components/providers/CampaignProvider";
import {WikiPins} from "@/components/wiki/studio/WikiPins";
import type { ForgeSeed } from "@/components/wiki/studio/EnemyForgeWizard";
import { LoadingRows, SectionLoading } from "@/components/layout/SectionLoading";

const NightShield = dynamic(() => import("../v5/NightShield"), {
  loading: () => <SectionLoading title="Abrindo o Escudo do Mestre…" />,
});
const SessionRollFeed = dynamic(() => import("./SessionRollFeed").then((m) => m.SessionRollFeed), {
  loading: () => <LoadingRows label="Carregando rolagens…" />,
});
const EtmosDesk = dynamic(()=>import("./EtmosDesk"));
const SceneCount = dynamic(() => import("./EtmosConflict").then(m => m.SceneCount));
const SceneCreatures = dynamic(() => import("./EtmosConflict").then(m => m.SceneCreatures));
const Bestiary = dynamic(() => import("./EtmosConflict").then(m => m.Bestiary));
const EtmosScene = dynamic(()=>import("./EtmosScene"));
const EnemyForgeWizard = dynamic(
  () => import("@/components/wiki/studio/EnemyForgeWizard").then((m) => m.EnemyForgeWizard),
  { ssr: false }
);
import { HungerTracker } from "@/components/ui/HungerTracker";
import { V20HealthTrack } from "@/components/character/shared/V20HealthTrack";
import { ResourceBar } from "@/components/live/CombatRoster";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { ShieldSealIcon } from "@/components/rpg/ShieldSealIcon";
import { BEYONDERS_TAROT_DECK } from "@/lib/systems/beyondersAssets";
import { useToast } from "@/components/ui/ToastProvider";

import { CharacterCreationWizard, useCreationButton } from "@/components/character/CharacterCreationWizard";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { characterResources } from "@/lib/firebase/sessionResources";
import { attachTabHideFlush } from "@/lib/firebase/optimisticWrite";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { publishSpotlight, subscribePlayerWhispers } from "@/lib/firebase/live";
import {
  createCharacter,
  grantBulkXp,
  adjustBeyondersResources,
  subscribeCampaignCharacters,
} from "@/lib/firebase/characters";
import {
  ASSIMILACAO_HEALTH_LEVELS,
  getHealthPerLevel,
  getTotalHealthMax,
  applyAssimilacaoMutationPressure,
  applyAssimilacaoResourceDelta,
  normalizeAssimilacaoData,
  type AssimilacaoResourceField,
} from "@/lib/systems/assimilacao";
import {
  applyV20HealthDelta,
  applyV20ResourceDelta,
  cycleV20HealthBox,
  getV20WoundPenalty,
  normalizeV20Data,
  type V20HealthDamage,
  type V20ResourceField,
} from "@/lib/systems/v20";
import { subscribeNpcDirectory, transformLostInfected } from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { applyGenericResourceDelta, normalizeGenericData } from "@/lib/systems/generic";
import { applyOrdemResourceDelta, normalizeOrdemData, type OrdemResourceField } from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import { applyCharacterTrackerField } from "@/lib/v5/rules";
import type {
  CampaignMember,
  CampaignPlayerWhisper,
  CharacterData,
  NpcPublic,
  TrackerField,
} from "@/lib/v5/types";

function LoadingSheet() {
  return <div className="min-h-32" aria-busy="true" />;
}

// Start optional subscriptions on first visit, then preserve drafts across tabs.
function VisitedPanel({ active, children }: { active: boolean; children: ReactNode }) {
  const [visited, setVisited] = useState(active);
  useEffect(() => { if (active) setVisited(true); }, [active]);
  return active || visited ? children : null;
}


const BeyondersGallery = dynamic(() => import("@/components/ui/BeyondersGallery").then(m => m.BeyondersGallery));
const TarotOracle = dynamic(() => import("@/components/dice/TarotOracle").then(m => m.TarotOracle));
const SefirahPendulum = dynamic(() => import("./beyonders/SefirahPendulum").then(m => m.SefirahPendulum));
const BeyondersMissions = dynamic(() => import("./BeyondersMissions").then(m => m.BeyondersMissions));
const SystemRulesShield = dynamic(() => import("@/components/storyteller/SystemRulesShield").then(m => m.SystemRulesShield));
const SceneProjectionDialog = dynamic(() => import("./SceneProjectionDialog").then(m => m.SceneProjectionDialog));
const LiveTableControlsModal = dynamic(() => import("./LiveTableControlsModal").then(m => m.LiveTableControlsModal));
import type { GeneratedScene } from "@/lib/systems/sceneGenerator";
const ScenePlanner = dynamic(() => import("./ScenePlanner"));
const DueScenes = dynamic(() => import("./DueScenes"));
const OrdemLiveNotes = dynamic(() => import("./OrdemLiveNotes"));
const OrdemLiveCombat = dynamic(() => import("./OrdemLiveCombat"), { loading: LoadingSheet });
const OrdemLiveManual = dynamic(() => import("./OrdemLiveManual"));
const OrdemLiveScenes = dynamic(() => import("./OrdemLiveScenes"));
const QuickSceneGenerator = dynamic(() => import("./QuickSceneGenerator").then(m => m.QuickSceneGenerator));
const OrdemLiveLetters = dynamic(() => import("./OrdemLiveLetters"));
const PlayerWhispersPanel = dynamic(() => import("./PlayerWhispersPanel").then(m => m.PlayerWhispersPanel));
const SecretNotesPanel = dynamic(() => import("@/components/character/SecretNotesPanel").then(m => m.SecretNotesPanel));
const SessionTension = dynamic(() => import("./SessionTension").then(m => m.SessionTension));
const InitiativeTracker = dynamic(() => import("@/components/live/InitiativeTracker").then(m => m.InitiativeTracker));
const V5MiniSheet = dynamic(() => import("./mini-sheets/V5MiniSheet").then(m => m.V5MiniSheet), { loading: LoadingSheet });
const V20Desk = dynamic(() => import("./V20Desk").then(m => m.V20Desk));
const V20MiniSheet = dynamic(() => import("./mini-sheets/V20MiniSheet").then(m => m.V20MiniSheet), { loading: LoadingSheet });
const OrdemMiniSheet = dynamic(() => import("./mini-sheets/OrdemMiniSheet").then(m => m.OrdemMiniSheet), { loading: LoadingSheet });
import { adjustDossier, ordemEdition, readOrdemDossier } from "../character/ordemDossierData";
const OrdemLiveShield = dynamic(() => import("./OrdemLiveShield"), { loading: LoadingSheet });
const InvestigationBoard = dynamic(() => import("@/components/session/InvestigationBoard").then(m => m.InvestigationBoard));
const OrdemDesk = dynamic(() => import("./OrdemDesk"), { loading: LoadingSheet });
const AssimDesk = dynamic(() => import("./AssimDesk"), { loading: LoadingSheet });
const AssimilacaoMiniSheet = dynamic(() => import("./mini-sheets/AssimilacaoMiniSheet").then(m => m.AssimilacaoMiniSheet), { loading: LoadingSheet });
import { adjust as adjustEtmos,normalizeEtmos } from "@/lib/systems/etmos";
import { updateCampaignSettings as setEtmosOptions } from "@/lib/firebase/campaigns";
import { requestDiceRoll as etmosRoll } from "@/lib/dice/dispatch";
import { Meters as EtmosMeters } from "../character/etmos/Meters";
const EtmosMini = dynamic(()=>import("./mini-sheets/EtmosMiniSheet").then(m=>m.EtmosMiniSheet),{loading:LoadingSheet});
const GenericMiniSheet = dynamic(() => import("./mini-sheets/GenericMiniSheet").then(m => m.GenericMiniSheet), { loading: LoadingSheet });
const BeyondersMiniSheet = dynamic(() => import("./mini-sheets/BeyondersMiniSheet").then(m => m.BeyondersMiniSheet), { loading: LoadingSheet });
const AwardPreview = dynamic(() => import("./mini-sheets/BeyondersMiniSheet").then(m => m.AwardPreview));
const BeyondersCombatArena = dynamic(() => import("./beyonders/BeyondersCombatArena"));
const BeyondersChaosOrb = dynamic(() => import("./beyonders/BeyondersChaosOrb").then(m => m.BeyondersChaosOrb));
const BeyondersForceTestModal = dynamic(() => import("./beyonders/BeyondersForceTestModal").then(m => m.BeyondersForceTestModal));
const BeyondersEncounter = dynamic(() => import("./BeyondersEncounter"));


export function SessionDashboard() {
  const { campaign, member } = useCampaign();
  return <InitiativeProvider cid={campaign.id} key={JSON.stringify([campaign.id,member.uid,member.role])}><SessionWorkspace /></InitiativeProvider>;
}

function SessionWorkspace() {
  const { campaign, member, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const campaignSystem = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(campaignSystem);

  const [snapshots, setCharacters] = useState<CharacterData[]>([]);
  const characterPath = (id: string) => `campaigns/${campaign.id}/characters/${id}`;
  const resourceRevision = useSyncExternalStore(characterResources.subscribe, characterResources.revision, characterResources.revision);
  const [classPreview, paintClass] = useState(new Map<string, Partial<ReturnType<typeof normalizeEtmos>>>());
  const [pendingClass] = useState(() => classQueue((ids, edit) => commitClass(campaign.id, ids, edit), paintClass));
  const characters = useMemo(() => snapshots.map(char => {
    const sheet = classView(characterResources.view(`campaigns/${campaign.id}/characters/${char.id}`, char), classPreview.get(char.id));
    return sheet.system ? sheet : { ...sheet, system: campaignSystem };
  }), [snapshots, campaign.id, campaignSystem, classPreview, resourceRevision]);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [npcs, setNpcs] = useState<NpcPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const fieldDesk = campaignSystem === "assimilacao";
  const ordemDesk = campaignSystem === "ordem_paranormal";
  const deskLayout = useOrdemLayout(ordemDesk ? JSON.stringify(["ordem-layout", campaign.id, member.uid]) : null);
  const { layout: { dark, focus, left, compact, width }, open: panelOpen, toggle } = deskLayout;
  const [classicDesk, setClassicDesk] = useState(false);
  const [tableTab, setTableTab] = useState(
    fieldDesk ? "Mesa de campo" : ordemDesk ? "Central da Ordem" : "Mesa & jogadores"
  );
  const [echoRequest, revealEcho] = useState(0);
  const [combatPane, setCombatPane] = useState("Inspetor");
  const edition = ordemEdition(campaign.ordemEdition);
  const [manuals, setManuals] = useState<Record<string, { pin: string; query: string }>>({});
  const book = {
    manual: manuals[edition] ?? { pin: "", query: "" },
    update: (next: typeof manuals[string]) => setManuals(prev => ({ ...prev, [edition]: next })),
  };
  const [sideTab, setSideTab] = useState("Rolagens");
  const [library, setLibrary] = useState("Biblioteca do Osot");
  const occult = campaignSystem === "beyonders";
  const [classicCombat, setClassicCombat] = useState(false);
  const combatOpen = tableTab === "Combate & iniciativa";
  const compactCombat = occult && combatOpen;
  const [fullscreen, setFullscreen] = useState(false);
  const ownsScreen = useRef(false);
  const toggleScreen = () => {
    setFullscreen(!fullscreen);
    if (!fullscreen && !document.fullscreenElement) {
      ownsScreen.current = true;
      void document.documentElement.requestFullscreen?.().catch(() => { ownsScreen.current = false; });
    }
  };
  useEffect(() => {
    if (!ordemDesk || !fullscreen) return;
    const sync = () => {
      if (!document.fullscreenElement) setFullscreen(false);
    };
    document.addEventListener("fullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      if (ownsScreen.current && document.fullscreenElement === document.documentElement) void document.exitFullscreen();
      ownsScreen.current = false;
    };
  }, [ordemDesk, fullscreen]);
  useEffect(() => {
    if (!fullscreen || deskLayout.drawer) return;
    function exitOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.querySelector('.shield-menu:popover-open, .resource-picker:popover-open, [aria-modal="true"], dialog[open], [role="dialog"]')) {
        setFullscreen(false);
      }
    }
    window.addEventListener("keydown", exitOnEscape, true);
    return () => window.removeEventListener("keydown", exitOnEscape, true);
  }, [fullscreen, deskLayout.drawer]);
  const boonCount = characters.filter((c) =>
    /(?:DEVORADOR|PATRIARCA)$/i.test(String(c.systemData?.pathway ?? "")),
  ).length;
  const unit = !occult ? "XP" : boonCount === 0 ? "PA" : boonCount === characters.length ? "PH" : "PA/PH";
  const backdrop =
    campaign.wallpaperUrl ||
    {
      beyonders: "/images/themes/victorian-occult.jpg",
      vtm_v5: "/images/themes/crimson-gothic.jpg",
      vtm_v20: "/images/themes/emerald-codex.svg",
      ordem_paranormal: "/images/ordem/papers/paper-page-01.webp",
      assimilacao: "/images/assimilacao/artes/arte-03.webp",
  etmos: "/images/themes/etmos.svg",
      generic: "/images/themes/chronicle-obsidian.jpg",
    }[campaignSystem];
  const [grayFogMeeting, setGrayFogMeeting] = useState(false);
  const MAJOR_ARCANA_CODENAMES = [
    "O Louco",
    "A Justiça",
    "O Enforcado",
    "O Mundo",
    "O Eremita",
    "A Estrela",
    "A Lua",
    "O Sol",
    "O Julgamento",
    "O Mago",
  ];
  const roster = occult && grayFogMeeting ? characters.map((pc, index) => ({
    ...pc, name: MAJOR_ARCANA_CODENAMES[index % MAJOR_ARCANA_CODENAMES.length],
    avatarUrl: null, playerName: "",
  })) : characters;
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [rollerOpen, setRollerOpen] = useState(false);
  const [liveControlsOpen, setLiveControlsOpen] = useState(false);
  const [playerWhispers, setPlayerWhispers] = useState<CampaignPlayerWhisper[]>([]);

  useEffect(() => {
    if (!isStoryteller || !user?.uid) return;
    return subscribePlayerWhispers(campaign.id, true, user.uid, setPlayerWhispers);
  }, [campaign.id, isStoryteller, user?.uid]);

  const unreadWhispers = playerWhispers.filter((w) => !w.readByGm).length;

  const [damageMode, setDamageMode] = useState<
    Record<string, { health: "superficial" | "aggravated"; willpower: "superficial" | "aggravated" }>
  >({});
  const [v20HealthKind, setV20HealthKind] = useState<Record<string, Exclude<V20HealthDamage, "none">>>({});

  // Bulk XP Modal
  const [xpModalOpen, setXpModalOpen] = useState(false);
  const sideRef = useRef<HTMLElement>(null);
  const [planner, setPlanner] = useState<true | GeneratedScene | string | null>(null);
  const [sceneSpotlightOpen, setSceneSpotlightOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [xpAmount, setXpAmount] = useState(3);
  const [grantingXp, setGrantingXp] = useState(false);

  // Quick Create Character Modal
  const [decreeTarget, setDecreeTarget] = useState<CharacterData | null>(null);
  const [memorialTarget, setMemorialTarget] = useState<CharacterData | null>(null);
  const [memorialBusy, setMemorialBusy] = useState(false);
  const [memorialError, setMemorialError] = useState("");
  const memorialLock = useRef(false);

  async function confirmMemorial() {
    if (!memorialTarget || memorialLock.current) return;
    memorialLock.current = true;
    setMemorialBusy(true);
    setMemorialError("");
    try {
      const npcId = await transformLostInfected(campaign.id, memorialTarget.id);
      setMemorialTarget(null);
      pushToast({ title: "Infectado criado e ficha arquivada", variant: "success" });
      router.push(`/c/${campaign.id}/npcs?selected=${encodeURIComponent(npcId)}`);
    } catch (error) {
      setMemorialError(formatFirebaseError(error));
    } finally {
      memorialLock.current = false;
      setMemorialBusy(false);
    }
  }

  const [forgedInitiativeId, setForgedInitiativeId] = useState<string>();
  const [forgeOpen, setForgeOpen] = useState<boolean | ForgeSeed>(false);
  const [selectedEnemy, setSelectedEnemy] = useState("");
  const [libraryRequest, setLibraryRequest] = useState("");
  const [createCharOpen, setCreateCharOpen] = useState(false);
  const creation = useCreationButton(campaign, () => setCreateCharOpen(true));
  const [newCharName, setNewCharName] = useState("");
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newConcept, setNewConcept] = useState("");
  const [creatingChar, setCreatingChar] = useState(false);

  // Quick Secret Modal
  const [secretTarget, setSecretTarget] = useState<CharacterData | null>(null);

  // Whisper / Spotlight 1-to-1 Modal
  const [whisperOpen, setWhisperOpen] = useState(false);
  const [whisperTargetUid, setWhisperTargetUid] = useState<string>("");
  const [whisperTitle, setWhisperTitle] = useState("");
  const [whisperBody, setWhisperBody] = useState("");
  const [whisperImageUrl, setWhisperImageUrl] = useState("");
  const [sendingWhisper, setSendingWhisper] = useState(false);

  useEffect(() => {
    if (!isStoryteller) {
      router.replace(`/c/${campaign.id}/characters`);
    }
  }, [isStoryteller, campaign.id, router]);

  useEffect(() => {
    if (!isStoryteller) return;
    setLoading(true);
    const unsubChars = subscribeCampaignCharacters(
      campaign.id,
      (list) => {
        list.forEach(char => characterResources.observe(`campaigns/${campaign.id}/characters/${char.id}`, char));
        pendingClass.observe(list);
        setCharacters(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar fichas da sessão",
          description: formatFirebaseError(err),
          variant: "error",
        });
      },
    );
    const unsubMembers = subscribeCampaignMembers(campaign.id, setMembers);
    const unsubNpcs = subscribeNpcDirectory(campaign.id, true, setNpcs, error =>
      pushToast({ title: "Erro ao carregar NPCs", description: formatFirebaseError(error), variant: "error" }));
    return () => {
      unsubChars();
      unsubMembers();
      unsubNpcs();
    };
  }, [campaign.id, isStoryteller, pushToast]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(campaign.inviteCode);
      setCopiedInvite(true);
      pushToast({
        title: "Código copiado!",
        description: `Compartilhe "${campaign.inviteCode}" com os jogadores.`,
        variant: "success",
      });
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      pushToast({ title: `Código: ${campaign.inviteCode}`, variant: "info" });
    }
  };

  const getMode = (charId: string) => damageMode[charId] ?? { health: "superficial", willpower: "superficial" };

  const setCharMode = (charId: string, tracker: "health" | "willpower", kind: "superficial" | "aggravated") => {
    setDamageMode((prev) => ({
      ...prev,
      [charId]: { ...getMode(charId), [tracker]: kind },
    }));
  };

  const pendingPaths = useRef(new Set<string>());
  useEffect(() => {
    const paths = pendingPaths.current;
    const flush = () => paths.forEach(path => characterResources.flush(path));
    const detach = attachTabHideFlush(flush);
    return () => { detach(); flush(); paths.clear(); };
  }, [campaign.id]);

  const adjust = (id: string, edit: (char: CharacterData) => Partial<CharacterData>) => {
    const char = snapshots.find(item => item.id === id);
    if (!char) return;
    const path = characterPath(id);
    pendingPaths.current.add(path);
    characterResources.add(path, char, edit, err => pushToast({
      title: "Falha ao atualizar status", description: formatFirebaseError(err), variant: "error",
    }));
  };

  const adjustSystem = (id: string, edit: (char: CharacterData) => object) =>
    adjust(id, char => ({ systemData: edit(char) as Record<string, unknown> }));
  const adjustOrator = (id: string, key: "stress" | "wounds" | "effort", delta: number) => {
    if (key === "effort") {
      void pendingClass.add([id], d => adjustEtmos(d, key, delta), "effort").catch(err =>
        pushToast({title:"Falha ao atualizar Empenho", description:formatFirebaseError(err), variant:"error"}));
    } else {
      adjustSystem(id,c=>({...c.systemData,[key]:adjustEtmos(normalizeEtmos(c.systemData),key,delta)[key]}));
    }
  };
  const handleAdjustV5 = (id: string, field: TrackerField, delta: number) =>
    adjust(id, char => applyCharacterTrackerField(char, field, delta));
  const handleAdjustOrdem = (id: string, field: OrdemResourceField, delta: number) => {
    const edition = ordemEdition(characters.find(c => c.id === id)?.systemData?.ordemEdition);
    adjustSystem(id, char => field !== "nex" ? adjustDossier(char, edition, field, delta) :
      edition === "arquivo" && ordemEdition(char.systemData?.ordemEdition) === edition ?
        { ...char.systemData, ...applyOrdemResourceDelta(normalizeOrdemData(char.systemData), field, delta) } : char.systemData ?? {});
  };
  const handleAdjustGeneric = (id: string, field: string, delta: number) =>
    adjustSystem(id, char => applyGenericResourceDelta(normalizeGenericData(char.systemData), field, delta));
  const handleAdjustV20 = (id: string, field: V20ResourceField, delta: number) =>
    adjustSystem(id, char => applyV20ResourceDelta(normalizeV20Data(char.systemData, char.generation), field, delta));
  const handleAdjustV20Health = (id: string, kind: Exclude<V20HealthDamage, "none">, delta: 1 | -1) =>
    adjustSystem(id, char => applyV20HealthDelta(normalizeV20Data(char.systemData, char.generation), kind, delta));
  const handleCycleV20Health = (id: string, boxIndex: number) =>
    adjustSystem(id, char => {
      const data = normalizeV20Data(char.systemData, char.generation);
      return { ...data, healthBoxes: cycleV20HealthBox(data.healthBoxes, boxIndex) };
    });
  const handleAdjustAssimilacao = (id: string, field: AssimilacaoResourceField, delta: number) =>
    adjustSystem(id, char => applyAssimilacaoResourceDelta(normalizeAssimilacaoData(char.systemData), field, delta));
  const handleAdjustAssimilacaoPressure = (id: string, mutationId: string, delta: number) =>
    adjustSystem(id, char => applyAssimilacaoMutationPressure(normalizeAssimilacaoData(char.systemData), mutationId, delta));

  const handleCreateQuickChar = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreatingChar(true);
    try {
      await createCharacter({
        campaignId: campaign.id,
        userId: user.uid,
        name: newCharName,
        playerName: newPlayerName || member.displayName,
        clan: "Agente",
        concept: newConcept,
        system: campaignSystem,
      });
      pushToast({ title: "Ficha criada na mesa!", variant: "success" });
      setCreateCharOpen(false);
      setNewCharName("");
      setNewPlayerName("");
      setNewConcept("");
    } catch (err) {
      pushToast({
        title: "Erro ao criar ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setCreatingChar(false);
    }
  };

  const openWhisperModal = (targetUid = "") => {
    setWhisperTargetUid(targetUid);
    setWhisperTitle("");
    setWhisperBody("");
    setWhisperImageUrl("");
    setWhisperOpen(true);
  };

  const handleSendWhisper = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !whisperTitle.trim()) return;
    setSendingWhisper(true);
    try {
      const targetMember = members.find((m) => m.uid === whisperTargetUid);
      await publishSpotlight(campaign.id, {
        kind: "custom",
        title: whisperTitle.trim(),
        subtitle: whisperTargetUid ? "Sussurro Privado" : "Visão / Destaque",
        body: whisperBody.trim(),
        imageUrl: whisperImageUrl.trim() || null,
        targetUid: whisperTargetUid || null,
        targetName: targetMember?.displayName || null,
        triggeredBy: user.uid,
      });
      pushToast({
        title: whisperTargetUid
          ? `Sussurro enviado para ${targetMember?.displayName || "jogador"}`
          : "Projeção enviada para a mesa",
        variant: "success",
      });
      setWhisperOpen(false);
    } catch (err) {
      pushToast({
        title: "Falha ao enviar sussurro",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSendingWhisper(false);
    }
  };

  const openBulkXpModal = () => {
    setSelectedIds(characters.map((c) => c.id));
    setXpAmount(3);
    setXpModalOpen(true);
  };

  const handleGrantBulkXp = async () => {
    if (selectedIds.length === 0 || xpAmount <= 0) return;
    setGrantingXp(true);
    try {
      const count = occult
        ? await adjustBeyondersResources(campaign.id, selectedIds, "points", xpAmount)
        : await grantBulkXp(campaign.id, selectedIds, xpAmount);
      pushToast({
        title: `+${xpAmount} ${unit} concedido!`,
        description: `Aplicado em ${count} ficha(s) em tempo real.`,
        variant: occult ? "success" : "xp",
      });
      setXpModalOpen(false);
    } catch (err) {
      pushToast({
        title: `Erro ao conceder ${unit}`,
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setGrantingXp(false);
    }
  };

  async function projectScene(src: string, id: string) {
    if (!user) return;
    try {
      await publishSpotlight(campaign.id, {
        kind: "custom",
        title: `Cenário · ${id}`,
        subtitle: "Cena em destaque",
        body: "",
        imageUrl: src,
        targetUid: null,
        targetName: null,
        triggeredBy: user.uid,
      });
      pushToast({
        title: "Cenário projetado na mesa!",
        variant: "success",
      });
      setSceneSpotlightOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao projetar cenário",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  }

  if (!isStoryteller) return null;

  function renderCombatResources(char: CharacterData) {
    const id = char.id;
    const bar = (label: string, current: number, max: number, color: string, adjust: (delta: number) => void) =>
      <ResourceBar key={`${id}:${label}`} {...{label,current,max,color,adjust}}/>;
    const hp = "#b91c1c", will = "#7e22ce", energy = "#925c13";
    switch (char.system ?? campaignSystem) {
      case "ordem_paranormal": {
        const edition = ordemEdition(char.systemData?.ordemEdition);
        const { meters, pdLimit, peLimit } = readOrdemDossier(char, edition);
        return <>{edition === "arquivo" && <div className="encounter-defense"><Shield size={20} /><span>Defesa</span><strong>{normalizeOrdemData(char.systemData).defense}</strong></div>}
          {bar("PV",meters.pv,meters.pvMax,hp,d => handleAdjustOrdem(id,"pv",d))}
          {meters.determination ? bar("PD",meters.pd,pdLimit,will,d => handleAdjustOrdem(id,"pd",d)) : <>
            {bar("SAN",meters.san,meters.sanMax,will,d => handleAdjustOrdem(id,"san",d))}
            {bar("PE",meters.pe,peLimit,energy,d => handleAdjustOrdem(id,"pe",d))}
          </>}</>;
      }
      case "vtm_v5": {
        const track = (label: string, field: "health" | "willpower", color: string) => {
          const max = char[`${field}Max`];
          const free = max-char[`${field}Superficial`]-char[`${field}Aggravated`];
          return bar(label,free,max,color,d => adjust(id,current => {
            const sup = current[`${field}Superficial`], agg = current[`${field}Aggravated`], capacity = current[`${field}Max`];
            const superficial = d > 0 ? Math.max(0,sup-d) : Math.min(capacity-agg,sup-d);
            return {[`${field}Superficial`]:superficial,[`${field}Aggravated`]:Math.max(0,agg-Math.max(0,d-sup))};
          }));
        };
        return <>{track("Vitalidade","health",hp)}{track("Vontade","willpower",will)}
          <div className="encounter-hunger"><span>Fome <strong>{char.hunger}/5</strong></span>
            <HungerTracker value={char.hunger} onChange={next => handleAdjustV5(id,"hunger",next-char.hunger)} /></div></>;
      }
      case "vtm_v20": {
        const v = normalizeV20Data(char.systemData,char.generation);
        const penalty = getV20WoundPenalty(v.healthBoxes);
        return <>{bar("Vitalidade",v.healthBoxes.filter(box => box === "none").length,7,hp,d => adjustSystem(id,current => {
          let data = normalizeV20Data(current.systemData,current.generation);
          for (let i=0; i<Math.abs(d); i++) data = applyV20HealthDelta(data,"bashing",d>0 ? -1 : 1);
          return data;
        }))}
        <details className="encounter-wounds">
          <summary>Ferimentos <strong>{penalty === null ? "Incapacitado" : penalty < 0 ? `Penalidade ${penalty}` : "Sem penalidade"}</strong></summary>
          <div><V20HealthTrack boxes={v.healthBoxes} canEdit onCycle={index => handleCycleV20Health(id,index)} /></div>
        </details>
          {bar("Vontade",v.willpowerTemp,v.willpowerPerm,will,d => handleAdjustV20(id,"willpowerTemp",d))}
          {bar("Sangue",v.bloodPoolCurrent,v.bloodPoolMax,energy,d => handleAdjustV20(id,"blood",d))}</>;
      }
      case "etmos": return <EtmosMeters compact d={normalizeEtmos(char.systemData)} proezas={campaign.etmosProezas}
       onAdjust={(key,delta)=>adjustOrator(id,key,delta)}/>;
      case "assimilacao": {
        const a = normalizeAssimilacaoData(char.systemData);
        const max = getTotalHealthMax(a.instincts.potencia,a.instincts.resolucao);
        const bandIndex = Math.min(ASSIMILACAO_HEALTH_LEVELS.length - 1, Math.floor(a.healthDamage / getHealthPerLevel(a.instincts.potencia,a.instincts.resolucao)));
        const band = ASSIMILACAO_HEALTH_LEVELS[bandIndex];
        return <><div className="encounter-health-band">
          <strong>{band.label}</strong><div aria-hidden="true">{ASSIMILACAO_HEALTH_LEVELS.map((level,index) =>
            <i key={level.level} data-current={index === bandIndex} />)}</div><small>{band.penalty}</small></div>
          {bar("Saúde",max-a.healthDamage,max,hp,d => handleAdjustAssimilacao(id,"healthDamage",-d))}
          {bar("Determinação",a.determinationPoints,a.determinationLevel,will,d => handleAdjustAssimilacao(id,"determinationPoints",d))}
          {bar("Assimilação",a.assimilationPoints,a.assimilationLevel,energy,d => handleAdjustAssimilacao(id,"assimilationPoints",d))}</>;
      }
      default: {
        const { resources } = normalizeGenericData(char.systemData);
        return resources.length ? resources.map(r => <ResourceBar key={`${id}:${r.id}`} label={r.label} current={r.current} max={r.max}
          color={r.color} adjust={d => handleAdjustGeneric(id,r.id,d)} />) : <p className="text-sm text-[var(--text-secondary)]">A ficha ainda não tem reservas cadastradas.</p>;
      }
    }
  }
  const etmos = campaignSystem === "etmos";
  const desk = { change: pendingClass.add, chars: characters.filter(c => c.system === "etmos"), proezas: !!campaign.etmosProezas };
  const inspectBeast = (id: string) => {
    setForgedInitiativeId(id);
    setTableTab("Combate & iniciativa");
  };
  const tableTabs = (
          <ShieldTabs
            label="Mesa"
            stamps={campaignSystem === "etmos" ? ["turma", "chama", "sol", "pena"] : undefined}
            shortLabels={fieldDesk ? ["Campo", "Fichas", "Iniciativa", "Notas", "Apoio"]
              : etmos ? ["Turma", "Combate", "Dia letivo", "Notas"]
              : ordemDesk ? ["Central", "Equipe", "Combate", "Investigação", "Notas"]
              : ["Mesa & jogadores", "Combate", "Notas"]}
            tabs={[...(fieldDesk ? ["Mesa de campo"] : []), ...(ordemDesk ? ["Central da Ordem"] : []), "Mesa & jogadores", "Combate & iniciativa", ...(etmos ? ["Dia letivo & eventos"] : []), ...(campaignSystem==="ordem_paranormal"?["Investigação"]:[]), "Notas do escudo", ...(fieldDesk ? ["Apoio"] : [])]}
            active={tableTab}
            select={tab => { setTableTab(tab); setCombatPane(tab === "Combate & iniciativa" ? "Ordem de Conflito" : "Inspetor"); }}
          />
  );
  const renderVampire = (char:CharacterData) => (
<V5MiniSheet
                        key={char.id}
                        onProject={()=>setSceneSpotlightOpen(true)}
                        onRouse={async()=>{try{await forceRouseCheck(campaign.id,char.id,member.uid);pushToast({title:"Teste de sangue registrado",variant:"success"});}catch(err){pushToast({title:"Falha ao testar o sangue",description:formatFirebaseError(err),variant:"error"});}}}
                        char={char}
                        campaignId={campaign.id}
                        damageMode={getMode(char.id)}
                        onSetMode={(tracker, kind) => setCharMode(char.id, tracker, kind)}
                        onAdjustV5={(field, delta) => handleAdjustV5(char.id, field, delta)}
                        onWhisper={()=>openWhisperModal(char.userId)}
                        onSecret={()=>setSecretTarget(char)}
                      />
  );
  const openTrayAction = (
    <button type="button" className="btn-ghost-glass min-h-11" data-shield-dice aria-label="Bandeja de Dados" onClick={() => campaignSystem==="vtm_v5" ? requestDiceRoll({label:"Teste de mesa"}) : setRollerOpen(true)}>
            <Dices size={16} /> Dados
          </button>
  );
  const invite = <button type="button" className="btn-ghost-glass shield-invite" onClick={handleCopyInvite}
    title={copiedInvite ? "Copiado" : "Copiar convite"} aria-label={copiedInvite ? "Copiado" : "Copiar convite"}>
    {copiedInvite ? <Check size={16}/> : <Copy size={16}/>}<span>{copiedInvite ? "Copiado" : "Convite"}</span>
  </button>;
  const masterActions = (
        <div data-shield-actions>
          {ordemDesk && <>
            <strong>Mesa · Alt + 1 a 5 alterna as abas</strong>
            <button aria-pressed={compact} onClick={() => toggle("compact")}>{compact ? "Usar tamanho normal" : "Modo compacto"}</button>
            {!deskLayout.narrow && <button onClick={() => toggle("left")}>Painel à {left ? "direita" : "esquerda"}</button>}
            {isStoryteller && <small>Alt + T · Configurar tela para TV</small>}
          </>}
          <strong>Comunicação</strong>
          <button onClick={() => openWhisperModal()}>
            <ShieldSealIcon kind="whisper" />
            {etmos ? "Sussurro" : "Sussurro / Projetar"}
          </button>
          <strong>{occult ? "Salão Sefirah" : "Cena"}</strong>
          {occult && (
            <button
              type="button"
              aria-pressed={grayFogMeeting}
              onClick={() => setGrayFogMeeting((v) => !v)}
              className={grayFogMeeting ? "border border-amber-400/60 bg-amber-950/40 text-amber-200" : undefined}
            >
              <ShieldSealIcon kind="tarot" />
              {grayFogMeeting ? "Névoa Cinzenta (Ativa)" : "Reunião Névoa Cinzenta"}
            </button>
          )}
          {occult && (
            <button
              onClick={() => {
                setSideTab("Tarô rápido");
                revealEcho(n=>n+1);
                setCombatPane("Eco da Névoa");
                sideRef.current?.scrollIntoView({ block: "nearest" });
              }}
            >
              <ShieldSealIcon kind="tarot" />
              Oráculo de Tarô
            </button>
          )}
          <button onClick={() => setSceneSpotlightOpen(true)}>
            <ShieldSealIcon kind="scene" />
            Projetar cenário
          </button>
          <button onClick={() => setPlanner(true)}>
            <ShieldSealIcon kind="scene" /> Preparar sessão
          </button>
          <button onClick={() => setLiveControlsOpen(true)}>
            <Clock size={15} />
            {etmos ? "Relógio" : "Relógio & Som"}
          </button>
          <button onClick={() => setForgeOpen(true)}>
            <ShieldSealIcon kind="threat" />
            {campaignSystem === "assimilacao" ? "Forja de Infectados" : ordemDesk ? "Forja de inimigos" : "Ameaça"}
          </button>
          <strong>Campanha</strong>
          {(!fieldDesk || tableTab !== "Mesa de campo") && invite}
          {campaignSystem!=="etmos" && <button disabled={!characters.length} onClick={openBulkXpModal}>
            <ShieldSealIcon kind="points" />
            {occult ? `Conceder ${unit}` : "Dar XP"}
          </button>}
          <button {...creation.button}>
            <ShieldSealIcon kind="sheet" />
            {creation.pending ? "Abrindo…" : "Nova ficha"}
          </button>
        </div>
  );
  const initiative = <InitiativeTracker proezas={campaign.etmosProezas}
    campaignId={campaign.id}
    isStoryteller={isStoryteller}
    system={campaignSystem}
    characters={characters}
    openBestiary={etmos ? () => setForgeOpen(true) : undefined}
    npcs={npcs} renderSheet={renderCombatResources} initialSelection={forgedInitiativeId}
  />;
  const classicOrder = ordemDesk && (classicCombat || classicDesk) && <OrdemDesk cid={campaign.id} uid={member.uid}
    edition={ordemEdition(campaign.ordemEdition)}
    characters={characters.filter(c => ordemEdition(c.systemData?.ordemEdition) === "arquivo")}
    combat={combatOpen} initiative={initiative} investigation={drafts => <InvestigationBoard drafts={drafts}/>}
    onAdjustOrdem={handleAdjustOrdem} onOpenForge={() => setForgeOpen(true)} />;
  const echoPanel = (<aside hidden={ordemDesk && !panelOpen} ref={sideRef} className={`session-type font-sans min-w-0 space-y-3 ${occult ? "lg:sticky lg:top-4" : "xl:sticky xl:top-4"}`}>
          {ordemDesk && deskLayout.narrow && <button ref={deskLayout.close} className="btn-ghost-glass ordo-return" onClick={deskLayout.dismiss}>← Voltar à mesa</button>}
          {occult && <h2 className="font-display tracking-wide text-xl text-amber-100">O Eco da Névoa</h2>}
          <ShieldTabs
            label="Painel lateral"
            stamps={campaignSystem === "etmos" ? ["dado", "carta", "sol", "livro"] : undefined}
            shortLabels={
              occult
                ? [
                    "Rolagens",
                    "Tarô",
                    unreadWhispers > 0 ? `Bilhetes (${unreadWhispers})` : "Bilhetes",
                    "Gerador",
                    "Regras",
                  ]
                : [
                    "Rolagens",
                    unreadWhispers > 0 ? `Bilhetes (${unreadWhispers})` : "Bilhetes",
                    "Gerador",
                    "Regras",
                  ]
            }
            segmented={compactCombat}
            tabs={
              occult
                ? ["Rolagens", "Tarô rápido", "Bilhetes", "Gerador", "Cola de regras"]
                : ["Rolagens", "Bilhetes", "Gerador", "Cola de regras"]
            }
            active={sideTab}
            select={setSideTab}
          />
          <div hidden={sideTab !== "Rolagens"}>
            <SessionRollFeed key={campaign.id} campaignId={campaign.id} characters={roster} masked={occult && grayFogMeeting} />
          </div>
          <div hidden={sideTab !== "Bilhetes"}>
            <VisitedPanel active={sideTab === "Bilhetes"}>
              {ordemDesk ? <OrdemLiveLetters incoming={playerWhispers} members={members}/> :
                <PlayerWhispersPanel campaignId={campaign.id} whispers={playerWhispers} />}
            </VisitedPanel>
          </div>
          <div hidden={sideTab !== "Gerador"}>
            <VisitedPanel active={sideTab === "Gerador"}>
              {ordemDesk ? <OrdemLiveScenes key={campaign.ordemEdition ?? "arquivo"} characters={characters} prepare={setPlanner}/> :
              <QuickSceneGenerator prepare={setPlanner}
                campaignId={campaign.id}
                system={campaignSystem}
                userId={member.uid}
              />}
            </VisitedPanel>
          </div>
          {occult && (
            <div hidden={sideTab !== "Tarô rápido"} className="surface-glass space-y-3 rounded-xl p-4">
              <VisitedPanel active={sideTab === "Tarô rápido"}>
                <SefirahPendulum campaignId={campaign.id} />
                <TarotOracle secret members={members} />
              </VisitedPanel>
            </div>
          )}
          <div hidden={sideTab !== "Cola de regras"}>
            <VisitedPanel active={sideTab === "Cola de regras"}>
              {ordemDesk ? <>
                <OrdemLiveManual key={edition} {...book}/>
                <details className="ordo-supplement">
                  <summary>Tabela de regras clássica</summary>
                  <SystemRulesShield campaignId={campaign.id} system={campaignSystem} edition={ordemEdition(campaign.ordemEdition)} expanded />
                </details>
              </> : etmos ? <EtmosDesk panel="rules" {...desk} /> : <SystemRulesShield campaignId={campaign.id} system={campaignSystem} edition={ordemEdition(campaign.ordemEdition)} expanded />}
            </VisitedPanel>
          </div>
        </aside>);
  return (
    <OrdemAppearance.Provider value={{ dark, focus, togglePaper: () => toggle("dark"), toggleFocus: () => toggle("focus") }}>
    <RollBridge
      locate={() => {
        setFullscreen(false);
        setTableTab("Mesa & jogadores");
        setCombatPane("Inspetor");
      }}
      whisper={openWhisperModal}
      notes={setSecretTarget}
      authors={Object.fromEntries(members.map(m => [m.uid, m.displayName]))}
      masked={occult && grayFogMeeting}
    >
    <div ref={deskLayout.root} {...(fieldDesk ? fieldInput : {})}
      data-ordem-compact={ordemDesk && compact || undefined}
      data-ordem-fullscreen={ordemDesk && fullscreen || undefined} data-ordem-dark={ordemDesk && dark || undefined} data-ordem-focus={ordemDesk && focus || undefined}
      data-edition={campaignSystem==="beyonders"?undefined:campaignSystem} data-combat-fullscreen={compactCombat && fullscreen || undefined} className="session-dashboard mx-auto max-w-[1600px] space-y-4 px-4 py-5 sm:px-6 sm:py-7 xl:space-y-2 xl:py-3">
      {isStoryteller && <WikiPins/>}
      {!ordemDesk && !planner && <DueScenes onOpen={() => setPlanner(true)}/>}
      {campaignSystem==="vtm_v5"?<NightShield key={campaign.id} characters={characters} npcs={npcs} loading={loading}
        cards={renderVampire} actions={masterActions}
        unread={unreadWhispers} messages={<PlayerWhispersPanel campaignId={campaign.id} whispers={playerWhispers}/>}
        generator={<QuickSceneGenerator prepare={setPlanner} campaignId={campaign.id} system={campaignSystem} userId={member.uid}/>}
        combat={<InitiativeTracker campaignId={campaign.id} isStoryteller={isStoryteller} system={campaignSystem} characters={characters} npcs={npcs} renderSheet={renderCombatResources}/>}/>
      : ordemDesk ? <header className="ordo-bar">
        <h1 title={campaign.name}><small>Escudo do Mestre</small>{campaign.name}</h1>
        {!planner && <DueScenes onOpen={() => setPlanner(true)}/>}
        {openTrayAction}
        <ShieldActions>{masterActions}</ShieldActions>
        {edition !== "vigilia" && (
          <button
            aria-label={
              edition === "legado"
                ? dark ? "Cópia xerox" : "Carvão industrial"
                : dark ? "Papel manila" : "Ardósia"
            }
            onClick={() => toggle("dark")}
          >
            {dark ? <Sun size={18}/> : <Moon size={18}/>}
          </button>
        )}
        <button aria-label="Modo foco" aria-pressed={focus} onClick={() => toggle("focus")}><Focus size={18}/></button>
        <button title={panelOpen ? "Recolher painel" : "Abrir rolagens, bilhetes, gerador e regras"} aria-label={panelOpen ? "Recolher painel" : "Abrir painel"} aria-expanded={panelOpen} ref={deskLayout.trigger} onClick={deskLayout.togglePanel}>
          {panelOpen ? <PanelRightClose size={18}/> : <PanelRightOpen size={18}/>}
        </button>
        <button aria-label={fullscreen ? "Sair da tela cheia" : "Tela cheia"} onClick={toggleScreen}>
          {fullscreen ? <Minimize size={18}/> : <Maximize size={18}/>}
        </button>
      </header> :fieldDesk ? <header className="field-shield">
        <div className="field-title" style={{backgroundImage: `linear-gradient(90deg,#09151bf2,#0b1a20a6),url(${JSON.stringify(backdrop)})`}}>
          <div>
            <h1 className="font-display">Escudo do Assimilador</h1>
            <p>{campaign.name} · {members.length} {members.length === 1 ? "participante" : "participantes"}</p>
          </div>
          {tableTab === "Mesa de campo" ? invite : openTrayAction}
          <ShieldActions>{masterActions}</ShieldActions>
        </div>
        {tableTabs}
      </header> : combatOpen && !etmos ? <header className="combat-topbar">
        <strong title={campaign.name}>{campaign.name}</strong>{tableTabs}
        {openTrayAction}
        <ShieldActions>{masterActions}</ShieldActions>
      </header> : <header className="shield-heading">
        <div
          data-sanctuary={etmos || undefined}
          className="shield-banner"
          style={{
            backgroundImage: `linear-gradient(90deg, var(--bg-base), transparent 150%), url(${JSON.stringify(backdrop)})`,
          }}
        >
          <div>

            <h1 className="font-display text-3xl sm:text-4xl">{({
              vtm_v5: "A Noite do Narrador",
              vtm_v20: "Escudo do Narrador",
              assimilacao: "Escudo do Assimilador",
              beyonders: "Salão Sefirah",
              etmos: "Santuário do Mestre",
              generic: "Escudo do Mestre",
            })[campaignSystem]}</h1>
            {etmos && <details className="et-studio">
             <summary>Guia de cena · {campaign.etmosProezas?"Proezas":"Livro-base"}</summary>
             <p>Turno · até 10 m, uma interação e uma magia, ataque ou uso de objeto. Iniciativa por Corpo, jogadores antes dos NPCs em empate. Empate em disputa favorece o maior atributo e depois quem iniciou.</p>
             <p>{campaign.etmosProezas?"DT fácil 6–8 · mediana 9–11 · árdua 12–16 · difícil 17+":"DT fácil 6 · mediana 7–10 · árdua 11–14 · difícil 15+"}</p>
             <p>Uma reação até seu próximo turno. Agilidade mental permite outra por 3 de Estresse. Em confronto de magias, a mais complexa soma +1 por grau de diferença. Magia de reação não fere e termina com a resposta. Contra ataque não mágico, limite a Trivial ou Regular, salvo Reflexos Mágicos.</p>
             <p>Estresse por grau · 0 / 1 / 2 / 4 / 7. Ao concluir uma categoria, cada colega pode marcar um ponto em uma categoria à escolha.</p>
             <label><input type="checkbox" disabled={campaign.storytellerId!==user?.uid} checked={!!campaign.etmosProezas} onChange={e=>void setEtmosOptions(campaign.id,{etmosProezas:e.target.checked}).catch(err=>pushToast({title:formatFirebaseError(err),variant:"error"}))}/> Módulo de Proezas para toda a campanha</label>
             <label><input type="checkbox" disabled={campaign.storytellerId!==user?.uid} checked={!!campaign.etmosStudy} onChange={e=>void setEtmosOptions(campaign.id,{etmosStudy:e.target.checked}).catch(err=>pushToast({title:formatFirebaseError(err),variant:"error"}))}/> Aprendizado fora da escola</label>
             <label><input type="checkbox" disabled={campaign.storytellerId!==user?.uid} checked={!!campaign.etmosFamiliar} onChange={e=>void setEtmosOptions(campaign.id,{etmosFamiliar:e.target.checked}).catch(err=>pushToast({title:formatFirebaseError(err),variant:"error"}))}/> Familiares</label>
             <EtmosScene key={campaign.id} campaign={campaign} characters={characters} owner={campaign.storytellerId===user?.uid}/>
            </details>}
            <p className="mt-1 text-sm text-zinc-200">
              {!etmos && <span className="hidden sm:inline">{sysMeta.shortName} · </span>}
              {members.length} {members.length === 1 ? "participante" : "participantes"} · {characters.length} {characters.length === 1 ? "ficha" : "fichas"} · {etmos ? <SceneCount cid={campaign.id} npcs={npcs} /> : npcs.length + (npcs.length === 1 ? " NPC" : " NPCs")}
            </p>
          </div>
          {openTrayAction}
          <ShieldActions>{masterActions}</ShieldActions>
        </div>
      </header>}
      {etmos && <EtmosDesk panel="veil" {...desk} />}
      {isStoryteller && (fieldDesk || (!combatOpen && ((ordemDesk && tableTab !== "Investigação" && (classicDesk || tableTab !== "Central da Ordem")) || campaignSystem === "vtm_v20"))) &&
        <SessionTension key={campaign.id + campaignSystem} system={campaignSystem} campaignId={campaign.id} />}
      {rollerOpen && <Modal open frameClassName={ordemDesk ? "ordo-document" : undefined} title="Bandeja de Dados" onClose={() => setRollerOpen(false)}>
        <ChoiceChips label="Ficha para rolagem" scroll
          choices={[{ value: "", label: "Mesa livre" }, ...characters.filter(character => (character.system ?? campaignSystem) === campaignSystem)
            .map(character => ({ value: character.id, label: character.name }))]}
          onChange={characterId => {
            const character = characters.find(candidate => candidate.id === characterId);
            setRollerOpen(false);
            requestDiceRoll({ label: "Teste de mesa", characterId: character?.id, characterName: character?.name });
          }}
        />
      </Modal>}
      {memorialTarget && (
        <Modal open title="Transformar em Infectado na Wiki"
          onClose={() => { if (!memorialLock.current) setMemorialTarget(null); }}
          footer={<div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-sm"
              disabled={memorialBusy} onClick={() => setMemorialTarget(null)}>Cancelar</button>
            <button type="button" className="btn-danger min-h-11 rounded-[var(--radius-control)] px-3 text-sm font-semibold"
              disabled={memorialBusy} onClick={() => void confirmMemorial()}>
              {memorialBusy ? "Arquivando…" : "Transformar e arquivar"}
            </button>
          </div>}>
          <p className="text-sm text-[var(--text-secondary)]">
            Nome, retrato, histórico e mutações de <strong className="break-words">{memorialTarget.name}</strong> serão copiados
            para uma ameaça oculta. A ficha original ficará no Memorial para consulta e sairá da Iniciativa.
          </p>
          {memorialError && <p role="alert" className="mt-3 text-sm text-rose-300">{memorialError}</p>}
        </Modal>
      )}
      {forgeOpen && etmos && <Bestiary cid={campaign.id} npcs={npcs} close={() => setForgeOpen(false)} inspect={inspectBeast} />}
      {forgeOpen && !etmos && (
        <EnemyForgeWizard
          uid={member.uid}
          seed={typeof forgeOpen === "object" ? forgeOpen : undefined}
          campaign={campaign.id}
          system={campaignSystem}
          onClose={() => setForgeOpen(false)}
          onSaved={(id, inInitiative) => {
            setForgeOpen(false);
            if (campaignSystem === "assimilacao" && inInitiative) {
              setForgedInitiativeId(id);
              setTableTab("Combate & iniciativa");
            }
            if (occult) { setSelectedEnemy(id); setLibraryRequest(id); setTableTab("Combate & iniciativa"); }
          }}
        />
      )}
      {fieldDesk && loading && tableTab === "Mesa de campo" && <p role="status">Carregando mesa…</p>}
      {fieldDesk && !loading && <div hidden={tableTab !== "Mesa de campo"}>
        <AssimDesk cid={campaign.id} uid={member.uid} characters={characters} tray={() => setRollerOpen(true)}
          edit={(id, change) => adjustSystem(id, char => {
            const before = normalizeAssimilacaoData(char.systemData);
            const next = change(before);
            const changed = Object.entries(next).filter(([key, value]) => before[key as keyof typeof before] !== value);
            return { ...char.systemData, ...Object.fromEntries(changed) };
          })} />
      </div>}
      {campaignSystem!=="vtm_v5"&&<div data-pane={combatPane} data-ordem-workspace={ordemDesk || undefined}
        data-panel-left={ordemDesk && left || undefined} data-resizing={deskLayout.dragging || undefined}
        data-drawer={deskLayout.drawer || undefined}
        style={ordemDesk ? { "--panel-width": width + "px" } as React.CSSProperties : undefined} className={fieldDesk ? (tableTab === "Mesa de campo" ? "hidden" : "field-workspace") : occult && tableTab === "Combate & iniciativa" ? "shield-combat grid items-start gap-4" : occult ? "grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]" : "grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_clamp(290px,24vw,380px)]"}>
        <section inert={deskLayout.drawer} hidden={fieldDesk && tableTab === "Apoio"} className="min-w-0 space-y-3">
          {!fieldDesk && (!combatOpen || etmos || ordemDesk) && tableTabs}
          {etmos && <div hidden={tableTab !== "Dia letivo & eventos"}>
            <VisitedPanel active={tableTab === "Dia letivo & eventos"}>
              <EtmosDesk panel="agenda" {...desk} />
            </VisitedPanel>
          </div>}
          {occult && isStoryteller && <>
            {tableTab !== "Combate & iniciativa" && <BeyondersChaosOrb key={"orb-" + campaign.id} campaignId={campaign.id} uid={member.uid} />}
            {tableTab === "Combate & iniciativa" && <BeyondersCombatArena key={"arena-" + campaign.id} campaignId={campaign.id} characters={snapshots} fullscreen={fullscreen} toggleFullscreen={() => setFullscreen(value => !value)} echoRequest={echoRequest} echoPanel={echoPanel} publicInitiative={
              <InitiativeTracker campaignId={campaign.id} isStoryteller={isStoryteller} system={campaignSystem} characters={characters} npcs={npcs}/>
            } libraryRequest={libraryRequest} renderLibrary={(addToScene, onForge) =>
              <BeyondersEncounter addToScene={addToScene} characters={characters} campaignId={campaign.id} npcs={npcs} selected={selectedEnemy} select={setSelectedEnemy} create={seed => { onForge?.(); setForgeOpen(seed ?? true); }} />
            } pane={combatPane} selectPane={setCombatPane} chaos={<BeyondersChaosOrb compact campaignId={campaign.id} uid={member.uid}/>} onForce={setDecreeTarget} />}
            {decreeTarget && <BeyondersForceTestModal key={decreeTarget.id} character={decreeTarget} uid={member.uid} onClose={() => setDecreeTarget(null)} />}
          </>}
          <div className={ordemDesk ? "ordo-combat" : undefined} hidden={tableTab !== "Combate & iniciativa"}>
            <VisitedPanel active={tableTab === "Combate & iniciativa"}>
              {ordemDesk && <button className="btn-ghost-glass" aria-pressed={classicCombat} onClick={() => setClassicCombat(!classicCombat)}>
                {classicCombat ? "Voltar ao combate de campo" : "Abrir iniciativa clássica"}
              </button>}
              {ordemDesk && !classicCombat ? <OrdemLiveCombat openForge={() => setForgeOpen(true)} key={edition} characters={characters} npcs={npcs}
                health={(id, delta) => adjustSystem(id, char => adjustDossier(char, ordemEdition(char.systemData?.ordemEdition), "pv", delta))}/> :
              !occult && (ordemDesk ? combatOpen && classicOrder : initiative)}
            </VisitedPanel>
          </div>
          {ordemDesk && (tableTab === "Central da Ordem" || tableTab === "Investigação") && (classicDesk && tableTab === "Central da Ordem" ? <>
            <button className="btn-ghost-glass" onClick={() => setClassicDesk(false)}>Voltar ao escudo</button>
            {classicOrder}
          </> : <OrdemLiveShield order={deskLayout.layout.order} reorder={deskLayout.reorder}
            recruit={<button className="osh-action" {...creation.button}>Nova ficha</button>} book={book} campaign={campaign} primary={campaign.storytellerId === member.uid}
            characters={characters} adjust={(id, edition, field, delta) =>
              adjustSystem(id, char => adjustDossier(char, edition, field, delta))}
            classic={() => { setTableTab("Central da Ordem"); setClassicDesk(true); }}
            investigation={tableTab === "Investigação"}/>)}
          <div hidden={tableTab !== "Notas do escudo"}>
            <VisitedPanel active={tableTab === "Notas do escudo"}>
              {occult && <BeyondersMissions key={campaign.id} campaignId={campaign.id} />}
              {ordemDesk ? <OrdemLiveNotes/> : <SecretNotesPanel
                campaignId={campaign.id}
                entityType="campaign"
                entityId="shield"
                entityTitle="Rascunho da sessão"
              />}
            </VisitedPanel>
          </div>
          <div className="@container" hidden={tableTab !== "Mesa & jogadores"}>
            {etmos && tableTab === "Mesa & jogadores" && !!desk.chars.length && <EtmosDesk panel="class" {...desk} />}
            {/* Cards Grid or Polished Welcome Empty State */}
            {tableTab !== "Mesa & jogadores" ? null : loading ? (
              <p className="rounded-lg border border-[var(--border)] p-3 text-sm text-[var(--text-secondary)]" role="status">Carregando fichas…</p>
            ) : !characters.length && ordemDesk ? (
              <section className="ordo-enlist">
                <UserPlus aria-hidden size={32}/>
                <h2>Recrutamento de agentes</h2>
                <p>Crie a primeira ficha ou envie o código da campanha aos jogadores.</p>
                {campaign.inviteCode && <div><code>{campaign.inviteCode}</code>{invite}</div>}
                <button {...creation.button}>{creation.pending ? "Abrindo…" : "Criar primeira ficha"}</button>
              </section>
            ) : characters.length === 0 ? (
              <div className="surface-glass relative overflow-hidden rounded-[var(--radius-card)] p-8 text-center sm:p-10">
                <div
                  className="pointer-events-none absolute inset-0 opacity-70"
                  style={{
                    backgroundImage: "radial-gradient(ellipse 60% 60% at 50% 0%, var(--accent-soft), transparent 75%)",
                  }}
                  aria-hidden="true"
                />

                <div className="relative mx-auto max-w-lg space-y-5">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[var(--radius-card)] border border-white/[0.1] bg-[var(--accent-soft)]">
                    <Shield className="h-7 w-7 text-[var(--accent-muted)]" strokeWidth={1.75} />
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                      Sua mesa está pronta para começar
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      Convide os jogadores enviando o código abaixo ou crie uma primeira ficha agora para acompanhar
                      status e recursos em tempo real.
                    </p>
                  </div>

                  {/* 1-Click Copyable Invite Code Block */}
                  <div className="mx-auto flex max-w-sm items-center justify-between gap-3 rounded-xl border border-white/[0.1] bg-black/50 px-4 py-3 backdrop-blur-md">
                    <div className="flex items-center gap-2.5 text-left">
                      <KeyRound className="h-4 w-4 shrink-0 text-[var(--accent-muted)]" strokeWidth={1.75} />
                      <div>
                        <p className="text-[11px] text-[var(--text-muted)]">Código de convite</p>
                        <p className="font-mono-num text-sm font-semibold tracking-wider text-[var(--text-primary)]">
                          {campaign.inviteCode}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="btn-ghost-glass inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
                    >
                      {copiedInvite ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copiar
                        </>
                      )}
                    </button>
                  </div>

                  <div>
                    <button
                      type="button"
                      {...creation.button}
                      className="btn-accent inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold"
                    >
                      <UserPlus className="h-4 w-4" />
                      {creation.pending ? "Abrindo…" : "Criar primeira ficha"}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className={
                occult && characters.length > 1
                  ? "grid items-start gap-2.5 @min-[660px]:grid-cols-2"
                  : characters.length === 1
                    ? "grid grid-cols-1 items-start gap-4"
                    : "grid grid-cols-1 items-start gap-4 @min-[720px]:grid-cols-2"
              }>
                {campaignSystem === "vtm_v20" && <V20Desk characters={characters} />}
                {characters.map((char, idx) => {
                  const charSystem = char.system ?? campaignSystem;
                  const onWhisper = () => {
                    if (!char.userId) {
                      pushToast({ title: "Ficha sem jogador vinculado", variant: "error" });
                      return;
                    }
                    openWhisperModal(char.userId);
                  };
                  const onSecret = () => setSecretTarget(char);
                  const onAdjustXp = (d: number) => handleAdjustV5(char.id, "xp", d);

                  if (charSystem === "vtm_v5") return renderVampire(char);

                  if (charSystem === "vtm_v20") {
                    return (
                      <V20MiniSheet
                        key={char.id}
                        char={char}
                        campaignId={campaign.id}
                        v20={normalizeV20Data(char.systemData, char.generation)}
                        healthKind={v20HealthKind[char.id] ?? "bashing"}
                        onSetHealthKind={(kind) => setV20HealthKind((prev) => ({ ...prev, [char.id]: kind }))}
                        onAdjustV20={(field, delta) => handleAdjustV20(char.id, field, delta)}
                        onAdjustV20Health={(kind, delta) => handleAdjustV20Health(char.id, kind, delta)}
                        onCycleV20Health={(boxIndex) => handleCycleV20Health(char.id, boxIndex)}
                        onAdjustXp={onAdjustXp}
                        onWhisper={onWhisper}
                        onSecret={onSecret}
                      />
                    );
                  }

                  if (charSystem === "ordem_paranormal") {
                    return (
                      <OrdemMiniSheet
                        key={char.id}
                        char={char}
                        campaignId={campaign.id}
                        ordem={normalizeOrdemData(char.systemData)}
                        onAdjustOrdem={(field, delta) => handleAdjustOrdem(char.id, field, delta)}
                        onAdjustXp={onAdjustXp}
                        onWhisper={onWhisper}
                        onSecret={onSecret}
                      />
                    );
                  }

                  if (charSystem === "assimilacao") {
                    return (
                      <AssimilacaoMiniSheet
                        key={char.id}
                        char={char}
                        campaignId={campaign.id}
                        assim={normalizeAssimilacaoData(char.systemData)}
                        onTransformLost={campaignSystem === "assimilacao" ? () => {
                          setMemorialError("");
                          setMemorialTarget(char);
                        } : undefined}
                        onAdjustAssimilacao={(field, delta) => handleAdjustAssimilacao(char.id, field, delta)}
                        onAdjustPressure={(mutationId, delta) =>
                          handleAdjustAssimilacaoPressure(char.id, mutationId, delta)
                        }
                        onAdjustXp={onAdjustXp}
                        onWhisper={onWhisper}
                        onSecret={onSecret}
                      />
                    );
                  }

                  if (charSystem === "beyonders") {
                    return (
                      <BeyondersMiniSheet
                        onForce={occult && isStoryteller ? () => setDecreeTarget(char) : undefined}
                        key={char.id}
                        character={roster[idx]} masked={grayFogMeeting}
                        campaignId={campaign.id}
                        onWhisper={onWhisper}
                        onSecret={onSecret}
                      />
                    );
                  }
                  if(charSystem==="etmos")return <EtmosMini key={char.id} char={char} campaignId={campaign.id} onSecret={onSecret} onWhisper={onWhisper}
                    actions={<EtmosDesk {...desk} panel="student" chars={[char]} />}
                    proezas={campaign.etmosProezas} roll={()=>etmosRoll({characterId:char.id,characterName:char.name,label:"Teste do Mestre",secret:true})}
                    onAdjust={(key,delta)=>adjustOrator(char.id,key,delta)}/>;
                  return (
                    <GenericMiniSheet
                      key={char.id}
                      char={char}
                      campaignId={campaign.id}
                      generic={normalizeGenericData(char.systemData)}
                      onAdjustGeneric={(resourceId, delta) => handleAdjustGeneric(char.id, resourceId, delta)}
                      onAdjustXp={onAdjustXp}
                      onWhisper={onWhisper}
                      onSecret={onSecret}
                    />
                  );
                })}
              </div>
            )}
            {etmos && <SceneCreatures cid={campaign.id} inspect={inspectBeast} />}
          </div>
        </section>
        {fieldDesk ? <div hidden={tableTab !== "Apoio"}>
          <VisitedPanel active={tableTab === "Apoio" || tableTab === "Mesa & jogadores"}>{echoPanel}</VisitedPanel>
        </div> : !(occult && tableTab === "Combate & iniciativa") && <>
          {ordemDesk && panelOpen && !deskLayout.narrow && deskLayout.separator}
          {echoPanel}
        </>}
      </div>}
      {/* Character Creation Wizard */}
      {createCharOpen && user ? (
        <CharacterCreationWizard
          open={createCharOpen}
          onClose={() => setCreateCharOpen(false)}
          campaign={campaign}
          userId={user.uid}
          defaultPlayerName={member.displayName}
          isStoryteller={member.role === "storyteller"}
          onCreated={(id) => router.push(`/c/${campaign.id}/characters/${id}`)}
        />
      ) : null}

      {/* Whisper / Spotlight 1-to-1 Modal */}
      {whisperOpen ? (
        <Modal
          open={whisperOpen}
          onClose={() => setWhisperOpen(false)}
          title="Sussurro Privado / Projeção"
          subtitle="Envie uma visão, nota secreta ou imagem para um jogador específico ou para toda a mesa."
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWhisperOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="whisper-form"
                disabled={sendingWhisper || !whisperTitle.trim()}
                className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {sendingWhisper ? "Enviando..." : "Enviar"}
              </button>
            </div>
          }
        >
          <form id="whisper-form" onSubmit={handleSendWhisper} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Destinatário</label>
              <select
                value={whisperTargetUid}
                onChange={(e) => setWhisperTargetUid(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="">Toda a mesa (Projeção pública)</option>
                {members.map((m) => (
                  <option key={m.uid} value={m.uid}>
                    Sussurro privado: {m.displayName}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Título *</label>
              <input
                type="text"
                required
                value={whisperTitle}
                onChange={(e) => setWhisperTitle(e.target.value)}
                placeholder="Ex: Visão na névoa, Bilhete rasgado..."
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Mensagem / Descrição</label>
              <textarea
                rows={4}
                value={whisperBody}
                onChange={(e) => setWhisperBody(e.target.value)}
                placeholder="O que apenas este jogador (ou toda a mesa) percebe agora..."
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            {occult && (
              <>
                <div className="flex flex-wrap gap-2">
                  {[
                    ["Voz da Sequência", "Uma voz familiar interrompe seus pensamentos."],
                    ["Visão Acima da Névoa", "A névoa cinza se abre diante de você."],
                    ["Eco do Mundo Espiritual", "Um eco distante responde ao seu chamado."],
                    ["Presságio do Tarô", "A carta revela um sinal que só você reconhece."],
                  ].map(([name, body]) => (
                    <button
                      className="btn-ghost-glass rounded px-2 py-1 text-xs"
                      type="button"
                      key={name}
                      onClick={() => {
                        setWhisperTitle(name);
                        setWhisperBody(body);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <ShieldTabs
                  label="Imagem do sussurro"
                  tabs={["Biblioteca do Osot", "Cartas de Tarô"]}
                  active={library}
                  select={setLibrary}
                />
                {library === "Biblioteca do Osot" ? (
                  <BeyondersGallery onSelect={setWhisperImageUrl} />
                ) : (
                  <div className="grid max-h-48 grid-cols-5 gap-2 overflow-auto">
                    {BEYONDERS_TAROT_DECK.map((card) => (
                      <button
                        type="button"
                        key={card.id}
                        onClick={() => setWhisperImageUrl(card.src)}
                        title={card.name}
                      >
                        <img loading="lazy" src={card.src} alt={card.name} />
                      </button>
                    ))}
                  </div>
                )}
                {whisperImageUrl.startsWith("/images/") && (
                  <img className="h-16 rounded" src={whisperImageUrl} alt="Imagem selecionada" />
                )}
              </>
            )}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">URL da Imagem (opcional)</label>
              <input
                type="text"
                value={whisperImageUrl}
                onChange={(e) => setWhisperImageUrl(e.target.value)}
                placeholder="https://..."
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </form>
        </Modal>
      ) : null}

      {/* Bulk XP Modal */}
      {xpModalOpen ? (
        <Modal
          open={xpModalOpen}
          onClose={() => setXpModalOpen(false)}
          title={
            occult
              ? `Conceder ${unit === "PA" ? "Pontos de Atuação (PA)" : unit === "PH" ? "Pontos de Honra (PH)" : "PA / PH"}`
              : "Fim de Sessão: Dar XP"
          }
          subtitle={
            occult
              ? "Distribua pontos aos personagens selecionados."
              : "Distribua experiência aos personagens selecionados."
          }
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setXpModalOpen(false)}
                className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={grantingXp || selectedIds.length === 0}
                onClick={handleGrantBulkXp}
                className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-50"
              >
                {grantingXp ? "Aplicando..." : `Conceder +${xpAmount} ${unit} (${selectedIds.length})`}
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Quantidade de {unit}</label>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 3, 5].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setXpAmount(preset)}
                    className={cn(
                      "font-mono-num h-10 rounded-xl border px-4 text-sm font-semibold transition",
                      xpAmount === preset
                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                        : "border-white/[0.1] bg-black/45 text-[var(--text-secondary)] hover:text-white",
                    )}
                  >
                    +{preset} {unit}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={xpAmount}
                  onChange={(e) => setXpAmount(Math.min(50, Math.max(1, Math.trunc(Number(e.target.value)) || 1)))}
                  className="font-mono-num input-dark h-10 w-20 rounded-xl px-3 text-center text-sm font-bold text-amber-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Personagens ({selectedIds.length}/{characters.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIds(selectedIds.length === characters.length ? [] : characters.map((c) => c.id))
                  }
                  className="text-xs text-[var(--accent-muted)] hover:underline"
                >
                  {selectedIds.length === characters.length ? "Desmarcar todos" : "Selecionar todos"}
                </button>
              </div>
              <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-white/[0.08] bg-black/45 p-2">
                {characters.map((c) => {
                  const checked = selectedIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 transition hover:bg-white/[0.05]"
                    >
                      <span className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedIds((prev) =>
                              e.target.checked ? [...prev, c.id] : prev.filter((id) => id !== c.id),
                            )
                          }
                          className="h-4 w-4 accent-[var(--accent)]"
                        />
                        {c.name}
                      </span>
                      <span className="font-mono-num text-xs text-[var(--text-muted)]">
                        {occult ? <AwardPreview campaignId={campaign.id} id={c.id} /> : `${c.xpCurrent} XP atual`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </Modal>
      ) : null}

      {/* Quick Secret Modal */}
      {secretTarget ? (
        <Modal
          open={Boolean(secretTarget)}
          onClose={() => setSecretTarget(null)}
          title="Segredos do Mestre"
          subtitle="Notas exclusivas do Mestre sobre este personagem."
          maxWidthClass="max-w-xl"
        >
          <SecretNotesPanel
            campaignId={campaign.id}
            entityType="character"
            entityId={secretTarget.id}
            entityTitle={secretTarget.name}
          />
        </Modal>
      ) : null}

      {planner && <ScenePlanner seed={planner === true ? undefined : planner} npcs={npcs} close={() => setPlanner(null)}/>}
      {sceneSpotlightOpen ? (
        <SceneProjectionDialog open={sceneSpotlightOpen} system={campaignSystem}
          onClose={() => setSceneSpotlightOpen(false)} onSelect={projectScene} />
      ) : null}

      <VisitedPanel active={liveControlsOpen}>
        <LiveTableControlsModal
          prepareTrack={url=>{setLiveControlsOpen(false);setPlanner(url);}}
          open={liveControlsOpen}
          onClose={() => setLiveControlsOpen(false)}
          campaignId={campaign.id}
          system={campaignSystem}
        />
      </VisitedPanel>
    </div>
    </RollBridge>
    </OrdemAppearance.Provider>
  );
}

function ShieldTabs({
  label,
  shortLabels,
  segmented = false,
  stamps,
  tabs,
  active,
  select,
}: {
  label: string;
  shortLabels?: string[];
  segmented?: boolean;
  stamps?: StampKind[];
  tabs: string[];
  active: string;
  select: (tab: string) => void;
}) {
  return (
    <nav data-shield-tabs onKeyDown={navigateShieldTabs} aria-label={label} className={segmented ? "ws-segments" : "flex flex-wrap gap-1 border-b border-white/15 text-xs"}>
      {tabs.map((tab, index) => (
        <button
          type="button"
          key={tab}
          aria-keyshortcuts={label === "Mesa" && tabs[0] === "Central da Ordem" ? "Alt+" + (index + 1) : undefined}
          title={shortLabels?.[index] !== tab ? tab : undefined}
          aria-pressed={tab === active}
          onClick={() => select(tab)}
          className={segmented ? "btn-ghost-glass" : "border-b-2 border-transparent px-2 py-2.5 text-zinc-400 aria-pressed:border-[var(--accent-muted)] aria-pressed:text-white"}
        >
          {stamps?.[index] && <Stamp kind={stamps[index]} />}
          {shortLabels?.[index] ?? tab}
        </button>
      ))}
    </nav>
  );
}
