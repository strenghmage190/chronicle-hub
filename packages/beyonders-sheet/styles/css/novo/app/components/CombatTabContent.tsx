import { useMemo, useState, memo } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  BookOpen,
  ChevronRight,
  Dice6,
  Edit2,
  Eye,
  Plus,
  Search,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Users,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { ActiveCombatBuff, Attack, BeyonderAbility, LearnedLanguage, LearnedParticle, ProtectionItem, Ritual } from "../../../../../types";
import { type Weapon } from "../../../../../data/equipment";
import { buildCombatActionRoll, resolveAttackRuntime } from "../../../../../utils/combatLogic";
import { getActiveLanguageDefinitions } from "../../../../../utils/calculations";
import { rollDamage } from "../../../../../utils/diceRoller";
import { rolarDados, RESULTADOS, TIPO_DADO } from "../../../../../utils/narrativeDice";

import { CombatStatsHeader } from "./combat-organized/CombatStatsHeader";
import { ManualRollsSection } from "./combat-organized/ManualRollsSection";
import { ProtectionsSection } from "./combat-organized/ProtectionsSection";
import { ArsenalSection } from "./combat-organized/ArsenalSection";
import { ActiveBuffsSection } from "./combat-organized/ActiveBuffsSection";
import { SocialIntrigueSection } from "./combat-organized/SocialIntrigueSection";
import { GrimoireSection } from "./combat-organized/GrimoireSection";
import { WeaponModal } from "./combat-organized/WeaponModal";
import {
  AttackDraft,
  CombatTabContentProps,
  CINZEL_STYLE,
  EMPTY_ATTACK,
  ATTRIBUTES
} from "./combat-organized/types";
import { ALL_WEAPONS, cap, qualityBonus, normalizeText, ATTR_LEGACY_MAP, rollNarrativePool } from "./combat-organized/utils";


export const CombatTabContent = memo(function CombatTabContent({
  attacks,
  protections,
  initiativePool,
  absorptionPool,
  sequence = 9,
  agentAttrs,
  skillsGerais,
  skillsSociais = [],
  skillsInvestigativas = [],
  occultismPoints = 0,
  spiritualityCurrent = 0,
  furyPoints = 0,
  hasTirano = false,
  beyonderAbilities: _beyonderAbilities = [],
  learnedLanguages = [],
  selectedLanguageEffectIds,
  activeBuffs,
  magicParticles = [],
  combatSpells,
  inventoryItems = [],
  onUpdateInventoryItems,
  onUpdateCombatSpells,
  onUpdateSelectedLanguageEffects,
  onUpdateActiveBuffs,
  onCreateQuickRitual,
  onOpenNarrativeDiceRoller,
  onUpdateAttacks,
  onUpdateProtections,
  onFuryChange,
  onSpendPE,
  customDeslocamento,
  customInitiative,
  customAbsorption,
  customEsquiva,
  customBloqueio,
  destreza = 1,
  onUpdateCharacter,
}: CombatTabContentProps) {
  const [viewState, setViewState] = useState<"combat" | "grimoire" | "mascaras">("combat");
  const [openAttack, setOpenAttack] = useState<string | null>(null);
  const [bloqueioAttr, setBloqueioAttr] = useState<'forca' | 'destreza'>('forca');
  const [bloqueioSkill, setBloqueioSkill] = useState<'armasBrancas' | 'briga'>('armasBrancas');
  const [rolling, setRolling] = useState<string | null>(null);
  const [addingProtection, setAddingProtection] = useState(false);
  const [weaponModal, setWeaponModal] = useState<AttackDraft | null>(null);
  const [sectionsOpen, setSectionsOpen] = useState<{
    buffs: boolean;
    powers: boolean;
    arsenal: boolean;
  }>({
    buffs: true,
    powers: false,
    arsenal: true,
  });


  const [localCombatSpells, setLocalCombatSpells] = useState<Ritual[]>([]);
  const [localBuffs, setLocalBuffs] = useState<ActiveCombatBuff[]>(activeBuffs || []);
  const [localLanguageEffectIds, setLocalLanguageEffectIds] = useState<string[]>(selectedLanguageEffectIds || []);

  const skillOptions = useMemo(
    () => [...skillsGerais, ...skillsSociais, ...skillsInvestigativas].map((skill) => skill.name).filter(Boolean),
    [skillsGerais, skillsSociais, skillsInvestigativas],
  );
  const currentSpells = combatSpells ?? localCombatSpells;
  const currentBuffs = onUpdateActiveBuffs ? activeBuffs || [] : localBuffs;
  const currentLanguageEffectIds = onUpdateSelectedLanguageEffects ? selectedLanguageEffectIds || [] : localLanguageEffectIds;

  const setSyncSpells = (list: Ritual[]) => {
    if (onUpdateCombatSpells) onUpdateCombatSpells(list);
    else setLocalCombatSpells(list);
  };

  const setSyncBuffs = (list: ActiveCombatBuff[]) => {
    if (onUpdateActiveBuffs) onUpdateActiveBuffs(list);
    else setLocalBuffs(list);
  };

  const setSyncLanguageEffects = (ids: string[]) => {
    if (onUpdateSelectedLanguageEffects) onUpdateSelectedLanguageEffects(ids);
    else setLocalLanguageEffectIds(ids);
  };

  const toggleSection = (section: "buffs" | "powers" | "arsenal") => {
    setSectionsOpen((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const updateAttackById = (attackId: string, updater: (attack: Attack) => Attack) => {
    onUpdateAttacks(attacks.map((a) => (a.id === attackId ? updater(a) : a)));
  };

  const addUpgradeToAttack = (attackId: string) => {
    updateAttackById(attackId, (attack) => {
      const upgrades = [...(attack.upgrades || [])];
      upgrades.push({
        id: `up-${Date.now()}`,
        name: "Novo upgrade",
        unlocked: true,
        currentLevel: 1,
        maxLevel: 1,
        poolBonus: 0,
        fixedDamageBonus: 0,
        damageMode: "add",
      });
      return { ...attack, upgrades };
    });
  };

  const updateUpgradeOnAttack = (
    attackId: string,
    upgradeId: string,
    patch: Partial<NonNullable<Attack["upgrades"]>[number]>,
  ) => {
    updateAttackById(attackId, (attack) => ({
      ...attack,
      upgrades: (attack.upgrades || []).map((up) => (up.id === upgradeId ? { ...up, ...patch } : up)),
    }));
  };

  const removeUpgradeFromAttack = (attackId: string, upgradeId: string) => {
    updateAttackById(attackId, (attack) => ({
      ...attack,
      upgrades: (attack.upgrades || []).filter((up) => up.id !== upgradeId),
    }));
  };


  const getAttr = (name: string) => {
    const normalized = normalizeText(name || "");
    const mapped = ATTR_LEGACY_MAP[normalized] || normalized;
    const value = agentAttrs[mapped as keyof typeof agentAttrs];
    return Number.isFinite(Number(value)) ? Number(value) : 0;
  };

  const getSkill = (name: string) => {
    const target = normalizeText(name || "");
    const found = [...skillsGerais, ...skillsSociais, ...skillsInvestigativas].find((s) => normalizeText(s.name || "") === target);
    return found?.pts ?? 0;
  };

  const getOccultismPoints = () => {
    const fromGeneralSkills = getSkill("Ocultismo");
    return Math.max(0, Number(occultismPoints || 0), Number(fromGeneralSkills || 0));
  };

  const activeLanguageEffects = useMemo(() => {
    const activeDefs = getActiveLanguageDefinitions({
      character: {
        learnedLanguages,
      },
    });

    return activeDefs.flatMap(({ definition }) =>
      definition.effects.map((effect, idx) => {
        const effectId = `lang:${definition.id}:${effect.type}:${effect.target || "all"}:${idx}`;
        return {
          effectId,
          label: `${definition.name} · ${effect.note || effect.type}`,
          definition,
          effect,
        };
      }),
    );
  }, [learnedLanguages]);

  const narrativeRollBuffOptions = useMemo(
    () =>
      (currentBuffs || [])
        .filter((buff) => buff.isActive)
        .map((buff) => ({
          id: buff.id,
          name: buff.name,
          skillBonus:
            buff.kind === "skill_bonus" || buff.kind === "attack_pool_bonus"
              ? Number(buff.value || 0)
              : 0,
          attributeBonus:
            buff.kind === "attribute_bonus" || buff.kind === "attack_pool_bonus"
              ? Number(buff.value || 0)
              : 0,
          selected: false,
        })),
    [currentBuffs],
  );

  const resolvedBuffs = useMemo(() => {
    const languageBuffs: ActiveCombatBuff[] = activeLanguageEffects
      .filter((entry) => currentLanguageEffectIds.includes(entry.effectId))
      .map((entry) => {
        const base = {
          id: entry.effectId,
          name: entry.label,
          source: "language" as const,
          isActive: true,
          targetSkill: entry.effect.target,
          targetAttribute: entry.effect.target,
        };

        if (entry.effect.type === "damage_bonus") {
          return {
            ...base,
            kind: "damage_bonus" as const,
            value: entry.effect.value,
          };
        }

        return {
          ...base,
          kind: "skill_bonus" as const,
          value: entry.effect.value,
        };
      });

    return [...(currentBuffs || []), ...languageBuffs];
  }, [activeLanguageEffects, currentBuffs, currentLanguageEffectIds]);

  const calcPool = (atk: Attack) => {
    const runtime = resolveAttackRuntime({
      attack: atk,
      attributeValue: getAttr(atk.attribute),
      secondaryAttributeValue: atk.secondaryAttribute ? getAttr(atk.secondaryAttribute) : 0,
      skillValue: getSkill(atk.skill),
      extraBuffs: resolvedBuffs,
    });
    return runtime.attackPool;
  };


  const flashRoll = (id: string) => {
    setRolling(id);
    setTimeout(() => setRolling(null), 500);
  };

  const rollInitiative = () => {
    flashRoll("initiative");
    const raciocinio = getAttr("raciocinio");
    const prontidao = getSkill("Prontidão");

    if (onOpenNarrativeDiceRoller) {
      onOpenNarrativeDiceRoller({
        actionName: "Iniciativa",
        skillName: "Prontidão",
        attrPool: raciocinio,
        skillPool: Math.max(0, prontidao),
      });
      return;
    }

    const { safePool, successes, corrupcao, atuacao, symbols } = rollNarrativePool(initiativePool);

    if (safePool <= 0) {
      toast.warning("⚡ Iniciativa sem dados", {
        description: "Ajuste atributos/perícia para ter pelo menos 1 dado na rolagem.",
      });
      return;
    }

    toast.info(`⚡ Iniciativa — ${successes} ✦`, {
      description: `Parada: ${safePool} (Raciocínio ${raciocinio} + Prontidão ${prontidao}) | [${symbols}]${
        corrupcao ? ` | 👁 ${corrupcao} corrupção` : ""
      }${atuacao ? ` | 🎭 ${atuacao} atuação` : ""}`,
    });
  };

  const rollEsquiva = () => {
    flashRoll("esquiva");
    const destVal = getAttr("destreza");
    const atletVal = getSkill("Atletismo");
    const currentEsquivaVal = typeof customEsquiva === 'number' ? customEsquiva : (destVal + atletVal);

    if (onOpenNarrativeDiceRoller) {
      onOpenNarrativeDiceRoller({
        actionName: "Esquiva",
        skillName: "Atletismo",
        attrPool: Math.max(0, destVal),
        skillPool: Math.max(0, atletVal),
      });
      return;
    }

    const { safePool, successes, corrupcao, atuacao, symbols } = rollNarrativePool(currentEsquivaVal);
    if (safePool <= 0) {
      toast.warning("💨 Esquiva sem dados", {
        description: "Aumente destreza ou atletismo para ter pelo menos 1 dado na rolagem.",
      });
      return;
    }

    toast.info(`💨 Esquiva — ${successes} ✦`, {
      description: `[${symbols}]${corrupcao ? ` | 👁 ${corrupcao} corrupção` : ""}${
        atuacao ? ` | 🎭 ${atuacao} atuação` : ""
      }`,
    });
  };

  const rollBloqueio = () => {
    flashRoll("bloqueio");
    const attrName = bloqueioAttr === 'forca' ? 'forca' : 'destreza';
    const skillName = bloqueioSkill === 'armasBrancas' ? 'Armas Brancas' : 'Briga';
    const forcaVal = getAttr(attrName);
    const skillVal = getSkill(skillName);
    const currentBloqueioVal = typeof customBloqueio === 'number' ? customBloqueio : (forcaVal + skillVal);

    if (onOpenNarrativeDiceRoller) {
      onOpenNarrativeDiceRoller({
        actionName: "Bloqueio/Aparo",
        skillName: skillName,
        attrPool: Math.max(0, forcaVal),
        skillPool: Math.max(0, skillVal),
      });
      return;
    }

    const { safePool, successes, corrupcao, atuacao, symbols } = rollNarrativePool(currentBloqueioVal);
    if (safePool <= 0) {
      toast.warning("🛡️ Bloqueio sem dados", {
        description: `Aumente ${bloqueioAttr === 'forca' ? 'força' : 'destreza'} ou ${bloqueioSkill === 'armasBrancas' ? 'armas brancas' : 'briga'} para ter pelo menos 1 dado na rolagem.`,
      });
      return;
    }

    toast.info(`🛡️ Bloqueio/Aparo — ${successes} ✦`, {
      description: `[${symbols}]${corrupcao ? ` | 👁 ${corrupcao} corrupção` : ""}${
        atuacao ? ` | 🎭 ${atuacao} atuação` : ""
      }`,
    });
  };

  const rollAbsorption = () => {
    flashRoll("absorption");
    const vigor = getAttr("vigor");
    const armorBonus = Math.max(0, absorptionPool - vigor);

    if (onOpenNarrativeDiceRoller) {
      onOpenNarrativeDiceRoller({
        actionName: "Absorção",
        skillName: "Bônus de Armadura",
        attrPool: Math.max(0, vigor),
        skillPool: armorBonus,
      });
      return;
    }

    const { safePool, successes, corrupcao, atuacao, symbols } = rollNarrativePool(absorptionPool);
    if (safePool <= 0) {
      toast.warning("🛡️ Absorção sem dados", {
        description: "Equipe uma proteção ou aumente vigor para rolar absorção.",
      });
      return;
    }

    toast.info(`🛡️ Absorção — ${successes} ✦`, {
      description: `[${symbols}]${corrupcao ? ` | 👁 ${corrupcao} corrupção` : ""}${
        atuacao ? ` | 🎭 ${atuacao} atuação` : ""
      }`,
    });
  };

  const rollAttack = (atk: Attack) => {
    if (atk.maxAmmo && atk.maxAmmo > 0) {
      const currentAmmo = atk.ammo ?? atk.maxAmmo;
      if (currentAmmo <= 0) {
        toast.error(`🔫 ${atk.name}: Sem munição!`, {
          description: "Recarregue a arma antes de realizar o disparo.",
        });
        return;
      }
      // Decrement ammo by 1 on shot
      updateAttackById(atk.id, (a) => ({ ...a, ammo: Math.max(0, (a.ammo ?? a.maxAmmo) - 1) }));
    }

    flashRoll(atk.id);

    const attrValue = getAttr(atk.attribute);
    const secondaryAttrValue = atk.secondaryAttribute ? getAttr(atk.secondaryAttribute) : 0;
    const skillValue = getSkill(atk.skill);
    const runtime = resolveAttackRuntime({
      attack: atk,
      attributeValue: attrValue,
      secondaryAttributeValue: secondaryAttrValue,
      skillValue,
      extraBuffs: resolvedBuffs,
    });
    const fixedBonus = Math.max(0, runtime.attackPool - (attrValue + secondaryAttrValue + Math.max(0, skillValue)));
    const pool = runtime.attackPool;

    if (onOpenNarrativeDiceRoller) {
      onOpenNarrativeDiceRoller({
        actionName: `Ataque: ${atk.name}`,
        skillName: atk.skill || "Ataque",
        attrPool: attrValue + secondaryAttrValue,
        skillPool: Math.max(0, skillValue),
        bonusPool: Math.max(0, fixedBonus),
        damageFormula: runtime.damageFormula,
        damageFlatBonus: runtime.damageFlatBonus,
        rollBuffOptions: narrativeRollBuffOptions,
      });
      return;
    }

    const { safePool, successes, corrupcao, atuacao, symbols } = rollNarrativePool(pool);
    if (safePool <= 0) {
      toast.warning(`⚔️ ${atk.name} sem dados`, {
        description: "Ajuste atributo/perícia/bônus para ter pelo menos 1 dado na rolagem.",
      });
      return;
    }

    const actionRoll = buildCombatActionRoll(atk.name, runtime, successes);
    const dmgResult = rollDamage(runtime.damageFormula, successes);
    const totalDmg = actionRoll.result;

    const parts: string[] = [];
    if (atk.attribute) parts.push(`${cap(atk.attribute)} ${attrValue}`);
    if (atk.secondaryAttribute) parts.push(`${cap(atk.secondaryAttribute)} ${secondaryAttrValue}`);
    if (atk.skill && skillValue > 0) parts.push(`${atk.skill} ${skillValue}`);
    if (atk.bonusAttack > 0) parts.push(`Bônus ${atk.bonusAttack}`);
    const buffPoolBonus = runtime.poolParts
      .filter((part) => part.source === "buff" || part.source === "language" || part.source === "upgrade")
      .reduce((sum, part) => sum + Number(part.value || 0), 0);
    if (buffPoolBonus !== 0) parts.push(`Buffs/Upgrades ${buffPoolBonus >= 0 ? "+" : ""}${buffPoolBonus}`);
    if (qualityBonus(atk.quality) > 0) parts.push(`Qualidade ${qualityBonus(atk.quality)}`);

    const toastFn = successes > 0 ? toast.success : toast.error;
    toastFn(`Ação: ${atk.name} — ${successes} ✦`, {
      description: (
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-1 text-[10px] opacity-70">
            <span>{actionRoll.calculation}</span>
            <span>| {pool} dados ({parts.join(" + ")})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white">Dano Total: {totalDmg}</span>
            {dmgResult && <span className="text-[10px] text-zinc-400 italic">({dmgResult.breakdown.split(" | Total:")[0]})</span>}
          </div>
          <div className="text-[10px] text-zinc-500">
            [{symbols}]{corrupcao ? ` | 👁️ ${corrupcao} corrupção` : ""}{atuacao ? ` | 🎭 ${atuacao} atuação` : ""}
          </div>
        </div>
      ) as any,
    });
  };


  const rollSelfControlManual = (testType: "vontade" | "alma") => {
    const attributeLabel = testType === "vontade" ? "Raciocínio" : "Espiritualidade";
    const attrPool = testType === "vontade" ? getAttr("raciocinio") : getAttr("espiritualidade");
    const controlPool = getAttr("autocontrole");
    const totalPool = attrPool + controlPool;
    const actionName = testType === "vontade" ? "Teste de Vontade" : "Resistência de Alma";

    if (onOpenNarrativeDiceRoller) {
      onOpenNarrativeDiceRoller({
        actionName,
        skillName: "Autocontrole",
        attrPool,
        skillPool: controlPool,
      });
      return;
    }

    const { safePool, successes, corrupcao, atuacao, symbols } = rollNarrativePool(totalPool);
    if (safePool <= 0) {
      toast.warning(`${actionName} sem dados`, {
        description: `Parada atual: ${attributeLabel} ${attrPool} + Autocontrole ${controlPool}.`,
      });
      return;
    }

    toast.info(`${actionName} — ${successes} ✦`, {
      description: `Parada: ${safePool} (${attributeLabel} ${attrPool} + Autocontrole ${controlPool}) | [${symbols}]${
        corrupcao ? ` | 👁 ${corrupcao} corrupção` : ""
      }${atuacao ? ` | 🎭 ${atuacao} atuação` : ""}`,
    });
  };

  const handleSaveWeapon = (form: AttackDraft) => {
    if (form.id) {
      onUpdateAttacks(attacks.map((a) => (String(a.id) === String(form.id) ? ({ ...a, ...form } as Attack) : a)));
    } else {
      onUpdateAttacks([...attacks, { ...(form as Attack), id: Date.now().toString() }]);
    }
    setWeaponModal(null);
  };

  const handleDeleteAttack = (id: string) => {
    onUpdateAttacks(attacks.filter((a) => String(a.id) !== String(id)));
    if (openAttack === id) setOpenAttack(null);
  };

  const handleAddProtection = (p: Omit<ProtectionItem, "id">) => {
    onUpdateProtections([...protections, { ...p, id: Date.now() }]);
    setAddingProtection(false);
  };

  const handleDeleteProtection = (id: number) => {
    onUpdateProtections(protections.filter((p) => p.id !== id));
  };

  const handleEquipProtection = (id: number) => {
    onUpdateProtections(protections.map((p) => (p.id === id ? { ...p, isEquipped: !p.isEquipped } : p)));
  };


  // Detailed variables for cards sub-texts and dynamic calculations
  const raciocinioVal = getAttr("raciocinio");
  const prontidaoVal = getSkill("Prontidão");
  const destrezaVal = getAttr("destreza");
  const atletismoVal = getSkill("Atletismo");
  const forcaVal = getAttr("forca");
  const armasBrancasVal = getSkill("Armas Brancas");
  const brigaVal = getSkill("Briga");
  const vigorVal = getAttr("vigor");
  const armorBonusVal = protections
    .filter((p: any) => p.isEquipped)
    .reduce((sum: number, p: any) => sum + (p.armorBonus || 0), 0);

  const baseEsquiva = destrezaVal + atletismoVal;
  const esquivaPool = typeof customEsquiva === 'number' ? customEsquiva : baseEsquiva;

  const activeAttrVal = bloqueioAttr === 'forca' ? forcaVal : destrezaVal;
  const activeSkillVal = bloqueioSkill === 'armasBrancas' ? armasBrancasVal : brigaVal;
  const baseBloqueio = activeAttrVal + activeSkillVal;
  const bloqueioPool = typeof customBloqueio === 'number' ? customBloqueio : baseBloqueio;

  return (
    <div className="space-y-6 pb-6">
      {/* Cabeçalho de Status (Iniciativa, Esquiva, Bloqueio, Absorção, Fúria) */}
      <CombatStatsHeader
        initiativePool={initiativePool}
        absorptionPool={absorptionPool}
        esquivaPool={esquivaPool}
        bloqueioPool={bloqueioPool}
        furyPoints={furyPoints}
        hasTirano={hasTirano}
        rolling={rolling}
        rollInitiative={rollInitiative}
        rollAbsorption={rollAbsorption}
        rollEsquiva={rollEsquiva}
        rollBloqueio={rollBloqueio}
        onFuryChange={(v) => onFuryChange?.(v)}
        customDeslocamento={customDeslocamento}
        customInitiative={customInitiative}
        customAbsorption={customAbsorption}
        customEsquiva={customEsquiva}
        customBloqueio={customBloqueio}
        raciocinio={raciocinioVal}
        prontidao={prontidaoVal}
        destreza={destrezaVal}
        atletismo={atletismoVal}
        forca={forcaVal}
        armasBrancas={armasBrancasVal}
        briga={brigaVal}
        vigor={vigorVal}
        armorBonus={armorBonusVal}
        sequence={sequence}
        bloqueioAttr={bloqueioAttr}
        bloqueioSkill={bloqueioSkill}
        onBloqueioAttrChange={setBloqueioAttr}
        onBloqueioSkillChange={setBloqueioSkill}
        onUpdateCharacter={onUpdateCharacter}
      />

      {/* Navegação entre Sub-Abas de Combate */}
      <div className="grid grid-cols-1 md:grid-cols-3 w-full rounded-2xl bg-zinc-950/60 border border-zinc-900 p-1.5 gap-1.5 shadow-2xl backdrop-blur-sm">
        <button
          onClick={() => setViewState("combat")}
          className={`group flex items-center justify-center gap-2.5 rounded-xl py-3 px-4 transition-all duration-300 ${
            viewState === "combat"
              ? "bg-red-950/20 border border-red-500/30 text-red-100 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/60"
          }`}
        >
          <Swords className={`w-4 h-4 ${viewState === 'combat' ? 'text-red-400' : 'opacity-40'}`} />
          <span className="text-xs font-black uppercase tracking-[0.15em]" style={CINZEL_STYLE}>Blindagem & Arsenal</span>
        </button>

        <button
          onClick={() => setViewState("grimoire")}
          className={`group flex items-center justify-center gap-2.5 rounded-xl py-3 px-4 transition-all duration-300 ${
            viewState === "grimoire"
              ? "bg-violet-950/25 border border-violet-500/30 text-violet-100 shadow-[0_0_15px_rgba(139,92,246,0.1)]"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/60"
          }`}
        >
          <Sparkles className={`w-4 h-4 ${viewState === 'grimoire' ? 'text-violet-400' : 'opacity-40'}`} />
          <span className="text-xs font-black uppercase tracking-[0.15em]" style={CINZEL_STYLE}>Grimório Místico</span>
        </button>

        <button
          onClick={() => setViewState("mascaras")}
          className={`group flex items-center justify-center gap-2.5 rounded-xl py-3 px-4 transition-all duration-300 ${
            viewState === "mascaras"
              ? "bg-amber-950/20 border border-amber-500/30 text-amber-100 shadow-[0_0_15px_rgba(245,158,11,0.1)]"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/60"
          }`}
        >
          <Users className={`w-4 h-4 ${viewState === 'mascaras' ? 'text-amber-400' : 'opacity-40'}`} />
          <span className="text-xs font-black uppercase tracking-[0.15em]" style={CINZEL_STYLE}>Jogo das Máscaras</span>
        </button>
      </div>

      {/* Conteúdo Dinâmico da Aba Ativa */}
      {viewState === "combat" ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-400 ease-out">
          {/* Testes Manuais de Autocontrole */}
          <ManualRollsSection
            rollSelfControlManual={rollSelfControlManual}
          />

          {/* Proteções e Blindagem */}
          <ProtectionsSection
            protections={protections}
            addingProtection={addingProtection}
            setAddingProtection={setAddingProtection}
            handleAddProtection={handleAddProtection}
            handleDeleteProtection={handleDeleteProtection}
            handleEquipProtection={handleEquipProtection}
          />

          {/* Seção de Buffs e Modificadores */}
          <ActiveBuffsSection
            attacks={attacks}
            activeBuffs={currentBuffs}
            onUpdateActiveBuffs={setSyncBuffs}
            selectedLanguageEffectIds={currentLanguageEffectIds}
            onUpdateSelectedLanguageEffects={setSyncLanguageEffects}
            learnedLanguages={learnedLanguages}
            skillOptions={skillOptions}
            isOpen={sectionsOpen.buffs}
            onToggle={() => toggleSection("buffs")}
          />

          {/* Arsenal de Armas e Ataques */}
          <ArsenalSection
            attacks={attacks}
            sectionsOpen={sectionsOpen}
            toggleSection={toggleSection}
            setWeaponModal={setWeaponModal}
            calcPool={calcPool}
            openAttack={openAttack}
            setOpenAttack={setOpenAttack}
            rollAttack={rollAttack}
            rolling={rolling}
            getAttr={getAttr}
            getSkill={getSkill}
            addUpgradeToAttack={addUpgradeToAttack}
            updateUpgradeOnAttack={updateUpgradeOnAttack}
            removeUpgradeFromAttack={removeUpgradeFromAttack}
            handleDeleteAttack={handleDeleteAttack}
            updateAttackById={updateAttackById}
            inventoryItems={inventoryItems}
            onUpdateInventoryItems={onUpdateInventoryItems}
          />
        </div>
      ) : viewState === "mascaras" ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-400 ease-out">
          <SocialIntrigueSection
            spiritualityCurrent={spiritualityCurrent}
            getAttr={getAttr}
            getSkill={getSkill}
            onSpendPE={onSpendPE}
            onOpenNarrativeDiceRoller={onOpenNarrativeDiceRoller}
          />
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-400 ease-out">
          <GrimoireSection
            magicParticles={magicParticles}
            currentSpells={currentSpells}
            sequence={sequence}
            onUpdateSpells={setSyncSpells}
            onCreateQuickRitual={onCreateQuickRitual}
            onOpenNarrativeDiceRoller={onOpenNarrativeDiceRoller}
            getAttr={getAttr}
            getSkill={getSkill}
            getOccultismPoints={getOccultismPoints}
          />
        </div>
      )}

      {/* Modais do Arsenal */}
      {weaponModal && (
        <WeaponModal
          initial={weaponModal}
          skillsGerais={[...skillsGerais, ...skillsSociais, ...skillsInvestigativas]}
          onSave={handleSaveWeapon}
          onClose={() => setWeaponModal(null)}
        />
      )}
    </div>
  );
});
