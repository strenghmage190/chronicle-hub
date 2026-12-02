export interface AttributeScores {
    forca: number;
    destreza: number;
    vigor: number;
    carisma: number;
    manipulacao: number;
    autocontrole: number;
    percepcao: number;
    inteligencia: number;
    raciocinio: number;
}

export type AttributeCategory = 'fisicos' | 'sociais' | 'mentais';

export interface CategoryPriority {
    category: AttributeCategory;
    points: number;
    label: string;
}

export interface SkillScores {
    [key: string]: number;
}

export interface InvestigativeSpecializations {
    [key: string]: string;
}

export type SkillPriority = 'geral' | 'social' | 'investigative' | null;

export interface SkillCategoryPriority {
    category: 'geral' | 'social' | 'investigative';
    priority: 'primary' | 'secondary' | 'tertiary' | null;
    points: number;
    label: string;
}

export interface UniversalParticle {
    id: string;
    name: string;
    word: string;
    category: 'Objeto' | 'Função' | 'Característica';
    type: 'Objeto' | 'Função' | 'Característica';
}

export interface Backgrounds {
    aliados: number;
    recursos: number;
    contatos: number;
    mentor: number;
    status: number;
}

export interface CustomBackground {
    id: string;
    name: string;
    description: string;
    points: number;
    naBonus?: number;
}

export type EquipmentShopTab =
    | 'armas_uma_mao'
    | 'armas_longas'
    | 'armaduras'
    | 'municao'
    | 'itens_especiais';

export type CompanionType = 'humano' | 'animal';
export type CompanionOrigin = 'Despertado' | 'Herdeiro' | 'Antigo';
export type CompanionMold = 'Predador Ápice' | 'Predador Astuto' | 'Sobrevivente Adaptável';
