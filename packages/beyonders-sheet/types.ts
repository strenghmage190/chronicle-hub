export interface Habilidade {
  name: string;
  attr: string;
  points: number;
    pts?: number;
    maxPts?: number;
    especializacao?: string | null;
}

export interface Habilidades {
  gerais: Habilidade[];
  sociais?: Habilidade[];
  investigativas: Habilidade[];
}

export interface Attributes {
  forca: number;
  destreza: number;
  vigor: number;
  carisma: number;
  manipulacao: number;
  autocontrole: number;
  percepcao: number;
  inteligencia: number;
  raciocinio: number;
  espiritualidade: number;
}

export interface CustomizationSettings {
    useOpenDyslexicFont: boolean;
    avatarUrl?: string; // Main avatar URL
    avatarHealthy: string;
    avatarHurt: string;
    avatarDisturbed: string;
    avatarInsane: string;
}



export interface Anchor {
    conviction: string;
    symbol: string;
    status?: 'active' | 'broken' | 'dormant' | 'safe'; // Status of the anchor
}

export interface InfernalAspect {
    id: number;
    name: string;
    description: string;
    isLiberated: boolean;
}

export type SefirahMasteryLevel = 1 | 2 | 3 | 4 | 5;

export interface SefirahUsageTrackers {
    whispersUsedThisSession?: number;
    certaintyWordUsedInArc?: boolean;
    finalScalesUsedInCampaign?: boolean;
}

export interface SefirahState {
    id: string;
    displayName?: string;
    masteryLevel: SefirahMasteryLevel;
    dominantAspect?: string;
    usage?: SefirahUsageTrackers;
}

export type LanguageCategory = 'common' | 'beyonder';

export type LanguageEffectType =
    | 'pe_discount'
    | 'sacrifice_discount'
    | 'skill_bonus'
    | 'resistance_bonus'
    | 'ritual_activation_bonus'
    | 'material_discount'
    | 'ritual_difficulty_reduction'
    | 'positive_effect_multiplier'
    | 'damage_bonus'
    | 'armor_penetration';


// --- Forja Menor e Rituais Pesados ---
export type MetalCondutor =
    | 'ouro'
    | 'prata'
    | 'latao'
    | 'cobre'
    | 'chumbo'
    | 'osso'
    | 'madeira'
    | 'cristal'
    | 'sangue'
    | 'joia'
    | 'restos';

export interface Amuleto {
    id: string;
    frase: string;               // Ex: "Im + Ivi + Ig"
    particulas?: string[];       // Ex: ['Im', 'Ivi', 'Ig'] — opcional por compatibilidade legada
    metal: MetalCondutor;
    nivel: number;               // = número de partículas
    criador: string;             // id do personagem
    sequenciaCriador?: number;   // sequência do criador no momento da forja
    bonusMaestria: number;
    danoBas?: number;            // nivel + bonusMaestria — calculado na forja
    validade: number;            // timestamp de expiração
    falhaInerente?: string;
    corrupcaoForja?: number;     // pontos de corrupção da forja
    heresia?: boolean;
}

export interface ResultadoForja {
    tipo: 'sucesso' | 'sucesso-corrupcao' | 'falha-critica';
    amuleto?: Amuleto;
    corrupcao?: number;
    backlash?: string;
}

export interface RitualPesado {
    id: string;
    frase: string;
    nomeHonorifico: string;
    dominio: string;
    criador: string;
    dtBase: number;
    ressonancia: number;
    penalidadeHeresia: number;
    resultado?: ResultadoRitual;
}

export interface ResultadoRitual {
    tipo: 'sucesso' | 'sucesso-juro-divino' | 'falha-critica';
    juroDivino?: string;
    convergenciaIndesejada?: string;
}

export interface LanguageEffect {
    type: LanguageEffectType;
    value: number;
    target?: string;
    note?: string;
}

export interface LanguageDefinition {
    id: string;
    name: string;
    category: LanguageCategory;
    description: string;
    mysticalUse: string;
    prerequisiteOccultism?: number;
    effects: LanguageEffect[];
}

export interface LearnedLanguage {
    languageId: string;
    learnedAt?: string;
}

export type AttackUpgradeDamageMode = 'add' | 'replace';

export interface AttackUpgrade {
    id: string;
    name: string;
    unlocked?: boolean;
    currentLevel?: number;
    maxLevel?: number;
    costPE?: number;
    poolBonus?: number;
    fixedDamageBonus?: number;
    damageFormula?: string;
    damageMode?: AttackUpgradeDamageMode;
    note?: string;
}

export type CombatBuffKind =
    | 'skill_bonus'
    | 'attribute_bonus'
    | 'attack_pool_bonus'
    | 'damage_bonus'
    | 'damage_formula_add'
    | 'damage_formula_replace';

export type CombatBuffSource = 'language' | 'ritual' | 'item' | 'condition' | 'custom';

export interface ActiveCombatBuff {
    id: string;
    name: string;
    kind: CombatBuffKind;
    value?: number;
    formula?: string;
    source: CombatBuffSource;
    targetSkill?: string;
    targetAttribute?: string;
    targetAttackId?: string;
    stackingKey?: string;
    isActive: boolean;
    isTemporary?: boolean;
    expiresAt?: string;
}

export interface AttackCalculationPart {
    label: string;
    value: number;
    source: 'base' | 'quality' | 'upgrade' | 'buff' | 'language';
}

export interface CombatActionRoll {
    action: string;
    calculation: string;
    result: number;
    attackPool: number;
    successes: number;
    damageFormula: string;
    parts: AttackCalculationPart[];
}

export interface Character {
  name: string;
    isMundane?: boolean;
    mundaneSkillPriority?: 'general' | 'investigative';
    mundaneSkillOrder?: ('general' | 'social' | 'investigative')[];
    awakenedAt?: string;
  pathway?: string | string[]; // DEPRECATED: mantido para compatibilidade com dados antigos
  pathways?: {
    primary: string; // Caminho principal
    secondary: string[]; // Caminhos secundários
  };
  pathwayDisplayName?: string; // Nome alternativo para exibição pública (ex: "Roda da Fortuna" para "Éon Eterno")
  sequence: number;
  boonSequence?: number;
  boonPaAvailable?: number; // Pontos de Heresia disponíveis
  boonPaSpent?: number; // Pontos de Heresia gastos na Árvore
    skillTreePathId?: string; // ID do caminho selecionado na árvore de habilidades (ex: 'fool', 'visionary')
  skillTreePaidNodeCosts?: Record<string, number>;
  skillTreeUnlocked?: string[]; // IDs dos nodos desbloqueados na árvore de habilidades
    skillTreeFreeUnlockedNodeIds?: string[]; // IDs dos nodos base desbloqueados sem custo (contabiliza bônus por constelação)
  player: string;
  avatarUrl: string;
  anotacoes: string;
  aparencia: string;
  personalidade: string;
  historico: string;
  objetivo: string;
  ancoras: string;
  nomeHonorifico: string;
  pathwayColor: string;
  dtRituais: number;
  vitality: number;
  maxVitality: number;
  spirituality: number;
  maxSpirituality: number;
  // Sistema de Humanidade e Divindade (Pilar 3)
  humanity: number; // 0-10, representa a identidade humana
  divinity: number; // 0-10, representa a influência Beyonder (humanity + divinity = 10)
  willPoints: number; // Pontos de Vontade gastos (max = humanity + active anchors)
  whisperPoints: number; // Pontos de Sussurro gastos (max = divinity, renova por cena)
  corruptionStage: number; // 0-4 (Estável, Sussurros, Intrusão, Metamorfose, Beira do Abismo)
  anomaly?: string; // Descrição da Anomalia Menor (Estágio 1)
  compulsion?: string; // Descrição da Compulsão Maior (Estágio 2+)
  // Campos legados (mantidos para compatibilidade com dados antigos)
  willpower?: number;
  maxWillpower?: number;
    // Inventário de amuletos mágicos (Forja Menor)
    amuletos?: Amuleto[];
  sanity?: number;
  maxSanity?: number;
  pa: number;
  maxPa: number;
  paDisponivel: number;
  paTotalGasto: number;
  purifiedDiceThisSequence: number;
  assimilationDice: number; // Infinito por padrão (loucura - o padrão)
  maxAssimilationDice: number;
  soulDice: number; // Brancos: ganhos apenas por purificação
  defense: number;
  absorption: number;
  initiative: number;
  claimedFreeAbilitiesForSequences?: (number | string)[];
  controlStage?: number; // LEGADO: 0 a 3 (agora use corruptionStage: 0-4)
  anchors: Anchor[];
  tempHpBonus?: number;
  customDeslocamento?: number | null;
  customInitiative?: number | null;
  customAbsorption?: number | null;
  customEsquiva?: number | null;
  customBloqueio?: number | null;
  bestialityPoints?: number;
  currentCurse?: string;
    tension?: number;
    subversionPoints?: number;
    maxSubversionPoints?: number;
    geniusPoints?: number; // Genius points (legacy, replaced by Data Points)
  autocontrole?: number; // Self-control attribute
  raciocinio?: number; // Reasoning attribute
  infernalAspects?: InfernalAspect[];
  furyPoints?: number;
  luckPoints?: number;
  maxLuckPoints?: number;
  luckRating?: number;
  preRolledHand?: number[];
  // Pontos de Estase (Caminho do Éon Eterno)
  estasePoints?: number;
  maxEstasePoints?: number;
    // Pontos de Gênio (Paragon) — REMOVIDO: substituído por Mecânica 'Ciclo de Iteração' e Pontos de Dados
  // Correntes de Fado ativas (IDs das correntes)
  activeCorrentesIds?: number[];
  // Agonia e Relógio da Morte (Limiar da Agonia)
  inAgonia?: boolean;
  deathClockTicks?: number;
  deathClockMaxTicks?: number;
  activeTraumas?: string[];
  mutilations?: string[];
  cantoDoCisne?: boolean;
  comaProtetor?: boolean;
    // Recursos únicos por caminho (ex: Bugs de Realidade, Dobras Espaciais)
    pathwayResources?: { [key: string]: number };
  // Linhagem e Afiliação (novo sistema)
  bloodline?: string; // Nome da linhagem escolhida
  bloodlineCost?: number; // Custo em PB da linhagem
  affiliation?: string; // Nome da organização/afiliação
  affiliationStatus?: number; // Nível de status na organização (1-5)
    // Sefirah (novo sistema)
    sefirahId?: string; // ID canônico da Sefirah selecionada
    sefirahName?: string; // Nome de exibição da Sefirah
    sefirahMasteryLevel?: SefirahMasteryLevel; // Nível de domínio da Sefirah (1-5)
    sefirahState?: SefirahState; // Estado operacional e cooldowns
  origin?: string; // Origem do personagem
  concept?: string; // Conceito do personagem
        learnedLanguages?: LearnedLanguage[];
    combat?: {
        initiativePool?: number;
        absorptionPool?: number;
        protections?: ProtectionItem[];
        attacks?: Attack[];
        combatSpells?: Ritual[];
        activeBuffs?: ActiveCombatBuff[];
        selectedLanguageEffectIds?: string[];
    };
    // Sistema de magia da ficha nova (compatível com legado quando ausente)
    magic?: {
        rituais?: Ritual[];
        particles?: {
            innate?: LearnedParticle[];
            universal?: LearnedParticle[];
            studied?: LearnedParticle[];
            revelation?: LearnedParticle[];
        };
    };
    // Companheiro Beyonder (opcional)
    companion?: {
        type: 'humano' | 'animal';
        origin?: 'Despertado' | 'Herdeiro' | 'Antigo';
        biologicalMold?: 'Predador Ápice' | 'Predador Astuto' | 'Sobrevivente Adaptável';
        pathway?: string;
        attributes?: Attributes;
        skills?: Record<string, number>;
        habilidadesBeyonder?: BeyonderAbility[];
        learnedParticles?: LearnedParticle[];
        basePE?: number;
        mechanics?: {
            naturalAttack: string; // e.g., '1d6 + Força (Letal)'
            naturalArmor: number; // Bônus de armadura
            sixthSense: boolean; // Re-roll 1s/2s on Perception
            socialPenalty: number; // -2 dice on social tests
            intimidationBonus: number; // +1 dice on Intimidation vs lower INT
            cannotUseTools: boolean; // Cannot use tools/weapons without hands
            stealthAdvantage: boolean; // Perfect Disguise
            moldAptitude?: {
                type: 'briga' | 'furtividade' | 'pressentir';
                bonus: string;
                description: string;
            };
            moldWeakness?: {
                type: 'prontidao' | 'vigor' | 'combat';
                penalty: number;
                description: string;
            };
            originBonus?: {
                type: 'vinculo' | 'conhecimento';
                bonus: number | string;
                description: string;
            };
        };
        primalPath?: {
            seq7: { name: string; unlocked: boolean; description: string };
            seq5: { name: string; unlocked: boolean; description: string };
            seq4: { name: string; unlocked: boolean; description: string };
            seq2: { name: string; unlocked: boolean; description: string };
        };
    };
}

export interface WeaponCombatData {
    damageFormula: string;
    skill: string;
    attribute: string;
    secondaryAttribute?: string;
    quality: 'Comum' | 'Superior' | 'Obra-Prima';
    bonusAttack: number;
    range: string;
    specialQualities: string;
    enhancements: string;
    ammo: number;
    maxAmmo: number;
}

export interface Attack {
    id: string;
    name: string;
    damageFormula: string;
    quality: 'Comum' | 'Superior' | 'Obra-Prima';
    specialQualities: string;
    enhancements: string;
    skill: string;
    attribute: string;
    secondaryAttribute?: string;
    bonusAttack: number;
    range: string;
    ammo: number;
    maxAmmo: number;
    upgrades?: AttackUpgrade[];
    /** If set, this attack is derived from an inventory item with this id */
    inventoryItemId?: number;
}

export interface ProtectionItem {
    id: number;
    name: string;
    armorBonus: number;
    qualities: string;
    isEquipped: boolean;
}


export interface BeyonderAbility {
    id: number;
    name: string;
    description: string;
    cost?: number | null;
    peCost?: number; // PE cost for the ability
    seqName?: string | null;
    sequence?: number; // Sequence number of the ability
    pathway?: string | null;
    acquisitionMethod?: 'free' | 'purchased';
    isDomain?: boolean;
    icon?: string; // Icon/emoji for the ability
    isMechanical?: boolean; // Is this a mechanical ability
    isInnate?: boolean; // Is this an innate ability
}

export interface Ritual {
    id: number;
    name: string;
    description: string;
}

export type ItemCondition = 'Quebrado' | 'Defeituoso' | 'Comprometido' | 'Padrão' | 'Superior' | 'Obra-Prima';

export interface InventoryItem {
    id: number;
    name: string;
    quantity: number;
    category: string;
    description: string;
    imageUrl: string;
    na?: number; // Nível de Acesso (opcional, para compatibilidade com itens antigos)
    peso?: number; // Peso em espaços (opcional, para compatibilidade com itens antigos)
    condition?: ItemCondition | number; // Condição/integridade do item (Nome da condição ou 0-6 numérico legado)
    origem?: string; // Origem do item (equipamento externo ou item customizado)
    /** Combat fields — only used when category contains 'arma' */
    weaponData?: WeaponCombatData;
    /** When true, this weapon is mirrored into the Combat tab arsenal */
    equippedInCombat?: boolean;
    /** When true, this armor/shield is mirrored into the Combat tab protections */
    equippedAsProtection?: boolean;
    /** Armor bonus for protections (used by Armadura/Escudo items) */
    armorBonus?: number;
}

export interface Artifact {
    id: number;
    name: string;
    grau: number;
    poderContido: string;
    maldicao: string;
    afinidade: string;
    ritualSelamento: string;
    imageUrl: string;
    selado?: boolean; // true = selado, false = aberto
}

export interface Money {
    libras: number;
    soli: number;
    pennies: number;
}

export interface Afiliacao {
  id: string;
  name: string;
  description: string;
}

export interface Antecedente {
    id: string;
    name: string;
    description: string;
    points: number;
    naBonus?: number;
    details?: string;
}

export interface BackgroundValues {
    aliados: number;
    recursos: number;
    contatos: number;
    mentor: number;
    status: number;
}

export interface LearnedParticle {
    id: number;
    type: string; // "Universal" ou "Domínio"
    palavra?: string;
    name: string;
    description: string;
    isDomain?: boolean;
    isCorrupted?: boolean; // Para partículas corrompidas (falha crítica ao estudar)
    acquisitionMethod?: 'innate' | 'study' | 'revelation' | 'universal' | 'purchase' | 'free'; // Inclui método universal
    associatedSkill?: string; // Habilidade investigativa associada (para partículas universais)
    arcanaName?: string; // Nome do Arcano Pessoal (para partículas de revelação)
}

export interface AgentData {
    agent_id: string;
    id: number;
    lastModified: string;
    // Optional privacy flag mirrored from DB column `agents.is_private`
    isPrivate?: boolean;
    data?: any; // Generic data field for additional properties
    character: Character;
    attributes: Attributes;
    habilidades: Habilidades;
    attacks: Attack[];
    protections: ProtectionItem[];
    habilidadesBeyonder: BeyonderAbility[];
    rituais: Ritual[];
    inventory: InventoryItem[];
    artifacts: Artifact[];
    money: Money;
    antecedentes: Antecedente[];
    afiliacoes: Afiliacao[];
    learnedParticles: LearnedParticle[];
    customization: CustomizationSettings;
    backgrounds?: BackgroundValues; // Novo sistema de antecedentes
    // Optional map of diagram metadata stored locally for drafted diagrams
    diagramData?: DiagramDataMap;
}

export interface DiagramEntry {
    xp: number;
    level: number;
    maxXp: number;
    lastIntegrity?: number; // 0-100 last measured integrity
    // Pontos de Dados acumulados para este diagrama (Ciclo de Iteração / Paragon)
    dataPoints?: number;
    // Se true, o diagrama foi temporariamente bloqueado para tentativas de Inovação nesta sessão
    creativeBlocked?: boolean;
    createdAt?: string; // ISO timestamp
    metadata?: Record<string, any>;
}

export interface DiagramDataMap {
    [id: string]: DiagramEntry;
}

export interface RollResult {
    rolls: number[];
    successes: number;
}

export interface DamageResult {
    total: number;
    breakdown: string;
}

export interface ToastData {
    id: number;
    type?: 'success' | 'failure' | 'info' | 'action' | 'warning';
    variant?: 'success' | 'failure' | 'info' | 'warning' | 'danger'; // Alias for type used in some places
    title: string;
    message?: string; // Mensagem principal e concisa
    body?: string; // Alias de message usado em alguns lugares
    details?: string; // Detalhes técnicos, ocultos por padrão
    // Optional top-level damage value for logs (convenience)
    damage?: number | null;
    // Optional structured data for dice/roll displays
    rollInfo?: {
        // Separa os pools para permitir diferenciação visual
        soulRolls?: number[]; // dados "Alma"
        assimilationRolls?: number[]; // dados de Assimilação
        absorptionRolls?: number[]; // dados de Absorção (quando aplicável)
        // Fallback genérico (mantido por compatibilidade)
        rolls?: number[];
        successes?: number;
        damage?: {
            total: number;
            breakdown: string;
        } | null;
    };
}


// --- NOVOS TIPOS PARA MODULARIZAÇÃO DE DADOS ---
export interface MecanicaUnicaItem {
    nome: string;
    desc: string;
}

export interface MecanicaUnicaRecurso {
    nome: string;
    descricao: string;
    calculoMax?: string;
    // Backwards-compatible alias: some data files use `calculoMaximo`
    calculoMaximo?: string;
}

export interface MecanicaUnicaHabilidadeItem {
    nome: string;
    custo?: string;
    desc: string;
}

export interface MecanicaUnicaHabilidadeSecao {
    titulo: string;
    items: MecanicaUnicaHabilidadeItem[];
}

export interface MecanicaUnica {
    titulo?: string;
    // backward-compatible: legacy `items` (flat list)
    items?: MecanicaUnicaItem[];
    // new structured schema
    recurso?: MecanicaUnicaRecurso;
    habilidades?: MecanicaUnicaHabilidadeSecao[];
}

export interface PoderInato {
    bookPage?: number;
    bookTitle?: string;
    seq: any;
    nome: string;
    desc?: string; // Mantido para compatibilidade, mas preferivelmente use bonus/burden
    bonus?: string;
    burden?: string; // Pode ser "Fardo", "Revés" ou "Reverso" dependendo do caminho
    sheetSummary?: { bonus?: string; burden?: string };
}

export interface PoderFormaMitica {
    tipo: string;
    nome: string;
    desc: string;
}

export interface FormaMitica {
    bookPage?: number;
    nome: string;
    disponivel: string;
    ativacao: string;
    descricao: string;
    bonus: string;
    poderes: PoderFormaMitica[];
}

export interface MythicalFormAbility {
    name: string;
    desc: string;
}

export interface MythicalFormStage {
    tempHpBonus: number;
    attributeBoosts: { [key: string]: number };
    sanityCostPerTurn?: string; // Optional, only for 'incomplete'
    abilities: MythicalFormAbility[];
}

export interface MythicalFormData {
    incomplete: MythicalFormStage;
    complete: MythicalFormStage;
}

export interface DomainParticle {
    name: string;
    translation: string;
    type: string;
    conceito: string;
    exemplo: string;
    uso?: string;
}

export interface SequenceAbility {
    name: string;
    desc: string;
}

export interface PathwayData {
    category: string;
    pathway: string;
    description?: string;
    keyAttributes?: string;
    fundamentalWeakness?: string;
    pvBase: number;
    pvPorAvanço: number;
    peBase: number;
    pePorAvanço: number;
    vontadeBonus: number;
    sanidade: number;
    mecanicaUnica?: MecanicaUnica;
    poderesInatos?: PoderInato[];
    formaMitica?: FormaMitica;
    mythicalForm?: MythicalFormData;
    domain: {
        description: string;
        particulas: DomainParticle[];
    };
    sequences: Record<string, SequenceAbility[]>;
    // Campos opcionais para caminhos secretos
    isSecret?: boolean; // se true, não aparece para todos
    allowedAgentIds?: number[]; // agentes específicos que podem ver
    allowedUserIds?: string[]; // usuários (supabase auth user id) que podem ver
    // Correntes de Fado / Correntes específicas de caminhos
    correntes?: {
        id: number; // ordem
        sequence: any; // ex 'Seq. 8'
        titulo: string; // nome da corrente
        beneficio: string; // efeito positivo
        risco: string; // efeito negativo / custo
    }[];
    // Recurso único do caminho (ex: Bugs de Realidade, Dobras Espaciais)
    recursoUnico?: {
        nome: string;
        descricao: string;
        calculoMaximo?: string;
    };
}

// --- TIPOS: Sistema de Forja / Criação de Itens ---
export interface Diagram {
    id: string;
    name: string;
    targetSuccesses: number; // Ex: 20
    difficulty: number; // Ex: 8
}

export interface Material {
    id: string;
    name: string;
    quality?: number; // 0 = poor, 1 = normal, 2 = high
    // Optional presentational fields used by the UI
    icon?: string;
    qty?: number;
    // Forge mechanics (from MaterialSpec)
    slotType?: 'base' | 'catalyst' | 'spirit' | string;
    behavior?: 'inert' | 'volatile' | 'tuning' | string;
    forgeDifficulty?: 'normal' | 'narrow' | 'wide';
    instabilityPct?: number;
    outputDie?: 'd6' | 'd8' | 'd10' | null;
    outputBonus?: number;
    tags?: string[];
    description?: string;
}

// Extended material configuration for Forge
export interface MaterialSpec {
    slotType?: 'base' | 'catalyst' | 'spirit' | string;
    behavior?: 'inert' | 'volatile' | 'tuning' | string; // shows flavor and mechanic
    // Forge mechanics
    forgeDifficulty?: 'normal' | 'narrow' | 'wide'; // hit window
    instabilityPct?: number; // 0..50
    // Output effects
    outputDie?: 'd6' | 'd8' | 'd10' | null;
    outputBonus?: number; // numeric bonus like +1 damage
    tags?: string[]; // e.g. ['fire','vampiric']
    description?: string;
}

// Merge for use in local state and persistence
export type MaterialWithSpec = Material & MaterialSpec;

export interface CraftingProject {
    diagram: Diagram;
    materials: Material[];
    progress: number; // sucessos acumulados
    instability: number; // 0-100
    target: number; // normalmente diagram.targetSuccesses
}

// --- TIPOS PARA O MINIGAME 'DIAGRAMA VIVO' ---
export type HexCoord = { q: number; r: number };

export type PieceKind = 'straight' | 'curve' | 'junction' | 'condenser' | 'wild' | 'rusted';

export interface GamePiece {
    id: string;
    kind: PieceKind;
    quality: number; // 0 poor / 1 normal / 2 high
    rotation: number; // 0..5 (hex directions)
}

export interface GridCell {
    coord: HexCoord;
    blocked?: boolean;
    trap?: boolean; // increases overload on placement
    piece?: GamePiece | null;
}

// Itens presentes na aba de Forja (diagrams, recursos, minérios)
export interface CraftingItem {
    id: string;
    name: string;
    type: 'diagram' | 'resource' | 'ore' | 'component';
    quality?: number; // 0 poor, 1 normal, 2 high (quando aplicável)
    description?: string;
}



// Campaign type for campaigns / parties
export interface CampaignPlayer {
    userId: string;
    agentId: string;
}
export interface Background {
    id: string;
    name: string;
    description: string;
    imageUrl: string;
}

export const backgrounds: Background[] = [
    {
        id: 'bg1',
        name: 'Background 1',
        description: 'Description of Background 1',
        imageUrl: 'https://example.com/bg1.jpg',
    },
    {
        id: 'bg2',
        name: 'Background 2',
        description: 'Description of Background 2',
        imageUrl: 'https://example.com/bg2.jpg',
    },
    // Adicione mais backgrounds conforme necessário
];
export interface Campaign {
    id: string;
    name: string;
    description?: string;
    gm_id: string;
    invite_code?: string;
    cover_image_url?: string | null;
}

// Simple user profile persisted in `user_profiles`
export interface UserProfile {
    displayName: string;
    pronouns: string;
    useOpenDyslexicFont: boolean;
    avatarPath: string | null;
    highlightColor: string;
}

// Inimigo/NPC simplificado para combates
export interface EnemyAbility {
    name: string;
    actionType: 'Ação Principal' | 'Ação Livre' | 'Reação' | 'Passivo' | 'Ação de Movimento';
    description: string;
    effects?: string;
    modifiers?: any;
}

export interface CreatureSkill {
    name: string;
    attr: string; // e.g., "Vigor", "Inteligência"
    points: number;
}

export interface EnemyAttack {
    name: string;
    dicePool: number;
    damage: string;
    damageType?: string;
    range?: string;
    criticalEffect?: string;
    qualities?: string;
    notes?: string;
}

export interface Enemy {
    id: string;
    name: string;
    description: string;
    threatLevel: 'Baixa' | 'Média' | 'Alta' | 'Crítica';
    recommendedSequence: string;
    isNpc?: boolean;
    /** URL pública da foto do personagem/criatura */
    imageUrl?: string;

    // Atributos
    attributes: Attributes;
    espiritualidade: number;

    // Perícias e Testes
    skills?: {
        vontade: number;
        vigor: number;
        percepcao: number;
        inteligencia: number;
        raciocinio: number;
        [key: string]: number;
    };
    creatureSkills?: CreatureSkill[];

    // Estatísticas de Combate
    healthPoints: number;
    initiative: number;
    initiativeBreakdown?: string;
    defense: number;
    defenseBreakdown?: string;
    absorption: number;
    absorptionBreakdown?: string;
    movement: number;

    // Ações de Combate
    attacks: EnemyAttack[];

    // Poderes e Habilidades
    abilities: EnemyAbility[];

    // Vulnerabilidades e Fraquezas
    vulnerabilities?: string[];
    weaknesses?: string[];

    // Anotações
    notes?: string;
}

export interface CombatSession {
    id: string;
    name: string;
    location?: string;
    participantIds: string[]; // IDs dos personagens/agentes envolvidos
    createdAt: Date;
    status: 'active' | 'paused' | 'finished';
    notes?: string;
    initiativeOverrides?: Record<string, number>;
}

export interface CombatManager {
    combatSessions: CombatSession[];
    activeCombatSessionId?: string;
}
