import { resolveBookPowerIds } from '../../data/pathways/book-ii';
// ─── Perfis de combate por caminho ──────────────────────────────────

import type { Enemy } from '../../types';
import type { SequenceLevel, CombatModifiers, EncounterType, LegendaryActionTemplate } from '../../data/creatureScaling';
import { PLAYER_SHEETS, getPathwaySynergy } from '../../data/creatureScaling';
import { getDefense, getAbsorptionPool } from '../../utils/calculations';
import { type CombatTrait, resolveTraits, hasTrait, CombatTrait as CT } from '../combatTraits';
import { type CombatInterceptor, InterceptorBus, resolveInterceptors, createAttackContext, type AttackContext, type DiceModifiers } from '../combatInterceptors';
import { computeCombatModifiers, getStressTestAbilities, getStressTestAbilitiesAllSeqs, getPathwayAbilities, getPathwayAbilitiesAllSeqs } from '../pathwayAbilityBridge';
import { rollPool } from './dice';
import { parseCreatureAbilities } from './abilities';
import { TacticProfile, type PlayerState, type CreatureState, type PathwayProfile, type Minion } from './types';

const PATHWAY_PROFILES: Record<string, PathwayProfile> = {
  'CAMINHO DO TOLO':           { labelPrefix: 'Tolo',             hpMult: 0.7,  defBonus: 3,  absAdjust: -2,     damageFormula: '1d6',  zone: 'ranged', role: 'CONTROLLER' },
  'CAMINHO DO CAÇADOR':        { labelPrefix: 'Padre Vermelho',   hpMult: 1.0,  defBonus: -1, absAdjust: 0,      damageFormula: '2d6',  zone: 'melee',  role: 'DPS' },
  'CAMINHO DO PADRE VERMELHO': { labelPrefix: 'Padre Vermelho',   hpMult: 1.0,  defBonus: -1, absAdjust: 0,      damageFormula: '2d6',  zone: 'melee',  role: 'DPS' },
  'CAMINHO DO SOL':            { labelPrefix: 'Sol',              hpMult: 0.9,  defBonus: 0,  absAdjust: 1,      damageFormula: '1d8',  zone: 'ranged', role: 'SUPPORT', uniqueResourceConfig: { id: 'LUZ', name: 'Luz Sagrada', baseMax: 5 } },
  'CAMINHO DO VISIONÁRIO':     { labelPrefix: 'Visionário',       hpMult: 0.85, defBonus: 0,  absAdjust: 0,      damageFormula: '1d8',  zone: 'ranged', role: 'CONTROLLER' },
  'CAMINHO DA MORTE':          { labelPrefix: 'Morte',            hpMult: 0.8,  defBonus: 0,  absAdjust: -1,     damageFormula: '2d8',  zone: 'melee',  role: 'DPS' },
  'CAMINHO DO TIRANO':         { labelPrefix: 'Tirano',           hpMult: 1.0,  defBonus: 2,  absAdjust: 0,      damageFormula: '1d10', zone: 'melee',  role: 'DPS' },
  'CAMINHO DA PORTA':          { labelPrefix: 'Porta',            hpMult: 0.75, defBonus: 5,  absAdjust: '=1',   damageFormula: '1d8',  zone: 'ranged', role: 'CONTROLLER' },
  'CAMINHO DO IMPERADOR NEGRO':{ labelPrefix: 'Imperador Negro',  hpMult: 1.0,  defBonus: 0,  absAdjust: 3,      damageFormula: '1d10', zone: 'ranged', role: 'CONTROLLER', uniqueResourceConfig: { id: 'PS', name: 'Pontos de Subversão', baseMax: 6 } },
  'CAMINHO DO ABISMO':         { labelPrefix: 'Abismo',           hpMult: 1.0,  defBonus: 0,  absAdjust: 1,      damageFormula: '2d6',  zone: 'melee',  role: 'DPS' },
  'CAMINHO DO DEMÔNIO':        { labelPrefix: 'Demônia',          hpMult: 0.8,  defBonus: 1,  absAdjust: -1,     damageFormula: '1d8',  zone: 'melee',  role: 'DPS' },
  'CAMINHO DA DEMONIA':        { labelPrefix: 'Demônia',          hpMult: 0.8,  defBonus: 1,  absAdjust: -1,     damageFormula: '1d8',  zone: 'melee',  role: 'DPS' },
  'CAMINHO DO GIGANTE DO CREPÚSCULO': { labelPrefix: 'Gigante',   hpMult: 1.0,  defBonus: 0,  absAdjust: 0,      damageFormula: '2d6',  zone: 'melee',  role: 'TANK' },
  'CAMINHO DO ACORRENTADO':    { labelPrefix: 'Acorrentado',      hpMult: 0.9,  defBonus: 2,  absAdjust: 1,      damageFormula: '1d10', zone: 'melee',  role: 'TANK' },
  'CAMINHO DO DEVORADOR':      { labelPrefix: 'Devorador',        hpMult: 1.0,  defBonus: 0,  absAdjust: -1,     damageFormula: '2d6',  zone: 'melee',  role: 'DPS' },
  'CAMINHO DO ENFORCADO':      { labelPrefix: 'Enforcado',        hpMult: 0.7,  defBonus: 2,  absAdjust: -1,     damageFormula: '1d6',  zone: 'melee',  role: 'DPS' },
  'CAMINHO DO EREMITA':        { labelPrefix: 'Eremita',          hpMult: 1.0,  defBonus: 2,  absAdjust: 0,      damageFormula: '1d8',  zone: 'ranged', role: 'DPS' },
  'CAMINHO DO ERRO':           { labelPrefix: 'Erro',             hpMult: 0.7,  defBonus: 3,  absAdjust: -2,     damageFormula: '1d6',  zone: 'ranged', role: 'CONTROLLER' },
  'CAMINHO DO JUSTICEIRO':     { labelPrefix: 'Justiceiro',       hpMult: 1.0,  defBonus: 1,  absAdjust: 2,      damageFormula: '1d10', zone: 'melee',  role: 'DPS' },
  'CAMINHO DA LUA':            { labelPrefix: 'Lua',              hpMult: 0.9,  defBonus: 1,  absAdjust: 1,      damageFormula: '1d8',  zone: 'ranged', role: 'SUPPORT' },
  'CAMINHO DA MÃE':            { labelPrefix: 'Mãe',              hpMult: 1.0,  defBonus: 1,  absAdjust: 2,      damageFormula: '1d8',  zone: 'ranged', role: 'SUPPORT' },
  'CAMINHO DO PARAGON':        { labelPrefix: 'Paragon',          hpMult: 1.0,  defBonus: 1,  absAdjust: 1,      damageFormula: '1d8',  zone: 'ranged', role: 'DPS' },
  'CAMINHO DO PATRIARCA':      { labelPrefix: 'Patriarca',        hpMult: 1.0,  defBonus: 1,  absAdjust: 1,      damageFormula: '1d10', zone: 'melee',  role: 'DPS' },
  'CAMINHO DA RODA DA FORTUNA':{ labelPrefix: 'Roda da Fortuna',  hpMult: 0.8,  defBonus: 2,  absAdjust: -1,     damageFormula: '1d6',  zone: 'ranged', role: 'DPS' },
  'CAMINHO DA TORRE BRANCA':   { labelPrefix: 'Torre Branca',     hpMult: 0.7,  defBonus: 3,  absAdjust: -1,     damageFormula: '1d6',  zone: 'ranged', role: 'DPS' },
  'CAMINHO DAS TREVAS':        { labelPrefix: 'Trevas',           hpMult: 1.0,  defBonus: 1,  absAdjust: 2,      damageFormula: '1d10', zone: 'melee',  role: 'DPS' },
  'CAMINHO DO ÉON ETERNO':     { labelPrefix: 'Éon Eterno',       hpMult: 1.0,  defBonus: 1,  absAdjust: 1,      damageFormula: '1d8',  zone: 'ranged', role: 'DPS' },
  'CAMINHO DO PRIMOGÊNITO DO CAOS': { labelPrefix: 'Véu',         hpMult: 0.9,  defBonus: 2,  absAdjust: 0,      damageFormula: '1d8',  zone: 'melee',  role: 'DPS' },
};

const ALL_PATHWAYS = Object.keys(PATHWAY_PROFILES);

function applyPathwayProfile(state: PlayerState, pathway: string, sequence: SequenceLevel, sheet: typeof PLAYER_SHEETS[SequenceLevel]): void {
  const profile = PATHWAY_PROFILES[pathway] || PATHWAY_PROFILES['CAMINHO DO GIGANTE DO CREPÚSCULO'];
  const hp = sheet.healthPoints;

  state.label = `${profile.labelPrefix} (#${state.label.replace(/.*#(\d+)\)/, '$1') || '1'})`;
  state.hp = Math.round(hp * profile.hpMult);
  state.maxHp = state.hp;
  state.defensePool = sheet.defensePool + profile.defBonus;
  if (profile.absAdjust === '=1') {
    state.absorptionPool = 1;
  } else {
    state.absorptionPool = Math.max(1, sheet.absorptionPool + profile.absAdjust);
  }
  state.damageFormula = profile.damageFormula;
  state.zone = profile.zone;
}


function createPlayerState(sequence: SequenceLevel, index: number = 0): PlayerState {
  const sheet = PLAYER_SHEETS[sequence];
  const peMap: Record<SequenceLevel, number> = {
    9: 4, 8: 6, 7: 8, 6: 12, 5: 16, 4: 20, 3: 30, 2: 40, 1: 50
  };
  const maxPe = peMap[sequence] || 4;
  
  const state: PlayerState = {
    hp: sheet.healthPoints,
    maxHp: sheet.healthPoints,
    attackPool: sheet.attackPool,
    defensePool: sheet.defensePool,
    absorptionPool: sheet.absorptionPool,
    damageFormula: sheet.weaponDamage,
    alive: true,
    combatModifiers: { ...sheet.combatModifiers },
    fi: 0,
    sequence,
    pathway: sheet.pathway,
    label: `Gigante (#${index + 1})`,
    pe: maxPe,
    maxPe,
    abilities: getStressTestAbilities(sheet.pathway, sequence),
    corruption: 0,
    agonyTurns: 0,
    conditions: {
      bleeding: 0,
      poisoned: 0,
      stunned: false,
      blinded: false,
      stealth: false,
      exiled: false,
      pacified: false,
    },
    zone: 'melee',
    minions: [],
    role: 'DPS', // provisório, será sobrescrito abaixo
    hasReactionAvailable: true,
  };

  const profileKey = sheet.pathway.toUpperCase().includes('CAMINHO DO') ? sheet.pathway.toUpperCase() : `CAMINHO DO ${sheet.pathway.toUpperCase()}`;
  const profile = PATHWAY_PROFILES[profileKey] || PATHWAY_PROFILES['CAMINHO DO GIGANTE DO CREPÚSCULO'];
  state.role = profile.role;

  // Jogadores adicionais ganham caminhos diferentes
  if (index > 0) {
    const path = ALL_PATHWAYS[(index - 1) % ALL_PATHWAYS.length];
    state.pathway = path;
    applyPathwayProfile(state, path, sequence, sheet);
    const addedProfile = PATHWAY_PROFILES[path] || PATHWAY_PROFILES['CAMINHO DO GIGANTE DO CREPÚSCULO'];
    state.role = addedProfile.role;
  }
  // Habilidades e modificadores da skill tree baseados no caminho final
  state.abilities = getStressTestAbilities(state.pathway, sequence);
  const { combatModifiers } = getPathwayAbilities(state.pathway, sequence);
  state.combatModifiers = { ...state.combatModifiers, ...combatModifiers };

  // Inicializa o recurso único dinâmico
  const finalProfileKey = state.pathway.toUpperCase().includes('CAMINHO DO') ? state.pathway.toUpperCase() : `CAMINHO DO ${state.pathway.toUpperCase()}`;
  const finalProfile = PATHWAY_PROFILES[finalProfileKey] || PATHWAY_PROFILES['CAMINHO DO GIGANTE DO CREPÚSCULO'];
  if (finalProfile.uniqueResourceConfig) {
    const rConfig = finalProfile.uniqueResourceConfig;
    state.uniqueResource = {
      id: rConfig.id,
      name: rConfig.name,
      current: Math.round(rConfig.baseMax * 0.66), // Inicializa com valor razoável (~4 para PS)
      max: rConfig.baseMax
    };
  }

  // Copia o estado final de combatModifiers como base para resete por turno
  state.baseCombatModifiers = { ...state.combatModifiers };

  return state;
}

function createPlayerStateFromReal(playerData: any, index: number): PlayerState {
  const ag = playerData.agents?.data || playerData.agents || playerData.data || playerData;
  const character = ag?.character || {};
  const attributes = ag?.attributes || {};
  
  const name = character.name || `Jogador #${index + 1}`;
  const seq = Number(character.sequence ?? 9);
  
  // HP máximo
  const maxHp = Number(character.maxVitality || character.vitality || 15);

  // PE (Pontos de Espiritualidade / Energia) máximo e atual
  const maxPe = Number(character.maxSpirituality ?? character.spirituality ?? (seq <= 5 ? 12 : seq <= 7 ? 8 : 4));
  const pe = Number(character.spirituality ?? maxPe);
  
  // Defesa: Esquiva + Raciocínio (usando getDefense helper da ficha)
  let defensePool = 0;
  try {
    defensePool = getDefense(ag);
  } catch (e) {
    const rac = Number(attributes.raciocinio || 3);
    const h = ag?.habilidades;
    let esquiva = 0;
    if (h) {
      const all = [...(h.gerais || []), ...(h.sociais || []), ...(h.investigativas || [])];
      const found = all.find((s: any) => s.name === 'Esquiva');
      esquiva = found ? Number(found.points || 0) : 0;
    }
    defensePool = rac + esquiva;
  }
  
  // Absorção: Vigor + armadura equipada
  let absorptionPool = 0;
  try {
    absorptionPool = getAbsorptionPool(ag);
  } catch (e) {
    const vigor = Number(attributes.vigor || 3);
    const protections = ag?.protections || ag?.combat?.protections || [];
    const armorBonus = protections
      .filter((x: any) => x?.isEquipped || x?.equippedAsProtection)
      .reduce((total: number, armor: any) => total + Number(armor.armorBonus || 0), 0);
    absorptionPool = vigor + armorBonus;
  }
  
  // Dano da arma equipada em combate e pool de ataque
  let damageFormula = '';
  let attackPool = 0;
  
  const attributeValue = (key?: string) => attributes[key?.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase() ?? ""];
  const equippedWeapon = (() => {
    const inv = ag?.inventory || [];
    return inv.find((item: any) => item?.equippedInCombat && item?.weaponData?.damageFormula);
  })();
  
  if (equippedWeapon) {
    const wd = equippedWeapon.weaponData;
    damageFormula = wd.damageFormula;
    const attrVal = Number(attributeValue(wd.attribute) ?? attributes.destreza ?? attributes.forca ?? 3);
    const skillVal = (() => {
      const h = ag?.habilidades;
      if (!h) return 0;
      const all = [...(h.gerais || []), ...(h.sociais || []), ...(h.investigativas || [])];
      const found = all.find((s: any) => s.name === wd.skill);
      return found ? Number(found.points || 0) : 0;
    })();
    const secVal = wd.secondaryAttribute ? Number(attributeValue(wd.secondaryAttribute) || 0) : 0;
    const bonus = Number(wd.bonusAttack || 0);
    attackPool = attrVal + skillVal + secVal + bonus;
  } else if (ag?.attacks && ag.attacks.length > 0) {
    // Buscar da aba combate / ataques reais — usa o primeiro que tiver damageFormula
    const effectiveAtk = ag.attacks.find((atk: any) => atk.damageFormula) || ag.attacks[0];
    if (effectiveAtk.damageFormula) {
      damageFormula = effectiveAtk.damageFormula;
      const attrVal = Number(attributeValue(effectiveAtk.attribute) ?? attributes.destreza ?? 3);
      const skillVal = (() => {
        const h = ag?.habilidades;
        if (!h) return 0;
        const all = [...(h.gerais || []), ...(h.sociais || []), ...(h.investigativas || [])];
        const found = all.find((s: any) => s.name === effectiveAtk.skill);
        return found ? Number(found.points || 0) : 0;
      })();
      const secVal = effectiveAtk.secondaryAttribute ? Number(attributeValue(effectiveAtk.secondaryAttribute) || 0) : 0;
      const bonus = Number(effectiveAtk.bonusAttack || 0);
      attackPool = attrVal + skillVal + secVal + bonus;
    }
  }
  
  if (!damageFormula) {
    // Fallback: usar stats base da sequência
    const sheet = PLAYER_SHEETS[seq as SequenceLevel] || PLAYER_SHEETS[9];
    damageFormula = sheet.weaponDamage;
    attackPool = sheet.attackPool;
  }
  
  // Mapeia o caminho
  const pathwayKey = character.pathways?.primary || character.pathway || 'Mundano';

  // Habilidades reais adquiridas pelo personagem (salvas na ficha)
  const rawAbilities = ag?.habilidadesBeyonder || [];
  
  // Todos os nodes disponíveis da skill tree para QUALQUER sequência acima da atual
  // (personagem pode ter habilidades de seqs anteriores)
  const allTreeAbilities = getStressTestAbilitiesAllSeqs(pathwayKey, seq as SequenceLevel);
  
  // Set com nomes normalizados das habilidades realmente adquiridas (suporta name ou label da ficha)
  const acquiredNames = new Set(rawAbilities.map((h: any) => (h.name || h.label || '').trim().toLowerCase()));

  const unlocked = Array.isArray(ag.skillTreeUnlocked) ? resolveBookPowerIds(ag.skillTreeUnlocked) : null;
  const usesOwnedAbilities = unlocked !== null || acquiredNames.size > 0;
  const isAcquired = (ability: { id?: string; name: string }) =>
    !usesOwnedAbilities ||
    (ability.id !== undefined && unlocked?.has(ability.id)) ||
    acquiredNames.has(ability.name.trim().toLowerCase());
  const treeAbilities = allTreeAbilities.filter(isAcquired);
  // Para habilidades reais que NÃO têm node na skill tree (habilidades customizadas, pós-merge, etc.)
  // usa o parser de texto como fallback
  const treeNames = new Set(allTreeAbilities.map(ab => ab.name.trim().toLowerCase()));
  const charAbilities: { name: string; peCost: number; type: 'heal' | 'buff_atk' | 'buff_def' | 'extra_attack' | 'dmg'; value: number | string }[] = [];
  
  for (const hab of rawAbilities) {
    const habName = (hab.name || '').trim().toLowerCase();
    if (treeNames.has(habName)) continue; // já coberto pela skill tree
    
    const cost = Number(hab.peCost || hab.cost || 0);
    if (cost > 0) {
      const desc = (hab.description || '').toLowerCase();
      let type: 'heal' | 'buff_atk' | 'buff_def' | 'extra_attack' | 'dmg' = 'dmg';
      let value: number | string = 0;
      
      if (desc.includes('cura') || desc.includes('recupera') || desc.includes('vitalidade') || desc.includes('regenera')) {
        type = 'heal';
        const match = desc.match(/(\d+)\s*pv/) || desc.match(/recupera\s*(\d+)/);
        value = match ? parseInt(match[1], 10) : 5;
      } else if (desc.includes('ataque extra') || desc.includes('ataques extras') || desc.includes('ação de ataque')) {
        type = 'extra_attack';
        value = 1;
      } else if (desc.includes('defesa') || desc.includes('esquiva') || desc.includes('bloqueio') || desc.includes('proteção')) {
        type = 'buff_def';
        const match = desc.match(/\+(\d+)\s*(?:dados|defesa|esquiva|abs)/);
        value = match ? parseInt(match[1], 10) : 2;
      } else if (desc.includes('dano') || desc.includes('adicional') || desc.includes('dano extra')) {
        type = 'dmg';
        const match = desc.match(/\+(\d+)\s*(?:de)?\s*dano/) || desc.match(/(\d+d\d+)/);
        value = match ? (match[1].includes('d') ? match[1] : parseInt(match[1], 10)) : 3;
      } else {
        type = 'buff_atk';
        const match = desc.match(/\+(\d+)\s*(?:dados|ataque)/);
        value = match ? parseInt(match[1], 10) : 2;
      }
      charAbilities.push({ name: hab.name, peCost: cost, type, value });
    }
  }

  // Combina: nodes estruturados da skill tree + customizadas não cobertas
  const abilities = [...treeAbilities, ...charAbilities];

  // Fallback se vazio
  if (!usesOwnedAbilities && abilities.length === 0) {
    abilities.push({ name: 'Golpe Direto', peCost: 1, type: 'dmg' as const, value: 2 });
    abilities.push({ name: 'Foco de Combate', peCost: 2, type: 'buff_atk' as const, value: 2 });
  }

  // Modificadores de combate da skill tree (todas as sequências)
  const parsed = getPathwayAbilitiesAllSeqs(pathwayKey, seq as SequenceLevel);
  const treeCombatMods = computeCombatModifiers(parsed.abilities.filter(isAcquired));

  const pUpper = pathwayKey.toUpperCase();
  const defaultZone: 'melee' | 'ranged' | 'sniper' =
    pUpper.includes('TOLO') || pUpper.includes('PORTA') || pUpper.includes('VISIONÁRIO') || pUpper.includes('SOL') || pUpper.includes('IMPERADOR NEGRO')
      ? 'ranged'
      : 'melee';

  const state: PlayerState = {
    hp: Number(character.vitality ?? maxHp),
    maxHp,
    attackPool,
    defensePool,
    absorptionPool,
    damageFormula,
    alive: Number(character.vitality ?? maxHp) > 0,
    combatModifiers: {
      bonusAttackDice: 0,
      bonusDefenseDice: 0,
      bonusAbsorption: 0,
      extraAttackChance: 0,
      armorPenetration: 0,
      bonusDamageFlat: 0,
      healPerTurn: 0,
      riposteChance: 0,
      riposteDamage: '1d6',
      ...treeCombatMods,
    },
    fi: 0,
    sequence: seq as SequenceLevel,
    pathway: pathwayKey,
    label: name,
    pe,
    maxPe,
    abilities,
    corruption: 0,
    agonyTurns: 0,
    conditions: {
      bleeding: 0,
      poisoned: 0,
      stunned: false,
      blinded: false,
      stealth: false,
      exiled: false,
      pacified: false,
    },
    zone: defaultZone,
    minions: [],
    role: (() => {
      const pKey = pathwayKey.toUpperCase().includes('CAMINHO DO') ? pathwayKey.toUpperCase() : `CAMINHO DO ${pathwayKey.toUpperCase()}`;
      const prof = PATHWAY_PROFILES[pKey] || PATHWAY_PROFILES['CAMINHO DO GIGANTE DO CREPÚSCULO'];
      return prof.role;
    })(),
    hasReactionAvailable: true,
    uniqueResource: (() => {
      const pKey = pathwayKey.toUpperCase().includes('CAMINHO DO') ? pathwayKey.toUpperCase() : `CAMINHO DO ${pathwayKey.toUpperCase()}`;
      const prof = PATHWAY_PROFILES[pKey] || PATHWAY_PROFILES['CAMINHO DO GIGANTE DO CREPÚSCULO'];
      if (prof.uniqueResourceConfig) {
        let maxVal = prof.uniqueResourceConfig.baseMax;
        if (prof.uniqueResourceConfig.id === 'PS') {
          const int = Number(attributes.inteligencia || 3);
          const labiaNode = [...(ag.habilidades?.gerais ?? []), ...(ag.habilidades?.sociais ?? []), ...(ag.habilidades?.investigativas ?? [])].find((h: any) => h.name?.toLowerCase() === 'lábia' || h.name?.toLowerCase() === 'labia');
          const labia = Number(labiaNode?.level || labiaNode?.points || labiaNode?.value || 0);
          if ((int + labia) > 0) {
            maxVal = int + labia;
          }
        }
        return {
          id: prof.uniqueResourceConfig.id,
          name: prof.uniqueResourceConfig.name,
          current: Math.round(maxVal * 0.66),
          max: maxVal
        };
      }
      return undefined;
    })()
  };

  state.baseCombatModifiers = { ...state.combatModifiers };
  return state;
}



function extractPathways(creature: Enemy, mainPathway?: string | null): string[] {
  const list: string[] = [];
  if (mainPathway) {
    list.push(mainPathway.toUpperCase());
  }
  if (creature.notes && creature.notes.includes('Caminho:')) {
    const part = creature.notes.split('Caminho:')[1]?.trim();
    if (part) {
      part.split(',').forEach(s => {
        const clean = s.split('(')[0]?.trim().toUpperCase();
        if (clean && !list.includes(clean)) {
          list.push(clean);
        }
      });
    }
  }
  if (list.length === 0) {
    list.push('MUNDANO');
  }
  return list;
}

function createCreatureState(creature: Enemy, pathway?: string | null, encounterType?: EncounterType): CreatureState {
  const pathways = extractPathways(creature, pathway);
  const traits = resolveTraits(pathways, creature.abilities || []);
  const synergy = getPathwaySynergy(pathway);
  const legendaryActions = encounterType === 'chefe'
    ? synergy.legendaryActionTemplates
    : [];
  
  const legendaryActionsPerTurn = encounterType === 'chefe' ? 2 : 0;
  
  const combatModifiers = parseCreatureAbilities(creature.abilities);
  
  const cAny = creature as any;
  const overrides = cAny.metadata?.simulationOverrides || cAny.simulationOverrides || {};
  if (overrides.bonusAttackDice !== undefined) combatModifiers.bonusAttackDice = Number(overrides.bonusAttackDice);
  if (overrides.bonusDefenseDice !== undefined) combatModifiers.bonusDefenseDice = Number(overrides.bonusDefenseDice);
  if (overrides.bonusAbsorption !== undefined) combatModifiers.bonusAbsorption = Number(overrides.bonusAbsorption);
  if (overrides.extraAttackChance !== undefined) combatModifiers.extraAttackChance = Number(overrides.extraAttackChance);
  if (overrides.armorPenetration !== undefined) combatModifiers.armorPenetration = Number(overrides.armorPenetration);
  if (overrides.bonusDamageFlat !== undefined) combatModifiers.bonusDamageFlat = Number(overrides.bonusDamageFlat);
  if (overrides.healPerTurn !== undefined) combatModifiers.healPerTurn = Number(overrides.healPerTurn);
  if (overrides.riposteChance !== undefined) combatModifiers.riposteChance = Number(overrides.riposteChance);
  if (overrides.riposteDamage !== undefined) combatModifiers.riposteDamage = String(overrides.riposteDamage);

  // Derivar TacticProfile automaticamente pelos traits e nível de ameaça
  let tacticProfile: TacticProfile = TacticProfile.BRUTAMONTES;
  if (creature.threatLevel === 'Crítica' || hasTrait(traits, CT.DETONACAO_PECADO, CT.FALSO_DESEJO, CT.DISSONANCIA_CURA)) {
    tacticProfile = TacticProfile.ESTRATEGISTA;
  } else if (hasTrait(traits, CT.AURA_DANO_DEGENERACAO, CT.SEMENTE_DO_DESEJO, CT.CORTE_VENENOSO)) {
    tacticProfile = TacticProfile.ASSASSINO;
  }

  const seqStr = creature.recommendedSequence || '';
  const seqMatch = seqStr.match(/\d+/);
  const sequence = seqMatch ? parseInt(seqMatch[0], 10) : 6;
  
  const peMap: Record<number, number> = {
    9: 4, 8: 6, 7: 8, 6: 12, 5: 16, 4: 20, 3: 30, 2: 40
  };
  const maxPe = peMap[sequence] || 8;

  const allAttacks = creature.attacks && creature.attacks.length > 0
    ? creature.attacks.map(a => ({ name: a.name || 'Ataque', dicePool: a.dicePool, damage: a.damage || '1d6' }))
    : [{ name: 'Ataque', dicePool: creature.defense, damage: '1d6' }];

  const cState: CreatureState = {
    hp: creature.healthPoints,
    maxHp: creature.healthPoints,
    attackPool: allAttacks[0].dicePool,
    attackOptions: allAttacks,
    defensePool: creature.defense,
    absorptionPool: creature.absorption,
    damageFormula: allAttacks[0].damage, // usado p/ ações legendárias e fallback; cada ataque usa atkOptions[a].damage
    legendaryActions,
    legendaryActionsPerTurn,
    alive: true,
    combatModifiers,
    decadentTurns: 0,
    prone: false,
    pe: maxPe,
    maxPe,
    pathways,
    traits,
    tacticProfile,
    interceptors: resolveInterceptors(traits, creature.name || 'Criatura'),
    sequence,
    resurrected: false,
    name: creature.name || 'Criatura',
    threatLevel: creature.threatLevel || 'Média',
    zone: 'melee',
    statusEffects: { cannotTarget: [] },
    conditions: { stunned: false, blinded: false, pacified: false },
    minions: [],
    hasReactionAvailable: true,
    currentPhase: 1,
    phaseThresholds: creature.threatLevel === 'Crítica' ? [{ hpPercent: 0.5, nextPhase: 2 }] : [],
  };

  (cState as any).baseCombatModifiers = { ...combatModifiers };
  return cState;
}

export { PATHWAY_PROFILES, applyPathwayProfile, createPlayerState, createPlayerStateFromReal, extractPathways, createCreatureState };
