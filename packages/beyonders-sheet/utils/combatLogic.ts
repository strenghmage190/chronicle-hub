import { ActiveCombatBuff, AgentData, Attack, AttackCalculationPart, CombatActionRoll } from '../types';
import { rollDiceCompat } from './narrativeDiceAdapter';
import { rollDamage } from './diceRoller';
import { getInitiativePool, getDefense, getAbsorptionPool, getInitiativeValue, getInitiativeTiebreaker } from './calculations';
import { calcularDadosGratuitos } from './narrativeDiceSystem';

// Helper to collect a skill value (Perícia) from agent.habilidades
function getSkillPoints(agent: AgentData, skillName: string): number {
  type Skill = { name: string; points?: number; pts?: number };
  type Groups = { gerais?: Skill[]; sociais?: Skill[]; investigativas?: Skill[] };
  const character = agent.character as { habilidades?: Groups; skillsGerais?: Skill[]; skillsSociais?: Skill[]; skillsInvestigativas?: Skill[] } | undefined;
  const groups: Groups = agent.habilidades ?? character?.habilidades ?? {};
  const skills = [...(groups.gerais ?? character?.skillsGerais ?? []),
    ...(groups.sociais ?? character?.skillsSociais ?? []), ...(groups.investigativas ?? character?.skillsInvestigativas ?? [])];
  const found = skills.find(skill => normalizeToken(skill.name) === normalizeToken(skillName));
  return found?.pts ?? found?.points ?? 0;
}

// Generic dice pool builder for attack: attributeName + skillName (+ optional secondaryAttribute)
export function buildAttackPool(agent: AgentData, attributeName: string, skillName: string, secondaryAttribute?: string, extraBonus: number = 0): number {
  const attr = (agent.attributes as any)?.[attributeName?.toLowerCase()] || 0;
  const skill = getSkillPoints(agent, skillName);
  const sec = secondaryAttribute ? ((agent.attributes as any)?.[secondaryAttribute.toLowerCase()] || 0) : 0;
  return attr + skill + sec + extraBonus;
}

const normalizeToken = (value?: string) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

// 0.982S, p. 254: condição não concede bônus universal de ataque.
// Bônus de requisição específicos (p. 370) entram no próprio perfil.
export const qualityBonus = (_quality?: string): number => 0;

const shouldApplyBuffToAttack = (buff: ActiveCombatBuff, attack: Attack): boolean => {
  if (!buff.isActive) return false;
  if (buff.targetAttackId && buff.targetAttackId !== attack.id) return false;
  return true;
};

const dedupeBuffs = (buffs: ActiveCombatBuff[]): ActiveCombatBuff[] => {
  const seen = new Set<string>();
  const out: ActiveCombatBuff[] = [];
  for (const buff of buffs) {
    const key = buff.stackingKey || buff.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(buff);
  }
  return out;
};

export interface ResolveAttackRollOptions {
  attack: Attack;
  attributeValue: number;
  skillValue: number;
  secondaryAttributeValue?: number;
  extraBuffs?: ActiveCombatBuff[];
}

export interface ResolvedAttackRuntime {
  attackPool: number;
  damageFormula: string;
  poolParts: AttackCalculationPart[];
  damageFlatBonus: number;
}

export const resolveAttackRuntime = (opts: ResolveAttackRollOptions): ResolvedAttackRuntime => {
  const { attack, attributeValue, skillValue, secondaryAttributeValue = 0 } = opts;
  const upgrades = (attack.upgrades || []).filter((u) => u.unlocked !== false);

  const poolParts: AttackCalculationPart[] = [
    { label: attack.attribute || 'Atributo', value: Math.max(0, attributeValue), source: 'base' },
    { label: attack.skill || 'Pericia', value: Math.max(0, skillValue), source: 'base' },
  ];

  if (attack.secondaryAttribute) {
    poolParts.push({
      label: attack.secondaryAttribute,
      value: Math.max(0, secondaryAttributeValue),
      source: 'base',
    });
  }

  if ((attack.bonusAttack || 0) !== 0) {
    poolParts.push({ label: 'Bonus', value: attack.bonusAttack || 0, source: 'base' });
  }

  const qBonus = qualityBonus(attack.quality);
  if (qBonus > 0) poolParts.push({ label: 'Qualidade', value: qBonus, source: 'quality' });

  let damageFormula = attack.damageFormula || '1d6 + sucessos';
  let damageFlatBonus = 0;

  for (const up of upgrades) {
    const level = Math.max(1, up.currentLevel || 1);
    const poolBonus = (up.poolBonus || 0) * level;
    if (poolBonus !== 0) poolParts.push({ label: up.name, value: poolBonus, source: 'upgrade' });

    const flatDmg = (up.fixedDamageBonus || 0) * level;
    damageFlatBonus += flatDmg;

    if (up.damageFormula) {
      if (up.damageMode === 'replace') damageFormula = up.damageFormula;
      else damageFormula = `(${damageFormula}) + (${up.damageFormula})`;
    }
  }

  const buffs = dedupeBuffs((opts.extraBuffs || []).filter((b) => shouldApplyBuffToAttack(b, attack)));

  for (const buff of buffs) {
    const targetSkill = normalizeToken(buff.targetSkill);
    const targetAttr = normalizeToken(buff.targetAttribute);
    const attackSkill = normalizeToken(attack.skill);
    const attackAttr = normalizeToken(attack.attribute);
    const attackSecAttr = normalizeToken(attack.secondaryAttribute);

    if (buff.kind === 'attack_pool_bonus') {
      const val = Number(buff.value || 0);
      if (val !== 0) poolParts.push({ label: buff.name, value: val, source: buff.source === 'language' ? 'language' : 'buff' });
      continue;
    }

    if (buff.kind === 'skill_bonus') {
      // Se não tem alvo específico, aplica a todos. Se tem, deve bater com a perícia do ataque.
      if (!targetSkill || targetSkill === attackSkill) {
        const val = Number(buff.value || 0);
        if (val !== 0) poolParts.push({ label: buff.name, value: val, source: buff.source === 'language' ? 'language' : 'buff' });
      }
      continue;
    }

    if (buff.kind === 'attribute_bonus') {
      // Aplica se bater com o atributo principal ou secundário do ataque
      if (!targetAttr || targetAttr === attackAttr || (attackSecAttr && targetAttr === attackSecAttr)) {
        const val = Number(buff.value || 0);
        if (val !== 0) poolParts.push({ label: buff.name, value: val, source: buff.source === 'language' ? 'language' : 'buff' });
      }
      continue;
    }

    if (buff.kind === 'damage_bonus') {
      damageFlatBonus += Number(buff.value || 0);
      continue;
    }

    if (buff.kind === 'damage_formula_replace' && buff.formula) {
      damageFormula = buff.formula;
      continue;
    }

    if (buff.kind === 'damage_formula_add' && buff.formula) {
      damageFormula = `(${damageFormula}) + (${buff.formula})`;
    }
  }

  const attackPool = Math.max(0, poolParts.reduce((sum, part) => sum + Number(part.value || 0), 0));

  return {
    attackPool,
    damageFormula,
    poolParts,
    damageFlatBonus,
  };
};

export const buildCombatActionRoll = (
  actionName: string,
  runtime: ResolvedAttackRuntime,
  successes: number,
): CombatActionRoll => {
  const formulaHasSuccesses = /sucessos/i.test(runtime.damageFormula || '');
  const dmgResult = rollDamage(runtime.damageFormula, successes);
  const baseDamage = dmgResult?.total || 0;
  const result = baseDamage + runtime.damageFlatBonus + (formulaHasSuccesses ? 0 : Math.max(0, successes));
  const calc = [runtime.damageFormula, runtime.damageFlatBonus ? `${runtime.damageFlatBonus >= 0 ? '+' : ''}${runtime.damageFlatBonus}` : null]
    .filter(Boolean)
    .join(' ');

  return {
    action: actionName,
    calculation: calc,
    result,
    attackPool: runtime.attackPool,
    successes,
    damageFormula: runtime.damageFormula,
    parts: runtime.poolParts,
  };
};

export interface InitiativeResult {
  agentId: string;
  name: string;
  value: number;      // Raciocínio (determina ordem)
  tiebreaker: number; // Percepção (desempata)
  pool: number;       // LEGADO: mantido para compat
  rolls: number[];    // LEGADO: vazio (sem rolagem)
  successes: number;  // LEGADO: usa value para compat
}

// Iniciativa por Raciocínio (sem rolagem). Percepção desempata.
export function rollInitiative(agent: AgentData): InitiativeResult {
  const value = getInitiativeValue(agent);
  const tiebreaker = getInitiativeTiebreaker(agent);
  const name = agent.character?.name || 'Sem Nome';
  return {
    agentId: agent.agent_id || name,
    name,
    value,
    tiebreaker,
    pool: value,
    rolls: [],
    successes: value,
  };
}

// Compara dois resultados de iniciativa para ordenação (maior primeiro)
export function compareInitiative(a: InitiativeResult, b: InitiativeResult): number {
  if (b.value !== a.value) return b.value - a.value;
  return b.tiebreaker - a.tiebreaker;
}

export interface AttackResolution {
  attackPool: number;
  attackRolls: number[];
  attackSuccesses: number;
  defensePool: number;
  defenseRolls: number[];
  defenseSuccesses: number;
  netSuccesses: number;
  damageFormula: string;
  weaponDamage: number; // base dice total before successes if formula doesn't embed 'sucessos'
  damageBreakdown: string;
  absorptionPool: number;
  absorptionRolls: number[];
  absorptionSuccesses: number;
  finalDamage: number;
}

export interface ResolveAttackOptions {
  attributeName: string; // ex: 'forca'
  skillName: string;     // ex: 'Armas Brancas'
  secondaryAttribute?: string; // ex: 'destreza'
  extraBonus?: number;
  damageFormula: string; // ex: '1d8 + sucessos'
  difficulty?: number;   // default 6
}

export function resolveAttack(attacker: AgentData, defender: AgentData, opts: ResolveAttackOptions): AttackResolution {
  const attackPool = buildAttackPool(attacker, opts.attributeName, opts.skillName, opts.secondaryAttribute, opts.extraBonus || 0);
  const { rolls: attackRolls, successes: attackSuccesses } = rollDiceCompat(attackPool, opts.difficulty || 6);

  const defensePool = getDefense(defender);
  const { rolls: defenseRolls, successes: defenseSuccesses } = rollDiceCompat(defensePool, opts.difficulty || 6);

  const netSuccesses = Math.max(0, attackSuccesses - defenseSuccesses);
  const damageFormula = opts.damageFormula || '1d6 + sucessos';
  // Replace 'sucessos' with netSuccesses for weapon damage calculation
  const weaponDamageResult = rollDamage(damageFormula, netSuccesses);
  const weaponDamage = weaponDamageResult?.total || 0;
  const damageBreakdown = weaponDamageResult?.breakdown || '';

  const absorptionPool = getAbsorptionPool(defender);
  const { rolls: absorptionRolls, successes: absorptionSuccesses } = rollDiceCompat(absorptionPool, opts.difficulty || 6);

  const finalDamage = Math.max(0, weaponDamage - absorptionSuccesses);

  return {
    attackPool,
    attackRolls,
    attackSuccesses,
    defensePool,
    defenseRolls,
    defenseSuccesses,
    netSuccesses,
    damageFormula,
    weaponDamage,
    damageBreakdown,
    absorptionPool,
    absorptionRolls,
    absorptionSuccesses,
    finalDamage,
  };
}

// ============================================================
// NOVO SISTEMA DE COMBATE — Beyonders v2
// Pilares de Ação · Guarda Dinâmica · Sincronia Mítica
// ============================================================

/**
 * Posturas de Guarda Dinâmica.
 * Esquiva → Destreza + Atletismo
 * Aparo   → Força + melhor perícia de arma
 * Muralha → Vigor + Atletismo ou Briga
 */
export type GuardStance = 'esquiva' | 'aparo' | 'muralha';

export interface DynamicGuardResult {
  pool: number;
  stanceLabel: string;
  attributeDice: number;  // quantidade de d6 (Instinto)
  skillDice: number;      // quantidade de d10 (Razão)
  attributeName: string;
  skillName: string;
}

/**
 * Calcula o pool de Guarda Dinâmica pela postura declarada.
 * Não rola os dados — apenas define o pool.
 */
export function resolveDynamicGuard(stance: GuardStance, agent: AgentData): DynamicGuardResult {
  const attrs = (agent.attributes as any) || {};

  if (stance === 'esquiva') {
    const attrVal = attrs.destreza ?? 0;
    const skillVal = getSkillPoints(agent, 'Atletismo');
    return { pool: attrVal + skillVal, stanceLabel: 'Esquiva', attributeDice: attrVal, skillDice: skillVal, attributeName: 'Destreza', skillName: 'Atletismo' };
  }

  if (stance === 'aparo') {
    const attrVal = attrs.forca ?? 0;
    const weaponSkills = ['Armas Brancas', 'Armas à Distância', 'Armas de Haste', 'Briga'];
    const best = weaponSkills.reduce((b, s) => {
      const pts = getSkillPoints(agent, s);
      return pts > b.pts ? { name: s, pts } : b;
    }, { name: 'Armas Brancas', pts: getSkillPoints(agent, 'Armas Brancas') });
    return { pool: attrVal + best.pts, stanceLabel: 'Aparo', attributeDice: attrVal, skillDice: best.pts, attributeName: 'Força', skillName: best.name };
  }

  // muralha
  const attrVal = attrs.vigor ?? 0;
  const atletismo = getSkillPoints(agent, 'Atletismo');
  const briga = getSkillPoints(agent, 'Briga');
  const skillVal = Math.max(atletismo, briga);
  const skillName = atletismo >= briga ? 'Atletismo' : 'Briga';
  return { pool: attrVal + skillVal, stanceLabel: 'Muralha', attributeDice: attrVal, skillDice: skillVal, attributeName: 'Vigor', skillName };
}

/**
 * Fator multiplicador de Absorção por nível de Sequência.
 * Seq 9-8 Novato   → ×2
 * Seq 7-6 Adepto   → ×3
 * Seq 5-4 Semideus → ×4
 * Seq 3-1 Anjo/Rei → ×5
 */
export function getSequenceAbsorptionFactor(sequence: number): number {
  if (sequence >= 8) return 2;
  if (sequence >= 6) return 3;
  if (sequence >= 4) return 4;
  return 5; // Seq 3, 2, 1
}

/**
 * Redução de dano pela Absorção usando o Fator de Sequência.
 * resultado = sucessos_de_absorção × fator_de_sequência
 */
export function calcAbsorptionReduction(absorptionSuccesses: number, sequence: number): number {
  return absorptionSuccesses * getSequenceAbsorptionFactor(sequence);
}

/**
 * Detecta Estouro de Corrupção (Falha Crítica).
 * Se C mantida > S mantida → a ação é um desastre absoluto.
 */
export function resolveCorruptionOverflow(keptSuccesses: number, keptCorruption: number): boolean {
  return keptCorruption > keptSuccesses;
}

/**
 * Detecta Golpe Crítico.
 * S do ataque ≥ 2× Guarda do inimigo → dano dobrado.
 */
export function resolveCriticalHit(attackSuccesses: number, enemyGuardValue: number): boolean {
  if (enemyGuardValue <= 0) return attackSuccesses > 0;
  return attackSuccesses >= enemyGuardValue * 2;
}

// ── Sincronia Mítica ──────────────────────────────────────────

export interface MythicSyncResult {
  /** Quantidade de dados d12 (Arcano) do atributo primário */
  instintoDice: number;
  /** Quantidade de dados d12 (Arcano) da perícia OU do segundo atributo */
  arcanoDice: number;
  /** Custo padrão: 1 Ponto de Sussurro */
  whisperCost: number;
  /** Custo alternativo: 2 Pontos de Vontade (quando não suporta Sussurro) */
  willCost: number;
  totalPool: number;
  secondAttrName?: string;
  secondAttrValue?: number;
}

/**
 * Calcula o pool de Sincronia Mítica.
 * O d6 humano é substituído por d12 (Arcano).
 * A perícia (d10) pode ser substituída por um segundo atributo.
 * Custo: 1 Sussurro (ou 2 Vontade como alternativa).
 */
export function resolveMythicSync(
  agent: AgentData,
  primaryAttrName: string,
  skillOrSecondAttrName: string,
  useSecondAttribute: boolean = false
): MythicSyncResult {
  const attrs = (agent.attributes as any) || {};
  const primaryVal = attrs[primaryAttrName?.toLowerCase()] ?? 0;
  let secondVal = 0;
  let secondAttrName: string | undefined;
  let secondAttrValue: number | undefined;
  if (useSecondAttribute) {
    secondVal = attrs[skillOrSecondAttrName?.toLowerCase()] ?? 0;
    secondAttrName = skillOrSecondAttrName;
    secondAttrValue = secondVal;
  } else {
    secondVal = getSkillPoints(agent, skillOrSecondAttrName);
  }
  return { instintoDice: primaryVal, arcanoDice: secondVal, whisperCost: 1, willCost: 2, totalPool: primaryVal + secondVal, secondAttrName, secondAttrValue };
}

// Re-export para conveniência dos consumidores do combatLogic
export { calcularDadosGratuitos };
