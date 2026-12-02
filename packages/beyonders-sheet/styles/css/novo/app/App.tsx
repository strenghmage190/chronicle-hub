import "../styles/index.css";
import "../../../components/_weapons.css";
import SkillTree from "../../skiltreepa/SkillTree";
import Portal from "./components/Portal";
import { SkillTreeOverlay } from "./components/SkillTreeOverlay";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  Save,
  Dice6,
  Wrench,
  ArrowLeft,
  Flame,
  Star,
  Swords,
  Sparkles,
  Waves,
  Wand2,
  Package,
  BookOpen,
  Users,
  Anchor,
  Gem,
  AlertTriangle,
  Dices,
  Edit2,
  Search,
  Plus,
  Minus,
  Languages,
  Palette,
  Ghost, // Added
  Check,
  X,
} from "lucide-react";
import { CustomizationModal } from '../../../../components/sheet/modals/CustomizationModal';
import { StatusBar } from "./components/StatusBar";
import { HumanityBar } from "./components/HumanityBar";
import { AttributesPanel } from "./components/AttributesPanel";
import { SkillsPanel } from "./components/SkillsPanel";
import { BeyonderTab } from "./components/BeyonderTab";
import { ImprovementModal } from "./components/ImprovementModal";
import { CombatTabContent } from "./components/CombatTabContent";
import { MagicTabContent } from "./components/MagicTabContent";
import { LanguagesTabContent } from "./components/LanguagesTabContent";
import { InventoryTabContent } from "./components/InventoryTabContent";
import { NotesTabContent } from "./components/NotesTabContent";
import { ResourcesTabContent } from "./components/ResourcesTabContent";
import { SefirahTabContent } from "./components/SefirahTabContent";
import { AncorasTabContent, type AncorasData, type RemorsoRollRequest, type RemorsoTestSnapshot } from "./components/AncorasTabContent";
import { AntecedentesTabContent } from "./components/AntecedentesTabContent";
import { PAPanel } from "./components/PAPanel";
import { CorruptionPanel } from "./components/CorruptionPanel";
import { ShadowsTabContent } from "./components/ShadowsTabContent"; // Added
import { characterData as fallbackData } from "./data/characterData";
import { paRequirementsBySequence, initialHabilidadesState } from "../../../../constants";
import { caminhosData } from "../../../../data/beyonders-data";
import {
  ARMAS_UMA_MAO, ARMAS_HASTE, LAMINAS_PESADAS, ARMAS_ESMAGADORAS,
  ARMAS_EXOTICAS, ARMAS_DISPARO_UMA_MAO, ARMAS_DISPARO_DUAS_MAOS,
  ARMADURAS, ESCUDOS,
  type Weapon, type Armor,
} from "../../../../data/equipment";
import { computeDerivedFromPrimary, getActiveLanguageDefinitions, getLanguageSkillBonus } from "../../../../utils/calculations";
import { getPathwayDomainVocabulary } from "../../../../data/pathway-domain-vocabulary";
import { GrayFogParticles } from "./components/GrayFogParticles";
import { mudarTemaJogador } from "../../../../utils/themeUtils";
import { SefirotAvatar } from "./components/SefirotAvatar";
import { MythicalFormModal } from "./components/MythicalFormModal";
import { NarrativeDiceRoller } from "../../../../src/features/narrative-dice/components/NarrativeDiceRoller";
import { ImmersionEffects } from "../../../../components/sheet/ImmersionEffects";
import { SalvationModal } from "../../../../components/sheet/modals/SalvationModal";
// SkillTree is now served in a standalone page (novo-arvore.html).
import { toast, Toaster } from "sonner";
import { calcMaxDeathClockTicks } from "../../../../utils/agoniaLogic";

import { PathwayManager } from "./components/PathwayManager";
import type { Permissions } from "./components/PathwayManager";
import { RedoSkillsModal } from "./components/RedoSkillsModal";
import { AwakeningModal } from "./components/AwakeningModal";
import {
  ATTR_TOKENS,
  ATTR_KEYS_FOR_AWAKENING,
  normalizeSkillName,
  canonicalSkillName,
  getAttrValue,
  mapSkillsGerais,
  mapSkillsSociais,
  mapSkillsInvestigativas,
  getPrimaryPathway,
  hasMagicData,
  buildMagicFromLegacy,
  hasAntecedentesData,
  buildAntecedentesFromLegacy,
  hasAncorasData,
  buildAncorasFromLegacy
} from "./utils/characterMapping";

// ── App ───────────────────────────────────────────────────────────────────────

type TabKey =
  | "combate"
  | "beyonder"
  | "sefirah"
  | "magia"
  | "linguas"
  | "skilltree"
  | "inventario"
  | "historico"
  | "antecedentes"
  | "ancoras"
  | "recursos"
  | "sombras"; // Added

const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: "combate", label: "Combate", icon: Swords },
  { key: "beyonder", label: "Beyonder", icon: Sparkles },
  { key: "magia", label: "Magia", icon: Wand2 },
  { key: "linguas", label: "Linguas", icon: Languages },
  { key: "inventario", label: "Inventario", icon: Package },
  { key: "historico", label: "Historico", icon: BookOpen },
  { key: "antecedentes", label: "Antecedentes", icon: Users },
  { key: "ancoras", label: "Ancoras", icon: Anchor },
  { key: "recursos", label: "Dados", icon: Dices },
];

import type { SheetProps } from "../../../../contract";

function SheetTabs({ activeTabs, renderTabContent }: {
  activeTabs: typeof tabs;
  renderTabContent: (tab: TabKey, select: (tab: TabKey) => void) => React.ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("beyonder");
  useEffect(() => {
    if (activeTabs.some((tab) => tab.key === activeTab)) return;
    setActiveTab(activeTabs[0]?.key ?? "beyonder");
  }, [activeTab, activeTabs]);
  return (
    <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/60 backdrop-blur-sm overflow-hidden">
      {/* Tab Navigation */}
      <nav
        className="flex overflow-x-auto border-b border-zinc-800/60 px-1 select-none touch-pan-x pr-8"
        role="tablist"
        aria-label="Abas da ficha"
      >
        {activeTabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            role="tab"
            id={`tab-${key}`}
            aria-selected={activeTab === key}
            aria-controls={`tab-panel-${key}`}
            tabIndex={activeTab === key ? 0 : -1}
            className={`flex items-center gap-1 px-2.5 py-2 text-[11px] whitespace-nowrap transition-all relative shrink-0 ${
              activeTab === key ? "text-red-400" : "text-zinc-600 hover:text-zinc-400"
            }`}
          >
            <Icon className="w-3 h-3" />
            <span>{label}</span>
            {activeTab === key && (
              <div className="absolute bottom-0 left-1.5 right-1.5 h-0.5 bg-red-500 rounded-full" />
            )}
          </button>
        ))}
      </nav>

      {/* Tab Content */}
      <div
        id={`tab-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="p-4 max-h-[calc(100vh-160px)] overflow-y-auto"
      >
        {renderTabContent(activeTab, setActiveTab)}
      </div>
    </div>
  );
}

export default function App({ openDiceRequested, agent, campaignId: propCampaignId, saveStatus, saveNow, updateCharacter, updateAgent, permissions: rawPermissions, goBackToAgents, handleFinalizeRoll, uploadAvatar, secretRoll, onSecretRollChange }: SheetProps) {
  const permissions: Permissions = {
    max_pathways: rawPermissions.max_pathways ?? 1,
    can_see_pathway_aeon: rawPermissions.can_see_pathway_aeon ?? false,
    can_see_pathway_veu: rawPermissions.can_see_pathway_veu ?? false,
    can_see_pathway_patriarca: rawPermissions.can_see_pathway_patriarca ?? false,
    can_see_pathway_devorador: rawPermissions.can_see_pathway_devorador ?? false,
    can_use_sefirah: rawPermissions.can_use_sefirah ?? false,
    max_sefirahs: rawPermissions.max_sefirahs ?? 1,
    allowed_sefirah_ids: rawPermissions.allowed_sefirah_ids ?? [],
  };


  const [showSkillTree, setShowSkillTree] = useState<boolean>(false);
  const [sidebarTab, setSidebarTab] = useState<"skills" | "pa" | "corruption">("skills");
  const [mythicalFormOpen, setMythicalFormOpen] = useState(false);
  const [isMythicalFormActive, setIsMythicalFormActive] = useState(false);
  const [pathwaySelectorOpen, setPathwaySelectorOpen] = useState(false);
  const [improvementModalOpen, setImprovementModalOpen] = useState(false);
  const [improvementModalIsBoon, setImprovementModalIsBoon] = useState(false);
  const [improvementModalPathway, setImprovementModalPathway] = useState<string | null>(null);
  // State to keep original values when activating a mythical form so we can revert
  const [originalState, setOriginalState] = useState<{ attributes?: Record<string, number>; maxVitality?: number } | null>(null);
  const [activeMythicalForm, setActiveMythicalForm] = useState<any | null>(null);
  const [diceRollerOpen, setDiceRollerOpen] = useState(false);
  useEffect(() => {
    if (!openDiceRequested) return;
    setNarrativeDiceConfig(null);
    setDiceRollerOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.delete("dados");
    window.history.replaceState(null, "", url);
  }, [openDiceRequested]);
  const [customizationOpen, setCustomizationOpen] = useState(false);
  const [awakeningModalOpen, setAwakeningModalOpen] = useState(false);
  const [redoSkillsOpen, setRedoSkillsOpen] = useState(false);
  const [resolvedAvatarUrl, setResolvedAvatarUrl] = useState('');
  const [narrativeDiceConfig, setNarrativeDiceConfig] = useState<{
    clickedSkillName?: string;
    clickedSkillPool?: number;
    clickedAttrPool?: number;
    clickedSkillBonus?: number;
    rollBuffOptions?: Array<{
      id: string;
      name: string;
      skillBonus?: number;
      attributeBonus?: number;
      selected?: boolean;
    }>;
    sequence?: number;
    attributeValue?: number;
    actionName?: string;
    damageFormula?: string;
    damageFlatBonus?: number;
    rollContext?: {
      type: "remorso";
      humanityPool: number;
      difficulty: number;
      criticalAnchorId?: string;
    } | {
      type: "forja";
      onRollComplete: (sucessos: number, corrupcoes: number, atuacoes: number) => void;
    } | {
      type: "lutar_sangrando";
    };
    forceArcaneOnly?: boolean;
  } | null>(null);

  const resolveRemorsoOutcome = ({
    successes,
    corruption,
    humanityPool,
    difficulty,
    criticalAnchorId,
    dice,
    forceCritical = false,
  }: {
    successes: number;
    corruption: number;
    humanityPool: number;
    difficulty: number;
    criticalAnchorId?: string;
    dice: Array<{ value: number; symbols: string[] }>;
    forceCritical?: boolean;
  }) => {
    const safeSuccesses = Math.max(0, Number(successes || 0));
    const safeCorruption = Math.max(0, Number(corruption || 0));
    const safeHumanityPool = Math.max(0, Number(humanityPool || 0));
    const safeDifficulty = Math.max(1, Number(difficulty || 1));

    const outcome: RemorsoTestSnapshot["outcome"] = forceCritical
      ? "criticalFailure"
      : safeSuccesses >= safeDifficulty
      ? "success"
      : safeSuccesses === 0 && safeCorruption > 0
      ? "criticalFailure"
      : "failure";

    const currentAncoras = ((d as any).ancorasData ?? { anchors: [], dogmas: ["", "", ""], maculas: 0 }) as AncorasData;
    const currentAnchors = currentAncoras.anchors ?? [];

    let nextAnchors = currentAnchors;
    let affectedAnchorId: string | undefined;

    if (outcome === "criticalFailure") {
      const targetAnchor = currentAnchors.find((anchor) => anchor.id === criticalAnchorId)
        ?? currentAnchors.find((anchor) => anchor.status !== "grief")
        ?? null;

      if (targetAnchor) {
        affectedAnchorId = targetAnchor.id;
        const griefNote = `Falha crítica no Teste de Remorso em ${new Date().toLocaleDateString("pt-BR")}.`;
        nextAnchors = currentAnchors.map((anchor) => {
          if (anchor.id !== targetAnchor.id) return anchor;
          return {
            ...anchor,
            status: "grief",
            notes: anchor.notes?.trim() ? `${anchor.notes}\n${griefNote}` : griefNote,
          };
        });
      }
    }

    const snapshot: RemorsoTestSnapshot = {
      id: `remorso-${Date.now()}`,
      rolledAt: new Date().toISOString(),
      humanityPool: safeHumanityPool,
      difficulty: safeDifficulty,
      successes: safeSuccesses,
      corruption: safeCorruption,
      outcome,
      dice,
      affectedAnchorId,
    };

    const nextAncoras: AncorasData = {
      ...currentAncoras,
      anchors: nextAnchors,
      maculas: 0,
      sessionMaculas: [],
      lastRemorsoTest: snapshot,
    };

    if (outcome === "failure" || outcome === "criticalFailure") {
      const nextHumanity = Math.max(0, d.humanity - 1);
      const nextDivinity = Math.min(10, d.divinity + 1);
      updateCharacter({ ancorasData: nextAncoras, humanity: nextHumanity, divinity: nextDivinity });
      return;
    }

    updateCharacter({ ancorasData: nextAncoras });
  };

  const allPathwaysMap = useMemo(() =>
    caminhosData.reduce((acc, p) => { acc[p.pathway] = p; return acc; }, {} as Record<string, any>)
  , []);

  const setPathway = (primary: string, secondary: string[] = []) => updateCharacter({ pathways: { primary, secondary }, pathway: primary });

  const hasLegacySkills = useMemo(() => {
    if (!agent) return false;
    const habs = agent.habilidades ?? agent.character?.habilidades;
    return !habs?.sociais || !Array.isArray(habs.sociais) || habs.sociais.length === 0;
  }, [agent]);

  const narrativeRollBuffFallback = useMemo(
    () => {
      const manual = ((agent?.character?.combat?.activeBuffs ?? []) as any[])
        .filter((buff) => buff?.isActive)
        .map((buff) => ({
          id: String(buff.id),
          name: String(buff.name || "Buff"),
          skillBonus:
            buff.kind === "skill_bonus" || buff.kind === "attack_pool_bonus"
              ? Number(buff.value || 0)
              : 0,
          attributeBonus:
            buff.kind === "attribute_bonus" || buff.kind === "attack_pool_bonus"
              ? Number(buff.value || 0)
              : 0,
          selected: false,
        }));

      const selectedLangEffectIds = new Set(agent?.character?.combat?.selectedLanguageEffectIds ?? []);
      const activeLangDefs = getActiveLanguageDefinitions(agent);
      const language = activeLangDefs.flatMap(({ definition }) =>
        definition.effects.map((effect, idx) => {
          const effectId = `lang:${definition.id}:${effect.type}:${effect.target || "all"}:${idx}`;
          if (!selectedLangEffectIds.has(effectId)) return null;
          const target = normalizeSkillName(effect.target || '');
          const isAttr = ATTR_TOKENS.has(target);
          const isSkillBonus = effect.type === 'skill_bonus';
          const providesDice = ['skill_bonus', 'resistance_bonus', 'ritual_activation_bonus', 'ritual_difficulty_reduction'].includes(effect.type);
          return {
            id: effectId,
            name: `${definition.name} · ${effect.note || effect.type}${isSkillBonus ? '' : ' (situacional)'}`,
            skillBonus: providesDice ? (isAttr ? 0 : Number(effect.value || 0)) : 0,
            attributeBonus: providesDice ? (isAttr ? Number(effect.value || 0) : 0) : 0,
            selected: false,
          };
        })
      ).filter(Boolean) as Array<{
        id: string;
        name: string;
        skillBonus?: number;
        attributeBonus?: number;
        selected?: boolean;
      }>;

      return [...manual, ...language];
    },
    [agent],
  );

  // ── local pathway state (always reactive, even without a loaded agent) ──────
  const [localPrimary, setLocalPrimary] = useState<string>('');
  const [localSecondary, setLocalSecondary] = useState<string[]>([]);

  const persistedPrimaryPathway = useMemo(() => getPrimaryPathway(agent), [agent]);
  const activePrimaryPathway = localPrimary || persistedPrimaryPathway || '';
  const isBoonCharacter = useMemo(() => {
    const norm = activePrimaryPathway.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    return norm === 'CAMINHO DO DEVORADOR' || norm === 'CAMINHO DO PATRIARCA';
  }, [activePrimaryPathway]);
  const isMundaneCharacter = Boolean(agent?.character?.isMundane) && !activePrimaryPathway;

  // ── Resolve avatar storage paths → choose correct state-based avatar ────────
  useEffect(() => {
    const customization = agent?.customization;
    const ch = agent?.character ?? {};

    const resolveOne = (raw: string): string => {
      if (!raw) return '';
      if (raw.startsWith('http')) return raw;
      return raw.startsWith("/") ? raw : "";
    };

    const healthy   = resolveOne(customization?.avatarHealthy || customization?.avatarUrl || ch.avatarUrl || '');
    const hurt      = resolveOne(customization?.avatarHurt || '');
    const disturbed = resolveOne(customization?.avatarDisturbed || '');
    const insane    = resolveOne(customization?.avatarInsane || '');

    const vitality: number    = ch.vitality    ?? 0;
    const maxVitality: number = ch.maxVitality ?? 1;
    const humanity: number    = ch.humanity    ?? 10;
    const divinity: number    = ch.divinity    ?? 0;

    const vitalityPct = maxVitality > 0 ? (vitality / maxVitality) * 100 : 100;

    let chosen = healthy;
    if (vitality <= 0 || vitalityPct < 30) {
      chosen = hurt || healthy;
    } else if (humanity <= 2) {
      chosen = insane || disturbed || healthy;
    } else if (divinity >= 8) {
      chosen = disturbed || insane || healthy;
    }

    setResolvedAvatarUrl(chosen || '');
  }, [
    agent?.customization?.avatarHealthy,
    agent?.customization?.avatarHurt,
    agent?.customization?.avatarDisturbed,
    agent?.customization?.avatarInsane,
    agent?.customization?.avatarUrl,
    agent?.character?.avatarUrl,
    agent?.character?.vitality,
    agent?.character?.maxVitality,
    agent?.character?.humanity,
    agent?.character?.divinity,
  ]);

  // =======================================================
  // DETECÇÃO AUTOMÁTICA DE AGONIA E RELÓGIO DA MORTE
  // =======================================================
  useEffect(() => {
    if (!agent) return;
    const ch = agent.character;
    const isMundane = isMundaneCharacter;
    const vitality = ch?.vitality ?? 0;
    const inAgonia = ch?.inAgonia ?? false;
    const vigor = agent.attributes?.vigor ?? 0;

    if (vitality === 0 && !isMundane && !inAgonia) {
      const maxTicks = calcMaxDeathClockTicks(vigor);
      updateCharacter({
        inAgonia: true,
        deathClockTicks: maxTicks,
        deathClockMaxTicks: maxTicks,
        cantoDoCisne: false
      });
      toast.warning("O Limiar da Agonia", {
        description: "Seu coração parou! O Relógio da Morte foi ativado."
      });
    }
  }, [agent?.character?.vitality, isMundaneCharacter, agent?.character?.inAgonia, agent?.attributes?.vigor, agent?.character?.name]);

  // Sync from agent whenever it loads / changes
  useEffect(() => {
    if (agent) {
      const p = getPrimaryPathway(agent);
      if (p) setLocalPrimary(p);
      setLocalSecondary(agent.character?.pathways?.secondary ?? []);
    }
    // When agent is null (loading) leave localPrimary as '' — don't set it to
    // fallbackData.pathway because that truthy string would shadow the real
    // primaryPathway from agent in the useMemo lookup below.
  }, [agent]);

  // =======================================================
  // CORREÇÃO AUTOMÁTICA DE PARTÍCULAS INATAS
  // Sincroniza partículas inatas de acordo com a sequência atual
  // e de acordo com os Caminhos vinculados ao personagem.
  // =======================================================
  useEffect(() => {
    if (!agent) return;

    // Use Number() to ensure string sequence from DOM maps to number
    const currentSequence = Number(agent.character?.sequence ?? 9);

    const NAME_ALIASES: Record<string, string> = {
      'CAMINHO DO GIGANTE': 'CAMINHO DO GIGANTE DO CREPÚSCULO',
      'CAMINHO DO CAÇADOR': 'CAMINHO DO PADRE VERMELHO',
      'CAMINHO DO AEON ETERNO': 'CAMINHO DO ABISMO',
      'CAMINHO DO ÉON ETERNO': 'CAMINHO DO ABISMO',
    };
    const resolvePathwayKey = (name: string) => {
      const upper = name.toUpperCase().trim();
      return NAME_ALIASES[upper] ?? name;
    };

    let allCharPathways: string[] = [];
    if (agent.character?.pathways?.primary) {
      allCharPathways.push(agent.character.pathways.primary);
      if (Array.isArray(agent.character.pathways.secondary)) {
        allCharPathways.push(...agent.character.pathways.secondary);
      }
    } else if (agent.character?.pathway) {
      allCharPathways = Array.isArray(agent.character.pathway)
        ? agent.character.pathway
        : [agent.character.pathway];
    }

    const allExpectedParticles: Array<{ name: string; translation: string; type: string; pathway: string; sequence: number }> = [];
    const validNamesMap = new Map<string, number>();

    for (const pw of allCharPathways) {
      const resolved = resolvePathwayKey(pw);
      const vocab = getPathwayDomainVocabulary(resolved).filter(p => p.sequence >= currentSequence);
      if (vocab.length > 0) {
        for (const p of vocab) {
          const lowerName = p.name.toLowerCase();
          if (!validNamesMap.has(lowerName)) {
            validNamesMap.set(lowerName, p.sequence);
            allExpectedParticles.push({ ...p, pathway: resolved, sequence: p.sequence });
          }
        }
      }
    }

    const currentInnate = (agent.learnedParticles || []).filter(
      (p: Record<string, any>) => p.acquisitionMethod === 'innate' || p.isDomain
    );
    const currentInnateNames = currentInnate.map((p: Record<string, any>) => (p.name || '').toLowerCase());

    const allExpectedPresent = allExpectedParticles.every(cp =>
      currentInnateNames.includes(cp.name.toLowerCase())
    );
    const hasInvalidParticle = currentInnate.some(
      (p: Record<string, any>) => !validNamesMap.has((p.name || '').toLowerCase())
    );

    if (allExpectedPresent && !hasInvalidParticle) {
       return; // Already perfectly synchronized
    }

    const otherParticles = (agent.learnedParticles || []).filter(
      (p: Record<string, any>) => p.acquisitionMethod !== 'innate' && !p.isDomain
    );

    const newInnate = allExpectedParticles.map(p => ({
      id: Date.now() + Math.random() + p.sequence,
      name: p.name,
      palavra: p.translation,
      type: p.type || 'Função',
      description: `Partícula inata — ${p.translation} (Seq. ${p.sequence})`,
      isDomain: true,
      acquisitionMethod: 'innate' as const,
    }));

    updateAgent({ learnedParticles: [...newInnate, ...otherParticles] });
  }, [agent, updateAgent]);

  // dummy so TS knows d shape; real computation below
  const d = useMemo(() => {
    if (!agent) return fallbackData;
    const ch = agent.character ?? {};
    const attrs: Record<string, number> = agent.attributes ?? {};
    const v = (k: string) => attrs[k] ?? 0;

    const primaryPathway = getPrimaryPathway(agent);
    const sequence: number = ch.sequence ?? fallbackData.sequence;
    const avatarUrl = agent.customization?.avatarUrl ?? ch.avatarUrl ?? fallbackData.avatarUrl;

    // Compute max values from pathway formula (same as CharacterSheetPage derivedStats).
    // Use localPrimary (optimistic user action) only when it was set by explicit user
    // interaction. Use primaryPathway (parsed from agent record) as the authoritative
    // source so a stale '' or wrong fallback default can never shadow the real value.
    const activePrimary = localPrimary || primaryPathway;
    const normActivePrimary = (activePrimary || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const isBoon = normActivePrimary === 'CAMINHO DO DEVORADOR' || normActivePrimary === 'CAMINHO DO PATRIARCA';
    const pathwayData = caminhosData.find((p) => p.pathway === activePrimary);
    let maxVitality = ch.maxVitality ?? fallbackData.vitality.max;
    let maxSpirituality = ch.maxSpirituality ?? fallbackData.spirituality.max;
    const manualMaxVitality = typeof (ch as any).customMaxVitality === 'number' ? (ch as any).customMaxVitality : null;
    const manualMaxSpirituality = typeof (ch as any).customMaxSpirituality === 'number' ? (ch as any).customMaxSpirituality : null;
    if (pathwayData) {
      try {
        // Ensure sequence is always a number (undefined → seq 9 = starting level)
        const derived = computeDerivedFromPrimary(
          {
            attributes: attrs,
            character: { ...ch, sequence: isBoon ? (ch.boonSequence ?? 9) : (ch.sequence ?? 9) },
            protections: agent.protections ?? [],
          } as any,
          pathwayData,
        );
        // Guard against NaN (e.g. from missing attributes)
        if (manualMaxVitality == null && typeof derived.maxVitality === 'number' && !isNaN(derived.maxVitality) && derived.maxVitality > 0)
          maxVitality = derived.maxVitality;
        if (manualMaxSpirituality == null && typeof derived.maxSpirituality === 'number' && !isNaN(derived.maxSpirituality) && derived.maxSpirituality > 0)
          maxSpirituality = derived.maxSpirituality;
      } catch { /* keep stored values as fallback */ }
    }

    if (manualMaxVitality != null && manualMaxVitality > 0) {
      maxVitality = manualMaxVitality;
    }
    if (manualMaxSpirituality != null && manualMaxSpirituality > 0) {
      maxSpirituality = manualMaxSpirituality;
    }

    // Vitality: default current to max if never stored (new character)
    const vitCurrent = typeof ch.vitality === 'number' && !isNaN(ch.vitality)
      ? Math.min(ch.vitality, maxVitality)
      : maxVitality;
    const vitality = { current: vitCurrent, max: maxVitality };

    // Spirituality: same pattern
    const spiCurrent = typeof ch.spirituality === 'number' && !isNaN(ch.spirituality)
      ? Math.min(ch.spirituality, maxSpirituality)
      : maxSpirituality;
    const spirituality = { current: spiCurrent, max: maxSpirituality };
    const humanity: number = ch.humanity ?? fallbackData.humanity;
    const divinity: number = ch.divinity ?? fallbackData.divinity;

    // Per rules: max Willpower = current Humanity level (not pathway formula)
    const maxWillpower = humanity;
    const willpower = {
      current: Math.min(ch.willpower ?? ch.willPoints ?? fallbackData.willpower.current, maxWillpower),
      max: maxWillpower,
    };
    // Whisper points: current available (not spent). Stored as current available, max = divinity.
    const whisperPoints = Math.min(ch.whisperPoints ?? divinity, Math.max(1, divinity));

    // Corruption stage auto-derived from divinity (no manual storage needed)
    const corruptionStage =
      divinity >= 10 ? 'Rampager' :
      divinity >= 9  ? 'Beira do Abismo' :
      divinity >= 7  ? 'Metamorfose' :
      divinity >= 5  ? 'Intrusão' :
      divinity >= 3  ? 'Sussurros' :
                       'Estável';
    const corruptionTest = divinity >= 9 ? '3 Sucessos' : '1 Sucesso';
    const corruption = { stage: corruptionStage, test: corruptionTest };

    const attributes = {
      fisicos: [
        { name: "Forca", value: v('forca') },
        { name: "Destreza", value: v('destreza') },
        { name: "Vigor", value: v('vigor') },
      ],
      sociais: [
        { name: "Carisma", value: v('carisma') },
        { name: "Manipulacao", value: v('manipulacao') },
        { name: "Autocontrole", value: v('autocontrole') },
      ],
      mentais: [
        { name: "Percepcao", value: v('percepcao') },
        { name: "Inteligencia", value: v('inteligencia') },
        { name: "Raciocinio", value: v('raciocinio') },
      ],
      espiritual: [{ name: "Espiritualidade", value: v('espiritualidade') }],
    };

    const rawGerais = agent.habilidades?.gerais ?? ch.habilidades?.gerais ?? ch.skillsGerais;
    const rawSociais = agent.habilidades?.sociais ?? ch.habilidades?.sociais ?? ch.skillsSociais ?? [];
    const rawInvestigativas = agent.habilidades?.investigativas ?? ch.habilidades?.investigativas ?? ch.skillsInvestigativas;
    const skillsGerais = mapSkillsGerais(rawGerais, attrs);
    const skillsSociais = mapSkillsSociais(rawSociais, attrs);
    const skillsInvestigativas = mapSkillsInvestigativas(rawInvestigativas, attrs);

    const rawOcultismo = agent.habilidades?.ocultismo ?? ch.habilidades?.ocultismo ?? ch.ocultismo;
    const ocultismo = rawOcultismo
      ? {
          pts: rawOcultismo.pts ?? rawOcultismo.points ?? fallbackData.ocultismo.pts,
          maxPts: rawOcultismo.maxPts ?? fallbackData.ocultismo.maxPts,
          attr: rawOcultismo.attr ?? 'INT',
          especializacao: rawOcultismo.especializacao ?? null,
          total: getAttrValue(attrs, rawOcultismo.attr ?? 'INT') + (rawOcultismo.pts ?? rawOcultismo.points ?? fallbackData.ocultismo.pts),
        }
      : fallbackData.ocultismo;

    const paAvailable = ch.paDisponivel ?? ch.pa ?? fallbackData.pa.available;
    const paSpent = ch.paTotalGasto ?? fallbackData.pa.spent;
    const pa = { available: paAvailable, spent: paSpent };
    const digestion = {
      current: paAvailable + paSpent,
      target: paRequirementsBySequence[sequence] || 999,
      sequence,
    };

    const rawAbilities = ch.habilidadesBeyonder ?? ch.innateAbilities;
    const innateAbilities =
      Array.isArray(rawAbilities) && rawAbilities.length > 0
        ? rawAbilities.map((a: any) => ({
            name: a.name,
            seq: a.seq ?? a.sequence ?? '?',
            desc: a.desc ?? a.description ?? '',
          }))
        : [];

    // Determine the correct Mythical Form "stage" (complete vs incomplete)
    let mythicalForm: any = { name: 'Forma Mística', tempHpBonus: 0, sanityCostPerTurn: 0, attributeBoosts: {}, abilities: [] };
    if (pathwayData?.mythicalForm) {
      mythicalForm = sequence <= 2 ? pathwayData.mythicalForm.complete : pathwayData.mythicalForm.incomplete;
    } else if ((pathwayData as any)?.formaMitica) {
      // Legacy formaMitica -> convert to MythicalFormStage shape
      const legacy = (pathwayData as any).formaMitica as any;
      const attributeBoosts: Record<string, number> = {};
      if (legacy.bonus) {
        legacy.bonus.split(/[.,]/).forEach((part: string) => {
          const m = part.trim().match(/([+-]?\d+)\s+([A-Za-zÀ-ÿ]+)/);
          if (m) {
            const rawAttr = m[2];
            const value = parseInt(m[1], 10);
            const normalized = rawAttr.normalize("NFD").replace(/[-\u036f]/g, "").toLowerCase();
            const map: Record<string, string> = {
              'força': 'forca', 'forca': 'forca',
              'destreza': 'destreza',
              'vigor': 'vigor',
              'carisma': 'carisma',
              'manipulação': 'manipulacao', 'manipulacao': 'manipulacao',
              'autocontrole': 'autocontrole',
              'percepção': 'percepcao', 'percepcao': 'percepcao',
              'inteligência': 'inteligencia', 'inteligencia': 'inteligencia',
              'raciocínio': 'raciocinio', 'raciocinio': 'raciocinio',
              'espiritualidade': 'espiritualidade'
            };
            const key = map[normalized];
            if (key) attributeBoosts[key] = (attributeBoosts[key] || 0) + value;
          }
        });
      }
      const abilities = (legacy.poderes || []).map((p: any) => ({ name: `${p.tipo}: ${p.nome}`, desc: p.desc }));
      mythicalForm = { tempHpBonus: 0, attributeBoosts, abilities, sanityCostPerTurn: legacy.sanityCostPerTurn ?? 0 };
    }

    const pathwayColor: string = ch.pathwayColor ?? '#9c27b0';
    const pathwayCategory: string = pathwayData?.category ?? '';

    const combat = ch.combat ?? { initiativePool: 0, absorptionPool: 0, protections: [], attacks: [] };
    const legacyMagic = buildMagicFromLegacy(agent, ch);
    // Mescla ch.magic com legacyMagic: garante que partículas do learnedParticles legado
    // não sejam perdidas quando ch.magic existe mas tem grupos vazios.
    const magic = (() => {
      const base: { rituais: any[]; particles: { innate: any[]; universal: any[]; studied: any[]; revelation: any[] } } = hasMagicData(ch.magic)
        ? ch.magic
        : (legacyMagic ?? { rituais: [], particles: { innate: [], universal: [], studied: [], revelation: [] } });
      if (!legacyMagic || !ch.magic) return base as any;
      // Se ch.magic existe mas veio de dados novos, complementa com partículas legadas sem duplicar
      const knownIds = new Set<number | string>();
      const knownNames = new Set<string>();
      const addKnown = (list: any[]) => list.forEach((p: any) => { if (p.id != null) knownIds.add(p.id); if (p.name) knownNames.add(String(p.name).toLowerCase()); });
      (['innate', 'universal', 'studied', 'revelation'] as const).forEach(k => addKnown(base.particles[k] ?? []));
      const mergeList = (baseList: any[], legacyList: any[]) => [
        ...baseList,
        ...legacyList.filter((p: any) => !(p.id != null && knownIds.has(p.id)) && !knownNames.has(String(p.name ?? '').toLowerCase())),
      ];
      return {
        ...base,
        particles: {
          innate:      mergeList(base.particles.innate      ?? [], legacyMagic.particles.innate      ?? []),
          universal:   mergeList(base.particles.universal   ?? [], legacyMagic.particles.universal   ?? []),
          studied:     mergeList(base.particles.studied     ?? [], legacyMagic.particles.studied     ?? []),
          revelation:  mergeList(base.particles.revelation  ?? [], legacyMagic.particles.revelation  ?? []),
        },
      } as any;
    })();
    const inventory = ch.inventory ?? { items: [], diagrams: [], artifacts: [], money: { libras: 0, soli: 0, pennies: 0 } };
    const notes = ch.notes ?? { aparencia: ch.aparencia ?? '', personalidade: ch.personalidade ?? '', historico: ch.historico ?? '', objetivo: ch.objetivo ?? '', ancoras: ch.ancoras ?? '', anotacoes: ch.anotacoes ?? '' };
    const legacyAncoras = buildAncorasFromLegacy(agent, ch);
    const ancorasData: AncorasData = hasAncorasData(ch.ancorasData)
      ? ch.ancorasData
      : (legacyAncoras ?? { anchors: [], dogmas: ['', '', ''], maculas: 0 });
    const legacyAntecedentes = buildAntecedentesFromLegacy(agent);
    const antecedentes = hasAntecedentesData(ch.antecedentes)
      ? ch.antecedentes
      : (legacyAntecedentes ?? { backgrounds: [], afiliacoes: [], pointsAvailable: 5, pointsTotal: 5 });
    const resources = ch.resources ?? { assimilationDice: 3, sequence };

    const corruptionStageIndex =
      divinity >= 9 ? 4 :
      divinity >= 7 ? 3 :
      divinity >= 5 ? 2 :
      divinity >= 3 ? 1 : 0;
    const STAGE_DEFS = [
      { stage: 0, name: 'Estável',          desc: 'Nenhum efeito. Este é o estado base.' },
      { stage: 1, name: 'Os Sussurros',    desc: 'Anomalia Menor. -1 dado (d10) em Empatia e Autocontrole.' },
      { stage: 2, name: 'A Intrusão',      desc: 'Compulsão Maior. Dado do Arcano (d12) instável.' },
      { stage: 3, name: 'A Metamorfose',   desc: 'Agir contra a Compulsão custa 1 Ponto de Vontade.' },
      { stage: 4, name: 'Beira do Abismo', desc: 'Teste de Controle requer 3 Sucessos. Queda iminente.' },
    ];
    const corruptionStages = STAGE_DEFS.map((s) => ({ ...s, active: s.stage === corruptionStageIndex }));

    return {
      ...fallbackData,
      name: ch.name ?? fallbackData.name,
      pathway: activePrimary || (ch.isMundane ? 'MUNDANO' : ''),
      pathwayColor,
      pathwayCategory,
      sequence,
      avatarUrl,
      vitality,
      spirituality,
      humanity,
      divinity,
      willpower,
      whisperPoints,
      corruption,
      corruptionStages,
      corruptionStageIndex,
      attributes,
      skillsGerais,
      skillsSociais,
      skillsInvestigativas,
      ocultismo,
      pa,
      digestion,
      innateAbilities,
      mythicalForm,
      combat,
      magic,
      inventory,
      notes,
      ancorasData,
      antecedentes,
      resources,
      // Expose raw character so ImprovementModal can access boon fields
      // (boonPaAvailable, boonPaSpent, boonSequence, etc.)
      character: ch,
    };
  }, [agent, localPrimary]);



  const currentSkillTreePathwayData = useMemo(() => {
    if (!agent) return null;
    const activePrimary = localPrimary || getPrimaryPathway(agent);
    if (!activePrimary) return null;
    return caminhosData.find((pathway) => pathway.pathway === activePrimary) ?? null;
  }, [agent, localPrimary]);

  const availableSkillTreePaths = useMemo(() => {
    const structuredPrimary = agent?.character?.pathways?.primary;
    const structuredSecondary = Array.isArray(agent?.character?.pathways?.secondary)
      ? agent.character.pathways.secondary
      : [];

    const legacyPathways = Array.isArray(agent?.character?.pathway)
      ? agent.character.pathway
      : agent?.character?.pathway
        ? [agent.character.pathway]
        : [];

    const optimisticOwned = [localPrimary, ...localSecondary].filter(Boolean);
    const persistedOwned = structuredPrimary
      ? [structuredPrimary, ...structuredSecondary]
      : legacyPathways;

    return Array.from(
      new Set(
        [...optimisticOwned, ...persistedOwned]
          .filter(Boolean)
          .map((value) => String(value))
      )
    );
  }, [agent, localPrimary, localSecondary]);

  const canAccessSefirahTab = Boolean(permissions.can_use_sefirah);
  const activeTabs = useMemo(() => {
    const list = [...tabs];
    if (canAccessSefirahTab) {
      const insertIndex = list.findIndex((t) => t.key === "magia");
      const sefirahTab = { key: "sefirah" as TabKey, label: "Sefirah", icon: Waves };
      if (insertIndex >= 0) {
        list.splice(insertIndex, 0, sefirahTab);
      } else {
        list.push(sefirahTab);
      }
    }
    const pathways = [
      (d.pathway || '').toUpperCase(),
      ...localSecondary.map(s => s.toUpperCase())
    ];
    const isEnforcado = pathways.some(p => p.includes('ENFORCADO'));
    if (isEnforcado) {
      list.push({ key: "sombras", label: "Sombras", icon: Ghost });
    }
    return list;
  }, [d.pathway, localSecondary, canAccessSefirahTab]);



  const pathwayColor: string = (d as any).pathwayColor ?? '#9c27b0';

  // Apply pathway theme color to CSS variable whenever pathway changes
  useEffect(() => {
    mudarTemaJogador(pathwayColor);
  }, [localPrimary, pathwayColor]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pathway management — update local state immediately, persist if agent is loaded
  const handleSetPrimary = (pathway: string) => {
    const newSec = [...localSecondary.filter((p) => p !== pathway), localPrimary]
      .filter((p) => p && p !== pathway);
    setLocalPrimary(pathway);
    setLocalSecondary(newSec);
    setPathway(pathway, newSec);
    updateCharacter({ isMundane: false });
    setPathwaySelectorOpen(false);
  };

  const handleAddSecondary = (pathway: string) => {
    if (localSecondary.includes(pathway) || pathway === localPrimary) return;
    const newSec = [...localSecondary, pathway];
    setLocalSecondary(newSec);
    setPathway(localPrimary, newSec);
  };

  const handleRemoveSecondary = (pathway: string) => {
    const newSec = localSecondary.filter((p) => p !== pathway);
    setLocalSecondary(newSec);
    setPathway(localPrimary, newSec);
  };

  const handleRemovePrimary = () => {
    const newPrimary = localSecondary[0] ?? '';
    const newSec = localSecondary.slice(1);
    setLocalPrimary(newPrimary);
    setLocalSecondary(newSec);
    setPathway(newPrimary, newSec);
    updateCharacter({ isMundane: !newPrimary });
  };

  const openAwakeningModal = () => {
    setAwakeningModalOpen(true);
  };

  const handleConfirmAwakening = (updatedFields: {
    attributes: any;
    habilidades: any;
    character: any;
    awakeningPathway: string;
  }) => {
    if (!agent) return;
    updateAgent({
      attributes: updatedFields.attributes,
      habilidades: updatedFields.habilidades,
      character: {
        ...(agent.character || {}),
        ...updatedFields.character,
      },
    });
    setLocalPrimary(updatedFields.awakeningPathway);
    setAwakeningModalOpen(false);
  };

  // Overlay controls for SkillTree
  const openSkillTree = () => setShowSkillTree(true);
  const closeSkillTree = () => setShowSkillTree(false);
  const [optimisticPa, setOptimisticPa] = useState(0);
  const [optimisticSpent, setOptimisticSpent] = useState(0);
  const [optimisticUnlocked, setOptimisticUnlocked] = useState<string[]>([]);
  const [optimisticFreeUnlockedNodeIds, setOptimisticFreeUnlockedNodeIds] = useState<string[]>([]);

  // Patron states for Boon characters
  const [editingPatron, setEditingPatron] = useState(false);
  const [patronInput, setPatronInput] = useState('');

  // Sync patron input when character changes
  useEffect(() => {
    const patron = (agent?.character as any)?.boonPatron;
    if (patron) {
      setPatronInput(patron);
    }
  }, [agent?.character]);

  const optimisticPaRef = useRef(0);
  const optimisticSpentRef = useRef(0);
  const optimisticUnlockedRef = useRef<string[]>([]);
  const optimisticFreeUnlockedNodeIdsRef = useRef<string[]>([]);
  const hasHydratedOptimisticRef = useRef(false);
  const dirtyRef = useRef({ pa: false, spent: false, unlocked: false, freeUnlocked: false });

  const arraysAsSetsEqual = (a: string[], b: string[]) => {
    if (a.length !== b.length) return false;
    const setA = new Set(a);
    if (setA.size !== b.length) return false;
    for (const id of b) {
      if (!setA.has(id)) return false;
    }
    return true;
  };

  const applyOptimisticState = (next: { pa?: number; spent?: number; unlocked?: string[]; freeUnlockedNodeIds?: string[] }) => {
    if (typeof next.pa === 'number') {
      optimisticPaRef.current = next.pa;
      setOptimisticPa(next.pa);
    }
    if (typeof next.spent === 'number') {
      optimisticSpentRef.current = next.spent;
      setOptimisticSpent(next.spent);
    }
    if (Array.isArray(next.unlocked)) {
      optimisticUnlockedRef.current = next.unlocked;
      setOptimisticUnlocked(next.unlocked);
    }
    if (Array.isArray(next.freeUnlockedNodeIds)) {
      optimisticFreeUnlockedNodeIdsRef.current = next.freeUnlockedNodeIds;
      setOptimisticFreeUnlockedNodeIds(next.freeUnlockedNodeIds);
    }
  };

  useEffect(() => {
    const incomingPa = agent?.character?.paDisponivel ?? agent?.character?.pa ?? 0;
    const incomingSpent = agent?.character?.paTotalGasto ?? 0;
    const incomingUnlocked = Array.isArray(agent?.character?.skillTreeUnlocked)
      ? agent.character.skillTreeUnlocked
      : [];
    const incomingFreeUnlockedNodeIds = Array.isArray(agent?.character?.skillTreeFreeUnlockedIds)
      ? agent.character.skillTreeFreeUnlockedIds
      : (Array.isArray((agent?.character as any)?.skillTreeFreeUnlockedNodeIds)
        ? (agent?.character as any).skillTreeFreeUnlockedNodeIds
        : []);

    if (!hasHydratedOptimisticRef.current) {
      applyOptimisticState({
        pa: incomingPa,
        spent: incomingSpent,
        unlocked: incomingUnlocked,
        freeUnlockedNodeIds: incomingFreeUnlockedNodeIds,
      });
      hasHydratedOptimisticRef.current = true;
      return;
    }

    const dirty = dirtyRef.current;

    if (dirty.pa && incomingPa === optimisticPaRef.current) dirty.pa = false;
    if (dirty.spent && incomingSpent === optimisticSpentRef.current) dirty.spent = false;
    if (dirty.unlocked && arraysAsSetsEqual(incomingUnlocked, optimisticUnlockedRef.current)) dirty.unlocked = false;
    if (dirty.freeUnlocked && arraysAsSetsEqual(incomingFreeUnlockedNodeIds, optimisticFreeUnlockedNodeIdsRef.current)) dirty.freeUnlocked = false;

    const nextPa = dirty.pa ? optimisticPaRef.current : incomingPa;
    const nextSpent = dirty.spent ? optimisticSpentRef.current : incomingSpent;
    const nextUnlocked = dirty.unlocked ? optimisticUnlockedRef.current : incomingUnlocked;
    const nextFreeUnlockedNodeIds = dirty.freeUnlocked ? optimisticFreeUnlockedNodeIdsRef.current : incomingFreeUnlockedNodeIds;

    const shouldUpdatePa = nextPa !== optimisticPaRef.current;
    const shouldUpdateSpent = nextSpent !== optimisticSpentRef.current;
    const shouldUpdateUnlocked = !arraysAsSetsEqual(nextUnlocked, optimisticUnlockedRef.current);
    const shouldUpdateFreeUnlocked = !arraysAsSetsEqual(nextFreeUnlockedNodeIds, optimisticFreeUnlockedNodeIdsRef.current);

    if (shouldUpdatePa || shouldUpdateSpent || shouldUpdateUnlocked || shouldUpdateFreeUnlocked) {
      applyOptimisticState({
        pa: shouldUpdatePa ? nextPa : undefined,
        spent: shouldUpdateSpent ? nextSpent : undefined,
        unlocked: shouldUpdateUnlocked ? nextUnlocked : undefined,
        freeUnlockedNodeIds: shouldUpdateFreeUnlocked ? nextFreeUnlockedNodeIds : undefined,
      });
    }
  }, [agent]);

  // Atualiza APENAS o PA disponível (ex: mestre dá PA novo ao jogador).
  // NÃO toca no paTotalGasto — cada real de PA gasto fica registrado.
  const applyPaChange = (newAvailable: number) => {
    dirtyRef.current.pa = true;
    applyOptimisticState({ pa: newAvailable });
    updateCharacter({ paDisponivel: newAvailable });
  };

  // Chamado APENAS quando PA é gasto na Árvore de Habilidades.
  // Aí sim o delta deve aumentar o gasto e diminuir o disponível.
  const applyPaSpend = (newAvailable: number) => {
    const currentAvailable = optimisticPaRef.current;
    const currentSpent = optimisticSpentRef.current;
    const spent = currentAvailable - newAvailable; // quanto foi gasto agora
    const nextSpent = Math.max(0, currentSpent + spent);

    dirtyRef.current.pa = true;
    dirtyRef.current.spent = true;
    applyOptimisticState({ pa: newAvailable, spent: nextSpent });

    updateCharacter({
      paDisponivel: newAvailable,
      paTotalGasto: nextSpent,
    });
  };

  const handleSkillTreeUnlockedChange = (ids: string[]) => {
    const nextUnlocked = Array.from(new Set(ids));
    dirtyRef.current.unlocked = true;
    applyOptimisticState({ unlocked: nextUnlocked });
    updateCharacter({ skillTreeUnlocked: nextUnlocked });
  };

  const handleFreeUnlockedNodeIdsChange = (ids: string[]) => {
    const nextFreeUnlockedNodeIds = Array.from(new Set(ids));
    dirtyRef.current.freeUnlocked = true;
    applyOptimisticState({ freeUnlockedNodeIds: nextFreeUnlockedNodeIds });
    updateCharacter({
      skillTreeFreeUnlockedIds: nextFreeUnlockedNodeIds,
      skillTreeFreeUnlockedNodeIds: nextFreeUnlockedNodeIds,
    } as any);
  };

  const isSkillTreeBoonPath = useMemo(() => {
    const viewedPath = (agent?.character?.skillTreePathId || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    return viewedPath === 'DEVORADOR' || viewedPath === 'PATRIARCA' || viewedPath === 'CAMINHO DO DEVORADOR' || viewedPath === 'CAMINHO DO PATRIARCA';
  }, [agent?.character?.skillTreePathId]);

  // When SkillTree requests a PA change, persist through the agent state.
  // This is a SPEND action — use applyPaSpend so paTotalGasto is updated.
  const handlePaChangeFromSkillTree = (newPa: number, _meta?: { delta: number }) => {
    if (isSkillTreeBoonPath) {
      const currentAvailable = agent?.character?.boonPaAvailable ?? 0;
      const currentSpent = agent?.character?.boonPaSpent ?? 0;
      const spentVal = currentAvailable - newPa;
      const nextSpent = Math.max(0, currentSpent + spentVal);
      updateCharacter({
        boonPaAvailable: newPa,
        boonPaSpent: nextSpent,
      });
    } else {
      applyPaSpend(newPa);
    }
  };

  const renderTabContent = (activeTab: TabKey, setActiveTab: (tab: TabKey) => void) => {
    switch (activeTab) {
      case "combate": {
        const flatAttrs: Record<string, number> = agent?.attributes ?? {};
        const agentProts = agent?.protections ?? (agent as any)?.character?.combat?.protections ?? [];
        const standaloneAtks: any[] = agent?.attacks ?? (agent as any)?.character?.combat?.attacks ?? [];

        // Read inventory to derive equipped weapon attacks
        const rawInvC = agent?.character?.inventory;
        const legacyItemsC: any[] = agent?.inventory ?? [];
        const invItemsC: any[] = rawInvC?.items ?? legacyItemsC;
        const invDiagramsC: any[] = rawInvC?.diagrams ?? [];
        const invArtifactsC: any[] = rawInvC?.artifacts ?? (agent?.artifacts ?? []);
        const invMoneyC = rawInvC?.money ?? (agent as any)?.money ?? { libras: 0, soli: 0, pennies: 0 };

        const inventoryWeapons: any[] = invItemsC
          .filter((i: any) => i.equippedInCombat)
          .map((i: any) => {
            // Auto-fill from catalog if no combat data saved yet
            const hasCombatData = i.weaponData?.damageFormula;
            let catalogFill: any = {};
            if (!hasCombatData) {
              const norm = (i.name as string).toLowerCase().trim();
              const catalogWeapons: Weapon[] = [
                ...ARMAS_UMA_MAO, ...ARMAS_HASTE, ...LAMINAS_PESADAS, ...ARMAS_ESMAGADORAS,
                ...ARMAS_EXOTICAS, ...ARMAS_DISPARO_UMA_MAO, ...ARMAS_DISPARO_DUAS_MAOS,
              ];
              const match = catalogWeapons.find(w => w.name.toLowerCase() === norm);
              if (match) {
                const isRangedCat = match.category === 'Arma de Disparo (1 Mão)' || match.category === 'Arma de Disparo (2 Mãos)';
                const quals = [match.tipo, ...match.qualidades].filter(Boolean);
                catalogFill = {
                  damageFormula: match.dano,
                  attribute: isRangedCat ? 'destreza' : 'forca',
                  range: match.alcance ?? '',
                  specialQualities: quals.join(', '),
                  ammo: match.municao ?? 0,
                  maxAmmo: match.municao ?? 0,
                };
              }
            }
            return {
              damageFormula: '',
              skill: '',
              attribute: 'forca',
              quality: 'Comum',
              bonusAttack: 0,
              range: '',
              specialQualities: '',
              enhancements: '',
              ammo: 0,
              maxAmmo: 0,
              ...catalogFill,
              ...i.weaponData,
              id: `inv_${i.id}`,
              name: i.name,
              inventoryItemId: i.id,
            };
          });

        // Derive protections from inventory items with equippedAsProtection
        const allArmorCatalog: Armor[] = [...ARMADURAS, ...ESCUDOS];
        const inventoryProtections: any[] = invItemsC
          .filter((i: any) => i.equippedAsProtection)
          .map((i: any) => {
            const catalogMatch = allArmorCatalog.find(a => a.name.toLowerCase() === (i.name as string).toLowerCase().trim());
            const armorBonus = i.armorBonus ?? catalogMatch?.bonusArmadura ?? 0;
            const qualities = catalogMatch ? catalogMatch.qualidades.join(', ') : '';
            const existingProt = agentProts.find((p: any) => p.inventoryItemId === i.id);
            return {
              id: existingProt?.id ?? i.id,
              name: i.name,
              armorBonus,
              qualities,
              isEquipped: existingProt?.isEquipped ?? true,
              inventoryItemId: i.id,
            };
          });
        // Merge: standalone prots (no inventoryItemId) + inventory-derived prots
        const standaloneProts = agentProts.filter((p: any) => p.inventoryItemId == null);
        const allProtections = [...standaloneProts, ...inventoryProtections];

        // Injetar Ataque Desarmado Dinâmico de acordo com a Força e Briga do personagem
        const forcaAttrVal = flatAttrs.forca ?? 1;
        const brigaSkillVal = d.skillsGerais.find((s: any) => s.name === 'Briga')?.pts ?? 0;

        let unarmedDano = '1d3';
        let unarmedQualidadesList: string[] = [];

        if (forcaAttrVal <= 2) {
          unarmedDano = '1d3';
          unarmedQualidadesList.push('Não-Letal');
        } else if (forcaAttrVal === 3) {
          unarmedDano = '1d4';
          unarmedQualidadesList.push('Letal', 'Oculta (Nunca está desarmado)');
        } else if (forcaAttrVal === 4) {
          unarmedDano = '1d6';
          unarmedQualidadesList.push('Letal', 'Brutal (Rola dado extra no dano máximo)');
        } else if (forcaAttrVal === 5) {
          unarmedDano = '1d8';
          unarmedQualidadesList.push('Letal', 'Brutal', 'Esmagar (Reduz a condição da armadura do alvo)');
        } else { // 6+
          unarmedDano = '1d10';
          unarmedQualidadesList.push('Letal', 'Brutal', 'Esmagar', 'Destruidora (Dano dobrado contra estruturas)');
        }

        if (brigaSkillVal >= 2) {
          unarmedQualidadesList.push('Gancho (+2 Dados ao tentar manobra Desarmar usando Atuação [A] na defesa)');
        }
        if (brigaSkillVal >= 3) {
          unarmedQualidadesList.push('Atordoante (Alvos que sofrerem dano letal devem testar Vigor [DT 3] ou perdem a próxima Ação)');
        }
        if (brigaSkillVal >= 4) {
          unarmedQualidadesList.push('Rápida (+1 de Iniciativa no 1º turno)');
        }

        const unarmedAttack = {
          id: 'unarmed_dynamic',
          name: 'Combate Desarmado',
          damageFormula: unarmedDano,
          quality: 'Comum' as const,
          specialQualities: unarmedQualidadesList.join(', '),
          enhancements: brigaSkillVal >= 4 ? 'Mestre Marcial (Pode causar Dano Desarmado em manobras de Contra-Ataque após Esquiva/Aparo perfeitos)' : '',
          skill: 'Briga',
          attribute: 'forca',
          bonusAttack: 0,
          range: 'Corpo a Corpo',
          ammo: 0,
          maxAmmo: 0,
        };

        const allAttacks = [unarmedAttack, ...standaloneAtks, ...inventoryWeapons];
        const currentMagic = agent?.character?.magic ?? d.magic ?? { rituais: [], particles: { innate: [], universal: [], studied: [], revelation: [] } };
        const currentCombat = (agent?.character?.combat ?? d.combat ?? {
          initiativePool: 0,
          absorptionPool: 0,
          protections: [],
          attacks: [],
          combatSpells: [],
          activeBuffs: [],
          selectedLanguageEffectIds: [],
        }) as any;
        const allMagicParticles = [
          ...(currentMagic?.particles?.innate ?? []),
          ...(currentMagic?.particles?.universal ?? []),
          ...(currentMagic?.particles?.studied ?? []),
          ...(currentMagic?.particles?.revelation ?? []),
        ];

        const handleUpdateAttacks = (atks: any[]) => {
          const filteredAtks = atks.filter((a: any) => a.id !== 'unarmed_dynamic');
          const standalone = filteredAtks.filter((a: any) => a.inventoryItemId == null);
          const fromInv = filteredAtks.filter((a: any) => a.inventoryItemId != null);

          const characterUpdate: Record<string, any> = {
            combat: {
              ...currentCombat,
              attacks: standalone
            }
          };

          if (inventoryWeapons.length > 0 || fromInv.length > 0) {
            const updatedItems = invItemsC.map((i: any) => {
              const match = fromInv.find((a: any) => String(a.inventoryItemId) === String(i.id));
              if (match) {
                const { id: _id, inventoryItemId: _inv, name, ...wd } = match;
                return { ...i, name, weaponData: wd };
              } else if (i.equippedInCombat && !fromInv.some((a: any) => String(a.inventoryItemId) === String(i.id))) {
                // Attack was removed from combat → unequip it in inventory
                return { ...i, equippedInCombat: false };
              }
              return i;
            });
            characterUpdate.inventory = { items: updatedItems, diagrams: invDiagramsC, artifacts: invArtifactsC, money: invMoneyC };
          }

          updateAgent({
            attacks: standalone,
            character: {
              ...agent?.character,
              ...characterUpdate
            }
          });
        };

        const baseIniciativa =
          (flatAttrs.raciocinio ?? 0) +
          (d.skillsGerais.find((s: any) => s.name === 'Prontidão')?.pts ?? 0);
        const baseAbsorcao =
          (flatAttrs.vigor ?? 0) +
          allProtections.filter((p: any) => p.isEquipped).reduce((sum: number, p: any) => sum + (p.armorBonus || 0), 0);

        const customInit = agent?.character?.customInitiative;
        const customAbsor = agent?.character?.customAbsorption;
        const customEsq = agent?.character?.customEsquiva;
        const customBloq = agent?.character?.customBloqueio;

        const iniciativaPool = typeof customInit === 'number' ? customInit : baseIniciativa;
        const absorPool = typeof customAbsor === 'number' ? customAbsor : baseAbsorcao;

        const pathways: string[] = agent?.character?.pathways
          ? [agent.character.pathways.primary as string, ...((agent.character.pathways.secondary ?? []) as string[])]
          : Array.isArray(agent?.character?.pathway)
          ? agent.character.pathway as string[]
          : [agent?.character?.pathway as string];
        const hasTirano = pathways.includes('CAMINHO DO TIRANO');

        const rawInvCombo = agent?.character?.inventory;
        const comboItems: any[] = rawInvCombo?.items ?? (agent?.inventory ?? []);
        const comboDiagrams: any[] = rawInvCombo?.diagrams ?? [];
        const comboArtifacts: any[] = rawInvCombo?.artifacts ?? (agent?.artifacts ?? []);
        const comboMoney = rawInvCombo?.money ?? (agent?.money ?? { libras: 0, soli: 0, pennies: 0 });
        const saveComboInv = (patch: object) =>
          updateCharacter({ inventory: { items: comboItems, diagrams: comboDiagrams, artifacts: comboArtifacts, money: comboMoney, ...patch } });

        return (
          <CombatTabContent
            attacks={allAttacks}
            protections={allProtections}
            inventoryItems={comboItems}
            onUpdateInventoryItems={(items) => saveComboInv({ items })}
            initiativePool={iniciativaPool}
            absorptionPool={absorPool}
            sequence={d.sequence}
            agentAttrs={flatAttrs}
            skillsGerais={d.skillsGerais}
            skillsSociais={d.skillsSociais}
            skillsInvestigativas={d.skillsInvestigativas}
            occultismPoints={d.ocultismo?.pts ?? 0}
            spiritualityCurrent={d.spirituality.current}
            furyPoints={agent?.character?.furyPoints ?? 0}
            hasTirano={hasTirano}
            beyonderAbilities={agent?.habilidadesBeyonder ?? []}
            learnedLanguages={agent?.character?.learnedLanguages ?? []}
            selectedLanguageEffectIds={currentCombat?.selectedLanguageEffectIds ?? []}
            activeBuffs={currentCombat?.activeBuffs ?? []}
            customDeslocamento={agent?.character?.customDeslocamento}
            customInitiative={customInit}
            customAbsorption={customAbsor}
            customEsquiva={customEsq}
            customBloqueio={customBloq}
            destreza={agent?.attributes?.destreza ?? 1}
            onUpdateCharacter={updateCharacter}
            onOpenNarrativeDiceRoller={({ actionName, skillName, attrPool, skillPool, bonusPool, damageFormula, damageFlatBonus }) => {
              const languageBonus = getLanguageSkillBonus(agent, skillName || actionName);
              const rollBuffOptions = ((currentCombat?.activeBuffs ?? []) as any[])
                .filter((buff) => buff?.isActive)
                .map((buff) => ({
                  id: String(buff.id),
                  name: String(buff.name || "Buff"),
                  skillBonus:
                    buff.kind === "skill_bonus" || buff.kind === "attack_pool_bonus"
                      ? Number(buff.value || 0)
                      : 0,
                  attributeBonus:
                    buff.kind === "attribute_bonus" || buff.kind === "attack_pool_bonus"
                      ? Number(buff.value || 0)
                      : 0,
                  selected: false,
                }));

              const selectedLangEffectIds = new Set(currentCombat?.selectedLanguageEffectIds ?? []);
              const activeLangDefs = getActiveLanguageDefinitions(agent);
              const languageOptions = activeLangDefs.flatMap(({ definition }) =>
                definition.effects.map((effect, idx) => {
                  const effectId = `lang:${definition.id}:${effect.type}:${effect.target || "all"}:${idx}`;
                  if (!selectedLangEffectIds.has(effectId)) return null;
                  const target = normalizeSkillName(effect.target || '');
                  const isAttr = ATTR_TOKENS.has(target);
                  const isSkillBonus = effect.type === 'skill_bonus';
                  return {
                    id: effectId,
                    name: `${definition.name} · ${effect.note || effect.type}${isSkillBonus ? '' : ' (situacional)'}`,
                    skillBonus: isSkillBonus ? (isAttr ? 0 : Number(effect.value || 0)) : 0,
                    attributeBonus: isSkillBonus ? (isAttr ? Number(effect.value || 0) : 0) : 0,
                    selected: false,
                  };
                })
              ).filter(Boolean) as Array<{
                id: string;
                name: string;
                skillBonus?: number;
                attributeBonus?: number;
                selected?: boolean;
              }>;

              setNarrativeDiceConfig({
                actionName,
                clickedSkillName: skillName ?? actionName,
                clickedSkillPool: Math.max(0, skillPool),
                clickedAttrPool: Math.max(0, attrPool),
                clickedSkillBonus: Math.max(0, (bonusPool ?? 0) + languageBonus),
                rollBuffOptions: [...rollBuffOptions, ...languageOptions],
                sequence: d.sequence,
                damageFormula,
                damageFlatBonus,
              });
              setDiceRollerOpen(true);
            }}
            magicParticles={allMagicParticles}
            combatSpells={currentCombat?.combatSpells ?? []}
            onUpdateCombatSpells={(spells) =>
              updateCharacter({
                combat: {
                  ...currentCombat,
                  combatSpells: spells,
                },
              })
            }
            onUpdateSelectedLanguageEffects={(ids) =>
              updateCharacter({
                combat: {
                  ...currentCombat,
                  selectedLanguageEffectIds: ids,
                },
              })
            }
            onUpdateActiveBuffs={(buffs) =>
              updateCharacter({
                combat: {
                  ...currentCombat,
                  activeBuffs: buffs,
                },
              })
            }
            onUpdateAttacks={handleUpdateAttacks}
            onUpdateProtections={(prots) => {
              // Sync isEquipped back to inventory items
              const updatedInvItems = invItemsC.map((i: any) => {
                const match = prots.find((p: any) => String(p.inventoryItemId) === String(i.id));
                if (match) return { ...i, isEquipped: match.isEquipped };
                // If this item used to be a derived prot but is no longer in the list, unequip it
                if (i.equippedAsProtection && !prots.some((p: any) => String(p.inventoryItemId) === String(i.id))) {
                  return { ...i, equippedAsProtection: false };
                }
                return i;
              });
              const standaloneProtsSave = prots.filter((p: any) => p.inventoryItemId == null);
              updateAgent({
                protections: standaloneProtsSave,
                character: {
                  ...agent?.character,
                  inventory: { items: updatedInvItems, diagrams: invDiagramsC, artifacts: invArtifactsC, money: invMoneyC }
                }
              } as any);
            }}
            onFuryChange={(val) => updateCharacter({ furyPoints: val })}
            onSpendPE={(amount) =>
              updateCharacter({
                spirituality: Math.max(0, (agent?.character?.spirituality ?? d.spirituality.current) - amount),
              })
            }
          />
        );
      }

      case "beyonder":
        if (isMundaneCharacter) {
          return (
            <div className="rounded-xl border border-amber-800/40 bg-amber-950/20 p-4 space-y-3">
              <h3 className="text-sm text-amber-300" style={{ fontFamily: "'Cinzel', serif" }}>
                Estado Atual: Mundano
              </h3>
              <p className="text-xs text-amber-200/90 leading-relaxed">
                Este personagem ainda não despertou como Beyonder. Use o botão abaixo para escolher o Caminho e concluir o despertar.
              </p>
              <button
                type="button"
                onClick={openAwakeningModal}
                className="px-3 py-1.5 rounded-lg text-xs bg-amber-800/35 border border-amber-700/50 text-amber-200 hover:bg-amber-700/40 transition-colors"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                Iniciar Despertar Beyonder
              </button>
            </div>
          );
        }
        return (
          <BeyonderTab
            abilities={agent?.habilidadesBeyonder ?? []}
            onAbilitiesChange={(newAbilities) => updateAgent({ habilidadesBeyonder: newAbilities })}
            allPathways={allPathwaysMap}
            sequence={d.sequence}
            character={agent?.character ?? {} as any}
            onCharacterChange={(field, value) => updateCharacter({ [field]: value })}
            onOpenImprovementModal={(pathwayName) => {
              setImprovementModalPathway(pathwayName);
              setImprovementModalIsBoon(false); // BeyonderTab always spends Potion PA
              setImprovementModalOpen(true);
            }}
            canUseSefirah={permissions.can_use_sefirah === true}
            allowedSefirahIds={permissions.allowed_sefirah_ids ?? []}
            agent={agent as any}
            onUpdateAgent={updateAgent as any}
          />
        );
      case "sefirah":
        if (!canAccessSefirahTab) return null;
        return (
          <SefirahTabContent
            character={(agent?.character ?? {}) as any}
            canUseSefirah={permissions.can_use_sefirah === true}
            allowedSefirahIds={permissions.allowed_sefirah_ids ?? []}
            onUpdateCharacter={updateCharacter as any}
          />
        );
      case "magia":
        return (
          <MagicTabContent
            magic={d.magic}
            onUpdate={(newMagic) => updateCharacter({ magic: newMagic })}
            sequence={d.sequence}
            agentAttrs={agent?.attributes ?? {}}
            skillsGerais={d.skillsGerais}
            occultismPoints={d.ocultismo?.pts ?? 0}
            characterPathways={availableSkillTreePaths}
            allPathways={allPathwaysMap}
            onOpenNarrativeDiceRoller={({ actionName, skillName, attrPool, skillPool, bonusPool, onRollComplete }) => {
              const languageBonus = getLanguageSkillBonus(agent, skillName || actionName);
              setNarrativeDiceConfig({
                actionName,
                clickedSkillName: skillName ?? actionName,
                clickedSkillPool: Math.max(0, skillPool),
                clickedAttrPool: Math.max(0, attrPool),
                clickedSkillBonus: Math.max(0, (bonusPool ?? 0) + languageBonus),
                sequence: d.sequence,
                rollContext: onRollComplete
                  ? { type: 'forja', onRollComplete }
                  : undefined,
              });
              setDiceRollerOpen(true);
            }}
            paDisponivel={d.pa.available}
            habilidadesBeyonder={agent?.habilidadesBeyonder ?? []}
            onSpendPA={(amount) =>
              applyPaSpend(Math.max(0, optimisticPa - amount))
            }
            agentCharacter={{
              pathwayName: (agent?.character as any)?.pathway ?? (agent?.character as any)?.pathways?.primary ?? '',
              sequence: d.sequence ?? 9,
              raciocinio: (agent?.attributes as any)?.raciocinio ?? 1,
              inteligencia: (agent?.attributes as any)?.inteligencia ?? 1,
              percepcao: (agent?.attributes as any)?.percepcao ?? 1,
              ocultismo: d.ocultismo?.pts ?? 1,
            }}
          />
        );
      case "linguas":
        return (
          <LanguagesTabContent
            learnedLanguages={agent?.character?.learnedLanguages ?? []}
            occultismPoints={d.ocultismo?.pts ?? 0}
            onChange={(next) => updateCharacter({ learnedLanguages: next })}
          />
        );
      case "inventario": {
        // Support both old flat format (agent.inventory[]) and new nested format (character.inventory.*)
        const rawInv = agent?.character?.inventory;
        const carryCapacity = typeof agent?.attributes?.forca === 'number'
          ? 5 + (2 * (agent?.attributes?.forca ?? 0))
          : null;
        const legacyItems: any[] = agent?.inventory ?? [];
        const legacyArtifacts: any[] = agent?.artifacts ?? [];
        const legacyMoney = agent?.money ?? { libras: 0, soli: 0, pennies: 0 };
        const invItems: any[] = rawInv?.items ?? legacyItems;
        const invDiagrams: any[] = rawInv?.diagrams ?? [];
        const invArtifacts: any[] = rawInv?.artifacts ?? legacyArtifacts;
        const invMoney = rawInv?.money ?? legacyMoney;
        const saveInv = (patch: object) =>
          updateCharacter({ inventory: { items: invItems, diagrams: invDiagrams, artifacts: invArtifacts, money: invMoney, ...patch } });
        // Ocultismo é uma habilidade investigativa especial armazenada em d.ocultismo (não em skillsGerais)
        const ocultismoPts = d.ocultismo?.pts ?? 0;
        const inteligenciaVal = (agent?.attributes as any)?.inteligencia ?? 0;

        // Partículas aprendidas para filtrar a Câmara de Transmutação
        // Usa d.magic.particles (já mescla o legado + novo formato) para ter a lista completa
        const allMagicParticles = d.magic?.particles;
        const allLearnedRaw: any[] = allMagicParticles
          ? [
              ...(allMagicParticles.innate ?? []),
              ...(allMagicParticles.universal ?? []),
              ...(allMagicParticles.studied ?? []),
              ...(allMagicParticles.revelation ?? []),
            ]
          : ((agent?.character as any)?.learnedParticles ?? []);

        // Inclui partículas mesmo sem palavra; apenas exige que tenham nome
        const toSimple = (list: any[]) =>
          list.map((p: any) => ({ nome: p.name ?? p.nome ?? '', palavra: p.palavra ?? '' })).filter((p: any) => p.nome);

        const forgeLearnedParticles = allLearnedRaw.length > 0 ? {
          funcoes:        toSimple(allLearnedRaw.filter((p: any) => (p.type ?? '').toLowerCase().includes('fun'))),
          objetos:        toSimple(allLearnedRaw.filter((p: any) => (p.type ?? '').toLowerCase().includes('obj') || (p.type ?? '').toLowerCase().includes('subs') || (p.type ?? '').toLowerCase().includes('dominio') || (p.type ?? '').toLowerCase().includes('domínio'))),
          caracteristicas:toSimple(allLearnedRaw.filter((p: any) => (p.type ?? '').toLowerCase().includes('caract') || (p.type ?? '').toLowerCase().includes('adj'))),
          complementos:   toSimple(allLearnedRaw.filter((p: any) => (p.type ?? '').toLowerCase().includes('comp'))),
        } : undefined; // se não há partículas salvas, passa undefined → Modo Livre como padrão

        return (
          <InventoryTabContent
            items={invItems}
            diagrams={invDiagrams}
            artifacts={invArtifacts}
            money={invMoney}
            carryingCapacity={carryCapacity}
            onUpdateItems={(items) => saveInv({ items })}
            onUpdateDiagrams={(diagrams) => saveInv({ diagrams })}
            onUpdateArtifacts={(artifacts) => saveInv({ artifacts })}
            onUpdateMoney={(money) => saveInv({ money })}
            character={agent?.character as any}
            onCharacterUpdate={(c) => updateCharacter(c)}
            inteligencia={inteligenciaVal}
            ocultismo={ocultismoPts}
            learnedParticles={forgeLearnedParticles}
            onOpenNarrativeDiceRoller={({ actionName, skillName, attrPool, skillPool, bonusPool, onRollComplete }) => {
              setNarrativeDiceConfig({
                actionName,
                clickedSkillName: skillName ?? actionName,
                clickedSkillPool: Math.max(0, skillPool),
                clickedAttrPool: Math.max(0, attrPool),
                clickedSkillBonus: Math.max(0, bonusPool ?? 0),
                sequence: d.sequence,
                rollContext: onRollComplete
                  ? { type: 'forja', onRollComplete }
                  : undefined,
              });
              setDiceRollerOpen(true);
            }}
          />
        );
      }
      case "skilltree":
        return (
          <div style={{ height: '72vh' }}>
            <SkillTree
              mode="embedded"
              onBack={() => setActiveTab("beyonder")}
              pa={isSkillTreeBoonPath ? (agent?.character?.boonPaAvailable ?? 0) : optimisticPa}
              onPaChange={handlePaChangeFromSkillTree}
              unlockedIds={optimisticUnlocked}
              onUnlockedChange={handleSkillTreeUnlockedChange}
              freeUnlockedNodeIds={optimisticFreeUnlockedNodeIds}
              onFreeUnlockedNodeIdsChange={handleFreeUnlockedNodeIdsChange}
              sequence={isSkillTreeBoonPath ? (agent?.character?.boonSequence ?? 9) : (agent?.character?.sequence ?? d.sequence)}
              onSequenceChange={(seq) => {
                if (isSkillTreeBoonPath) {
                  updateCharacter({ boonSequence: seq });
                } else {
                  updateCharacter({ sequence: seq });
                }
              }}
              initialPathId={agent?.character?.skillTreePathId}
              onPathChange={(pathId) => updateCharacter({ skillTreePathId: pathId })}
              currentPathwayData={currentSkillTreePathwayData}
            />
          </div>
        );
      case "historico":
        return (
          <NotesTabContent
            notes={d.notes}
            concept={agent?.character?.concept ?? ""}
            onUpdate={(nextNotes) => updateCharacter({ notes: nextNotes })}
          />
        );
      case "antecedentes":
        return <AntecedentesTabContent
          antecedentes={d.antecedentes}
          onUpdate={(patch) => updateCharacter({ antecedentes: { ...d.antecedentes, ...patch } })}
          character={{
            bloodline: agent?.character?.bloodline,
            bloodlineCost: agent?.character?.bloodlineCost,
            affiliation: agent?.character?.affiliation,
            affiliationStatus: agent?.character?.affiliationStatus,
          }}
        />;
      case "ancoras":
        return (
          <AncorasTabContent
            data={(d as any).ancorasData}
            sequence={d.sequence}
            humanity={d.humanity}
            divinity={d.divinity}
            isBoon={isBoonCharacter}
            onUpdate={(newData) => updateCharacter({ ancorasData: newData })}
            onRequestRemorsoRoll={(request: RemorsoRollRequest) => {
              const safePool = Math.max(0, Number(request.humanityPool || 0));
              const safeDifficulty = Math.max(1, Number(request.difficulty || 1));

              if (safePool <= 0) {
                resolveRemorsoOutcome({
                  successes: 0,
                  corruption: 0,
                  humanityPool: safePool,
                  difficulty: safeDifficulty,
                  criticalAnchorId: request.criticalAnchorId,
                  dice: [],
                  forceCritical: true,
                });
                return;
              }

              setNarrativeDiceConfig({
                actionName: "Teste de Remorso",
                clickedSkillName: "Remorso",
                clickedSkillPool: safePool,
                sequence: d.sequence,
                rollContext: {
                  type: "remorso",
                  humanityPool: safePool,
                  difficulty: safeDifficulty,
                  criticalAnchorId: request.criticalAnchorId,
                },
              });
              setDiceRollerOpen(true);
            }}
          />
        );
      case "recursos":
        return <ResourcesTabContent resources={d.resources}
          onOpenRoller={() => { setNarrativeDiceConfig(null); setDiceRollerOpen(true); }}
          onChangeAssimilationDice={(assimilationDice) => updateCharacter({ resources: { ...d.resources, assimilationDice } })} />;
      case "sombras":
        return <ShadowsTabContent />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100" style={{ fontFamily: "'Inter', sans-serif" }}>
      {showSkillTree && (
        <Portal>
          <SkillTreeOverlay onClose={closeSkillTree}>
            <SkillTree
              mode="embedded"
              pa={isSkillTreeBoonPath ? (agent?.character?.boonPaAvailable ?? 0) : optimisticPa}
              onPaChange={handlePaChangeFromSkillTree}
              unlockedIds={optimisticUnlocked}
              onUnlockedChange={handleSkillTreeUnlockedChange}
              freeUnlockedNodeIds={optimisticFreeUnlockedNodeIds}
              onFreeUnlockedNodeIdsChange={handleFreeUnlockedNodeIdsChange}
              sequence={isSkillTreeBoonPath ? (agent?.character?.boonSequence ?? 9) : (agent?.character?.sequence ?? d.sequence)}
              onSequenceChange={(seq) => {
                if (isSkillTreeBoonPath) {
                  updateCharacter({ boonSequence: seq });
                } else {
                  updateCharacter({ sequence: seq });
                }
              }}
              initialPathId={agent?.character?.skillTreePathId}
              onPathChange={(pathId) => updateCharacter({ skillTreePathId: pathId })}
              availablePaths={availableSkillTreePaths}
              currentPathwayData={currentSkillTreePathwayData}
            />
          </SkillTreeOverlay>
        </Portal>
      )}
      {/* Immersion Effects (corruption visual feedback) */}
      <ImmersionEffects corruptionStage={(d as any).corruptionStageIndex ?? 0} />

      {/* Gray Fog Particles */}
      <GrayFogParticles />

      {/* Background Gradient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-red-950/15 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[300px] bg-purple-950/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-amber-950/8 rounded-full blur-[130px]" />
      </div>

      {/* Top Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-zinc-950/80 border-b border-zinc-800/60">
        <div className="max-w-[1600px] mx-auto px-4 h-12 flex items-center justify-between">
          <button
            onClick={goBackToAgents}
            className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar</span>
          </button>
          <div className="flex items-center gap-1.5">
            {saveStatus === 'saving' && (
              <><div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-xs text-zinc-500">Salvando...</span></>
            )}
            {saveStatus === 'saved' && (
              <><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-xs text-zinc-500">Salvo</span></>
            )}
            {saveStatus === 'error' && (
              <><div className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span className="text-xs text-zinc-500">Erro ao salvar</span></>
            )}
            {saveStatus === 'idle' && (
              <><div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
              <span className="text-xs text-zinc-500">Pronto</span></>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {onSecretRollChange && (
              <label className="flex items-center gap-1 text-xs text-zinc-400">
                <input type="checkbox" checked={secretRoll} onChange={(e) => onSecretRollChange(e.target.checked)} />
                Rolagem secreta
              </label>
            )}
            <button
              aria-label="Salvar"
              onClick={saveNow}
              disabled={saveStatus === 'saving'}
              className="px-2.5 py-1.5 rounded-lg border border-emerald-700/50 text-emerald-400 text-xs hover:bg-emerald-900/20 transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salvar</span>
            </button>
            <button
              aria-label="Dados"
              onClick={() => setDiceRollerOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-800/80 border border-zinc-700/80 text-zinc-300 text-xs hover:bg-zinc-700 transition-colors flex items-center gap-1.5"
            >
              <Dice6 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dados</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative max-w-[1600px] mx-auto px-3 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] xl:grid-cols-[300px_1fr_300px] gap-4 items-start">
          {/* ========== LEFT COLUMN ========== */}
          <aside className="space-y-4">
            {/* Character Profile Card */}
            <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/60 p-4 backdrop-blur-sm relative overflow-hidden">
              {/* Subtle card shimmer */}
              <div className="absolute inset-0 bg-gradient-to-br from-amber-900/5 via-transparent to-purple-900/5 pointer-events-none" />

              <div className="relative flex items-start gap-4 mb-3">
                <div className="relative shrink-0 group">
                  <SefirotAvatar src={resolvedAvatarUrl || d.avatarUrl} name={d.name} sequence={d.sequence} />
                  <button
                    onClick={() => setCustomizationOpen(true)}
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-zinc-800 border border-zinc-600 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 z-10"
                    title="Personalizar ficha"
                  >
                    <Palette className="w-3 h-3" />
                  </button>
                </div>
                <div className="min-w-0 pt-1.5 flex-1">
                  <input
                    type="text"
                    key={d.name}
                    defaultValue={d.name || ""}
                    maxLength={120}
                    onBlur={(event) => {
                      const name = event.currentTarget.value.trim() || d.name;
                      event.currentTarget.value = name;
                      if (name !== d.name) updateCharacter({ name });
                    }}
                    onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                    placeholder="Nome do personagem"
                    className="char-name-input-modern w-full bg-transparent text-xl text-zinc-100 border-b border-transparent hover:border-zinc-800/80 focus:border-red-600/50 outline-none transition-all duration-300 rounded px-1 -mx-1"
                    style={{ fontFamily: "'Cinzel', serif" }}
                    aria-label="Nome do personagem"
                  />
                  <div className="flex items-center gap-1.5 mt-1">
                    <Star className="w-3 h-3 text-red-400" />
                    <span className="text-xs text-red-300/80 truncate">
                      {activePrimaryPathway || (isMundaneCharacter ? 'MUNDANO' : 'SEM CAMINHO')}
                    </span>
                    <button
                      onClick={() => setPathwaySelectorOpen(true)}
                      className="text-zinc-600 hover:text-zinc-400 transition-colors flex-shrink-0"
                      title="Gerenciar caminhos"
                    >
                      <Edit2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Informações de caminhos e sequências abaixo do avatar */}
              <div className="space-y-2 mb-4">
                {isBoonCharacter && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {editingPatron ? (
                      <div className="flex items-center gap-1.5 bg-purple-950/60 border border-purple-800/40 rounded px-1.5 py-0.5 w-full justify-between">
                        <input
                          type="text"
                          value={patronInput}
                          onChange={(e) => setPatronInput(e.target.value)}
                          placeholder="Nome do Grande Velho..."
                          className="bg-transparent text-[10px] text-purple-300 outline-none flex-1 border-b border-purple-700/50 focus:border-purple-500 mr-2"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              updateCharacter({ boonPatron: patronInput });
                              setEditingPatron(false);
                            } else if (e.key === 'Escape') {
                              setEditingPatron(false);
                            }
                          }}
                        />
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              updateCharacter({ boonPatron: patronInput });
                              setEditingPatron(false);
                            }}
                            className="text-emerald-400 hover:text-emerald-300 p-0.5 transition-colors"
                            title="Salvar"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => setEditingPatron(false)}
                            className="text-red-400 hover:text-red-300 p-0.5 transition-colors"
                            title="Cancelar"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="inline-flex w-full items-center justify-between gap-1.5 px-2.5 py-1 rounded bg-purple-950/40 border border-purple-800/30 text-purple-300 text-[9px] uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-purple-900/30 transition-colors group/patron"
                        style={{ fontFamily: "'Cinzel', serif" }}
                        onClick={() => {
                          setPatronInput((agent?.character as any)?.boonPatron || '');
                          setEditingPatron(true);
                        }}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Sparkles className="w-2.5 h-2.5 text-purple-400 shrink-0 animate-spin" style={{ animationDuration: '3s' }} />
                          <span className="truncate">
                            {(agent?.character as any)?.boonPatron ? `CONTRATO: ${(agent?.character as any)?.boonPatron}` : 'Contrato Cósmico'}
                          </span>
                        </div>
                        <Edit2 className="w-2 h-2 text-purple-500 opacity-0 group-hover/patron:opacity-100 transition-opacity shrink-0" />
                      </div>
                    )}
                  </div>
                )}

                {isBoonCharacter ? (
                  <div className="flex items-center gap-1.5 w-full">
                    {/* Potion Card */}
                    <div className="flex-1 flex items-center justify-between gap-1 px-1.5 py-0.5 rounded bg-zinc-950/30 border border-zinc-800/50">
                      <span className="text-[9px] font-semibold text-amber-500/90 uppercase tracking-wider" style={{ fontFamily: "'Cinzel', serif" }}>
                        Poção
                      </span>
                      <div className="flex items-center gap-0.5 px-1 py-0.5 rounded-full bg-amber-950/20 border border-amber-900/30 text-amber-400">
                        <button
                          onClick={() => {
                            if (d.sequence >= 9) return;
                            const newSeq = d.sequence + 1;
                            const ESP_SEQS = [5, 3, 2, 1];
                            const currentEsp = agent?.attributes?.espiritualidade ?? 1;
                            if (ESP_SEQS.includes(d.sequence)) {
                              updateAgent({ attributes: { ...(agent?.attributes ?? {}), espiritualidade: Math.max(1, currentEsp - 1) } });
                            }
                            updateCharacter({ sequence: newSeq });
                          }}
                          className="text-amber-600 hover:text-amber-300 transition-colors p-0.5"
                          title="Diminuir sequência"
                        >
                          <Plus className="w-2 h-2" />
                        </button>
                        <span className="text-[9px] text-amber-300 font-bold tabular-nums px-0.5">
                          {d.sequence}
                        </span>
                        <button
                          onClick={() => {
                            if (d.sequence <= 1) return;
                            const newSeq = d.sequence - 1;
                            const ESP_SEQS = [5, 3, 2, 1];
                            const currentEsp = agent?.attributes?.espiritualidade ?? 1;
                            if (ESP_SEQS.includes(newSeq)) {
                              updateAgent({ attributes: { ...(agent?.attributes ?? {}), espiritualidade: currentEsp + 1 } });
                            }
                            updateCharacter({ sequence: newSeq });
                          }}
                          className="text-amber-600 hover:text-amber-300 transition-colors p-0.5"
                          title="Aumentar sequência"
                        >
                          <Minus className="w-2 h-2" />
                        </button>
                      </div>
                    </div>

                    {/* Boon Card */}
                    <div className="flex-1 flex items-center justify-between gap-1 px-1.5 py-0.5 rounded bg-zinc-950/30 border border-zinc-800/50">
                      <span className="text-[9px] font-semibold text-purple-400 uppercase tracking-wider" style={{ fontFamily: "'Cinzel', serif" }}>
                        Bênção
                      </span>
                      <div className="flex items-center gap-0.5 px-1 py-0.5 rounded-full bg-purple-950/20 border border-purple-900/30 text-purple-400">
                        <button
                          onClick={() => {
                            const currentBoonSeq = (agent?.character as any)?.boonSequence ?? 9;
                            if (currentBoonSeq >= 9) return;
                            updateCharacter({ boonSequence: currentBoonSeq + 1 });
                          }}
                          className="text-purple-600 hover:text-purple-300 transition-colors p-0.5"
                          title="Diminuir sequência da bênção"
                        >
                          <Plus className="w-2 h-2" />
                        </button>
                        <span className="text-[9px] text-purple-300 font-bold tabular-nums px-0.5">
                          {(agent?.character as any)?.boonSequence ?? 9}
                        </span>
                        <button
                          onClick={() => {
                            const currentBoonSeq = (agent?.character as any)?.boonSequence ?? 9;
                            if (currentBoonSeq <= 1) return;
                            updateCharacter({ boonSequence: currentBoonSeq - 1 });
                          }}
                          className="text-purple-600 hover:text-purple-300 transition-colors p-0.5"
                          title="Aumentar sequência da bênção"
                        >
                          <Minus className="w-2 h-2" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    {isMundaneCharacter ? (
                      <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-900/30 border border-amber-800/50">
                        <span className="text-[10px] text-amber-300 tabular-nums px-1">Estado Mundano</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-zinc-800/80 border border-zinc-700/50">
                        <button
                          onClick={() => {
                            if (d.sequence >= 9) return;
                            const newSeq = d.sequence + 1;
                            const ESP_SEQS = [5, 3, 2, 1];
                            const currentEsp = agent?.attributes?.espiritualidade ?? 1;
                            if (ESP_SEQS.includes(d.sequence)) {
                              updateAgent({ attributes: { ...(agent?.attributes ?? {}), espiritualidade: Math.max(1, currentEsp - 1) } });
                            }
                            updateCharacter({ sequence: newSeq });
                          }}
                          className="text-zinc-500 hover:text-zinc-300 transition-colors"
                          title="Diminuir sequência"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                        <span className="text-[10px] text-zinc-400 tabular-nums px-1">
                          Seq {d.sequence}
                        </span>
                        <button
                          onClick={() => {
                            if (d.sequence <= 1) return;
                            const newSeq = d.sequence - 1;
                            const ESP_SEQS = [5, 3, 2, 1];
                            const currentEsp = agent?.attributes?.espiritualidade ?? 1;
                            if (ESP_SEQS.includes(newSeq)) {
                              updateAgent({ attributes: { ...(agent?.attributes ?? {}), espiritualidade: currentEsp + 1 } });
                            }
                            updateCharacter({ sequence: newSeq });
                          }}
                          className="text-zinc-500 hover:text-zinc-300 transition-colors"
                          title="Aumentar sequência"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                    {(d as any).pathwayCategory && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-900/30 text-amber-400/80 border border-amber-800/30">
                        {(d as any).pathwayCategory}
                      </span>
                    )}
                  </div>
                )}

                {/* Secondary pathways chips */}
                {localSecondary.length > 0 && (
                  <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                    {localSecondary.map((sp) => {
                      const displayName = sp.replace(/^CAMINHO (DO|DA|DAS|DOS) /i, '');
                      return (
                        <div
                          key={sp}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-zinc-950/40 border border-zinc-800/40 text-zinc-400 text-[9px] font-medium tracking-wider uppercase whitespace-nowrap overflow-hidden text-ellipsis hover:border-zinc-700/60 transition-colors"
                          title={sp}
                        >
                          <span className="text-[10px] text-zinc-500">◈</span>
                          <span className="truncate">{displayName}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Status Bars */}
              <div className="relative space-y-3">
                <StatusBar
                  label="Vitalidade"
                  current={d.vitality.current}
                  max={d.vitality.max}
                  colorClass="text-red-400"
                  gradientFrom="#dc2626"
                  gradientTo="#ef4444"
                  onChange={(v) => updateCharacter({ vitality: v })}
                  onMaxChange={(v) =>
                    updateCharacter({
                      customMaxVitality: v,
                      maxVitality: v,
                      vitality: Math.min(agent?.character?.vitality ?? d.vitality.current, v),
                    })
                  }
                />
                {/* Temporary HP row */}
                {(() => {
                  const tempHp = agent?.character?.tempHpBonus ?? 0;
                  return (
                    <div className="flex items-center justify-between px-0.5 -mt-1">
                      <span className="text-[9px] tracking-widest uppercase text-zinc-600" style={{ fontFamily: "'Cinzel', serif" }}>Temp HP</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateCharacter({ tempHpBonus: Math.max(0, tempHp - 1) })}
                          className="w-4 h-4 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center border border-zinc-700 text-zinc-400"
                        >
                          <Minus className="w-2 h-2" />
                        </button>
                        <span className={`text-xs tabular-nums ${tempHp > 0 ? "text-emerald-400" : "text-zinc-600"}`} style={{ fontFamily: "'Cinzel', serif" }}>
                          {tempHp > 0 ? `+${tempHp}` : "0"}
                        </span>
                        <button
                          onClick={() => updateCharacter({ tempHpBonus: tempHp + 1 })}
                          className="w-4 h-4 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center border border-zinc-700 text-zinc-400"
                        >
                          <Plus className="w-2 h-2" />
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {agent?.character?.inAgonia && (
                  <div className="p-4 rounded-xl border border-red-500 bg-red-950/20 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse-slow flex flex-col gap-3">
                    <div className="text-center pb-2 border-b border-red-500/20">
                      <h4 className="font-serif text-xs tracking-widest text-red-400 uppercase font-bold" style={{ fontFamily: "'Cinzel', serif" }}>
                        O Limiar da Agonia
                      </h4>
                      <p className="text-[9px] text-zinc-400 italic mt-0.5">
                        "Quando o coração para a alma escuta... Você está sendo convidado a deixar de ser humano."
                      </p>
                    </div>

                    <div className="flex flex-col items-center gap-1.5 py-1.5 bg-black/30 rounded-lg border border-red-500/10">
                      <span className="font-serif text-[9px] tracking-wider text-red-300 uppercase" style={{ fontFamily: "'Cinzel', serif" }}>
                        Relógio da Morte
                      </span>
                      <div className="flex gap-1.5 items-center">
                        {(() => {
                          const vigor = agent?.attributes?.vigor ?? 0;
                          const max = agent?.character?.deathClockMaxTicks || calcMaxDeathClockTicks(vigor);
                          const current = typeof agent?.character?.deathClockTicks === 'number' ? agent.character.deathClockTicks : max;
                          const dots = [];
                          for (let i = 1; i <= max; i++) {
                            dots.push(
                              <div
                                key={i}
                                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                                  i <= current
                                    ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] border border-red-400'
                                    : 'bg-zinc-900 border border-red-500/30'
                                }`}
                                title={i <= current ? "Tique Ativo" : "Tique Consumido"}
                              />
                            );
                          }
                          return dots;
                        })()}
                      </div>
                      <span className="text-[10px] font-bold text-red-200">
                        {agent?.character?.deathClockTicks ?? 0} / {agent?.character?.deathClockMaxTicks ?? 0} Tiques Restantes
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          const vigor = agent?.attributes?.vigor ?? 0;
                          const findSkillVal = (skillName: string): number => {
                            const list = [
                              ...(agent?.habilidades?.gerais || []),
                              ...(agent?.habilidades?.investigativas || []),
                              ...(agent?.habilidades?.sociais || [])
                            ];
                            const found = list.find(s => s.name.toLowerCase() === skillName.toLowerCase());
                            return found ? (found.points ?? found.pts ?? 0) : 0;
                          };
                          const maxSkill = Math.max(findSkillVal("Medicina"), findSkillVal("Sobrevivência"));

                          setNarrativeDiceConfig({
                            actionName: "Ceder ao Torpor (DT 2)",
                            attributeValue: vigor,
                            clickedSkillName: "Torpor",
                            clickedSkillPool: maxSkill,
                            sequence: agent?.character?.sequence ?? 9,
                            rollContext: {
                              type: "forja",
                              onRollComplete: (successes) => {
                                const success = successes >= 2;
                                if (success) {
                                  toast.success("Torpor: Sucesso", {
                                    description: `Passou no teste com ${successes} sucessos! Relógio pausado.`
                                  });
                                } else {
                                  const currentTicks = agent?.character?.deathClockTicks ?? 0;
                                  const newTicks = Math.max(0, currentTicks - 1);
                                  updateCharacter({ deathClockTicks: newTicks });
                                  toast.error("Torpor: Falha", {
                                    description: `Obteve ${successes} sucessos vs DT 2. Relógio avançou (${newTicks} tiques restantes).`
                                  });
                                }
                              }
                            }
                          });
                          setDiceRollerOpen(true);
                        }}
                        className="px-2 py-1.5 text-[9px] font-serif uppercase tracking-wider bg-red-950/85 border border-red-500 hover:bg-red-900/40 text-red-200 hover:text-white rounded-lg transition-all text-center"
                        style={{ fontFamily: "'Cinzel', serif" }}
                      >
                        Ceder ao Torpor
                      </button>
                      <button
                        disabled={agent?.character?.cantoDoCisne}
                        onClick={() => {
                          if (window.confirm("Confirmar Canto do Cisne? Sucesso crítico automático neste turno, mas morte definitiva ao final.")) {
                            updateCharacter({ cantoDoCisne: true, deathClockTicks: 0 });
                            toast.warning("Canto do Cisne Ativado!", {
                              description: "Ações automáticas em sucesso crítico. Morte no fim do turno."
                            });
                          }
                        }}
                        className="px-2 py-1.5 text-[9px] font-serif uppercase tracking-wider bg-amber-950/50 border border-amber-500/80 hover:bg-amber-900/40 text-amber-200 hover:text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all text-center"
                        style={{ fontFamily: "'Cinzel', serif" }}
                      >
                        Canto do Cisne
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        const vigor = agent?.attributes?.vigor ?? 0;
                        const findSkillVal = (skillName: string): number => {
                          const list = [
                            ...(agent?.habilidades?.gerais || []),
                            ...(agent?.habilidades?.investigativas || []),
                            ...(agent?.habilidades?.sociais || [])
                          ];
                          const found = list.find(s => s.name.toLowerCase() === skillName.toLowerCase());
                          return found ? (found.points ?? found.pts ?? 0) : 0;
                        };
                        const maxSkill = Math.max(findSkillVal("Medicina"), findSkillVal("Sobrevivência"));

                        setNarrativeDiceConfig({
                          actionName: "Lutar Sangrando (O Esforço Amaldiçoado)",
                          attributeValue: vigor,
                          clickedSkillName: "Esforço",
                          clickedSkillPool: maxSkill,
                          sequence: agent?.character?.sequence ?? 9,
                          forceArcaneOnly: true,
                          rollContext: {
                            type: "lutar_sangrando"
                          }
                        });
                        setDiceRollerOpen(true);
                      }}
                      className="px-3 py-2 text-[10px] font-serif uppercase tracking-wider bg-gradient-to-r from-purple-950 via-red-950 to-purple-950 border border-purple-500/80 hover:bg-purple-900/40 text-purple-200 hover:text-white rounded-lg transition-all duration-300 text-center shadow-[0_0_10px_rgba(168,85,247,0.25)] hover:shadow-[0_0_15px_rgba(239,68,68,0.4)] font-bold cursor-pointer"
                      style={{ fontFamily: "'Cinzel', serif" }}
                    >
                      Lutar Sangrando
                    </button>

                    <div className="flex items-center justify-center gap-2 border-t border-red-500/10 pt-2 text-[9px] text-zinc-400">
                      <span>Modificar Tiques:</span>
                      <button
                        onClick={() => {
                          const newTicks = Math.max(0, (agent?.character?.deathClockTicks ?? 0) - 1);
                          updateCharacter({ deathClockTicks: newTicks });
                        }}
                        className="w-5 h-5 flex items-center justify-center bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded text-zinc-300"
                      >
                        -
                      </button>
                      <button
                        onClick={() => {
                          const max = agent?.character?.deathClockMaxTicks || calcMaxDeathClockTicks(agent?.attributes?.vigor ?? 0);
                          const newTicks = Math.min(max, (agent?.character?.deathClockTicks ?? 0) + 1);
                          updateCharacter({ deathClockTicks: newTicks });
                        }}
                        className="w-5 h-5 flex items-center justify-center bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded text-zinc-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}


                {!isMundaneCharacter && (
                  <StatusBar
                    label="Espiritualidade"
                    current={d.spirituality.current}
                    max={d.spirituality.max}
                    colorClass="text-blue-400"
                    gradientFrom="#2563eb"
                    gradientTo="#3b82f6"
                    onChange={(v) => updateCharacter({ spirituality: v })}
                    onMaxChange={(v) =>
                      updateCharacter({
                        customMaxSpirituality: v,
                        maxSpirituality: v,
                        spirituality: Math.min(agent?.character?.spirituality ?? d.spirituality.current, v),
                      })
                    }
                  />
                )}
                <HumanityBar
                  humanity={d.humanity}
                  divinity={d.divinity}
                  willpower={d.willpower}
                  corruption={d.corruption}
                  whisperPoints={(d as any).whisperPoints ?? d.divinity}
                  isMundane={isMundaneCharacter}
                  agentData={agent ?? undefined}
                  griefPenalty={((d as any).ancorasData?.anchors?.filter((a: any) => a?.status === 'grief').length ?? 0) * 2}
                  onUpdate={(updates) => {
                    if (updates.humanity !== undefined) updateCharacter({ humanity: updates.humanity });
                    if (updates.divinity !== undefined) updateCharacter({ divinity: updates.divinity });
                    if (updates.willpower !== undefined) updateCharacter({ willpower: updates.willpower });
                    if (updates.whisperPoints !== undefined) updateCharacter({ whisperPoints: updates.whisperPoints });
                  }}
                />

                {/* Mythical Form Activation Button */}
                <button
                  onClick={() => d.sequence <= 4 && setMythicalFormOpen(true)}
                  disabled={d.sequence > 4}
                  title={d.sequence > 4 ? "Forma Mítica disponível apenas a partir da Sequência 4" : undefined}
                  className={`relative w-full mt-4 py-2.5 rounded-xl text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 overflow-hidden group ${
                    d.sequence > 4
                      ? "bg-zinc-900/30 border border-zinc-800/30 text-zinc-700 cursor-not-allowed opacity-50"
                      : isMythicalFormActive
                        ? "bg-purple-900/30 border border-purple-600/50 text-purple-300 shadow-lg shadow-purple-900/20"
                        : "bg-zinc-800/30 border border-amber-900/25 text-amber-500/80 hover:border-amber-700/40 hover:bg-amber-950/20"
                  }`}
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  {isMythicalFormActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/0 via-purple-600/10 to-purple-600/0 animate-pulse pointer-events-none" />
                  )}
                  <Flame
                    className={`w-4 h-4 ${
                      isMythicalFormActive ? "text-purple-400" : "text-amber-500/60 group-hover:text-amber-400"
                    }`}
                  />
                  <span className="relative">
                    {isMythicalFormActive ? "Forma Mitica Ativa" : "Forma Mitica"}
                  </span>
                  {isMythicalFormActive && (
                    <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                  )}
                </button>
              </div>
            </div>

            {/* Attributes Card */}
            <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/60 p-4 backdrop-blur-sm">
              <AttributesPanel
                fisicos={d.attributes.fisicos}
                sociais={d.attributes.sociais}
                mentais={d.attributes.mentais}
                espiritual={d.attributes.espiritual}
                onRoll={(attrName, attrValue) => {
                  setNarrativeDiceConfig({ attributeValue: attrValue, actionName: attrName, sequence: d.sequence });
                  setDiceRollerOpen(true);
                }}
                onAttributeChange={(key, delta) => {
                  if (!agent) return;
                  const current = agent.attributes?.[key] ?? 0;
                  updateAgent({ attributes: { ...(agent.attributes ?? {}), [key]: Math.max(1, current + delta) } });
                }}
              />
            </div>
          </aside>

          {/* ========== MIDDLE COLUMN ========== */}
          <main className="min-w-0 lg:pt-4">
            {hasLegacySkills && (
              <div className="mb-4 p-4 rounded-2xl bg-amber-950/40 border border-amber-500/30 backdrop-blur-md shadow-lg shadow-amber-950/25 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-center justify-center text-amber-400 shrink-0 shadow-inner">
                    <AlertTriangle className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-amber-200" style={{ fontFamily: "'Cinzel', serif" }}>
                      Atualização do Oculto: Três Categorias de Perícias
                    </h4>
                    <p className="text-[11px] text-amber-300/80 mt-0.5 leading-relaxed">
                      Sua ficha está usando o sistema antigo de habilidades de duas categorias.
                      Para garantir a compatibilidade e aprimorar suas interações físicas, sociais e de investigação, reorganize seus pontos.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setRedoSkillsOpen(true)}
                  className="px-4 py-2 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 border border-amber-500/40 text-amber-100 font-semibold rounded-xl text-xs tracking-wider uppercase shadow-md transition-all active:scale-[0.98] shrink-0 animate-bounce"
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  Readequar Perícias
                </button>
              </div>
            )}

            <SheetTabs activeTabs={activeTabs} renderTabContent={renderTabContent} />
          </main>

          {/* ========== RIGHT COLUMN ========== */}
          <aside className="space-y-4 lg:pt-4 lg:self-start lg:sticky lg:top-4">
            {/* Sidebar tabs */}
            <div className="flex rounded-xl overflow-hidden border border-zinc-800/60">
                {[
                  { key: "skills" as const, label: "Pericias", icon: Dice6 },
                  { key: "pa" as const, label: isBoonCharacter ? "PH" : "PA", icon: Gem },
                  { key: "corruption" as const, label: "Corrupcao", icon: AlertTriangle },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setSidebarTab(key)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs transition-all ${
                      sidebarTab === key
                        ? "bg-zinc-800 text-zinc-200"
                        : "bg-zinc-900/50 text-zinc-600 hover:text-zinc-400"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
            </div>

            <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/60 p-4 backdrop-blur-sm lg:max-h-[calc(100dvh-120px)] lg:overflow-y-auto">
              {sidebarTab === "skills" && (
                <SkillsPanel
                  skillsGerais={d.skillsGerais}
                  skillsSociais={d.skillsSociais}
                  skillsInvestigativas={d.skillsInvestigativas}
                  ocultismo={d.ocultismo}
                  onOpenRedoSkills={() => setRedoSkillsOpen(true)}
                  onSkillRoll={(name, attrPool, skillPool) => {
                    const languageBonus = getLanguageSkillBonus(agent, name);
                    setNarrativeDiceConfig({
                      clickedSkillName: name,
                      clickedSkillPool: skillPool,
                      clickedAttrPool: attrPool,
                      clickedSkillBonus: Math.max(0, languageBonus),
                      sequence: d.sequence,
                    });
                    setDiceRollerOpen(true);
                  }}
                  onSetSkillPts={(type, name, pts, maxPts) => {
                    const key = type === "geral" ? "gerais" : type === "social" ? "sociais" : "investigativas";
                    const baseHabilidades =
                      (agent?.habilidades as any) ??
                      (agent?.character?.habilidades as any) ??
                      {};
                    const fallbackList = key === 'gerais' ? d.skillsGerais : key === 'sociais' ? d.skillsSociais : d.skillsInvestigativas;
                    const rawList: any[] =
                      Array.isArray(baseHabilidades[key]) && baseHabilidades[key].length > 0
                        ? baseHabilidades[key]
                        : fallbackList;

                    const targetName = normalizeSkillName(name);
                    const updated = rawList.map((h: any) => {
                      if (normalizeSkillName(h?.name) !== targetName) return h;
                      return {
                        ...h,
                        name: canonicalSkillName(name),
                        pts,
                        points: pts,
                        ...(maxPts !== undefined ? { maxPts } : {}),
                      };
                    });

                    updateAgent({ habilidades: { ...baseHabilidades, [key]: updated } });
                  }}
                  onSetSkillAttr={(type, name, attr) => {
                    const key = type === "geral" ? "gerais" : type === "social" ? "sociais" : "investigativas";
                    const baseHabilidades =
                      (agent?.habilidades as any) ??
                      (agent?.character?.habilidades as any) ??
                      {};
                    const fallbackList = key === 'gerais' ? d.skillsGerais : key === 'sociais' ? d.skillsSociais : d.skillsInvestigativas;
                    const rawList: any[] =
                      Array.isArray(baseHabilidades[key]) && baseHabilidades[key].length > 0
                        ? baseHabilidades[key]
                        : fallbackList;

                    const targetName = normalizeSkillName(name);
                    const updated = rawList.map((h: any) => {
                      if (normalizeSkillName(h?.name) !== targetName) return h;
                      return {
                        ...h,
                        name: canonicalSkillName(name),
                        attr,
                      };
                    });

                    updateAgent({ habilidades: { ...baseHabilidades, [key]: updated } });
                  }}
                  onSetSkillSpecialization={(name, specialization) => {
                    const key = "investigativas";
                    const baseHabilidades =
                      (agent?.habilidades as any) ??
                      (agent?.character?.habilidades as any) ??
                      {};
                    const fallbackList = d.skillsInvestigativas;
                    const rawList: any[] =
                      Array.isArray(baseHabilidades[key]) && baseHabilidades[key].length > 0
                        ? baseHabilidades[key]
                        : fallbackList;

                    const targetName = normalizeSkillName(name);
                    const cleanValue = specialization.trim();
                    const updated = rawList.map((h: any) => {
                      if (normalizeSkillName(h?.name) !== targetName) return h;
                      return {
                        ...h,
                        name: canonicalSkillName(name),
                        especializacao: cleanValue,
                      };
                    });

                    updateAgent({ habilidades: { ...baseHabilidades, [key]: updated } });
                  }}
                  onSetOcultismo={(patch) => {
                    const baseHabilidades =
                      (agent?.habilidades as any) ??
                      (agent?.character?.habilidades as any) ??
                      {};
                    const baseOcultismo = {
                      ...(baseHabilidades.ocultismo ?? d.ocultismo),
                    } as any;

                    const nextMax = typeof patch.maxPts === "number"
                      ? Math.max(0, Math.min(5, patch.maxPts))
                      : Math.max(0, Math.min(5, baseOcultismo.maxPts ?? d.ocultismo.maxPts ?? 0));
                    const nextPtsRaw = typeof patch.pts === "number"
                      ? patch.pts
                      : (baseOcultismo.pts ?? d.ocultismo.pts ?? 0);
                    const nextPts = Math.max(0, Math.min(nextMax, nextPtsRaw));

                    const nextOcultismo = {
                      ...baseOcultismo,
                      ...patch,
                      attr: patch.attr ?? baseOcultismo.attr ?? "INT",
                      maxPts: nextMax,
                      pts: nextPts,
                      points: nextPts,
                      especializacao:
                        patch.especializacao !== undefined
                          ? patch.especializacao
                          : (baseOcultismo.especializacao ?? null),
                    };

                    updateAgent({
                      habilidades: {
                        ...baseHabilidades,
                        ocultismo: nextOcultismo,
                      },
                    });
                  }}
                />
              )}
              {sidebarTab === "pa" && (
                <PAPanel
                  available={optimisticPa}
                  spent={optimisticSpent}
                  digestion={d.digestion}
                  onUpdatePA={(newAvailable) => applyPaChange(newAvailable)}
                  characterData={agent ?? undefined}
                  onUpdateCharacter={updateCharacter}
                  onOpenSkillTree={openSkillTree}
                  onOpenImprovementModal={(isBoonMode) => {
                    setImprovementModalIsBoon(isBoonMode);
                    setImprovementModalOpen(true);
                  }}
                  isBoon={isBoonCharacter}
                />
              )}
              {sidebarTab === "corruption" && (
                <div className="space-y-4">
                  <CorruptionPanel
                    stages={d.corruptionStages}
                    onChangeDivinity={(delta) => {
                      const newDiv = Math.max(1, Math.min(10, d.divinity + delta));
                      const newHum = Math.max(0, 10 - newDiv);
                      updateCharacter({ divinity: newDiv, humanity: newHum });
                    }}
                  />
                  <button
                    onClick={() => {
                      setNarrativeDiceConfig({
                        clickedSkillName: 'Autocontrole',
                        clickedSkillPool: (agent?.attributes?.raciocinio ?? 0) + (agent?.attributes?.autocontrole ?? 0),
                        sequence: d.sequence,
                      });
                      setDiceRollerOpen(true);
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-800 to-red-700 hover:from-red-700 hover:to-red-600 text-white transition-all flex items-center justify-center gap-2 border border-red-600/30 shadow-lg shadow-red-900/20 text-sm"
                  >
                    <Dices className="w-4 h-4" />
                    Teste de Controle
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

        <AwakeningModal
          isOpen={awakeningModalOpen}
          onClose={() => setAwakeningModalOpen(false)}
          agent={agent}
          d={d}
          permissions={permissions}
          localSecondary={localSecondary}
          onConfirm={handleConfirmAwakening}
        />

      {/* Pathway Manager */}
      <PathwayManager
        isOpen={pathwaySelectorOpen}
        onClose={() => setPathwaySelectorOpen(false)}
        primaryPathway={activePrimaryPathway}
        secondaryPathways={localSecondary}
        onSetPrimary={handleSetPrimary}
        onAddSecondary={handleAddSecondary}
        onRemoveSecondary={handleRemoveSecondary}
        onRemovePrimary={handleRemovePrimary}
        permissions={permissions}
      />

      {/* Mythical Form Modal */}
      <MythicalFormModal
        isOpen={mythicalFormOpen}
        onClose={() => setMythicalFormOpen(false)}
        isActive={isMythicalFormActive}
        onActivate={() => {
          // Apply the mythical form bonuses to the agent
          if (!agent) return;
          const form = d.mythicalForm as any;
          if (!form) return;

          // Save original for later revert
          setOriginalState({ attributes: { ...(agent.attributes ?? {}) }, maxVitality: agent.character?.maxVitality ?? 0 });

          // Apply attribute boosts
          const newAttributes = { ...(agent.attributes ?? {}) } as Record<string, number>;
          Object.entries(form.attributeBoosts ?? {}).forEach(([attr, boost]) => {
            let key = String(attr).toLowerCase();
            if (key.includes('presença') || key.includes('presenca')) key = 'carisma';
            if (newAttributes.hasOwnProperty(key)) {
              newAttributes[key] = (newAttributes[key] ?? 0) + Number(boost);
            }
          });

          const oldVigor = (agent.attributes?.vigor ?? 0);
          const newVigor = (newAttributes.vigor ?? 0);
          const vitalityIncrease = (newVigor - oldVigor) * 3 + (form.tempHpBonus ?? 0);

          const currentVitality = agent.character?.vitality ?? 0;

          // Persist changes
          updateAgent({
            attributes: newAttributes,
            character: {
              ...agent.character,
              vitality: currentVitality + vitalityIncrease,
              tempHpBonus: form.tempHpBonus ?? 0,
            },
          });

          setIsMythicalFormActive(true);
          setActiveMythicalForm(form);
          setMythicalFormOpen(false);
        }}
        onDeactivate={(result) => {
          // Revert changes when deactivating
          if (!agent) {
            setIsMythicalFormActive(false);
            setActiveMythicalForm(null);
            setOriginalState(null);
            return;
          }

          // Build reverted character patch
          let revertedCharacter: any = { ...agent.character, tempHpBonus: 0 };
          if (originalState) {
            const originalVigor = originalState.attributes?.vigor ?? (agent.attributes?.vigor ?? 0);
            const currentVigor = agent.attributes?.vigor ?? 0;
            const vitalityIncrease = (currentVigor - originalVigor) * 3 + (activeMythicalForm?.tempHpBonus ?? 0);
            revertedCharacter = {
              ...agent.character,
              vitality: Math.max(0, (agent.character?.vitality ?? 0) - vitalityIncrease),
              tempHpBonus: 0,
            };
          }

          // Apply Reversal Test consequences
          if (result.outcome === "failure" || result.outcome === "criticalFailure") {
            const curHumanity = agent.character?.humanity ?? d.humanity ?? 5;
            const curDivinity = agent.character?.divinity ?? d.divinity ?? 0;
            revertedCharacter.humanity = Math.max(0, curHumanity - 1);
            revertedCharacter.divinity = Math.min(10, curDivinity + 1);
          }
          if (result.outcome === "criticalFailure") {
            const curSanity = agent.character?.sanity ?? 5;
            revertedCharacter.sanity = Math.max(0, curSanity - 1);
          }

          if (originalState) {
            updateAgent({ attributes: { ...(originalState.attributes ?? {}) }, character: revertedCharacter });
          } else {
            updateAgent({ character: revertedCharacter });
          }

          setIsMythicalFormActive(false);
          setActiveMythicalForm(null);
          setOriginalState(null);
          setMythicalFormOpen(false);
        }}
        mythicalForm={d.mythicalForm}
        pathwayName={activePrimaryPathway || d.pathway}
        sequence={d.sequence}
        willpower={typeof d.willpower === 'object' ? (d.willpower?.current ?? 5) : (d.willpower ?? 5)}
        humanity={d.humanity ?? 5}
      />

      {/* Customization Modal (foto + cor) */}
      {agent && customizationOpen && (
        <CustomizationModal
          isOpen={customizationOpen}
          onClose={() => setCustomizationOpen(false)}
          agent={agent as any}
          uploadAvatar={uploadAvatar}
          onUpdateAgent={(update: any) => {
            if (update && typeof update === 'object' && !('field' in update)) {
              const { customization, character, isPrivate, ...rest } = update as any;
              if (customization) updateAgent({ customization });
              if (character?.pathwayColor) updateCharacter({ pathwayColor: character.pathwayColor });
              if (typeof isPrivate === 'boolean') updateAgent({ isPrivate });
              if (Object.keys(rest).length) updateAgent(rest);
            }
          }}
        />
      )}

      {/* Improvement Modal */}
      {agent && (
        <ImprovementModal
          isOpen={improvementModalOpen}
          onClose={() => setImprovementModalOpen(false)}
          characterData={d}
          isBoon={improvementModalIsBoon}
          onUpdateCharacter={(updates: any) => {
            // ── Attributes ────────────────────────────────────────────────
            if (updates.attributes) {
              const flatAttrs: any = {};
              ['fisicos', 'sociais', 'mentais', 'espiritual'].forEach(cat => {
                if (updates.attributes[cat]) {
                  updates.attributes[cat].forEach((a: any) => {
                    const k = a.name.toLowerCase()
                      .replace(/ç/g, 'c').replace(/ã/g, 'a')
                      .replace(/á/g, 'a').replace(/é/g, 'e')
                      .replace(/í/g, 'i').replace(/ó/g, 'o')
                      .replace(/ú/g, 'u');
                    flatAttrs[k] = a.value;
                  });
                }
              });
              updateAgent({ attributes: { ...(agent?.attributes || {}), ...flatAttrs } });
            }

            // ── Skills (via agent.habilidades) ────────────────────────────
            const baseHabilidades =
              (agent?.habilidades as any) ??
              (agent?.character?.habilidades as any) ??
              {};

            const habilidadesPatch: any = { ...baseHabilidades };
            let hasHabilidadesPatch = false;

            if (updates.skillsGerais) {
              habilidadesPatch.gerais = updates.skillsGerais;
              hasHabilidadesPatch = true;
            }
            if (updates.skillsSociais) {
              habilidadesPatch.sociais = updates.skillsSociais;
              hasHabilidadesPatch = true;
            }
            if (updates.skillsInvestigativas) {
              habilidadesPatch.investigativas = updates.skillsInvestigativas;
              hasHabilidadesPatch = true;
            }
            if (hasHabilidadesPatch) {
              updateAgent({ habilidades: habilidadesPatch });
            }

            // ── PA + Digestion + Sequence + Antecedentes ──────────────────
            const charPatch: any = {};
            if (updates.antecedentes) charPatch.antecedentes = updates.antecedentes;
            if (updates.willpower !== undefined) charPatch.willpower = updates.willpower;
            if (updates.willPoints !== undefined) charPatch.willpower = updates.willPoints;
            if (updates.vitality !== undefined) charPatch.vitality = updates.vitality;

            if (updates.isBoon) {
              if (updates.sequence !== undefined) charPatch.boonSequence = updates.sequence;
              if (updates.pa) {
                charPatch.boonPaAvailable = updates.pa.available;
                charPatch.boonPaSpent = updates.pa.spent;
              }
            } else {
              if (updates.sequence !== undefined) charPatch.sequence = updates.sequence;
              if (updates.pa) {
                const newAvailable = updates.pa.available;
                const newSpent = updates.pa.spent;
                charPatch.paDisponivel = newAvailable;
                charPatch.paTotalGasto = newSpent;

                // Sync optimistic state directly to avoid recalculation delta bugs
                dirtyRef.current.pa = true;
                dirtyRef.current.spent = true;
                applyOptimisticState({ pa: newAvailable, spent: newSpent });
              }
              if (updates.digestion) charPatch.digestion = updates.digestion;
            }

            if (Object.keys(charPatch).length > 0) {
              updateCharacter(charPatch);
            }
          }}
        />
      )}

      {/* Narrative Dice Roller */}
      {diceRollerOpen && (
        <NarrativeDiceRoller
          sequence={narrativeDiceConfig?.sequence ?? d.sequence}
          agentData={agent ?? undefined}
          allowStandalone={true}
          clickedSkillName={narrativeDiceConfig?.clickedSkillName ?? null}
          clickedSkillPool={narrativeDiceConfig?.clickedSkillPool ?? null}
          attributeValue={narrativeDiceConfig?.clickedAttrPool ?? narrativeDiceConfig?.attributeValue}
          initialSkillBonus={narrativeDiceConfig?.clickedSkillBonus ?? 0}
          rollBuffOptions={narrativeDiceConfig?.rollBuffOptions ?? narrativeRollBuffFallback}
          forceArcaneOnly={narrativeDiceConfig?.forceArcaneOnly}
          rollContext={narrativeDiceConfig?.rollContext}
          onConsumeWhisperPoint={() => {
            const current = Math.max(0, Number(agent?.character?.whisperPoints ?? 0));
            if (current <= 0) return false;
            updateCharacter({ whisperPoints: current - 1 });
            return true;
          }}
          actionName={narrativeDiceConfig?.actionName}
          damageFormula={narrativeDiceConfig?.damageFormula}
          damageFlatBonus={narrativeDiceConfig?.damageFlatBonus}
          onResult={(result: any) => {
            const selectedDice = Array.isArray(result?.dadosSelecionados) ? result.dadosSelecionados : [];
            const dice = selectedDice.map((die: any) => ({
              value: Number(die?.valorNumerico ?? 0),
              symbols: Array.isArray(die?.simbolos) ? die.simbolos.map((s: any) => String(s)) : [],
            }));

            const countedSuccesses = result.sucessos ?? 0;
            const countedCorruption = result.corrupcao ?? 0;
            const countedAtuacoes = result.atuacao ?? 0;

            // ── Roll Logging ──────────────────────────────
            const raw_results = (result.dadosRolados ?? selectedDice).map((d: any, i: number) => ({
              id: d?.id ?? `nd-${i}`,
              sides: Number(String(d?.tipo ?? 'd10').replace(/^d/, '')),
              value: d?.valorNumerico ?? d?.value ?? null,
              kept: d?.selecionado ?? true,
              paid: d?.custoCorrupcao ?? false,
              discarded: d?.discarded ?? false,
            }));

            const campaignId = propCampaignId;

            const payload = {
              campaign_id: campaignId,
              agent_id: agent?.agent_id || agent?.id?.toString(),
              character_name: agent?.character?.name || 'Desconhecido',
              roll_name: result.iniciativaOrdem ? 'Iniciativa' : narrativeDiceConfig?.actionName || 'Dados narrativos',
              result: result.iniciativaOrdem ? result.iniciativaOrdem.map((c: any) => `${c.nome}: ${c.iniciativaTotal}`).join(' · ') : `✦ ${countedSuccesses} | 👁️ ${countedCorruption} | 🎭 ${countedAtuacoes}`,
              details: `PaGasto: ${result?.atuacaoGasta || 0} | Corrupcao Mitigada: ${result?.corrupcaoMitigada || 0} | Sucessos Extras: ${result?.sucessosExtra || 0}`,
              raw_results,
              final_totals: {
                successes: countedSuccesses,
                corruption: countedCorruption,
                performance: countedAtuacoes,
              },
              roll_data: result,
              created_at: new Date().toISOString(),
            };

            void handleFinalizeRoll(payload).catch(() => {
              toast.error("Não foi possível registrar a rolagem na campanha.");
            });

            const context = narrativeDiceConfig?.rollContext;

            if (context) {
              // ── Contexto de Lutar Sangrando ──────────────────────────────
              if (context.type === "lutar_sangrando") {
                const corrupcoesRoladas = result.totalRolledCorruption ?? 0;
                const currentTicks = agent?.character?.deathClockTicks ?? 0;
                const newTicks = Math.max(0, currentTicks - corrupcoesRoladas);

                updateCharacter({ deathClockTicks: newTicks });

                if (corrupcoesRoladas > 0) {
                  toast.error("Esforço Amaldiçoado: Avanço do Relógio", {
                    description: `O Abismo cobrou seu preço! O Relógio da Morte avançou ${corrupcoesRoladas} tique(s).`
                  });
                  if (newTicks === 0) {
                    toast.error("Morte Iminente", {
                      description: "O Relógio da Morte zerou! O personagem morrerá ao fim do turno."
                    });
                  }
                } else {
                  toast.success("Lutar Sangrando", {
                    description: "Você agiu sem que o Abismo cobrasse seu preço neste turno!"
                  });
                }

                setDiceRollerOpen(false);
                setNarrativeDiceConfig(null);
                return;
              }

              // ── Contexto de Forja ──────────────────────────────────────────
              if (context.type === "forja") {
                context.onRollComplete(countedSuccesses, countedCorruption, countedAtuacoes);
                setDiceRollerOpen(false);
                setNarrativeDiceConfig((prev) => (prev ? { ...prev, rollContext: undefined } : prev));
                return;
              }

              // ── Contexto de Remorso ────────────────────────────────────────
              if (context.type === "remorso") {
                resolveRemorsoOutcome({
                  successes: countedSuccesses,
                  corruption: countedCorruption,
                  humanityPool: context.humanityPool,
                  difficulty: context.difficulty,
                  criticalAnchorId: context.criticalAnchorId,
                  dice,
                });
                setNarrativeDiceConfig((prev) => (prev ? { ...prev, rollContext: undefined } : prev));
                return;
              }
            }

            setDiceRollerOpen(false);
            setNarrativeDiceConfig(null);
          }}
          onClose={() => { setDiceRollerOpen(false); setNarrativeDiceConfig(null); }}
        />
      )}
      {redoSkillsOpen && (
        <RedoSkillsModal
          isOpen={redoSkillsOpen}
          onClose={() => setRedoSkillsOpen(false)}
          agent={agent}
          onSave={(newHabs) => {
            updateAgent({ habilidades: newHabs });
            setRedoSkillsOpen(false);
          }}
        />
      )}
      {agent?.character?.inAgonia && (agent?.character?.vitality ?? 0) > 0 && (
        <SalvationModal
          isOpen={true}
          character={agent.character}
          attributes={agent.attributes}
          habilidades={agent.habilidades}
          onChange={(updates) => updateCharacter(updates.character || {})}
          addLiveToast={(toastObj) => {
            if (toastObj.type === 'danger' || toastObj.type === 'failure') {
              toast.error(toastObj.title, { description: toastObj.message });
            } else if (toastObj.type === 'warning') {
              toast.warning(toastObj.title, { description: toastObj.message });
            } else {
              toast.info(toastObj.title, { description: toastObj.message });
            }
          }}
          addLogEntry={(log) => {
            const campaignId = propCampaignId;
            const payload = {
              campaign_id: campaignId,
              agent_id: agent?.agent_id || agent?.id?.toString(),
              character_name: agent?.character?.name || 'Desconhecido',
              roll_name: log.title || 'Salvação da Carne',
              result: log.message,
              details: '',
              raw_results: [],
              final_totals: { successes: 0, corruption: 0, performance: 0 },
              roll_data: {},
              created_at: new Date().toISOString(),
            };
            handleFinalizeRoll(payload as any).catch(e => console.error(e));
          }}
        />
      )}
      <Toaster position="bottom-right" theme="dark" />
    </div>
  );
}
