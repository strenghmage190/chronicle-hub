// ─── Combat Simulation ──────────────────────────────────────────

import type { CombatModifiers } from '../../data/creatureScaling';

export function parseCreatureAbilities(abilities: any[]): CombatModifiers {
  const mods: CombatModifiers = {
    bonusAttackDice: 0,
    bonusDefenseDice: 0,
    bonusAbsorption: 0,
    extraAttackChance: 0,
    armorPenetration: 0,
    bonusDamageFlat: 0,
    healPerTurn: 0,
    riposteChance: 0,
    riposteDamage: '1d6',
  };

  if (!abilities) return mods;

  for (const ab of abilities) {
    if (ab.modifiers) {
      const m = ab.modifiers;
      if (m.bonusAttackDice !== undefined) mods.bonusAttackDice += Number(m.bonusAttackDice);
      if (m.bonusDefenseDice !== undefined) mods.bonusDefenseDice += Number(m.bonusDefenseDice);
      if (m.bonusAbsorption !== undefined) mods.bonusAbsorption += Number(m.bonusAbsorption);
      if (m.extraAttackChance !== undefined) mods.extraAttackChance = Math.max(mods.extraAttackChance, Number(m.extraAttackChance));
      if (m.armorPenetration !== undefined) mods.armorPenetration += Number(m.armorPenetration);
      if (m.bonusDamageFlat !== undefined) mods.bonusDamageFlat += Number(m.bonusDamageFlat);
      if (m.healPerTurn !== undefined) mods.healPerTurn += Number(m.healPerTurn);
      if (m.riposteChance !== undefined) mods.riposteChance = Math.max(mods.riposteChance, Number(m.riposteChance));
    }
    const textToSearch = `${ab.name || ''} ${ab.description || ''} ${ab.effects || ''} ${ab.effect || ''}`.toLowerCase();

    // 1. Regeneração / Cura
    const regenMatch = textToSearch.match(/(?:recupera|regenera|cura)\s+(\d+)\s*pv/i);
    if (regenMatch) {
      mods.healPerTurn += parseInt(regenMatch[1], 10);
    }

    // 2. Penetração de armadura
    const penMatch = textToSearch.match(/(?:ignora|ignoram)\s+(\d+)\s*(?:pontos|ponto|de)?\s*(?:armadura|absorção)/i);
    if (penMatch) {
      mods.armorPenetration += parseInt(penMatch[1], 10);
    }

    // 3. Dano extra fixo
    const dmgMatch = textToSearch.match(/\+(\d+)\s*(?:no|de)?\s*dano/i) || textToSearch.match(/dano\s*\+(\d+)/i);
    if (dmgMatch) {
      mods.bonusDamageFlat += parseInt(dmgMatch[1], 10);
    }

    // 4. Ataque extra / múltiplos ataques
    if (
      textToSearch.includes('dois ataques') ||
      textToSearch.includes('ataque extra') ||
      textToSearch.includes('ataques extras') ||
      textToSearch.includes('duplo ataque') ||
      textToSearch.includes('ataque duplo')
    ) {
      mods.extraAttackChance = Math.max(mods.extraAttackChance, 0.5);
    }

    // 5. Bônus de dados de ataque
    const atkMatch = textToSearch.match(/\+(\d+)\s*(?:dados?|dado)\s*(?:de)?\s*(?:ataque)?/i);
    if (atkMatch) {
      mods.bonusAttackDice += parseInt(atkMatch[1], 10);
    }

    // 6. Mutações e habilidades específicas do Abismo
    if (textToSearch.includes('combustão congelante') || textToSearch.includes('sulfur_combustion')) {
      mods.freezingCombustion = true;
    }
    if (textToSearch.includes('névoa corrosiva') || textToSearch.includes('sulfur_mist')) {
      mods.corrosiveMist = true;
    }
    if (textToSearch.includes('marcas sulfúricas') || textToSearch.includes('sulfur_marks')) {
      mods.sulfuricMarks = true;
    }
    if (textToSearch.includes('incineração da sanidade') || textToSearch.includes('sulfur_sanity')) {
      mods.sanityIncineration = true;
    }
    if (textToSearch.includes('glândulas de toxina') || textToSearch.includes('body_toxin')) {
      mods.toxinGlands = true;
    }
    if (textToSearch.includes('órgãos redundantes') || textToSearch.includes('body_redundant')) {
      mods.redundantOrgans = true;
    }
    if (textToSearch.includes('basalto') || textToSearch.includes('body_basalt')) {
      mods.basaltCarapace = true;
    }
    if (textToSearch.includes('premonição letal') || textToSearch.includes('body_premonition') || textToSearch.includes('mythic_immortal') || textToSearch.includes('núcleo imortal')) {
      mods.hasMasterPremonition = true;
    }
    if (textToSearch.includes('morte estagnante') || textToSearch.includes('dom_miasma')) {
      mods.stagnantDeath = true;
    }
    if (textToSearch.includes('falso desejo') || textToSearch.includes('dom_illusion')) {
      mods.falseDesireReign = true;
    }
    if (textToSearch.includes('sangue traidor') || textToSearch.includes('curse_traitor')) {
      mods.traitorBloodCurse = true;
    }
    if (textToSearch.includes('sussurro da dissonância') || textToSearch.includes('blath_dissonance')) {
      mods.dissonanceWhisper = true;
    }
    if (textToSearch.includes('liquefação absoluta') || textToSearch.includes('arch_liquefaction')) {
      mods.absoluteLiquefaction = true;
    }
  }

  return mods;
}
