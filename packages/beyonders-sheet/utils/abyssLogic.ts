export const ABYSS_MAX_COMPLEXITY_BUDGET = 20;
export const ABYSS_MAX_PEV_BUDGET = 10;

export type AbyssDamageTier = { label: string; dice: string; complexityCost: number; peCost: number; };
export const ABYSS_DAMAGE_TIERS: AbyssDamageTier[] = [
    { label: 'Toque', dice: '1d4', complexityCost: 1, peCost: 0 },
    { label: 'Fraco', dice: '1d6', complexityCost: 2, peCost: 0 },
    { label: 'Padrão', dice: '1d10', complexityCost: 4, peCost: 1 },
    { label: 'Brutal', dice: '2d8', complexityCost: 7, peCost: 2 },
    { label: 'Massivo', dice: '2d12', complexityCost: 10, peCost: 4 },
];

export type AbyssExecutionStyle = { id: string; label: string; complexityCost: number; peCost: number; };
export const ABYSS_EXECUTION_STYLES: AbyssExecutionStyle[] = [
    { id: 'standard', label: 'Padrão (Turno ativo)', complexityCost: 0, peCost: 0 },
    { id: 'premonition', label: 'Ataque Premonitório (Reação - interrompe ataque inimigo)', complexityCost: 5, peCost: 2 },
    { id: 'retribution', label: 'Aura de Vingança Sangrenta (Retribuição ao sofrer dano letal)', complexityCost: 4, peCost: 2 },
    { id: 'martyrdom', label: 'Explosão Final (Martírio - ativado a 0 PV, PE custo vira 0)', complexityCost: 2, peCost: 0 }
];

export type AbyssRange = { label: string; complexityCost: number; peCost: number; };
export const ABYSS_RANGES: AbyssRange[] = [
    { label: 'Corpo-a-Corpo (1,5m)', complexityCost: 0, peCost: 0 },
    { label: 'Alcance Curto (9m)', complexityCost: 2, peCost: 1 },
    { label: 'Alcance Médio (18m)', complexityCost: 4, peCost: 2 },
    { label: 'Cone Frontal (5m)', complexityCost: 5, peCost: 2 },
    { label: 'Explosão em Área (Raio 3m)', complexityCost: 6, peCost: 3 },
    { label: 'Mina de Carne/Enxofre (Armadilha)', complexityCost: 2, peCost: 1 },
    { label: 'Aura Corruptora (Passiva de Área - Raio 3m)', complexityCost: 6, peCost: 3 },
    { label: 'Vínculo Sanguíneo (Homing - contra alvos Sangrando)', complexityCost: 3, peCost: 1 },
    { label: 'Vomitar Fumaça (Cone Persistente 5m por 2 rodadas)', complexityCost: 5, peCost: 2 },
];

export type AbyssCondition = { id: string; label: string; complexityCost: number; peCost: number; };
export const ABYSS_CONDITIONS: AbyssCondition[] = [
    { id: 'bleed', label: 'Sangramento (1d6 px turno)', complexityCost: 2, peCost: 1 },
    { id: 'slow', label: 'Lentidão (-2 Movimento)', complexityCost: 2, peCost: 1 },
    { id: 'vampiric', label: 'Vampírico (Cura 1d4)', complexityCost: 4, peCost: 2 },
    { id: 'armor_pierce', label: 'Ignora Armadura (2 pts)', complexityCost: 3, peCost: 1 },
    { id: 'burn', label: 'Queimadura (1d8 px turno)', complexityCost: 4, peCost: 2 },
    { id: 'stun', label: 'Atordoamento (Perde Ação)', complexityCost: 7, peCost: 3 },
    { id: 'paralyze', label: 'Paralisia Total', complexityCost: 10, peCost: 5 },
    { id: 'fear', label: 'Aterrorizado (Desvantagem em todos os testes)', complexityCost: 5, peCost: 2 },
    { id: 'poison', label: 'Veneno Corrosivo (1d6 dano de veneno por rodada)', complexityCost: 3, peCost: 1 },
    { id: 'weakness', label: 'Enfraquecimento (Desvantagem em testes físicos)', complexityCost: 4, peCost: 2 },
    { id: 'blindness', label: 'Cegueira Temporária (Alvo fica cego por 1 rodada)', complexityCost: 6, peCost: 3 },
    { id: 'knockback', label: 'Impacto Devastador (Empurra o alvo 3m para trás)', complexityCost: 3, peCost: 1 },
    { id: 'pull', label: 'Vórtice Abissal (Puxa o alvo 3m em sua direção)', complexityCost: 3, peCost: 1 },
    { id: 'arcane_parasite', label: 'Parasita Arcano (Drena 1d4 PE do inimigo para você)', complexityCost: 5, peCost: 2 },
    { id: 'desire_seed', label: 'Semente do Desejo (Controle: Vontade DT ou ataca aliado)', complexityCost: 8, peCost: 4 },
    { id: 'dread_miasma', label: 'Miasma do Pavor (Aterrorizado e sem cura/suporte)', complexityCost: 6, peCost: 3 },
    { id: 'armor_rot', label: 'Apodrecimento de Armadura (Destrói armadura: -1 Absorção/acerto)', complexityCost: 4, peCost: 2 },
    { id: 'mental_infection', label: 'Infecção Mental (Alvo sofre 1 Dano de Sanidade)', complexityCost: 7, peCost: 3 },
    { id: 'hunted_mark', label: 'Marca do Caçado (+1 Dado de acerto para o grupo no alvo)', complexityCost: 3, peCost: 1 },
    { id: 'lust_fascination', label: 'Luxúria (Fascinação: Alvo anda até você ignorando cobertura)', complexityCost: 4, peCost: 2 },
    { id: 'gluttony_steal', label: 'Gula (Parasitismo: Devora buff positivo do alvo e passa para você)', complexityCost: 5, peCost: 3 },
    { id: 'sloth_exhaustion', label: 'Preguiça (Exaustão: Dobro de custo de PE ou 2 ações no turno)', complexityCost: 6, peCost: 3 },
    { id: 'greed_disarm', label: 'Avareza (Desarmar Obscuro: Alvo não troca/saca armas por 2 turnos)', complexityCost: 4, peCost: 2 },
    { id: 'wrath_detonation', label: 'Ira (Detonação: Se sob Medo/Raiva, perde turno e causa dano mental a aliados)', complexityCost: 5, peCost: 2 },
    { id: 'anti_heal', label: 'Dano Anti-Cura (Miasma de Podridão: Cura vira dano por 2 turnos)', complexityCost: 6, peCost: 3 },
    { id: 'sanity_corrosion', label: 'Corrosão de Sanidade (Mok: Drena Vontade/Controle, induz perda de controle)', complexityCost: 7, peCost: 4 }
];

export type AbyssMutation = { id: string; label: string; pevCost: number; };
export const ABYSS_MUTATIONS: AbyssMutation[] = [
    { id: 'flight', label: 'Asas Macabras (Voo tridimensional)', pevCost: 3 },
    { id: 'armor', label: 'Placas Ósseas (+2 Absorção)', pevCost: 2 },
    { id: 'elemental_fire', label: 'Imunidade a Fogo Infernal', pevCost: 2 },
    { id: 'elemental_cold', label: 'Imunidade a Frio do Limbo', pevCost: 2 },
    { id: 'elemental_acid', label: 'Imunidade a Ácido Corrosivo', pevCost: 2 },
    { id: 'fluid', label: 'Corpo Fluido (Atravessa frestas e buracos)', pevCost: 4 },
    { id: 'extra_arm', label: 'Braço Extra (+1 Ataque Adicional por cena)', pevCost: 5 },
    { id: 'colossus', label: 'Chassi Colossal (Vantagem em Força e Intimidação)', pevCost: 4 },
    { id: 'reflexes', label: 'Reflexos Demoníacos (+1 Ação de Movimento livre)', pevCost: 4 },
    { id: 'corrosive_blood', label: 'Sangue Corrosivo (Dano de 1d6 a adjacentes ao sofrer dano)', pevCost: 3 },
    { id: 'fear_aura', label: 'Aura Aterrorizante (Inimigos próximos sofrem -1 dado)', pevCost: 4 },
    { id: 'chameleon_skin', label: 'Pele Camaleônica (+2 Furtividade nas sombras)', pevCost: 3 },
    { id: 'cephalic_glands', label: 'Glândulas Cefálicas (Boca Dupla: 1d6 dano automático em Agarrados)', pevCost: 3 },
    { id: 'slimy_shadow_mantle', label: 'Manto de Sombras Viscosas (Anula Acertos Críticos sofridos)', pevCost: 4 },
    { id: 'inverted_joints', label: 'Articulações Invertidas (Anda nas paredes, ignora Caído)', pevCost: 3 },
    { id: 'displaced_heart', label: 'Coração Deslocado (Imune a Ataque Furtivo e Mira de Precisão)', pevCost: 3 },
    { id: 'death_scent', label: 'Faro para a Morte (Sabe PV/PE exatos dos alvos a até 10m)', pevCost: 2 },
    { id: 'redundant_organs', label: 'Órgãos Redundantes (Imunidade total a Acertos Críticos)', pevCost: 4 },
    { id: 'filth_cocoon', label: 'Casulo de Sujeira (1 rodada imóvel/imune a dano, 1x/combate)', pevCost: 3 },
    { id: 'thoracic_mouth', label: 'Boca Torácica (Ataque livre automático ao entrar em C/C, cura 1 PV)', pevCost: 3 },
    { id: 'shadow_anatomy', label: 'Anatomia da Sombra (Mescla com a sombra de um aliado)', pevCost: 5 }
];

export type AbyssFlaw = { id: string; label: string; pevGain: number; };
export const ABYSS_FLAWS: AbyssFlaw[] = [
    { id: 'large', label: 'Alvo Grande (Dificuldade em furtividade)', pevGain: 2 },
    { id: 'light_vuln', label: 'Vulnerabilidade à Luz Divina (Dano Dobrado)', pevGain: 3 },
    { id: 'frenzy', label: 'Frenesi Sanguinário (Deve atacar o mais ferido)', pevGain: 2 },
    { id: 'slow_mind', label: 'Mente Deturpada (Dificuldade com lógicas e enigmas)', pevGain: 2 },
    { id: 'fragile_bones', label: 'Ossos Expostos (Vulnerável a contusão)', pevGain: 1 },
    { id: 'insatiable_hunger', label: 'Fome Insaciável (Consumir carne crua diariamente)', pevGain: 2 },
    { id: 'holy_repulsion', label: 'Repulsão a Símbolos Sagrados (Não se aproxima a menos de 3m)', pevGain: 3 },
    { id: 'slumber', label: 'Sono do Abismo (Sono profundo e longo ao descansar)', pevGain: 1 },
    { id: 'putrid_aura', label: 'Aura Putrefata (Falha em testes sociais com nobres/clérigos)', pevGain: 2 },
    { id: 'sadistic_addiction', label: 'Vício Sádico (Deve estraçalhar corpos abatidos ou pagar 1 Vontade)', pevGain: 3 },
    { id: 'magic_leak', label: 'Vazamento Mágico (+1 PE em magias fora do estado demoníaco)', pevGain: 2 },
    { id: 'boiling_blood', label: 'Sangue Fervente (Turno sem causar dano causa 1d4 dano a si mesmo)', pevGain: 2 },
    { id: 'heretic_signature', label: 'Assinatura de Herege (Caçadores de Hereges te focam primeiro)', pevGain: 3 },
    { id: 'inherent_cowardice', label: 'Covardia Inerente (Desvantagem contra alvos de Sequência maior)', pevGain: 2 },
    { id: 'mandatory_sadism', label: 'Sadismo Obrigatório (Deve usar ação desmembrando caídos ou pagar Vontade)', pevGain: 2 },
    { id: 'spiritual_beacon', label: 'Farol do Mundo Espiritual (Nighthawks te focam; adivinhações ganham vantagem)', pevGain: 3 },
    { id: 'hygienic_killer', label: 'Assassino Higiênico (Aversão a sujeira; testa Vontade ou gasta ação se limpando)', pevGain: 1 }
];

export type AbyssModifier = { id: string; label: string; complexityModifier: number; peModifier: number; };
export const ABYSS_MODIFIERS: AbyssModifier[] = [
    { id: 'blood_pact', label: 'Pacto de Sangue (Custo de PE -2, mas sofre 1d6 PV por conjuração)', complexityModifier: 0, peModifier: -2 },
    { id: 'prolonged_sacrifice', label: 'Sacrifício Prolongado (Complexidade -3, mas exige 1 Turno Inteiro carregando)', complexityModifier: -3, peModifier: 0 },
    { id: 'sadistic_dependent', label: 'Sádico Dependente (Custo de PE -1, mas exige alvo com Medo, Sangramento ou Paralisia)', complexityModifier: 0, peModifier: -1 },
    { id: 'russian_roulette', label: 'Roleta Russa Demoníaca (Complexidade cai pela metade, mas 1 em 1d6 explode em você)', complexityModifier: 0, peModifier: 0 }
];

export interface AbyssCanonicalAbility {
    sequence: number;
    name: string;
    type: 'passiva' | 'ativa' | 'reacao' | 'ritual';
    peCost: number;
    description: string;
    simEffect?: string;
}

export const ABYSS_CANONICAL_ABILITIES: AbyssCanonicalAbility[] = [
    // Sequência 9: Criminal
    {
        sequence: 9,
        name: 'Proficiência Criminal',
        type: 'passiva',
        peCost: 0,
        description: 'Mestre no uso de qualquer objeto como arma letal. Ganha +1 dado em jogadas de ataque físico.',
        simEffect: 'atk_bonus_flat'
    },
    // Sequência 8: Unwinged Angel (Coldblooded)
    {
        sequence: 8,
        name: 'Lentidão (Slowness)',
        type: 'ativa',
        peCost: 2,
        description: 'Faz o alvo afundar e desacelerar. Alvo sofre -2 de movimento e -2 dados em testes físicos por 2 rodadas.',
        simEffect: 'slowness'
    },
    {
        sequence: 8,
        name: 'Fumaça Tóxica',
        type: 'ativa',
        peCost: 2,
        description: 'Conjura uma névoa escura venenosa que causa 1d6 de dano de veneno por rodada em área (raio de 3m).',
        simEffect: 'poison_cloud'
    },
    // Sequência 7: Serial Killer
    {
        sequence: 7,
        name: 'Conhecimento Oculto: Culto ao Abismo',
        type: 'ritual',
        peCost: 0,
        description: 'Capacidade de orquestrar rituais de assassinatos geométricos secretos para agradar demônios e invocar suas projeções.',
        simEffect: 'ritual_summon'
    },
    {
        sequence: 7,
        name: 'Interferência de Destino',
        type: 'passiva',
        peCost: 0,
        description: 'Sua malícia interfere com adivinhações. Inimigos sofrem -3 dados ao tentar usar adivinhações contra você.',
        simEffect: 'divination_block'
    },
    // Sequência 6: Devil
    {
        sequence: 6,
        name: 'Percepção de Malícia (Danger Premonition)',
        type: 'passiva',
        peCost: 0,
        description: 'Sente instantaneamente intenções de danos letais a até 24 horas de antecedência. Imune a ataques surpresa.',
        simEffect: 'surprise_immunity'
    },
    {
        sequence: 6,
        name: 'Linguagem da Sujeira: Morte',
        type: 'ativa',
        peCost: 3,
        description: 'Profere palavras diabólicas. O sangue do alvo enferruja e coagula, causando 2d10 de dano físico direto.',
        simEffect: 'death_word'
    },
    {
        sequence: 6,
        name: 'Lâmina de Lava',
        type: 'ativa',
        peCost: 3,
        description: 'Conjura uma scimitarra de magma derretido que causa 2d8 de dano de fogo e destrói escudos/armaduras.',
        simEffect: 'lava_sword'
    },
    {
        sequence: 6,
        name: 'Transformação Diabólica',
        type: 'ativa',
        peCost: 4,
        description: 'Assume a forma de um demônio gigante (chifres, asas de morcego, fogo azul). Ganha +3 Absorção, +2 de ataque e lança magias com o dobro de eficácia.',
        simEffect: 'devil_transformation'
    },
    // Sequência 5: Apóstolo do Desejo
    {
        sequence: 5,
        name: 'Ler a Alma',
        type: 'passiva',
        peCost: 0,
        description: 'Enxerga os desejos ocultos das pessoas como letreiros luminosos (luxúria, ganância, ira, medo).',
        simEffect: 'read_desires'
    },
    {
        sequence: 5,
        name: 'Semente do Desejo',
        type: 'ativa',
        peCost: 2,
        description: 'Inflama um desejo do alvo. Se falhar num teste de Vontade, o alvo é controlado e ataca um aliado ou foge em pânico.',
        simEffect: 'desire_seed'
    },
    {
        sequence: 5,
        name: 'Detonação do Pecado',
        type: 'ativa',
        peCost: 4,
        description: 'Se um alvo sob Semente do Desejo tenta lutar contra o desejo, o Apóstolo o detona. Causa 3d10 de dano mental e paralisia total por 1 turno.',
        simEffect: 'sin_detonation'
    },
    {
        sequence: 5,
        name: 'Ocultação de Malícia',
        type: 'passiva',
        peCost: 0,
        description: 'Desliga a própria aura de malícia. A menos que ataque primeiro, habilidades de detecção de perigo inimigas falham contra ele.',
        simEffect: 'malice_shroud'
    },
    // Sequência 4: Demônio (Semideus)
    {
        sequence: 4,
        name: 'Demônio da Mente',
        type: 'passiva',
        peCost: 0,
        description: 'Cunning e intelecto superior. Diminui passivamente a inteligência e raciocínio de inimigos próximos em -1 dado.',
        simEffect: 'mind_debuff'
    },
    {
        sequence: 4,
        name: 'Miasma do Abismo',
        type: 'ativa',
        peCost: 3,
        description: 'Libera uma névoa corruptora física e espiritual. Causa 1d6 de dano de Degeneração contínua por rodada a inimigos sem proteção.',
        simEffect: 'abyss_miasma'
    },
    {
        sequence: 4,
        name: 'Renascimento do Sangue (Linhagem)',
        type: 'ritual',
        peCost: 6,
        description: 'Transfere traços de sua poção para herdeiros ou cultistas fiéis, gerando instantaneamente um devoto da Sequência 9 ou 8.',
        simEffect: 'blood_rebirth'
    },
    // Sequência 3: Blatherer (Anjo)
    {
        sequence: 3,
        name: 'Linguagem da Corrupção (Sussurros)',
        type: 'ativa',
        peCost: 4,
        description: 'Sua fala deforma a realidade mental dos oponentes. Feitiços de buff ou cura lançados por inimigos viram maldições e causam dano.',
        simEffect: 'corruption_speech'
    },
    // Sequência 2: Bloody Archduke (Anjo)
    {
        sequence: 2,
        name: 'Liquefação Abissal',
        type: 'reacao',
        peCost: 5,
        description: 'Explode em sangue fervente ao sofrer dano letal, reagrupando-se ileso em outro local e restaurando 10 PV.',
        simEffect: 'blood_liquefaction'
    },
    {
        sequence: 2,
        name: 'Semente da Malícia (Ressurreição)',
        type: 'passiva',
        peCost: 0,
        description: 'Planta uma semente na mente do inimigo. Se o seu corpo for totalmente destruído, você ressuscita na mente/desejo do alvo.',
        simEffect: 'malice_resurrection'
    }
];

export interface AnatomyOption {
    id: string;
    label: string;
    cost: number;
    peCost: number;
    description: string;
    effect?: string;
}

export interface AnatomyFlaw {
    id: string;
    label: string;
    pointsGranted: number;
    description: string;
}

// --- Sequência 5 (Apóstolo do Desejo / Diabo) ---
export const ABYSS_PECADO_SEMENTES: AnatomyOption[] = [
    {
        id: 'seed_wrath',
        label: 'A Semente da Ira',
        cost: 0,
        peCost: 3,
        description: 'Força o alvo a um Teste de Vontade. Se falhar, o inimigo entra em Frenesi Cego, usando 100% de suas ações para atacar o próprio aliado mais próximo. Passiva: Você recupera 1d6 PV sempre que qualquer criatura sofrer dano de um aliado dela.',
        effect: 'seed_wrath'
    },
    {
        id: 'seed_lust',
        label: 'A Semente da Luxúria',
        cost: 0,
        peCost: 3,
        description: 'O alvo falha em Vontade e torna-se Viciado na dor que você causa. Pelos próximos 2 turnos, ele entra na frente dos ataques direcionados a você. Passiva: Ao causar Acerto Crítico, recupera 2 PE.',
        effect: 'seed_lust'
    },
    {
        id: 'seed_gluttony',
        label: 'A Semente da Gula',
        cost: 0,
        peCost: 2,
        description: 'Você rouba 1d4 de PE do alvo e 1 Buff Positivo ativo, transferindo para si mesmo. Passiva: Se um inimigo se curar, a cura dele é reduzida à metade, e você absorve o restante.',
        effect: 'seed_gluttony'
    },
    {
        id: 'seed_sloth',
        label: 'A Semente da Preguiça',
        cost: 0,
        peCost: 4,
        description: 'Emite um Miasma de Estagnação. Inimigos na área que falharem no teste pagam o dobro de PE para usar habilidades ou feitiços. Passiva: Se um inimigo passar a rodada sem atacar, você ganha 1 Ação Bônus extra.',
        effect: 'seed_sloth'
    },
    {
        id: 'seed_envy',
        label: 'A Semente da Inveja',
        cost: 0,
        peCost: 3,
        description: 'Reação: O inimigo falha em Vontade. O golpe/magia dele perde a força, e o seu próximo ataque copiará os exatos mesmos bônus/dados do ataque invejado. Passiva: Recupera 1d4 PE quando um oponente errar um ataque contra você.',
        effect: 'seed_envy'
    },
    {
        id: 'seed_greed',
        label: 'A Semente da Avareza',
        cost: 0,
        peCost: 4,
        description: 'Dízimo Sombrio: O alvo torna-se egoísta por 2 turnos, recusando-se a curar/proteger aliados e incapaz de trocar de arma. Passiva: Taxa de Fuga - Inimigos que recuarem de você curam 1d4 PV seu.',
        effect: 'seed_greed'
    },
    {
        id: 'seed_pride',
        label: 'A Semente do Orgulho',
        cost: 0,
        peCost: 3,
        description: 'O Édito de Submissão: O alvo foca todos os ataques apenas em você, mas sofre -2 Dados de precisão e sofre Dano de Sanidade se errar. Passiva: Se um inimigo com status negativo errar um ataque contra você, seu próximo golpe ganha +2 Dados automáticos.',
        effect: 'seed_pride'
    }
];

export const ABYSS_CHAMAS_MODS: AnatomyOption[] = [
    {
        id: 'sulfur_combustion',
        label: 'Combustão Congelante',
        cost: 1,
        peCost: 0,
        description: 'O fogo azul queima sem emitir calor. Ele ignora Metade da Armadura Física e a imunidade tradicional a fogo dos inimigos.',
        effect: 'sulfur_combustion'
    },
    {
        id: 'sulfur_mist',
        label: 'Névoa Corrosiva',
        cost: 1,
        peCost: 0,
        description: 'O fogo não é disparado, é vomitado como fumaça (Cone de 5m). Todo inimigo na fumaça sofre penalidade de -2 Dados em acertos e na Iniciativa devido aos gases tóxicos.',
        effect: 'sulfur_mist'
    },
    {
        id: 'sulfur_marks',
        label: 'Marcas Sulfúricas',
        cost: 2,
        peCost: 0,
        description: 'O fogo gruda no alvo. Causa 1d6 de Dano Contínuo por 2 turnos. A aura espiritual do alvo é corrompida: ele não pode usar Furtividade ou ficar invisível.',
        effect: 'sulfur_marks'
    },
    {
        id: 'sulfur_false_miracle',
        label: 'Fogo do Falso Milagre',
        cost: 2,
        peCost: 0,
        description: 'Magia Invertida. Pode ser disparado em aliados para curá-los (2d8 PV), mas o preço abissal cobra juros: no turno seguinte, o aliado sofre metade desse valor como Dano de Sangramento.',
        effect: 'sulfur_false_miracle'
    },
    {
        id: 'sulfur_sanity',
        label: 'Incineração da Sanidade',
        cost: 3,
        peCost: 0,
        description: 'O Terror de Cuttlefish. Metade do dano que você causa vai para o PV, e a outra metade vai direto para a Vontade/Sanidade do inimigo.',
        effect: 'sulfur_sanity'
    }
];

export const ABYSS_ANATOMIA_MODS: AnatomyOption[] = [
    {
        id: 'body_toxin',
        label: 'Glândulas de Toxina',
        cost: 1,
        peCost: 0,
        description: 'Seu sangue vira ácido letal. Qualquer inimigo que causar Dano Corpo a Corpo em você toma 1d4 de Dano de Ácido imediato do sangue espirrado.',
        effect: 'body_toxin'
    },
    {
        id: 'body_arachnid',
        label: 'Articulações Aracnídeas',
        cost: 1,
        peCost: 0,
        description: 'Seu corpo quebra a física. Você ignora qualquer penalidade de "Terreno Difícil", nunca fica com a condição "Derrubado", e pode escalar/ficar preso em tetos e paredes.',
        effect: 'body_arachnid'
    },
    {
        id: 'body_redundant',
        label: 'Órgãos Redundantes',
        cost: 2,
        peCost: 0,
        description: 'Seu corpo é uma massa caótica de pulmões e corações extras. Você se torna Imune a Acertos Críticos. (Qualquer crítico do inimigo é calculado como dano base padrão).',
        effect: 'body_redundant'
    },
    {
        id: 'body_basalt',
        label: 'Carapaça de Basalto',
        cost: 2,
        peCost: 0,
        description: 'O seu tamanho dobra. Como Reação passiva (1x por rodada), você anula totalmente qualquer efeito mágico que tente "Puxar", "Empurrar" ou "Esmagar" você.',
        effect: 'body_basalt'
    },
    {
        id: 'body_premonition',
        label: 'Premonição Letal Mestre',
        cost: 3,
        peCost: 0,
        description: 'Uma vez por combate, se um ataque iria reduzir seu PV a 0, seu corpo reage sozinho: você cancela 100% do ataque e é teletransportado instantaneamente 3m para trás, rindo.',
        effect: 'body_premonition'
    }
];

export const ABYSS_FRAQUEZAS_FARDOS: AnatomyFlaw[] = [
    {
        id: 'flaw_order_repulsion',
        label: 'Aversão Extrema à Ordem',
        pointsGranted: 1,
        description: 'Feitiços de cura comuns não curam você. Magias Sagradas, feitiços de Purificação e habilidades diretas da Igreja do Sol e da Mãe Terra causam Dano Dobrado em seu personagem.'
    },
    {
        id: 'flaw_predatory',
        label: 'Instinto Predatório',
        pointsGranted: 1,
        description: 'Incapaz de recuar ou demonstrar medo. Desengajar, Defesa Total ou se esconder estão bloqueadas na forma Diabo. Se você não causar dano num turno, sofre 1d4 de Dano Interno.'
    },
    {
        id: 'flaw_sadism_area',
        label: 'Odeio Todos Vocês (Sadismo)',
        pointsGranted: 1,
        description: 'Sua Mente de Apóstolo não confia em ninguém. Habilidades em área que você lançar não fazem distinção de aliados e inimigos (sua party não está imune às suas chamas ou miasmas mentais).'
    },
    {
        id: 'flaw_heavy_soul',
        label: 'Alma Pesada (Fardo Demoníaco)',
        pointsGranted: 2,
        description: 'O Abismo corrói a empatia permanentemente. Você perde 2 Níveis do seu Limite Máximo de Sanidade. Você fica dramaticamente mais vulnerável a entidades cósmicas e rituais inimigos de longo prazo.'
    },
    {
        id: 'flaw_heresy_beacon',
        label: 'Farol de Heresia',
        pointsGranted: 2,
        description: 'Você vaza malícia como um rastro luminoso. Todos os Paladinos, Nighthawks ou criaturas não-racionais sempre vão focar 100% dos ataques no seu personagem se ele estiver na linha de visão.'
    }
];

// --- Sequência 4 (Demônio / Semideus) ---
export const ABYSS_SEMIDEUS_DOMINIO: AnatomyOption[] = [
    {
        id: 'dom_miasma',
        label: 'Miasma da Morte Estagnante',
        cost: 1,
        peCost: 0,
        description: 'Qualquer cura conjurada dentro de 20m de você tem seu efeito reduzido à metade.',
        effect: 'dom_miasma'
    },
    {
        id: 'dom_gravity',
        label: 'Aura da Gravidade Sulfúrica',
        cost: 2,
        peCost: 0,
        description: 'Custo de movimento de inimigos dobrado. Voar, Planar ou Teleportar exige Vontade (DT 5) ou falha e despenca.',
        effect: 'dom_gravity'
    },
    {
        id: 'dom_illusion',
        label: 'Reino do Falso Desejo',
        cost: 3,
        peCost: 0,
        description: 'Ilusões brotam das sombras. Inimigos na área sofrem -2 Dados em Percepção e Inteligência.',
        effect: 'dom_illusion'
    }
];

export const ABYSS_SEMIDEUS_MALDICAO: AnatomyOption[] = [
    {
        id: 'curse_traitor',
        label: 'Maldição do Sangue Traidor',
        cost: 1,
        peCost: 5,
        description: 'Se o alvo usar qualquer ataque/habilidade que cause dano, sofre 1d6 de Dano Agravado imediato.',
        effect: 'curse_traitor'
    },
    {
        id: 'curse_contagion',
        label: 'O Elo Corrompido (Contágio)',
        cost: 2,
        peCost: 5,
        description: 'Se um aliado tocar no alvo amaldiçoado, a maldição se transfere/duplica para ele.',
        effect: 'curse_contagion'
    },
    {
        id: 'curse_silence',
        label: 'A Palavra do Fim (Supressão)',
        cost: 3,
        peCost: 5,
        description: 'Se o alvo falar ou proferir feitiço verbal, a magia falha e ele sofre 1d4 de Dano de Sanidade.',
        effect: 'curse_silence'
    }
];

export const ABYSS_SEMIDEUS_CHASSI: AnatomyOption[] = [
    {
        id: 'mythic_wings',
        label: 'Asas do Lado Negro',
        cost: 1,
        peCost: 10,
        description: 'Forma Mítica: Asas de chamas frias conferem Voo Perfeito passivo (sem gastar ação de movimento).',
        effect: 'mythic_wings'
    },
    {
        id: 'mythic_visage',
        label: 'Visage Inominável',
        cost: 2,
        peCost: 10,
        description: 'Forma Mítica: Inimigos da Seq 5 ou menor sofrem Perda Passiva de Sanidade (1 ponto a cada 2 turnos) sob contato visual.',
        effect: 'mythic_visage'
    },
    {
        id: 'mythic_immortal',
        label: 'Núcleo Imortal (Coração do Abismo)',
        cost: 3,
        peCost: 10,
        description: 'Forma Mítica: 1x por arco, se receber dano fatal, anula o ataque e destrói um dos corações (regenera em 1 dia).',
        effect: 'mythic_immortal'
    }
];

export const ABYSS_SEMIDEUS_FARDOS: AnatomyFlaw[] = [
    {
        id: 'flaw_paranoia',
        label: 'Auge da Paranoia',
        pointsGranted: 1,
        description: 'Sua premonição gera avisos falsos de morte, induzindo a gastos desnecessários de defesa.'
    },
    {
        id: 'flaw_blasphemy_aura',
        label: 'Aura de Blasfêmia',
        pointsGranted: 1,
        description: 'Sua existência aciona alarmes de artefatos a 5km. Penalidade de -3 Furtividade/Disfarce contra governo/igrejas.'
    },
    {
        id: 'flaw_anchor_erosion',
        label: 'Erosão da Âncora',
        pointsGranted: 2,
        description: 'Ficar próximo de suas âncoras mortais exige que elas testem Vontade para não enlouquecer.'
    }
];

// --- Sequência 3 (Blatherer / Tagarela / Santo) ---
export const ABYSS_SANTO_IDIOMA: AnatomyOption[] = [
    {
        id: 'blath_dissonance',
        label: 'O Sussurro da Dissonância',
        cost: 1,
        peCost: 3,
        description: 'Reação: Inverte o feitiço inimigo no momento da conjuração (cura vira dano, etc.).',
        effect: 'blath_dissonance'
    },
    {
        id: 'blath_madness',
        label: 'O Cântico da Loucura',
        cost: 2,
        peCost: 4,
        description: 'Todos num raio de 30m devem testar Sanidade ou perdem ação se debatendo e sofrem 1 nível de Degradação.',
        effect: 'blath_madness'
    },
    {
        id: 'blath_degeneration',
        label: 'A Palavra da Degeneração',
        cost: 3,
        peCost: 5,
        description: 'Desliga/corrompe todos os artefatos mágicos vestidos pelo alvo por 1d4 turnos.',
        effect: 'blath_degeneration'
    }
];

export const ABYSS_SANTO_REALIDADE: AnatomyOption[] = [
    {
        id: 'blath_pollution',
        label: 'Poluição Espiritual',
        cost: 1,
        peCost: 0,
        description: 'Espaço a até 15m anula Sentido de Perigo e Adivinhações de inimigos.',
        effect: 'blath_pollution'
    },
    {
        id: 'blath_biome',
        label: 'Bioma de Carne Viva',
        cost: 2,
        peCost: 0,
        description: 'Chão vira carne viva. O Diabo se teleporta livremente entre superfícies pulsantes como Ação Livre.',
        effect: 'blath_biome'
    },
    {
        id: 'blath_anarchy',
        label: 'Anarquia de Status',
        cost: 3,
        peCost: 0,
        description: 'Sempre que o inimigo ganhar um bônus numérico, há chance (4-6 no 1d6) de transferir o bônus para você.',
        effect: 'blath_anarchy'
    }
];

export const ABYSS_SANTO_SOBREVIVENCIA: AnatomyOption[] = [
    {
        id: 'blath_parasite',
        label: 'Eco Parasita',
        cost: 2,
        peCost: 0,
        description: 'Se destruído a 0 PV, sua alma renasce rasgando a mente de um alvo sob Semente do Pecado.',
        effect: 'blath_parasite'
    },
    {
        id: 'blath_refraction',
        label: 'Refração Sanguínea Máxima',
        cost: 3,
        peCost: 0,
        description: 'Ao sofrer dano fatal, rebobina a realidade em 5s, curando e se teleportando. Custa metade da Sanidade Máxima.',
        effect: 'blath_refraction'
    }
];

export const ABYSS_SANTO_FARDOS: AnatomyFlaw[] = [
    {
        id: 'flaw_constant_leak',
        label: 'Vazamento Abissal Constante',
        pointsGranted: 1,
        description: 'Conversa normal > 10 min com não-Beyonder causa infarto, loucura ou mutações nele.'
    },
    {
        id: 'flaw_anti_law',
        label: 'Ódio ao Verbo da Lei',
        pointsGranted: 1,
        description: '-3 Dados para se esquivar de habilidades ou feitiços da Igreja do Justiceiro.'
    },
    {
        id: 'flaw_cosmos_look',
        label: 'Olhar do Cosmos (Mãe Árvore)',
        pointsGranted: 2,
        description: 'Falha crítica em feitiços concede +1 dano permanente, mas reduz permanentemente seu teto de Sanidade.'
    }
];

// --- Sequência 2 (Bloody Archduke / Arquiduque Sangrento / Anjo) ---
export const ABYSS_ANJO_SOBERANIA: AnatomyOption[] = [
    {
        id: 'arch_ocean',
        label: 'Mar de Congeled Blood',
        cost: 1,
        peCost: 6,
        description: 'Sangue coagulante na arena causa dano de veneno contínuo 2d6 a inimigos.',
        effect: 'arch_ocean'
    },
    {
        id: 'arch_ignite',
        label: 'Inflamar Desejos Sangrentos',
        cost: 2,
        peCost: 4,
        description: 'Gera ignição interna de sangue e desejos nos inimigos, causando 3d8 de dano real.',
        effect: 'arch_ignite'
    },
    {
        id: 'arch_drain',
        label: 'Dreno de Linhagem',
        cost: 3,
        peCost: 6,
        description: 'Drena a vitalidade de alvos sangrando a até 15m. Cura 2 PV por alvo afetado por rodada.',
        effect: 'arch_drain'
    }
];

export const ABYSS_ANJO_MALICIA: AnatomyOption[] = [
    {
        id: 'arch_seed',
        label: 'Semente de Malícia Hereditária',
        cost: 1,
        peCost: 0,
        description: 'Plantado ao toque. Se o alvo morrer, explode em estilhaços de sangue e infecta os adjacentes.',
        effect: 'arch_seed'
    },
    {
        id: 'arch_terror',
        label: 'Terror do Arquiduque',
        cost: 2,
        peCost: 0,
        description: 'Presença terrível faz com que inimigos percam sua primeira ação do combate em pânico.',
        effect: 'arch_terror'
    },
    {
        id: 'arch_anchoring',
        label: 'Ancoragem de Sangue',
        cost: 3,
        peCost: 0,
        description: 'Imune a banimentos ou efeitos que alterem seu plano de existência enquanto houver sangue na arena.',
        effect: 'arch_anchoring'
    }
];

export const ABYSS_ANJO_CHASSI: AnatomyOption[] = [
    {
        id: 'arch_liquefaction',
        label: 'Liquefação Absoluta',
        cost: 2,
        peCost: 15,
        description: 'Seu corpo torna-se sangue fluido permanentemente. Imune a danos cortantes, perfurantes e impacto físico.',
        effect: 'arch_liquefaction'
    },
    {
        id: 'arch_rebirth',
        label: 'Ressurreição Psíquica',
        cost: 3,
        peCost: 0,
        description: 'Seu corpo de sangue se desfaz e você renasce na mente de quem possuir sua Semente de Malícia.',
        effect: 'arch_rebirth'
    }
];

export const ABYSS_ANJO_FARDOS: AnatomyFlaw[] = [
    {
        id: 'flaw_conceptual_leak',
        label: 'Fuga Conceptiva',
        pointsGranted: 1,
        description: 'Sua forma fluida é instável. Não pode carregar ou usar itens físicos rígidos (armas, escudos) na forma de sangue.'
    },
    {
        id: 'flaw_solar_vuln',
        label: 'Vulnerabilidade Solar',
        pointsGranted: 2,
        description: 'A purificação divina do Sol é fatal para seu sangue de anjo. Dano triplicado recebido da Igreja do Sol.'
    }
];
