/**
 * combatTraits.ts — Sistema de Traits/Tags genérico para o Motor de Combate
 *
 * O motor de combate não deve conhecer os nomes dos caminhos ("Caminho do Abismo").
 * Ele apenas lê as tags genéricas (CombatTrait) e as executa matematicamente.
 */

// ─── Enum de Traits ─────────────────────────────────────────────

export const CombatTrait = {
  AURA_DANO_DEGENERACAO:  'AURA_DANO_DEGENERACAO',
  DETONACAO_PECADO:       'DETONACAO_PECADO',
  SEMENTE_DO_DESEJO:      'SEMENTE_DO_DESEJO',
  COMBUSTAO_CONGELANTE:   'COMBUSTAO_CONGELANTE',
  MARCAS_SULFURICAS:      'MARCAS_SULFURICAS',
  CORTE_VENENOSO:         'CORTE_VENENOSO',
  MALDIÇÃO_SANGUE:        'MALDIÇÃO_SANGUE',
  NEVOA_CORROSIVA:        'NEVOA_CORROSIVA',
  INCINERA_SANIDADE:      'INCINERA_SANIDADE',
  CARAPACA_BASALTO:       'CARAPACA_BASALTO',
  ORGAOS_REDUNDANTES:     'ORGAOS_REDUNDANTES',
  GLANDULAS_TOXINA:       'GLANDULAS_TOXINA',
  PREMONICAO_LETAL:       'PREMONICAO_LETAL',
  LIQUEFACAO_ABISSAL:     'LIQUEFACAO_ABISSAL',
  SEMENTE_MALICIA:        'SEMENTE_MALICIA',
  DISSONANCIA_CURA:       'DISSONANCIA_CURA',
  MORTE_ESTAGNANTE:       'MORTE_ESTAGNANTE',
  FALSO_DESEJO:           'FALSO_DESEJO',
  CANTO_DO_CISNE:         'CANTO_DO_CISNE',
} as const;

export type CombatTrait = (typeof CombatTrait)[keyof typeof CombatTrait];

const PathwayTraitMap: Record<string, CombatTrait[]> = {
  'CAMINHO DO ABISMO': [
    CombatTrait.AURA_DANO_DEGENERACAO,
    CombatTrait.COMBUSTAO_CONGELANTE,
    CombatTrait.MARCAS_SULFURICAS,
    CombatTrait.NEVOA_CORROSIVA,
    CombatTrait.INCINERA_SANIDADE,
    CombatTrait.DETONACAO_PECADO,
    CombatTrait.SEMENTE_DO_DESEJO,
    CombatTrait.LIQUEFACAO_ABISSAL,
    CombatTrait.SEMENTE_MALICIA,
  ],
  'CAMINHO DO DEMÔNIO': [
    CombatTrait.AURA_DANO_DEGENERACAO,
    CombatTrait.COMBUSTAO_CONGELANTE,
    CombatTrait.DETONACAO_PECADO,
    CombatTrait.SEMENTE_DO_DESEJO,
    CombatTrait.LIQUEFACAO_ABISSAL,
    CombatTrait.SEMENTE_MALICIA,
  ],
  'CAMINHO DA MORTE': [
    CombatTrait.MORTE_ESTAGNANTE,
    CombatTrait.DISSONANCIA_CURA,
  ],
  'CAMINHO DO ERRO': [
    CombatTrait.PREMONICAO_LETAL,
    CombatTrait.FALSO_DESEJO,
  ],
  'CAMINHO DO TOLO': [
    CombatTrait.FALSO_DESEJO,
  ],
  'CAMINHO DO IMPERADOR NEGRO': [
    CombatTrait.CARAPACA_BASALTO,
    CombatTrait.COMBUSTAO_CONGELANTE,
  ],
  'CAMINHO DO VISIONÁRIO': [
    CombatTrait.PREMONICAO_LETAL,
    CombatTrait.DISSONANCIA_CURA,
  ],
  'CAMINHO DA DEMONIA': [
    CombatTrait.CORTE_VENENOSO,
    CombatTrait.GLANDULAS_TOXINA,
    CombatTrait.MALDIÇÃO_SANGUE,
  ],
  'CAMINHO DO PADRE VERMELHO': [
    CombatTrait.MARCAS_SULFURICAS,
    CombatTrait.COMBUSTAO_CONGELANTE,
  ],
};

const AbilityTextTraitMap: Array<{ keywords: string[]; trait: CombatTrait }> = [
  { keywords: ['combustão congelante', 'sulfur_combustion'], trait: CombatTrait.COMBUSTAO_CONGELANTE },
  { keywords: ['névoa corrosiva', 'sulfur_mist'],            trait: CombatTrait.NEVOA_CORROSIVA },
  { keywords: ['marcas sulfúricas', 'sulfur_marks'],         trait: CombatTrait.MARCAS_SULFURICAS },
  { keywords: ['incineração da sanidade', 'sulfur_sanity'],  trait: CombatTrait.INCINERA_SANIDADE },
  { keywords: ['glândulas de toxina', 'body_toxin'],         trait: CombatTrait.GLANDULAS_TOXINA },
  { keywords: ['órgãos redundantes', 'body_redundant'],      trait: CombatTrait.ORGAOS_REDUNDANTES },
  { keywords: ['basalto', 'body_basalt'],                    trait: CombatTrait.CARAPACA_BASALTO },
  { keywords: ['premonição letal', 'body_premonition', 'mythic_immortal', 'núcleo imortal'], trait: CombatTrait.PREMONICAO_LETAL },
  { keywords: ['morte estagnante', 'dom_miasma'],            trait: CombatTrait.MORTE_ESTAGNANTE },
  { keywords: ['falso desejo', 'dom_illusion'],              trait: CombatTrait.FALSO_DESEJO },
  { keywords: ['sangue traidor', 'curse_traitor'],           trait: CombatTrait.MALDIÇÃO_SANGUE },
  { keywords: ['sussurro da dissonância', 'blath_dissonance'], trait: CombatTrait.DISSONANCIA_CURA },
  { keywords: ['liquefação absoluta', 'arch_liquefaction'],  trait: CombatTrait.LIQUEFACAO_ABISSAL },
  { keywords: ['detonação do pecado', 'sin detonation'],     trait: CombatTrait.DETONACAO_PECADO },
  { keywords: ['semente do desejo', 'seed of desire'],       trait: CombatTrait.SEMENTE_DO_DESEJO },
  { keywords: ['semente da malícia', 'malice seed'],         trait: CombatTrait.SEMENTE_MALICIA },
  { keywords: ['aura de dano', 'aura de degeneração'],       trait: CombatTrait.AURA_DANO_DEGENERACAO },
  { keywords: ['veneno', 'poison', 'envenenar'],             trait: CombatTrait.CORTE_VENENOSO },
];

export function resolveTraits(pathways: string[], abilities: any[]): CombatTrait[] {
  const traitSet = new Set<CombatTrait>();

  for (const path of pathways) {
    const pathUpper = path.toUpperCase().trim();
    for (const [key, traits] of Object.entries(PathwayTraitMap)) {
      if (pathUpper.includes(key.toUpperCase()) || key.toUpperCase().includes(pathUpper)) {
        for (const t of traits) traitSet.add(t);
      }
    }
  }

  for (const ab of abilities || []) {
    const text = `${ab.name || ''} ${ab.description || ''} ${ab.effects || ''} ${ab.effect || ''}`.toLowerCase();
    for (const { keywords, trait } of AbilityTextTraitMap) {
      if (keywords.some(k => text.includes(k))) {
        traitSet.add(trait);
      }
    }
  }

  return Array.from(traitSet);
}

export function hasTrait(traits: CombatTrait[], ...check: CombatTrait[]): boolean {
  return check.some(t => traits.includes(t));
}

export function hasAllTraits(traits: CombatTrait[], ...check: CombatTrait[]): boolean {
  return check.every(t => traits.includes(t));
}
