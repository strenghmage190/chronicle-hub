import { AgentData, Character, Attributes, Habilidades, Attack, BeyonderAbility, Ritual, InventoryItem, Artifact, Money, Antecedente, Afiliacao, LearnedParticle, CustomizationSettings, InfernalAspect, ProtectionItem } from './types';

// --- CONFIGURAÇÕES GLOBAIS DO JOGO ---
export const paRequirementsBySequence: { [key: number]: number } = {
    9: 120,
    8: 150,
    7: 180,
    6: 220,
    5: 260,
    4: 300,
    3: 350,
    2: 400,
    1: 500,
};

export const initialCharacterState: Character = {
    name: '[Sem nome]', pathway: '', sequence: 9, player: '', avatarUrl: '', anotacoes: '',
    aparencia: '', personalidade: '', historico: '', objetivo: '', ancoras: '', nomeHonorifico: '',
    pathwayColor: '#9c27b0',
    dtRituais: 15, vitality: 0, maxVitality: 0, spirituality: 0, maxSpirituality: 0,
    // Sistema de Humanidade e Divindade (Pilar 3)
    humanity: 9, // Começa firmemente ancorado na humanidade
    divinity: 1, // Apenas uma sombra distante do poder
    willPoints: 0, // Pontos de Vontade gastos (recupera ao final da sessão com âncoras)
    whisperPoints: 0, // Pontos de Sussurro gastos (renova no início de cada cena)
    corruptionStage: 0, // Estágio 0: Estável
    anomaly: '', // Nenhuma anomalia no início
    compulsion: '', // Nenhuma compulsão no início
    // Campos legados (para compatibilidade)
    willpower: 0, maxWillpower: 0, sanity: 7, maxSanity: 7,
    pa: 0, maxPa: 100,
    paDisponivel: 0, paTotalGasto: 0,
    purifiedDiceThisSequence: 0,
    assimilationDice: Number.POSITIVE_INFINITY, // Padrão: infinito (loucura)
    maxAssimilationDice: Number.POSITIVE_INFINITY,
    soulDice: 0, // Branco: começa com 0, ganha por purificação
    defense: 0, absorption: 0,
    initiative: 0,
    claimedFreeAbilitiesForSequences: [],
    controlStage: 0, // LEGADO: mantido para compatibilidade
    anchors: [
        { conviction: '', symbol: '' },
        { conviction: '', symbol: '' },
        { conviction: '', symbol: '' },
    ],
    tempHpBonus: 0,
    bestialityPoints: 0,
    currentCurse: '',
    infernalAspects: [],
    furyPoints: 0,
    luckPoints: 0,
    maxLuckPoints: 0,
    // Inventário de amuletos mágicos (Forja Menor)
    amuletos: [], // Array de Amuleto
};
export const initialAttributesState: Attributes = {
    forca: 1, destreza: 1, vigor: 1, carisma: 1, manipulacao: 1, autocontrole: 1,
    percepcao: 1, inteligencia: 1, raciocinio: 1, espiritualidade: 1
};
export const initialHabilidadesState: Habilidades = {
    gerais: [
        { name: 'Acrobacia', attr: 'Destreza', points: 0 },
        { name: 'Armas Brancas', attr: 'Força/Destreza', points: 0 },
        { name: 'Armas de Fogo', attr: 'Destreza', points: 0 },
        { name: 'Atletismo', attr: 'Força/Vigor', points: 0 },
        { name: 'Briga', attr: 'Força', points: 0 },
        { name: 'Condução', attr: 'Destreza', points: 0 },
        { name: 'Furtividade', attr: 'Destreza', points: 0 },
        { name: 'Ladinagem (Mãos Leves)', attr: 'Destreza', points: 0 },
        { name: 'Montaria', attr: 'Destreza', points: 0 },
        { name: 'Prontidão', attr: 'Raciocínio', points: 0 },
        { name: 'Sobrevivência', attr: 'Raciocínio', points: 0 },
    ],
    sociais: [
        { name: 'Diplomacia', attr: 'Carisma', points: 0 },
        { name: 'Etiqueta', attr: 'Carisma', points: 0 },
        { name: 'Empatia com Animais', attr: 'Manipulação', points: 0 },
        { name: 'Enganação (Lábia)', attr: 'Manipulação', points: 0 },
        { name: 'Intimidação', attr: 'Autocontrole', points: 0 },
        { name: 'Liderança', attr: 'Carisma', points: 0 },
        { name: 'Manha (Submundo)', attr: 'Manipulação', points: 0 },
        { name: 'Performance', attr: 'Carisma', points: 0 },
        { name: 'Provocação', attr: 'Manipulação', points: 0 },
        { name: 'Sedução', attr: 'Carisma', points: 0 },
    ],
    investigativas: [
        { name: 'Acadêmicos', attr: 'Inteligência', points: 0 },
        { name: 'Arrombamento', attr: 'Destreza', points: 0 },
        { name: 'Política', attr: 'Manipulação', points: 0 },
        { name: 'Ciências', attr: 'Inteligência', points: 0 },
        { name: 'Direito', attr: 'Inteligência', points: 0 },
        { name: 'Engenharia e Maquinaria', attr: 'Inteligência', points: 0 },
        { name: 'Finanças', attr: 'Inteligência', points: 0 },
        { name: 'Investigação (Dedução)', attr: 'Percepção', points: 0 },
        { name: 'Medicina', attr: 'Inteligência', points: 0 },
        { name: 'Navegação e Astronomia', attr: 'Raciocínio', points: 0 },
        { name: 'Ofícios', attr: 'Inteligência', points: 0 },
        { name: 'Ocultismo', attr: 'Inteligência', points: 0 },
        { name: 'Psicologia', attr: 'Percepção', points: 0 },
        { name: 'Religião', attr: 'Inteligência', points: 0 },
        { name: 'Disfarce', attr: 'Manipulação', points: 0 },
    ]
};
export const initialAttacksState: Attack[] = [];
export const initialProtectionsState: ProtectionItem[] = [];
export const initialHabilidadesBeyonderState: BeyonderAbility[] = [];
export const initialRituaisState: Ritual[] = [];
export const initialInventoryState: InventoryItem[] = [];
export const initialArtifactsState: Artifact[] = [];
export const initialMoneyState: Money = { libras: 0, soli: 0, pennies: 0 };
export const initialAntecedentesState: Antecedente[] = [];
export const initialAfiliacoesState: Afiliacao[] = [];
export const initialLearnedParticlesState: LearnedParticle[] = [];
export const initialCustomizationState: CustomizationSettings = {
    useOpenDyslexicFont: false,
    avatarHealthy: '',
    avatarHurt: '',
    avatarDisturbed: '',
    avatarInsane: '',
};


export const initialAgentData: Omit<AgentData, 'id' | 'lastModified'> = {
    agent_id: '',
    character: initialCharacterState,
    attributes: initialAttributesState,
    habilidades: initialHabilidadesState,
    attacks: initialAttacksState,
    protections: initialProtectionsState,
    habilidadesBeyonder: initialHabilidadesBeyonderState,
    rituais: initialRituaisState,
    inventory: initialInventoryState,
    artifacts: initialArtifactsState,
    money: initialMoneyState,
    antecedentes: initialAntecedentesState,
    afiliacoes: initialAfiliacoesState,
    learnedParticles: initialLearnedParticlesState,
    customization: initialCustomizationState,
};
