import { ImageUpload } from "@/components/ui/ImageUpload";
import { BEYONDERS_ART_GALLERY, BEYONDERS_TAROT_DECK, getPathwaySymbolSrc, isPortraitSrc } from "@/lib/systems/beyondersAssets";
import { BeyondersCrest } from "@/components/ui/BeyondersCrest";
import React, { useState, useMemo, useEffect } from 'react';
import { initialAgentData } from '../../constants';
import { BLOODLINES } from '../../data/bloodlines-data';
import { AFFILIATIONS } from '../../data/affiliations-data';
import { SEFIRAHS, getSefirahById } from '../../data/sefirahs-data';
import { PATHWAY_DESCRIPTIONS } from '../../data/pathway-descriptions';
import PATHWAYS_DATA from '../../data/pathways';
import {
    ARMAS_UMA_MAO,
    ARMAS_HASTE,
    LAMINAS_PESADAS,
    ARMAS_ESMAGADORAS,
    ARMAS_EXOTICAS,
    ARMAS_DISPARO_UMA_MAO,
    ARMAS_DISPARO_DUAS_MAOS,
    ARMADURAS,
    ESCUDOS,
    MUNICAO,
    type Equipment,
    type Weapon,
    type Armor,
    type Ammunition
} from '../../data/equipment';
import { Step1Concept } from '../characterCreation/steps/Step1Concept';
import { Step2Attributes } from '../characterCreation/steps/Step2Attributes';
import { Step3Skills } from '../characterCreation/steps/Step3Skills';
import { Step4Pathway } from '../characterCreation/steps/Step4Pathway';
import { Step5Bloodline } from '../characterCreation/steps/Step5Bloodline';
import { Step6Affiliation } from '../characterCreation/steps/Step6Affiliation';
import { Step7Backgrounds } from '../characterCreation/steps/Step7Backgrounds';
import { Step8Equipment } from '../characterCreation/steps/Step8Equipment';
import { Step9Anchors } from '../characterCreation/steps/Step9Anchors';

interface AttributeScores {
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

type AttributeCategory = 'fisicos' | 'sociais' | 'mentais';

interface CategoryPriority {
    category: AttributeCategory;
    points: number;
    label: string;
}

interface SkillScores {
    [key: string]: number;
}

interface InvestigativeSpecializations {
    [key: string]: string;
}

type SkillPriority = 'investigative' | 'general' | null;




interface Bloodline {
    id: string;
    name: string;
    cost: number;
    description: string;
    privileges: string[];
    curses: string[];
    bonuses?: {
        status?: number;
        resources?: number;
        sanityMax?: number;
        mentalAttributes?: number;
    };
}

interface Affiliation {
    id: string;
    name: string;
    type: 'orthodox' | 'secret';
    description: string;
    duties: string[];
    restrictions: string[];
    benefits: Record<number, string[]>; // Benefits per status level 1-5
}

interface Backgrounds {
    aliados: number;
    recursos: number;
    contatos: number;
    mentor: number;
    status: number;
}

type EquipmentShopTab = 'armas_uma_mao' | 'armas_longas' | 'armaduras' | 'municao' | 'itens_especiais';



const FISICAS_SKILLS = [
    'Acrobacia', 'Armas Brancas', 'Armas de Fogo', 'Atletismo', 'Briga', 'Condução',
    'Furtividade', 'Ladinagem (Mãos Leves)', 'Montaria', 'Prontidão', 'Sobrevivência'
];

const SOCIAIS_SKILLS = [
    'Diplomacia', 'Etiqueta', 'Empatia com Animais', 'Enganação (Lábia)',
    'Intimidação', 'Liderança', 'Manha (Submundo)', 'Performance',
    'Provocação', 'Sedução'
];

const INVESTIGATIVE_SKILLS = [
    'Acadêmicos', 'Arrombamento', 'Política', 'Ciências', 'Direito',
    'Engenharia e Maquinaria', 'Finanças', 'Investigação (Dedução)', 'Medicina',
    'Navegação e Astronomia', 'Ofícios', 'Ocultismo', 'Psicologia', 'Religião', 'Disfarce'
];

const GENERAL_SKILLS = [...FISICAS_SKILLS, ...SOCIAIS_SKILLS];

const BASE_PATHWAYS = [
    'CAMINHO DO TOLO', 'CAMINHO DA PORTA', 'CAMINHO DO ERRO', 'CAMINHO DO VISIONÁRIO',
    'CAMINHO DO SOL', 'CAMINHO DO TIRANO', 'CAMINHO DA TORRE BRANCA',
    'CAMINHO DO ENFORCADO', 'CAMINHO DAS TREVAS', 'CAMINHO DA MORTE',
    'CAMINHO DO GIGANTE DO CREPÚSCULO', 'CAMINHO DO DEMÔNIO',
    'CAMINHO DO PADRE VERMELHO', 'CAMINHO DO EREMITA', 'CAMINHO DO PARAGON',
    'CAMINHO DA MÃE', 'CAMINHO DA LUA', 'CAMINHO DO ABISMO',
    'CAMINHO DO ACORRENTADO', 'CAMINHO DO JUSTICEIRO', 'CAMINHO DO IMPERADOR NEGRO',
    'CAMINHO DA RODA DA FORTUNA'
];

const SECRET_PATHWAYS = [
    'CAMINHO DO ÉON ETERNO',
    'CAMINHO DO PRIMOGÊNITO DO CAOS',
    'CAMINHO DO PATRIARCA',
    'CAMINHO DO DEVORADOR'
];

// Mapeamento para exibição amigável
const PATHWAY_DISPLAY_NAMES: Record<string, string> = {
    'CAMINHO DO TOLO': 'Tolo',
    'CAMINHO DA PORTA': 'Porta',
    'CAMINHO DO ERRO': 'Erro',
    'CAMINHO DO VISIONÁRIO': 'Visionário',
    'CAMINHO DO SOL': 'Sol',
    'CAMINHO DO TIRANO': 'Tirano',
    'CAMINHO DA TORRE BRANCA': 'Torre Branca',
    'CAMINHO DO ENFORCADO': 'Enforcado',
    'CAMINHO DAS TREVAS': 'Trevas',
    'CAMINHO DA MORTE': 'Morte',
    'CAMINHO DO GIGANTE DO CREPÚSCULO': 'Gigante do Crepúsculo',
    'CAMINHO DO DEMÔNIO': 'Demônio',
    'CAMINHO DO PADRE VERMELHO': 'Padre Vermelho',
    'CAMINHO DO EREMITA': 'Eremita',
    'CAMINHO DO PARAGON': 'Paragon',
    'CAMINHO DO DEVORADOR': 'Devorador',
    'CAMINHO DO PATRIARCA': 'Patriarca',
    'CAMINHO DA MÃE': 'Mãe',
    'CAMINHO DA LUA': 'Lua',
    'CAMINHO DO ABISMO': 'Abismo',
    'CAMINHO DO ACORRENTADO': 'Acorrentado',
    'CAMINHO DO JUSTICEIRO': 'Justiceiro',
    'CAMINHO DO IMPERADOR NEGRO': 'Imperador Negro',
    'CAMINHO DA RODA DA FORTUNA': 'Roda da Fortuna',
    'CAMINHO DO ÉON ETERNO': 'Éon Eterno',
    'CAMINHO DO PRIMOGÊNITO DO CAOS': 'Primogênito do Caos'
};

const ACTS = [
    'O Despertar', 'A Poção & o Sangue', 'Corpo & Mente', 'Fé & Influência', 'Arsenal, Âncoras & Juramento'
];
const LANDSCAPES = BEYONDERS_ART_GALLERY.filter(art => art.width > art.height * 1.7).slice(0, ACTS.length);
const EQUIPMENT_TAB_LABELS: Record<EquipmentShopTab, string> = {
    armas_uma_mao: 'Armas 1 Mão',
    armas_longas: 'Armas Longas',
    armaduras: 'Armaduras',
    municao: 'Munição',
    itens_especiais: 'Itens Especiais'
};

const RANGED_WEAPON_CATEGORIES = new Set(['Arma de Disparo (1 Mão)', 'Arma de Disparo (2 Mãos)']);

const PATHWAY_PV_BASE: Record<string, number> = {
    // Resistente (15)
    'CAMINHO DO ACORRENTADO': 15, 'CAMINHO DO GIGANTE DO CREPÚSCULO': 15,
    'CAMINHO DA MORTE': 15, 'CAMINHO DO TIRANO': 15,
    'CAMINHO DO DEVORADOR': 15,
    // Frágil (5)
    'CAMINHO DO ERRO': 5, 'CAMINHO DO EREMITA': 5, 'CAMINHO DO ENFORCADO': 5,
    'CAMINHO DO PARAGON': 5, 'CAMINHO DA PORTA': 5, 'CAMINHO DA RODA DA FORTUNA': 5,
    'CAMINHO DO TOLO': 5, 'CAMINHO DA TORRE BRANCA': 5, 'CAMINHO DO VISIONÁRIO': 5,
    // Versátil (10) = default for all others
};
const PATHWAY_PE_BASE: Record<string, number> = {
    // Canalizador (20)
    'CAMINHO DO ENFORCADO': 20, 'CAMINHO DO EREMITA': 20, 'CAMINHO DA MORTE': 20,
    'CAMINHO DA PORTA': 20, 'CAMINHO DO TOLO': 20, 'CAMINHO DA TORRE BRANCA': 20,
    'CAMINHO DO VISIONÁRIO': 20, 'CAMINHO DAS TREVAS': 20,
    'CAMINHO DO DEVORADOR': 15,
    // Focado (10)
    'CAMINHO DO ACORRENTADO': 10, 'CAMINHO DO ERRO': 10, 'CAMINHO DO GIGANTE DO CREPÚSCULO': 10,
    'CAMINHO DO JUSTICEIRO': 10, 'CAMINHO DO PADRE VERMELHO': 10,
    'CAMINHO DO PARAGON': 10, 'CAMINHO DA RODA DA FORTUNA': 10,
    // Híbrido (15) = default for all others
};
const PATHWAY_SANITY_MAX: Record<string, number> = {
    // Âncora (8)
    'CAMINHO DO JUSTICEIRO': 8, 'CAMINHO DA MÃE': 8, 'CAMINHO DO PARAGON': 8,
    'CAMINHO DO PATRIARCA': 8, 'CAMINHO DO SOL': 8, 'CAMINHO DA TORRE BRANCA': 8,
    // Desatada (6)
    'CAMINHO DO ABISMO': 6, 'CAMINHO DO DEMÔNIO': 6, 'CAMINHO DO ENFORCADO': 6,
    'CAMINHO DO ERRO': 6, 'CAMINHO DA RODA DA FORTUNA': 6, 'CAMINHO DO TOLO': 6,
    // Equilibrada (7) = default for all others
};

const BASE_ATTRIBUTES: AttributeScores = {
    forca: 1,
    destreza: 1,
    vigor: 1,
    carisma: 1,
    manipulacao: 1,
    autocontrole: 1,
    percepcao: 1,
    inteligencia: 1,
    raciocinio: 1,
    espiritualidade: 0
};

const MUNDANE_ATTRIBUTE_POINTS = {
    primary: 4,
    secondary: 3,
    tertiary: 2,
    max: 3
};

const BEYONDER_ATTRIBUTE_POINTS = {
    primary: 6,
    secondary: 4,
    tertiary: 3,
    max: 5
};

const ANIMAL_ATTRIBUTE_POINTS = {
    primary: 6,
    secondary: 4,
    tertiary: 3,
    max: 5
};

const MUNDANE_SKILL_POINTS = {
    primary: 8,
    secondary: 5,
    max: 2,
    maxOccultism: 1
};

const BEYONDER_SKILL_POINTS = {
    primary: 11,
    secondary: 7,
    max: 3,
    maxOccultism: 3
};

const isWeaponEquipment = (item: Equipment): item is Weapon => {
    return (item as Weapon).dano !== undefined;
};

const isProtectionEquipment = (item: Equipment): item is Armor => {
    return item.category === 'Armadura' || item.category === 'Escudo';
};

const isAmmunitionEquipment = (item: Equipment): item is Ammunition => {
    return item.category === 'Munição';
};

import type { WizardProps } from '../../wizard';


export const CharacterCreationWizard = ({ permissions, playerName, defaultAvatar, onCreate, onCancel }: WizardProps) => {
    const [act, setAct] = useState(1);
    const content = React.useRef<HTMLElement>(null);
    useEffect(() => { content.current?.focus({ preventScroll: true }); }, [act]);

    // Compute available pathways based on permissions
    const PATHWAYS = useMemo(() => {
        return [...BASE_PATHWAYS];
    }, [permissions]);

    const AVAILABLE_SEFIRAHS = useMemo(() => {
        if (!permissions.can_use_sefirah) return [];

        const allowedIds = new Set((permissions.allowed_sefirah_ids || []).map(id => String(id).trim().toLowerCase()));
        // Fallback: when whitelist is empty (or unavailable), rely on global permission.
        if (allowedIds.size === 0) return [...SEFIRAHS];

        return SEFIRAHS.filter(s => {
            if (!s.restrictedByWhitelist) return true;
            return allowedIds.has(String(s.id).trim().toLowerCase());
        });
    }, [permissions]);

    // Step 1: Concept and Identity
    const [characterName, setCharacterName] = useState('');
    const [portrait, setPortrait] = useState(defaultAvatar);
    const [clubCard, setClubCard] = useState('');
    const [characterConcept, setCharacterConcept] = useState('');
    // Companion option: Humano ou Animal
    const [companionType, setCompanionType] = useState<'humano' | 'animal'>('humano');
    const [humanStartMode, setHumanStartMode] = useState<'mundano' | 'beyonder'>('mundano');
    const [companionOrigin, setCompanionOrigin] = useState<'Despertado' | 'Herdeiro' | 'Antigo'>('Despertado');
    const [companionMold, setCompanionMold] = useState<'Predador Ápice' | 'Predador Astuto' | 'Sobrevivente Adaptável'>('Predador Ápice');
    const [companionPathway, setCompanionPathway] = useState<string>('');
    const [selectedInnateAbility, setSelectedInnateAbility] = useState<string>('');

    // Step 2: Attribute Prioritization and Distribution
    const [attributePriorities, setAttributePriorities] = useState<CategoryPriority[]>([
        { category: 'fisicos', points: 0, label: 'Físicos' },
        { category: 'sociais', points: 0, label: 'Sociais' },
        { category: 'mentais', points: 0, label: 'Mentais' }
    ]);
    const [attributes, setAttributes] = useState<AttributeScores>(BASE_ATTRIBUTES);

    // Step 3: Skill Priority and Distribution
    const [skillPriorities, setSkillPriorities] = useState<{ category: 'geral' | 'social' | 'investigative', priority: 'primary' | 'secondary' | 'tertiary' | null, points: number, label: string }[]>([
        { category: 'geral', priority: null, points: 0, label: 'Físicas' },
        { category: 'social', priority: null, points: 0, label: 'Sociais' },
        { category: 'investigative', priority: null, points: 0, label: 'Investigativas' }
    ]);
    const [skills, setSkills] = useState<SkillScores>({});
    const [investigativeSpecializations, setInvestigativeSpecializations] = useState<InvestigativeSpecializations>({});

    const skillPriority = useMemo(() => {
        const primaryCat = skillPriorities.find(p => p.priority === 'primary')?.category;
        if (primaryCat === 'geral' || primaryCat === 'social') return 'general';
        if (primaryCat === 'investigative') return 'investigative';
        return null;
    }, [skillPriorities]);

    // Step 4: Pathway and Particles
    const [selectedPathway, setSelectedPathway] = useState<string>('');
    // Secondary/extra pathways (multiclass)
    const [selectedSecondaryPathways, setSelectedSecondaryPathways] = useState<string[]>([]);
    const [selectedHumanInnateAbility, setSelectedHumanInnateAbility] = useState<string>('');

    // Step 5: Bloodline
    const [selectedBloodline, setSelectedBloodline] = useState<string>('none');
    const [selectedSefirahId, setSelectedSefirahId] = useState<string>('');

    // Step 7: Affiliation
    const [selectedAffiliation, setSelectedAffiliation] = useState<string>('none');
    const [affiliationStatus, setAffiliationStatus] = useState<number>(0);

    // Step 8: Backgrounds (Antecedentes)
    const [backgrounds, setBackgrounds] = useState<Backgrounds>({
        aliados: 0,
        recursos: 0,
        contatos: 0,
        mentor: 0,
        status: 0
    });

    // Custom backgrounds
    interface CustomBackground {
        id: string;
        name: string;
        description: string;
        points: number;
        naBonus?: number;
    }
    const [customBackgrounds, setCustomBackgrounds] = useState<CustomBackground[]>([]);
    const [isCreatingCustomBg, setIsCreatingCustomBg] = useState(false);
    const [newBgName, setNewBgName] = useState('');
    const [newBgDesc, setNewBgDesc] = useState('');
    const [newBgPoints, setNewBgPoints] = useState(1);
    const [newBgNaBonus, setNewBgNaBonus] = useState(0);

    // Step 8: Equipamentos
    const [inventory, setInventory] = useState<Equipment[]>([]);
    const [equipmentTab, setEquipmentTab] = useState<EquipmentShopTab>('armas_uma_mao');

    // Step 9: Âncoras
    const [anchors, setAnchors] = useState<{
        conviction: string;
        symbol: string;
        type: 'amor' | 'medo' | 'obsessao' | 'corrupcao' | 'misterio';
    }[]>([{ conviction: '', symbol: '', type: 'amor' }]);
    const [anchorDogmas, setAnchorDogmas] = useState<[string, string, string]>(['', '', '']);

    const isHuman = companionType === 'humano';
    const isHumanMundaneStart = isHuman && humanStartMode === 'mundano';
    const isHumanBeyonderStart = isHuman && humanStartMode === 'beyonder';

    const attributeConfig = companionType === 'animal'
        ? ANIMAL_ATTRIBUTE_POINTS
        : (isHumanMundaneStart ? MUNDANE_ATTRIBUTE_POINTS : BEYONDER_ATTRIBUTE_POINTS);

    const skillConfig = companionType === 'animal'
        ? BEYONDER_SKILL_POINTS
        : (isHumanMundaneStart ? MUNDANE_SKILL_POINTS : BEYONDER_SKILL_POINTS);

    useEffect(() => {
        if (companionType === 'animal') {
            setSelectedHumanInnateAbility('');
            return;
        }

        if (!selectedPathway) {
            setSelectedHumanInnateAbility('');
            return;
        }

        const powers = (PATHWAYS_DATA as any)[selectedPathway]?.poderesInatos || [];
        const seq9Innates = powers.filter((power: any) => String(power.seq).trim() === '9');
        const autoInnate = seq9Innates[0]?.nome || '';
        setSelectedHumanInnateAbility(autoInnate);
    }, [companionType, selectedPathway]);

    useEffect(() => {
        if (!permissions.can_use_sefirah) {
            setSelectedSefirahId('');
            return;
        }

        if (AVAILABLE_SEFIRAHS.length === 1 && !selectedSefirahId) {
            setSelectedSefirahId(AVAILABLE_SEFIRAHS[0].id);
            return;
        }

        if (selectedSefirahId && !AVAILABLE_SEFIRAHS.some(s => s.id === selectedSefirahId)) {
            setSelectedSefirahId('');
        }
    }, [permissions.can_use_sefirah, AVAILABLE_SEFIRAHS, selectedSefirahId]);

    // Category-based attribute point calculation
    const ATTRIBUTE_CATEGORIES: Record<AttributeCategory, (keyof AttributeScores)[]> = {
        fisicos: ['forca', 'destreza', 'vigor'],
        sociais: ['carisma', 'manipulacao', 'autocontrole'],
        mentais: ['percepcao', 'inteligencia', 'raciocinio']
    };

    const getCategoryPoints = (category: AttributeCategory): { used: number; available: number } => {
        const categoryAttrs = ATTRIBUTE_CATEGORIES[category];
        const used = categoryAttrs.reduce((sum, attr) => sum + (attributes[attr] - 1), 0);
        const priority = attributePriorities.find(p => p.category === category);
        return { used, available: priority?.points || 0 };
    };

    // Skill points calculation
    const fisicasSkillsUsed = useMemo(() => {
        return FISICAS_SKILLS.reduce((sum, skill) => sum + (skills[skill] || 0), 0);
    }, [skills]);

    const sociaisSkillsUsed = useMemo(() => {
        return SOCIAIS_SKILLS.reduce((sum, skill) => sum + (skills[skill] || 0), 0);
    }, [skills]);

    const investigativeSkillsUsed = useMemo(() => {
        return INVESTIGATIVE_SKILLS.reduce((sum, skill) => sum + (skills[skill] || 0), 0);
    }, [skills]);

    const fisicasPointsAvailable = useMemo(() => {
        const priority = skillPriorities.find(p => p.category === 'geral');
        return (priority?.points || 0) - fisicasSkillsUsed;
    }, [skillPriorities, fisicasSkillsUsed]);

    const sociaisPointsAvailable = useMemo(() => {
        const priority = skillPriorities.find(p => p.category === 'social');
        return (priority?.points || 0) - sociaisSkillsUsed;
    }, [skillPriorities, sociaisSkillsUsed]);

    const investigativePointsAvailable = useMemo(() => {
        const priority = skillPriorities.find(p => p.category === 'investigative');
        return (priority?.points || 0) - investigativeSkillsUsed;
    }, [skillPriorities, investigativeSkillsUsed]);

    const animalGeneralSkillsUsed = useMemo(() => {
        return [...FISICAS_SKILLS, ...SOCIAIS_SKILLS].reduce((sum, skill) => sum + (skills[skill] || 0), 0);
    }, [skills]);

    const generalSkillsUsed = fisicasSkillsUsed + sociaisSkillsUsed;
    const generalPointsAvailable = fisicasPointsAvailable + sociaisPointsAvailable;
    const generalSkillTotal = (skillPriorities.find(p => p.category === 'geral')?.points || 0) + (skillPriorities.find(p => p.category === 'social')?.points || 0);
    const investigativeSkillTotal = skillPriorities.find(p => p.category === 'investigative')?.points || 0;



    const humanInnateAbilities = useMemo(() => {
        if (!selectedPathway) return [] as any[];
        const powers = (PATHWAYS_DATA as any)[selectedPathway]?.poderesInatos || [];
        return powers.filter((power: any) => String(power.seq).trim() === '9');
    }, [selectedPathway]);

    const nivelAcesso = useMemo(() => {
        const customNaBonus = customBackgrounds.reduce((sum, bg) => sum + (bg.naBonus || 0), 0);
        return backgrounds.status + backgrounds.recursos + customNaBonus;
    }, [backgrounds.status, backgrounds.recursos, customBackgrounds]);

    const capacidadeCarga = useMemo(() => {
        return 5 + (attributes.forca * 2);
    }, [attributes.forca]);

    const espacosUsados = useMemo(() => {
        return inventory.reduce((total, item) => total + item.espacos, 0);
    }, [inventory]);

    const equipmentByTab = useMemo<Record<EquipmentShopTab, Equipment[]>>(() => ({
        armas_uma_mao: [...ARMAS_UMA_MAO, ...ARMAS_DISPARO_UMA_MAO],
        armas_longas: [...ARMAS_HASTE, ...LAMINAS_PESADAS, ...ARMAS_ESMAGADORAS, ...ARMAS_DISPARO_DUAS_MAOS],
        armaduras: [...ARMADURAS, ...ESCUDOS],
        municao: [...MUNICAO],
        itens_especiais: [...ARMAS_EXOTICAS]
    }), []);

    const availableEquipment = useMemo(() => {
        return (equipmentByTab[equipmentTab] || []).filter(item => item.na <= nivelAcesso);
    }, [equipmentByTab, equipmentTab, nivelAcesso]);

    const selectedEquipmentIds = useMemo(() => {
        return new Set(inventory.map(item => item.id));
    }, [inventory]);

    const toggleEquipment = (item: Equipment) => {
        setInventory(prev => {
            const alreadySelected = prev.some(current => current.id === item.id);
            if (alreadySelected) {
                return prev.filter(current => current.id !== item.id);
            }
            return [...prev, item];
        });
    };

    // Priority setting for attributes
    const setPriority = (category: AttributeCategory, level: 'primary' | 'secondary' | 'tertiary') => {
        const pointsMap = {
            primary: attributeConfig.primary,
            secondary: attributeConfig.secondary,
            tertiary: attributeConfig.tertiary
        };
        const targetPoints = pointsMap[level];

        setAttributePriorities(prev => {
            // Check if another category already has this priority
            const existingWithSamePriority = prev.find(p => p.points === targetPoints && p.category !== category);

            let newPriorities = prev.map(p => {
                if (p.category === category) {
                    return { ...p, points: targetPoints };
                }
                return p;
            });

            // Swap the budgets when another category already has this priority.
            if (existingWithSamePriority) {
                newPriorities = newPriorities.map(p => {
                    if (p.category === existingWithSamePriority.category) {
                        return { ...p, points: prev.find(item => item.category === category)?.points ?? 0 };
                    }
                    return p;
                });
            }

            return newPriorities;
        });
    };

    // Attribute adjustment
    const adjustAttribute = (attr: keyof AttributeScores, delta: number) => {
        setAttributes(prev => {
            const newValue = prev[attr] + delta;
            const maxAttributeValue = attributeConfig.max;

            // Validate new value
            if (newValue < 1 || newValue > maxAttributeValue) return prev;

            if (attr === 'espiritualidade') return prev;

            // Find which category this attribute belongs to
            const category = (Object.keys(ATTRIBUTE_CATEGORIES) as AttributeCategory[]).find(cat =>
                ATTRIBUTE_CATEGORIES[cat].includes(attr)
            );

            if (!category) return prev;

            const { used, available } = getCategoryPoints(category);

            // Check if we have points available for increase
            if (delta > 0 && used + delta > available) return prev;

            return { ...prev, [attr]: newValue };
        });
    };
    const setSkillPriority = (category: 'geral' | 'social' | 'investigative', priority: 'primary' | 'secondary' | 'tertiary') => {
        const pointsMap = {
            primary: 13,
            secondary: 9,
            tertiary: 5
        };
        const targetPoints = pointsMap[priority];

        setSkillPriorities(prev => {
            const existingWithSamePriority = prev.find(p => p.priority === priority && p.category !== category);

            let nextPriorities = prev.map(p => {
                if (p.category === category) {
                    return { ...p, priority, points: targetPoints };
                }
                return p;
            });

            if (existingWithSamePriority) {
                const currentCatPriority = prev.find(x => x.category === category)?.priority || null;
                const currentCatPoints = prev.find(x => x.category === category)?.points || 0;

                nextPriorities = nextPriorities.map(p => {
                    if (p.category === existingWithSamePriority.category) {
                        return { ...p, priority: currentCatPriority, points: currentCatPoints };
                    }
                    return p;
                });
            }

            return nextPriorities;
        });
    };

    // Skill adjustment
    const adjustSkill = (skill: string, delta: number) => {
        setSkills(prev => {
            const currentValue = prev[skill] || 0;
            const newValue = currentValue + delta;
            const skillCap = skillConfig.max;

            // Validate new value
            if (newValue < 0 || newValue > skillCap) return prev;

            if (skill === 'Ocultismo' && newValue > skillConfig.maxOccultism) {
                return prev;
            }

            if (delta > 0) {
                const isFisica = FISICAS_SKILLS.includes(skill);
                const isSocial = SOCIAIS_SKILLS.includes(skill);
                const isInvestigativa = INVESTIGATIVE_SKILLS.includes(skill);

                if (companionType === 'animal') {
                    const remaining = isInvestigativa ? 3 - investigativeSkillsUsed : 5 - animalGeneralSkillsUsed;
                    if (delta > remaining) return prev;
                } else if (isFisica && delta > fisicasPointsAvailable) return prev;
                if (companionType !== 'animal' && isSocial && delta > sociaisPointsAvailable) return prev;
                if (companionType !== 'animal' && isInvestigativa && delta > investigativePointsAvailable) return prev;
            }

            return { ...prev, [skill]: newValue };
        });
    };

    const normalizeSkillName = (value: string) =>
        value
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();

    const getSkillValue = (skillName: string) => {
        const wanted = normalizeSkillName(skillName);
        const key = Object.keys(skills).find(k => normalizeSkillName(k) === wanted);
        return key ? (skills[key] || 0) : 0;
    };

    const hasOficios = getSkillValue('Ofícios') > 0;
    const oficiosSpecializationValue =
        investigativeSpecializations['Ofícios'] ||
        investigativeSpecializations['Oficios'] ||
        '';
    const hasRequiredOficiosSpecialization = !hasOficios || oficiosSpecializationValue.trim() !== '';



    // Validation for each step
    const canProceedStep1 = characterName.trim() !== '' && characterConcept.trim() !== '';

    const canProceedStep2 = useMemo(() => {
        const allAssigned = attributePriorities.every(p => [attributeConfig.primary, attributeConfig.secondary, attributeConfig.tertiary].includes(p.points));
        const uniqueAssignments = new Set(attributePriorities.map(p => p.points)).size === 3;
        const allPointsUsed = (Object.keys(ATTRIBUTE_CATEGORIES) as AttributeCategory[]).every(cat => {
            const { used, available } = getCategoryPoints(cat);
            return used === available;
        });
        const validRatings = Object.values(ATTRIBUTE_CATEGORIES).flat().every(attr =>
            attributes[attr] <= attributeConfig.max && (companionType !== 'animal' || attr !== 'inteligencia' || attributes[attr] === 1));
        return allAssigned && uniqueAssignments && allPointsUsed && validRatings;
    }, [attributePriorities, attributes, companionType, humanStartMode]);

    const validSkills = Object.entries(skills).every(([name, value]) => value <= (name === 'Ocultismo' ? skillConfig.maxOccultism : skillConfig.max));
    const canProceedStep3 = validSkills && (companionType === 'animal'
        ? (5 - animalGeneralSkillsUsed === 0) && (3 - investigativeSkillsUsed === 0) && hasRequiredOficiosSpecialization
        : (
            skillPriority !== null &&
            investigativePointsAvailable === 0 &&
            fisicasPointsAvailable === 0 &&
            sociaisPointsAvailable === 0 &&
            hasRequiredOficiosSpecialization
        ));
    const canProceedStep4 = companionType === 'animal'
        ? (companionPathway !== '' && selectedInnateAbility !== '')
        : (isHumanMundaneStart
            ? true
            : (selectedPathway !== '' && (humanInnateAbilities.length === 0 || selectedHumanInnateAbility !== '')));
    const canProceedStep6 = isHumanMundaneStart ? affiliationStatus <= 1 : true; // Mundano limita afiliação a 1

    // Calculate available background points
    const getAvailableBackgroundPoints = useMemo(() => {
        let basePoints = 5;
        const bloodline = BLOODLINES.find(b => b.id === selectedBloodline);

        // Calculate custom backgrounds points
        const customBgPoints = customBackgrounds.reduce((sum, bg) => sum + bg.points, 0);

        let freeStatus = 0;
        let freeResources = 0;

        // Augustus gives 3 free Status and 3 free Resources
        if (selectedBloodline === 'augustus') {
            freeStatus = 3;
            freeResources = 3;
        }

        // Affiliation gives 1 free status point (stacks with Augustus if applicable)
        if (selectedAffiliation !== 'none') {
            freeStatus = Math.max(freeStatus, 1); // At least 1 free, or keep Augustus' 3
        }

        // Only count points ABOVE the free ones
        const usedStatus = Math.max(0, backgrounds.status - freeStatus);
        const usedResources = Math.max(0, backgrounds.recursos - freeResources);

        const used = backgrounds.aliados + usedResources + backgrounds.contatos + backgrounds.mentor + usedStatus + customBgPoints;

        return {
            total: basePoints,
            used,
            freeStatus,
            freeResources
        };
    }, [selectedBloodline, selectedAffiliation, backgrounds, customBackgrounds]);

    const canProceedStep7 = getAvailableBackgroundPoints.used === getAvailableBackgroundPoints.total;
    const canProceedStep9 = anchors[0]?.conviction?.trim() !== '' && anchors[0]?.symbol?.trim() !== '';

    // Adjust background values
    const adjustBackground = (bg: keyof Backgrounds, delta: number) => {
        setBackgrounds(prev => {
            const currentValue = prev[bg];
            const newValue = currentValue + delta;

            if (newValue < 0 || newValue > 5) return prev;

            const { used, total, freeStatus, freeResources } = getAvailableBackgroundPoints;

            // Check if this background has free points
            let minValue = 0;
            let isFree = false;

            if (bg === 'status' && freeStatus > 0) {
                minValue = 0; // Can go to 0, but first points are free
                isFree = currentValue < freeStatus; // Currently using free points
            } else if (bg === 'recursos' && freeResources > 0) {
                minValue = 0; // Can go to 0, but first points are free
                isFree = currentValue < freeResources; // Currently using free points
            }

            // Calculate if this change would consume paid points
            if (delta > 0) {
                // Increasing: check if we need to spend points
                const currentPaidPoints = Math.max(0, currentValue - (bg === 'status' ? freeStatus : bg === 'recursos' ? freeResources : 0));
                const newPaidPoints = Math.max(0, newValue - (bg === 'status' ? freeStatus : bg === 'recursos' ? freeResources : 0));
                const paidPointsNeeded = newPaidPoints - currentPaidPoints;

                if (paidPointsNeeded > 0 && used + paidPointsNeeded > total) {
                    return prev; // Not enough points
                }
            }
            // Decreasing is always allowed (frees up points or reduces free allocation)

            return { ...prev, [bg]: newValue };
        });
    };

    const handleCreateCustomBackground = () => {
        if (!newBgName.trim() || newBgPoints < 1) return;

        const { used, total } = getAvailableBackgroundPoints;
        if (used + newBgPoints > total) return;

        const newBg: CustomBackground = {
            id: `custom-${Date.now()}`,
            name: newBgName.trim(),
            description: newBgDesc.trim(),
            points: newBgPoints,
            naBonus: Math.max(0, newBgNaBonus)
        };

        setCustomBackgrounds(prev => [...prev, newBg]);
        setNewBgName('');
        setNewBgDesc('');
        setNewBgPoints(1);
        setNewBgNaBonus(0);
        setIsCreatingCustomBg(false);
    };

    const handleRemoveCustomBackground = (id: string) => {
        setCustomBackgrounds(prev => prev.filter(bg => bg.id !== id));
    };

    const adjustCustomBackground = (id: string, delta: number) => {
        setCustomBackgrounds(prev => prev.map(bg => {
            if (bg.id !== id) return bg;

            const newPoints = bg.points + delta;
            if (newPoints < 1 || newPoints > 5) return bg;

            const { used, total } = getAvailableBackgroundPoints;
            const pointsAfterChange = used - bg.points + newPoints;
            if (pointsAfterChange > total) return bg;

            return { ...bg, points: newPoints };
        }));
    };

    const [isCreating, setIsCreating] = useState(false);
    const [saveError, setSaveError] = useState("");

    const bloodline = companionType === 'animal' ? null : BLOODLINES.find(b => b.id === selectedBloodline);
    let finalAttributes = { ...attributes };
    if (bloodline?.mechanics) {
        // Apply attribute bonuses from mechanics
        if (bloodline.mechanics.attributeBonus) {
            bloodline.mechanics.attributeBonus.forEach(bonus => {
                const attr = bonus.attribute as keyof AttributeScores;
                if (finalAttributes[attr]) {
                    finalAttributes = {
                        ...finalAttributes,
                        [attr]: Math.max(1, Math.min(5, finalAttributes[attr] + bonus.bonus))
                    };
                }
            });
        }

        // Apply penalty difficulty for mental attributes (Einhorn)
        const mentalPenalty = bloodline.mechanics.penaltyDifficulty?.find(
            p => p.situation === 'atributos_mentais'
        );
        if (mentalPenalty && bloodline.id === 'einhorn') {
            finalAttributes = {
                ...finalAttributes,
                percepcao: Math.max(1, finalAttributes.percepcao + mentalPenalty.penalty),
                inteligencia: Math.max(1, finalAttributes.inteligencia + mentalPenalty.penalty),
                raciocinio: Math.max(1, finalAttributes.raciocinio + mentalPenalty.penalty)
            };
        }
    }

    // Apply Predador Astuto weakness: -1 Vigor for HP calculation
    const vigorForHP = (companionType === 'animal' && companionMold === 'Predador Astuto')
        ? Math.max(1, finalAttributes.vigor - 1)
        : finalAttributes.vigor;

    let HP: number;
    let PE: number;
    let computedSanityMax: number;

    if (companionType === 'animal') {
        HP = 10 + vigorForHP * 2;
        PE = attributes.inteligencia + attributes.carisma + (companionOrigin === 'Herdeiro' ? 5 : 0);
        computedSanityMax = 7;
    } else {
        if (isHumanMundaneStart) {
            HP = 5 + vigorForHP;
            PE = 0;
            computedSanityMax = 10;
            finalAttributes.espiritualidade = 0;
        } else {
            const pvBase = PATHWAY_PV_BASE[selectedPathway] ?? 10;
            HP = pvBase + vigorForHP * 3;
            const peBase = PATHWAY_PE_BASE[selectedPathway] ?? 15;
            PE = peBase + 5;
            computedSanityMax = PATHWAY_SANITY_MAX[selectedPathway] ?? 7;
            finalAttributes.espiritualidade = 1;
        }
    }

    const createCharacter = async () => {
        setIsCreating(true);

        try {
            setSaveError("");
            // Build companion payload first if creating an animal companion
            const companionPayload = (companionType === 'animal' && companionPathway)
                ? (() => {
                    // Use attributes from wizard (already include mold bonuses from step 2)
                    const companionAttrs = { ...attributes };

                    // Use selected skills for animal companions (5 general + 3 investigative)
                    const autoSkills: Record<string, number> = { ...skills };

                    // Grant selected innate ability from step 4
                    const pathData = PATHWAYS_DATA[companionPathway];
                    const innateAbilities = pathData?.poderesInatos || [];
                    const companionAbilities = selectedInnateAbility ? [{
                        id: Date.now(),
                        name: selectedInnateAbility,
                        description: innateAbilities.find(ab => ab.nome === selectedInnateAbility)?.desc || '',
                        acquisitionMethod: 'free',
                        seqName: '9'
                    }] : [];

                    // No particles are assigned at creation time in the new flow
                    const learned: any[] = [];

                    // Apply origin effect
                    let basePE = companionAttrs.inteligencia + companionAttrs.carisma;
                    if (companionOrigin === 'Herdeiro') {
                        basePE += 5; // +5 PE for Herdeiro origin
                    }

                    return {
                        type: 'animal',
                        origin: companionOrigin,
                        biologicalMold: companionMold,
                        pathway: companionPathway,
                        attributes: companionAttrs,
                        skills: autoSkills,
                        habilidadesBeyonder: companionAbilities,
                        learnedParticles: learned,
                        basePE: basePE,
                        // Special companion mechanics
                        mechanics: {
                            naturalAttack: '1d6 + Força (Letal)',
                            naturalArmor: Math.ceil(companionAttrs.vigor / 2),
                            sixthSense: true, // Re-roll 1s and 2s on Perception
                            socialPenalty: -2, // -2 dice on social tests (except Intimidation)
                            intimidationBonus: 1, // +1 dice on Intimidation vs lower INT
                            cannotUseTools: true,
                            stealthAdvantage: true, // Perfect Disguise - advantage on Stealth
                            // Mold-specific innate aptitudes
                            moldAptitude: companionMold === 'Predador Ápice'
                                ? { type: 'briga', bonus: 'Dificuldade de cura +1 para ferimentos causados', description: 'Ataques de Briga são particularmente selvagens' }
                                : companionMold === 'Predador Astuto'
                                ? { type: 'furtividade', bonus: 'Primeiro sucesso conta como dois', description: 'Movimento sobrenaturalmente silencioso' }
                                : { type: 'pressentir', bonus: '1x/sessão pressentir perigo', description: 'Percepção de perigo quase infalível' },
                            // Mold-specific weaknesses
                            moldWeakness: companionMold === 'Predador Ápice'
                                ? { type: 'prontidao', penalty: -1, description: 'Visão de Túnel: -1 dado em Prontidão para perceber emboscadas/flancos' }
                                : companionMold === 'Predador Astuto'
                                ? { type: 'vigor', penalty: -1, description: 'Constituição Frágil: -1 Vigor ao calcular PV' }
                                : { type: 'combat', penalty: -1, description: 'Aversão ao Confronto: -1 dado em ataques no 1º turno quando em desvantagem numérica' },
                            // Origin-specific bonuses
                            originBonus: companionOrigin === 'Despertado'
                                ? { type: 'vinculo', bonus: -1, description: 'Dificuldade de Vínculo Sensorial reduzida em 1' }
                                : companionOrigin === 'Antigo'
                                ? { type: 'conhecimento', bonus: '1x/história', description: 'Fazer pergunta sobre lenda antiga/local místico/ritual esquecido' }
                                : undefined
                        },
                        // Caminho Primal - Evolution milestones (unlocked at specific Sequences)
                        primalPath: {
                            seq7: { name: 'Predador Aprimorado', unlocked: false, description: 'Rastrear ressonância emocional + dano natural +1 passo' },
                            seq5: { name: 'Fera Interior se Manifesta', unlocked: false, description: 'Metamorfose Parcial (2 PE, ação bônus, adaptação bestial por cena)' },
                            seq4: { name: 'Despertar da Forma Verdadeira', unlocked: false, description: 'Forma Híbrida (10 PE, 1x/dia, forma humanoide por 1 hora)' },
                            seq2: { name: 'Besta Conceitual', unlocked: false, description: 'Passagem Instintiva (1x/história, teleporte para ambiente selvagem familiar)' }
                        }
                    };
                })()
                : undefined;

            // Start with base skills and attributes
            let finalSkills = { ...skills };


            // For animal companions, use auto-assigned skills instead
            if (companionType === 'animal' && companionPayload) {
                finalSkills = { ...companionPayload.skills };
            }

            // Apply bloodline bonuses/penalties (skip for animals)

            const selectedSefirah = companionType === 'animal' ? null : getSefirahById(selectedSefirahId);

            // Apply starting skills from bloodline
            if (bloodline?.mechanics?.startingSkills) {
                bloodline.mechanics.startingSkills.forEach(skillData => {
                    const skillKey = skillData.skill.toLowerCase();
                    finalSkills[skillKey] = (finalSkills[skillKey] || 0) + skillData.dots;
                });
            }
            let finalSanityMax = finalAttributes.carisma * 5;

            // Get affiliation data (skip for animals)
            const affiliation = companionType === 'animal' ? null : AFFILIATIONS.find(a => a.id === selectedAffiliation);

            // Create learned particles array (use companion particles for animals)
            const pathwayForParticles = companionType === 'animal'
                ? companionPathway
                : (isHumanMundaneStart ? '' : selectedPathway);

            const learnedParticles = companionType === 'animal' && companionPayload
                ? companionPayload.learnedParticles
                : [];

            // Build habilidades in the correct format {gerais: [], sociais: [], investigativas: [], ocultismo: {}}
            const habilidadesGerais = FISICAS_SKILLS.map(skillName => {
                // Map skill names to attributes
                const attrMap: Record<string, string> = {
                    'Acrobacia': 'DES',
                    'Armas Brancas': 'FOR',
                    'Armas de Fogo': 'DES',
                    'Atletismo': 'VIG',
                    'Briga': 'FOR',
                    'Condução': 'DES',
                    'Furtividade': 'DES',
                    'Ladinagem (Mãos Leves)': 'DES',
                    'Montaria': 'DES',
                    'Prontidão': 'RAC',
                    'Sobrevivência': 'RAC'
                };

                // Busca case-insensitive nos finalSkills
                const skillKey = Object.keys(finalSkills).find(k => k.toLowerCase() === skillName.toLowerCase());
                const skillPoints = skillKey ? finalSkills[skillKey] : (finalSkills[skillName] || 0);

                return {
                    name: skillName,
                    attr: attrMap[skillName] || 'DES',
                    points: skillPoints
                };
            });

            const habilidadesSociais = SOCIAIS_SKILLS.map(skillName => {
                // Map skill names to attributes
                const attrMap: Record<string, string> = {
                    'Diplomacia': 'CAR',
                    'Etiqueta': 'CAR',
                    'Empatia com Animais': 'MAN',
                    'Enganação (Lábia)': 'MAN',
                    'Intimidação': 'AUT',
                    'Liderança': 'CAR',
                    'Manha (Submundo)': 'MAN',
                    'Performance': 'CAR',
                    'Provocação': 'MAN',
                    'Sedução': 'CAR'
                };

                // Busca case-insensitive nos finalSkills
                const skillKey = Object.keys(finalSkills).find(k => k.toLowerCase() === skillName.toLowerCase());
                const skillPoints = skillKey ? finalSkills[skillKey] : (finalSkills[skillName] || 0);

                return {
                    name: skillName,
                    attr: attrMap[skillName] || 'CAR',
                    points: skillPoints
                };
            });

            // Ocultismo is a hybrid skill — stored separately so the new sheet
            // can display it in its own dedicated section.
            const ocultismoKey = Object.keys(finalSkills).find(k => k.toLowerCase() === 'ocultismo');
            const ocultismoPoints = ocultismoKey ? finalSkills[ocultismoKey] : (finalSkills['Ocultismo'] || 0);

            const habilidadesInvestigativas = INVESTIGATIVE_SKILLS
                .filter(skillName => skillName.toLowerCase() !== 'ocultismo')
                .map(skillName => {
                const attrMap: Record<string, string> = {
                    'Acadêmicos': 'INT',
                    'Arrombamento': 'DES',
                    'Política': 'MAN',
                    'Ciências': 'INT',
                    'Direito': 'INT',
                    'Engenharia e Maquinaria': 'INT',
                    'Finanças': 'INT',
                    'Investigação (Dedução)': 'PER',
                    'Medicina': 'INT',
                    'Navegação e Astronomia': 'RAC',
                    'Ofícios': 'INT',
                    'Psicologia': 'PER',
                    'Religião': 'INT',
                    'Disfarce': 'MAN'
                };

                // Busca case-insensitive nos finalSkills
                const skillKey = Object.keys(finalSkills).find(k => k.toLowerCase() === skillName.toLowerCase());
                const skillPoints = skillKey ? finalSkills[skillKey] : (finalSkills[skillName] || 0);

                return {
                    name: skillName,
                    attr: attrMap[skillName] || 'INT',
                    points: skillPoints,
                    maxPts: skillPoints, // reserva inicial = pontos alocados na criação
                    ...(skillName === 'Ofícios' ? { especializacao: oficiosSpecializationValue } : {})
                };
            });

            const habilidades = {
                gerais: habilidadesGerais,
                sociais: habilidadesSociais,
                investigativas: habilidadesInvestigativas,
                ocultismo: {
                    pts: ocultismoPoints,
                    maxPts: ocultismoPoints,
                    attr: 'INT',
                    especializacao: null
                }
            };

            // Build automatic extra backgrounds from bloodline and affiliation
            const extraBackgrounds: any[] = [];

            // Add enemies from bloodline
            if (bloodline?.enemies && bloodline.enemies.length > 0) {
                bloodline.enemies.forEach(enemy => {
                    extraBackgrounds.push({
                        name: `Inimigos (${enemy.name})`,
                        description: `Você é alvo de ${enemy.name}`,
                        type: 'negative',
                        level: enemy.level,
                        source: 'bloodline'
                    });
                });
            }

            // Add free backgrounds from bloodline mechanics
            if (bloodline?.mechanics?.freeBackgrounds) {
                const fb = bloodline.mechanics.freeBackgrounds;
                if (fb.status && fb.status > 0) {
                    extraBackgrounds.push({
                        name: 'Status (Linhagem)',
                        description: `${fb.status} pontos gratuitos em Status por herança`,
                        type: 'bonus',
                        level: fb.status,
                        source: 'bloodline'
                    });
                }
                if (fb.recursos && fb.recursos > 0) {
                    extraBackgrounds.push({
                        name: 'Recursos (Linhagem)',
                        description: `${fb.recursos} pontos gratuitos em Recursos por herança`,
                        type: 'bonus',
                        level: fb.recursos,
                        source: 'bloodline'
                    });
                }
            }

            // Add free status from affiliation
            if (affiliation && selectedAffiliation !== 'none' && affiliation.mechanics?.freeStatus) {
                extraBackgrounds.push({
                    name: 'Status (Afiliação)',
                    description: `${affiliation.mechanics.freeStatus} ponto gratuito em Status por afiliação`,
                    type: 'bonus',
                    level: affiliation.mechanics.freeStatus,
                    source: 'affiliation'
                });
            }

            // Determine allowed secondary pathways according to permissions
            const allowedSecondaryPathways = (permissions.can_create_pathways && permissions.max_pathways && permissions.max_pathways > 1)
                ? selectedSecondaryPathways.slice(0, Math.max(0, (permissions.max_pathways || 1) - 1))
                : [];

            const baseInventoryId = Date.now();
            const inventoryEntries = (companionType === "animal" ? [] : inventory).map((item, index) => ({
                item,
                inventoryId: baseInventoryId + index
            }));

            const mappedInventory = inventoryEntries.map(({ item, inventoryId }) => {
                const weaponItem = isWeaponEquipment(item) ? item : null;
                const protectionItem = isProtectionEquipment(item) ? item : null;
                const ammoItem = isAmmunitionEquipment(item) ? item : null;
                const weaponData = weaponItem ? {
                    damageFormula: weaponItem.dano,
                    skill: '',
                    attribute: RANGED_WEAPON_CATEGORIES.has(item.category) ? 'destreza' : 'forca',
                    secondaryAttribute: '',
                    quality: 'Comum',
                    bonusAttack: 0,
                    range: weaponItem.alcance || '',
                    specialQualities: [weaponItem.tipo, ...(weaponItem.qualidades || [])].filter(Boolean).join(', '),
                    enhancements: '',
                    ammo: weaponItem.municao || 0,
                    maxAmmo: weaponItem.municao || 0
                } : undefined;

                return {
                    id: inventoryId,
                    name: item.name,
                    quantity: ammoItem ? ammoItem.quantidade : 1,
                    category: item.category,
                    description: item.descricao,
                    imageUrl: '',
                    na: item.na,
                    peso: item.espacos,
                    origem: 'criacao-personagem',
                    weaponData,
                    equippedInCombat: !!weaponItem,
                    equippedAsProtection: !!protectionItem,
                    armorBonus: protectionItem ? protectionItem.bonusArmadura : undefined
                };
            });

            const mappedAttacks = inventoryEntries.reduce((acc: any[], { item, inventoryId }) => {
                if (!isWeaponEquipment(item)) return acc;
                acc.push({
                    id: `atk-${item.id}`,
                    name: item.name,
                    damageFormula: item.dano,
                    quality: 'Comum',
                    specialQualities: [item.tipo, ...(item.qualidades || [])].filter(Boolean).join(', '),
                    enhancements: '',
                    skill: '',
                    attribute: RANGED_WEAPON_CATEGORIES.has(item.category) ? 'destreza' : 'forca',
                    secondaryAttribute: '',
                    bonusAttack: 0,
                    range: item.alcance || '',
                    ammo: item.municao || 0,
                    maxAmmo: item.municao || 0,
                    inventoryItemId: inventoryId
                });
                return acc;
            }, []);

            const mappedProtections = inventoryEntries.reduce((acc: any[], { item, inventoryId }) => {
                if (!isProtectionEquipment(item)) return acc;
                acc.push({
                    id: inventoryId,
                    name: item.name,
                    armorBonus: item.bonusArmadura,
                    qualities: item.qualidades.join(', '),
                    isEquipped: true
                });
                return acc;
            }, []);

            const mappedAntecedentesBackgrounds = [
                { id: 'aliados', name: 'Aliados', points: backgrounds.aliados, description: '' },
                { id: 'recursos', name: 'Recursos', points: backgrounds.recursos, description: '' },
                { id: 'contatos', name: 'Contatos', points: backgrounds.contatos, description: '' },
                { id: 'mentor', name: 'Mentor', points: backgrounds.mentor, description: '' },
                { id: 'status', name: 'Status', points: backgrounds.status, description: '' },
                ...customBackgrounds.map((bg, idx) => ({
                    id: `custom-${idx}-${Date.now()}`,
                    name: bg.name,
                    points: bg.points,
                    description: bg.description,
                })),
                ...extraBackgrounds.map((bg, idx) => ({
                    id: bg.id ?? `extra-${idx}-${Date.now()}`,
                    name: bg.name,
                    points: bg.level ?? 0,
                    description: bg.description ?? '',
                })),
            ].filter((bg) => (bg.points ?? 0) > 0);

            const mappedAntecedentesAfiliacoes = (companionType === 'animal' || selectedAffiliation === 'none')
                ? []
                : [{
                    id: selectedAffiliation,
                    name: affiliation?.name || '',
                    description: affiliation?.description || '',
                    status: affiliationStatus
                }];

            const initialMagic = {
                rituais: [] as any[],
                particles: {
                    innate: learnedParticles
                        .filter((p: any) => p?.isDomain || p?.acquisitionMethod === 'innate')
                        .map((p: any, idx: number) => ({ ...p, id: Number(p?.id ?? Date.now() + idx), palavra: p?.palavra ?? p?.word ?? '' })),
                    universal: learnedParticles
                        .filter((p: any) => p?.acquisitionMethod === 'universal')
                        .map((p: any, idx: number) => ({ ...p, id: Number(p?.id ?? Date.now() + idx + 100), palavra: p?.palavra ?? p?.word ?? '' })),
                    studied: learnedParticles
                        .filter((p: any) => !p?.isDomain && p?.acquisitionMethod !== 'innate' && p?.acquisitionMethod !== 'universal' && p?.acquisitionMethod !== 'revelation')
                        .map((p: any, idx: number) => ({ ...p, id: Number(p?.id ?? Date.now() + idx + 200), palavra: p?.palavra ?? p?.word ?? '' })),
                    revelation: learnedParticles
                        .filter((p: any) => p?.acquisitionMethod === 'revelation')
                        .map((p: any, idx: number) => ({ ...p, id: Number(p?.id ?? Date.now() + idx + 300), palavra: p?.palavra ?? p?.word ?? '' })),
                }
            };

            const initialAncorasData = {
                anchors: anchors
                    .filter((a) => a.conviction.trim() !== '' || a.symbol.trim() !== '')
                    .map((a, idx) => ({
                        id: `anchor-${Date.now()}-${idx}`,
                        conviction: a.conviction.trim(),
                        symbol: a.symbol.trim(),
                        bondType: a.type,
                        connectionLevel: 3,
                        status: 'intact',
                        fissuras: 0,
                        notes: ''
                    })),
                dogmas: [anchorDogmas[0].trim(), anchorDogmas[1].trim(), anchorDogmas[2].trim()],
                maculas: 0,
                sessionMaculas: []
            };

            // Build complete agent data
            const newAgentData = {
                ...JSON.parse(JSON.stringify(initialAgentData)),
                lastModified: new Date().toISOString(),
                character: {
                    ...(initialAgentData.character || {}),
                    name: characterName.trim(),
                    player: playerName,
                    concept: characterConcept,
                    avatarUrl: isPortraitSrc(portrait) ? portrait : '',
                    ...(clubCard && { tarotClubCard: clubCard }),
                    sequence: 9,
                    pathway: companionType === 'animal' ? companionPathway : (isHumanMundaneStart ? '' : selectedPathway),
                    pathways: companionType === 'animal'
                        ? {
                            primary: companionPathway,
                            secondary: []
                        }
                        : (isHumanMundaneStart
                            ? undefined
                            : {
                                primary: selectedPathway,
                                secondary: allowedSecondaryPathways
                            }),
                    isMundane: isHumanMundaneStart,
                    mundaneSkillPriority: isHumanMundaneStart ? (skillPriority || 'general') : undefined,
                    companion: companionPayload,
                    bloodline: companionType === 'animal' ? 'Companheiro Beyonder' : (bloodline?.name || 'Nenhuma'),
                    bloodlineCost: companionType === 'animal' ? 0 : (bloodline?.cost || 0),
                    affiliation: companionType === 'animal' ? 'Nenhum' : (affiliation?.name || 'Nenhum'),
                    affiliationStatus: (companionType === 'animal' || selectedAffiliation === 'none')
                        ? 0
                        : (isHumanMundaneStart ? Math.min(1, affiliationStatus) : affiliationStatus),
                    sefirahId: companionType === 'animal' ? undefined : (selectedSefirah?.id || undefined),
                    sefirahName: companionType === 'animal' ? undefined : (selectedSefirah?.name || undefined),
                    sefirahMasteryLevel: companionType === 'animal' ? undefined : (selectedSefirah ? 1 : undefined),
                    sefirahState: companionType === 'animal' || !selectedSefirah
                        ? undefined
                        : {
                            id: selectedSefirah.id,
                            displayName: selectedSefirah.name,
                            masteryLevel: 1,
                            usage: {
                                whispersUsedThisSession: 0,
                                certaintyWordUsedInArc: false,
                                finalScalesUsedInCampaign: false,
                            }
                        },
                    vitality: HP,
                    maxVitality: HP,
                    spirituality: PE,
                    maxSpirituality: PE,
                    // Sistema de Humanidade e Divindade (Pilar 3)
                    humanity: companionType === 'animal' ? 9 : (isHumanMundaneStart ? 10 : 9),
                    divinity: companionType === 'animal' ? 1 : (isHumanMundaneStart ? 0 : 1),
                    willPoints: 0, // Nenhum ponto gasto ainda
                    whisperPoints: 0, // Nenhum ponto gasto ainda
                    corruptionStage: 0, // Estágio 0: Estável
                    anomaly: '',
                    compulsion: '',
                    // Campos legados (para compatibilidade)
                    willpower: 0,
                    maxWillpower: 0,
                    sanity: computedSanityMax,
                    maxSanity: computedSanityMax,
                    pa: 0,
                    maxPa: 100,
                    paDisponivel: 0,
                    paTotalGasto: 0,
                    purifiedDiceThisSequence: 0,
                    // Assimilação: INFINITA (representando a loucura/poder bruto instável)
                    assimilationDice: Number.POSITIVE_INFINITY,
                    maxAssimilationDice: Number.POSITIVE_INFINITY,
                    soulDice: 0, // Branco: começa com 0, só ganha purificando Preto
                    defense: 0,
                    absorption: 0,
                    initiative: finalAttributes.raciocinio,
                    controlStage: 0,
                    anchors: anchors.filter(a => a.conviction.trim() !== '' || a.symbol.trim() !== '').map(a => ({
                        conviction: a.conviction.trim(),
                        symbol: a.symbol.trim(),
                        type: a.type
                    })),
                    ancorasData: initialAncorasData,
                    // Pontos de Estase (PEt) para Caminho do Éon Eterno
                    // PEt = Espiritualidade (pontos) + Vigor (atributo)
                    estasePoints: (companionType === 'animal' ? companionPathway : selectedPathway) === 'CAMINHO DO ÉON ETERNO' || (companionType === 'animal' ? companionPathway : selectedPathway) === 'CAMINHO DO AEON ETERNO'
                        ? PE + finalAttributes.vigor
                        : 0,
                    maxEstasePoints: (companionType === 'animal' ? companionPathway : selectedPathway) === 'CAMINHO DO ÉON ETERNO' || (companionType === 'animal' ? companionPathway : selectedPathway) === 'CAMINHO DO AEON ETERNO'
                        ? PE + finalAttributes.vigor
                        : 0,
                    magic: initialMagic,
                    antecedentes: {
                        backgrounds: mappedAntecedentesBackgrounds,
                        afiliacoes: mappedAntecedentesAfiliacoes,
                        pointsAvailable: Math.max(0, 5 - mappedAntecedentesBackgrounds.reduce((sum, bg) => sum + (bg.points || 0), 0)),
                        pointsTotal: 5,
                    }
                },
                backgrounds: {
                    aliados: backgrounds.aliados,
                    recursos: backgrounds.recursos,
                    contatos: backgrounds.contatos,
                    mentor: backgrounds.mentor,
                    status: backgrounds.status,
                    custom: customBackgrounds.map(bg => ({
                        name: bg.name,
                        description: bg.description,
                        points: bg.points,
                        naBonus: bg.naBonus || 0
                    })),
                    extra: extraBackgrounds
                },
                attributes: finalAttributes,
                habilidades,
                attacks: mappedAttacks,
                protections: mappedProtections,
                // Build Beyonder abilities: primary innate choice first, then free secondaries.
                habilidadesBeyonder: (() => {
                    // If animal companion, use companion abilities from payload
                    if (companionType === 'animal' && companionPayload) {
                        return companionPayload.habilidadesBeyonder || [];
                    }

                    if (isHumanMundaneStart) {
                        return [];
                    }

                    const result: any[] = [];
                    try {
                        if (selectedPathway && selectedHumanInnateAbility) {
                            const primaryPathData = (PATHWAYS_DATA as any)[selectedPathway];
                            const primaryInnates = primaryPathData?.poderesInatos || [];
                            const chosenPrimary = primaryInnates.find((p: any) => p.nome === selectedHumanInnateAbility);
                            result.push({
                                id: Date.now(),
                                name: selectedHumanInnateAbility,
                                description: chosenPrimary?.desc || '',
                                acquisitionMethod: 'free',
                                seqName: chosenPrimary?.seq || '9'
                            });
                        }

                        (allowedSecondaryPathways || []).forEach((sec, idx) => {
                            const pd = (PATHWAYS_DATA as any)[sec];
                            const innates = pd?.poderesInatos || [];
                            const chosen = innates.find((p: any) => String(p.seq).trim() === '9') || innates[0];
                            if (chosen) {
                                result.push({
                                    id: Date.now() + idx + 1,
                                    name: chosen.nome,
                                    description: chosen.desc,
                                    acquisitionMethod: 'free',
                                    seqName: chosen.seq || null
                                });
                            }
                        });
                    } catch (e) {
                        console.warn('Erro ao atribuir habilidades gratuitas de caminhos secundários', e);
                    }
                    return result;
                })(),
                rituais: [],
                inventory: mappedInventory,
                artifacts: [],
                money: { libras: 0, soli: 0, pennies: 0 },
                antecedentes: [],
                afiliacoes: mappedAntecedentesAfiliacoes,
                learnedParticles,
                customization: {
                    useOpenDyslexicFont: false,
                    avatarHealthy: '',
                    avatarHurt: '',
                    avatarDisturbed: '',
                    avatarInsane: ''
                }
            };

            await onCreate(newAgentData);
        } catch (error) {
            console.error("Erro ao criar personagem:", error);
            setSaveError(error instanceof Error ? error.message : "Erro ao criar personagem. Tente novamente.");
            setIsCreating(false);
        }
    };

    const getAttributeFullName = (attr: keyof AttributeScores): string => {
        const names: Record<keyof AttributeScores, string> = {
            forca: 'Força',
            destreza: 'Destreza',
            vigor: 'Vigor',
            carisma: 'Carisma',
            manipulacao: 'Manipulação',
            autocontrole: 'Autocontrole',
            percepcao: 'Percepção',
            inteligencia: 'Inteligência',
            raciocinio: 'Raciocínio',
            espiritualidade: 'Espiritualidade'
        };
        return names[attr];
    };

    function resetDistribution() {
        setAttributePriorities(prev => prev.map(p => ({ ...p, points: 0 })));
        setAttributes(BASE_ATTRIBUTES);
        setSkillPriorities(prev => prev.map(p => ({ ...p, points: 0, priority: null })));
        setSkills({});
    }

    const animal = companionType === 'animal';
    const actValid = [canProceedStep1 && (!portrait || isPortraitSrc(portrait)), canProceedStep4,
        canProceedStep2 && canProceedStep3, canProceedStep6 && canProceedStep7, canProceedStep9][act - 1];
    const sequence = animal ? [1, 2, 3, 5] : [1, 2, 3, 4, 5];
    const position = sequence.indexOf(act);
    const pathway = animal ? companionPathway : isHumanMundaneStart ? '' : selectedPathway;
    const medal = getPathwaySymbolSrc(pathway);
    const tarot = BEYONDERS_TAROT_DECK.find(card => card.id === clubCard);
    const faction = animal ? undefined : AFFILIATIONS.find(f => f.id === selectedAffiliation && f.id !== 'none');
    const roman = ['I', 'II', 'III', 'IV', 'V'];

    return (
        <div className="relative isolate flex h-dvh flex-col overflow-hidden bg-[#080a12] [--font-sans:Arial,Helvetica,sans-serif] [--font-display:var(--font-sans)] font-sans text-slate-100 [color-scheme:dark] [&_h1]:font-display [&_h2]:font-display [&_h3]:font-display [&_h4]:font-display [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_h4]:font-semibold [&_.font-display]:font-semibold [&_.font-display]:tracking-wide [&_.font-display]:text-[#f3e6c8] [&_label]:font-medium">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                {LANDSCAPES.map((art, i) => <img key={art.id} src={art.src} alt="" className={'absolute inset-0 size-full scale-105 object-cover transition-opacity duration-1000 motion-reduce:transition-none ' + (i + 1 === act ? 'opacity-30' : 'opacity-0')} />)}
                <div className="absolute inset-0 bg-linear-to-t from-[#080a12] via-[#080a12]/70 to-indigo-950/40" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(8,10,18,0.96)_95%)]" />
            </div>
            <header className="relative z-20 shrink-0 border-b border-[#d6aa5e]/15 bg-[#090b12]/90 backdrop-blur-md px-4 py-3 sm:px-8">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                    <div><p className="text-xs uppercase tracking-[0.22em] text-[#d6aa5e]">Clube do Tarô</p>
                        <h1 className="font-display text-lg sm:text-2xl">Ritual Acima da Névoa Cinza</h1></div>
                    <span className="shrink-0 tabular-nums text-sm text-slate-300">{position + 1} / {sequence.length}</span>
                </div>
            </header>
            <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 lg:grid-cols-[minmax(0,1fr)_320px]">
                <main key={act} ref={content} tabIndex={-1} aria-label={ACTS[act - 1]} className="min-w-0 space-y-6 overflow-y-auto focus:outline-none overscroll-contain px-4 py-6 sm:px-8">
                    <div><p className="tabular-nums text-xs uppercase tracking-widest text-[#d6aa5e]">Ato {roman[act - 1]}</p>
                        <h2 className="font-display text-3xl sm:text-4xl">{ACTS[act - 1]}</h2></div>
                    {act === 1 && (
                        <>
                        <Step1Concept
                            characterName={characterName}
                            setCharacterName={setCharacterName}
                            characterConcept={characterConcept}
                            setCharacterConcept={setCharacterConcept}
                            companionType={companionType}
                            setCompanionType={type => {
                                if (type !== companionType) resetDistribution();
                                setCompanionType(type);
                            }}
                            humanStartMode={humanStartMode}
                            setHumanStartMode={mode => {
                                if (mode !== humanStartMode) resetDistribution();
                                setHumanStartMode(mode);
                            }}
                            companionOrigin={companionOrigin}
                            setCompanionOrigin={setCompanionOrigin}
                            companionMold={companionMold}
                            setCompanionMold={setCompanionMold}
                        />
                        <ImageUpload value={portrait || null} onChange={url => setPortrait(url ?? '')} label="Retrato" showPreview squarePreview />
                        {portrait && !isPortraitSrc(portrait) && <p role="alert" className="text-rose-300">Use uma URL http(s) ou uma imagem da biblioteca.</p>}
                        <fieldset className="space-y-3"><legend className="font-display text-xl">Carta do Clube do Tarô</legend>
                            <div className="grid max-h-[340px] grid-cols-4 gap-2 overflow-y-auto p-1 sm:grid-cols-6">
                                {BEYONDERS_TAROT_DECK.filter(card => card.arcana === 'major').map(card =>
                                    <button key={card.id} type="button" aria-pressed={clubCard === card.id}
                                        className="rounded-lg border border-white/15 bg-[#111422] p-2 text-xs hover:border-amber-200/60 aria-pressed:ring-2 aria-pressed:ring-amber-300"
                                        onClick={() => setClubCard(clubCard === card.id ? '' : card.id)}>
                                        <img src={card.src} alt="" loading="lazy" className="mx-auto mb-1 aspect-[2/3] w-full object-contain" />{card.name}
                                    </button>)}
                            </div>
                        </fieldset>
                        </>
                    )}

                    {act === 3 && (
                        <Step2Attributes
                            companionType={companionType as any}
                            isHumanMundaneStart={isHumanMundaneStart}
                            attributeConfig={attributeConfig}
                            attributePriorities={attributePriorities as any}
                            attributes={attributes as any}
                            setPriority={setPriority as any}
                            adjustAttribute={adjustAttribute as any}
                            getCategoryPoints={getCategoryPoints as any}
                            getAttributeFullName={getAttributeFullName as any}
                            attributeCategories={ATTRIBUTE_CATEGORIES as any}
                        />
                    )}

                    {act === 3 && (
                        <Step3Skills
                            companionType={companionType as any}

                            skillPriorities={skillPriorities as any}
                            setSkillPriority={setSkillPriority as any}
                            skills={skills as any}
                            setInvestigativeSpecializations={setInvestigativeSpecializations as any}
                            adjustSkill={adjustSkill}
                            hasOficios={hasOficios}
                            oficiosSpecializationValue={oficiosSpecializationValue}
                            fisicasSkills={FISICAS_SKILLS}
                            sociaisSkills={SOCIAIS_SKILLS}
                            investigativeSkills={INVESTIGATIVE_SKILLS}
                            skillConfig={skillConfig}
                        />
                    )}

                    {act === 2 && !isHumanMundaneStart && (
                        <Step4Pathway
                            companionType={companionType as any}
                            pathwayDisplayNames={PATHWAY_DISPLAY_NAMES}
                            pathwaysData={PATHWAYS_DATA as any}
                            selectedPathway={animal ? companionPathway : selectedPathway}
                            setSelectedPathway={animal ? path => {
                                if (path !== companionPathway) setSelectedInnateAbility('');
                                setCompanionPathway(path);
                            } : setSelectedPathway}
                            selectedInnateAbility={selectedInnateAbility}
                            setSelectedInnateAbility={setSelectedInnateAbility}
                            pathways={PATHWAYS}
                            pathwayDescriptions={PATHWAY_DESCRIPTIONS as any}
                            permissions={permissions}
                            selectedSecondaryPathways={selectedSecondaryPathways}
                            setSelectedSecondaryPathways={setSelectedSecondaryPathways}
                        />
                    )}
                    {/* Step 5: Bloodline - Skip for Animal Companions */}
                    {act === 2 && companionType !== 'animal' && (
                        <Step5Bloodline
                            bloodlines={BLOODLINES}
                            selectedBloodline={selectedBloodline}
                            setSelectedBloodline={setSelectedBloodline}
                        />
                    )}

                    {/* Step 6: Affiliation - Skip for Animal Companions */}
                    {act === 4 && companionType !== 'animal' && (
                        <Step6Affiliation
                            affiliations={AFFILIATIONS}
                            selectedAffiliation={selectedAffiliation}
                            setSelectedAffiliation={setSelectedAffiliation}
                            selectedBloodline={selectedBloodline}
                            isHumanMundaneStart={isHumanMundaneStart}
                            affiliationStatus={affiliationStatus}
                            setAffiliationStatus={setAffiliationStatus}
                            setBackgrounds={setBackgrounds}
                        />
                    )}

                    {/* Step 7: Backgrounds - Skip for Animal Companions */}
                    {act === 4 && companionType !== 'animal' && (
                        <Step7Backgrounds
                            getAvailableBackgroundPoints={getAvailableBackgroundPoints}
                            selectedBloodline={selectedBloodline}
                            selectedAffiliation={selectedAffiliation}
                            backgrounds={backgrounds}
                            adjustBackground={adjustBackground}
                            bloodlines={BLOODLINES as any[]}
                            affiliations={AFFILIATIONS as any[]}
                            customBackgrounds={customBackgrounds}
                            handleRemoveCustomBackground={handleRemoveCustomBackground}
                            adjustCustomBackground={adjustCustomBackground}
                            isCreatingCustomBg={isCreatingCustomBg}
                            setIsCreatingCustomBg={setIsCreatingCustomBg}
                            newBgName={newBgName}
                            setNewBgName={setNewBgName}
                            newBgDesc={newBgDesc}
                            setNewBgDesc={setNewBgDesc}
                            newBgPoints={newBgPoints}
                            setNewBgPoints={setNewBgPoints}
                            newBgNaBonus={newBgNaBonus}
                            setNewBgNaBonus={setNewBgNaBonus}
                            handleCreateCustomBackground={handleCreateCustomBackground}
                        />
                    )}

                    {/* Step 8: Equipamentos - Skip para Companheiro Animal */}
                    {act === 5 && !animal && (
                        <Step8Equipment
                            nivelAcesso={nivelAcesso}
                            espacosUsados={espacosUsados}
                            capacidadeCarga={capacidadeCarga}
                            equipmentTab={equipmentTab}
                            setEquipmentTab={(tab) => setEquipmentTab(tab as EquipmentShopTab)}
                            equipmentTabLabels={EQUIPMENT_TAB_LABELS as Record<string, string>}
                            availableEquipment={availableEquipment}
                            selectedEquipmentIds={selectedEquipmentIds}
                            isWeaponEquipment={isWeaponEquipment}
                            isProtectionEquipment={isProtectionEquipment}
                            isAmmunitionEquipment={isAmmunitionEquipment}
                            toggleEquipment={toggleEquipment}
                        />
                    )}

                    {/* Step 9: Âncoras */}
                    {act === 5 && (
                        <Step9Anchors
                            anchors={anchors as any[]}
                            setAnchors={setAnchors as any}
                            anchorDogmas={anchorDogmas}
                            setAnchorDogmas={setAnchorDogmas as any}
                        />
                    )}
                </main>
                <aside aria-label="Carta viva do personagem" className="my-5 mr-5 hidden min-h-0 overflow-auto rounded-t-[6rem] rounded-b-xl border-4 border-double border-[#d6aa5e]/50 bg-[#111422]/95 p-5 text-center lg:block">
                    <p className="mb-3 mt-5 text-xs uppercase tracking-[0.22em] text-amber-200">Carta viva</p>
                    <div className="relative mx-auto h-40 w-36">
                        <img src={isPortraitSrc(portrait) ? portrait : LANDSCAPES[0].src} alt="Retrato" className="size-full rounded-t-full border border-amber-200/40 object-cover" />
                        {tarot && <img src={tarot.src} alt={tarot.name} className="absolute -right-6 bottom-0 h-24 rotate-6 rounded border border-amber-300/50" />}
                    </div>
                    <h2 className="mt-4 break-words font-display text-2xl">{characterName || 'Personagem sem nome'}</h2>
                    <p className="mt-1 break-words text-sm text-slate-300">{characterConcept}</p>
                    <div className="my-4 flex flex-wrap items-center justify-center gap-3">
                        {medal && <img className="size-12 object-contain" src={medal} alt={PATHWAY_DISPLAY_NAMES[pathway]} />}
                        {bloodline && bloodline.id !== 'none' && <BeyondersCrest id={bloodline.id} kind="bloodline" name={bloodline.name} />}
                        {faction && <BeyondersCrest id={faction.id} kind="faction" name={faction.name} />}
                    </div>
                    <dl className="border-y border-amber-200/20 py-3">{[['Vitalidade', HP], ['Espiritualidade', PE], ['Humanidade', isHumanMundaneStart ? '10 ◆ 0' : '9 ◆ 1']].map(([label, val]) =>
                        <div key={label} className="flex justify-between py-1 text-sm"><dt>{label}</dt><dd className="tabular-nums text-amber-200">{val}</dd></div>)}</dl>
                    <ol className="mt-4 space-y-2 text-left">{sequence.map(n => <li key={n} aria-current={n === act ? 'step' : undefined} className="text-sm text-slate-400 aria-[current=step]:text-amber-200">
                        <span className="mr-2 inline-block w-6 tabular-nums">{n < act ? '✓' : roman[n - 1]}</span>{ACTS[n - 1]}</li>)}</ol>
                </aside>
            </div>
            <footer className="shrink-0 border-t border-amber-200/25 bg-[#0d101b] px-3 py-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
                {saveError && <p role="alert" className="text-center text-rose-300">{saveError}</p>}
                <div className={'mx-auto flex max-w-7xl items-center gap-2 ' + (process.env.NODE_ENV === 'development' ? 'pl-12' : '')}>
                    <button className="min-h-11 px-2 text-sm text-slate-300" disabled={isCreating} onClick={onCancel}>Sair</button>
                    <button className="ml-auto min-h-11 rounded-lg border border-slate-600 px-3 text-sm disabled:opacity-40" disabled={position === 0 || isCreating} onClick={() => setAct(sequence[position - 1])}>Voltar</button>
                    <button className="min-h-11 rounded-lg bg-[#d6aa5e] px-3 text-sm font-semibold text-[#15121a] disabled:opacity-45 sm:px-6" disabled={!actValid || isCreating}
                        onClick={() => act === 5 ? void createCharacter() : setAct(sequence[position + 1])}>
                        {act === 5 ? (isCreating ? 'Selando…' : '✦ Selar Destino & Abrir Ficha') : 'Próximo'}
                    </button>
                </div>
            </footer>
        </div>
    );
};
