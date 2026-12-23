import { LiveCardSummary } from "../characterCreation/LiveCardSummary";
import "../../styles/css/novo/styles/index.css";
import "./ritual-typography.css";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { BEYONDERS_ART_GALLERY, BEYONDERS_TAROT_DECK, getPathwaySymbolSrc, isPortraitSrc } from "@/lib/systems/beyondersAssets";
import { BeyondersCrest } from "@/components/ui/BeyondersCrest";
import { exteriorPaths } from "../../data/pathwayPermissions";
import React, { useState, useMemo, useEffect } from 'react';
import { initialAgentData } from '../../constants';
import { BLOODLINES } from '../../data/bloodlines-data';
import { AFFILIATIONS } from '../../data/affiliations-data';
import { BASE_PATHWAYS, PATHWAY_DISPLAY_NAMES } from '../../data/pathwayChoices';
import { availableSefirahs, getSefirahById } from '../../data/sefirahs-data';
import { PATHWAY_DESCRIPTIONS } from '../../data/pathway-descriptions';
import PATHWAYS_DATA from '../../data/pathways';
import { getPathwayDomainParticlesForSeq } from '../../data/pathway-domain-vocabulary';
import { magicData } from '../../data/magic-data';
import { getPathwayBaseNodes } from '../../styles/css/skiltreepa/skillTreeRegistry';
import type { LearnedParticle } from '../../types';
import { getBeyondersPathwayResources } from '../../utils/calculations';
import {
    BEYONDERS_ANIMAL_MOLD_BONUSES,
    BEYONDERS_STARTING_BACKGROUNDS,
    BEYONDERS_STARTING_BACKGROUND_CAP,
    BEYONDERS_STARTING_SKILLS,
    getAwakeningAttributeAllocation,
} from '../../lib/creationRules';
import { getAttrValue } from '../../styles/css/novo/app/utils/characterMapping';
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
import { Step9Anchors, type AnchorItem } from '../characterCreation/steps/Step9Anchors';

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

const ACTS = [
    'O Despertar', 'O Altar dos Caminhos', 'O Sangue Antigo', 'Os Pilares do Ser', 'As Artes do Mundo', 'Fé & Influência', 'A Maleta do Investigador', 'O Santuário da Humanidade'
];
const LANDSCAPES = BEYONDERS_ART_GALLERY.filter(art => art.width > art.height * 1.7).slice(0, ACTS.length);
const EQUIPMENT_TAB_LABELS: Record<EquipmentShopTab, string> = {
    armas_uma_mao: 'Armas 1 Mão',
    armas_longas: 'Armas Longas',
    armaduras: 'Armaduras',
    municao: 'Munição',
    itens_especiais: 'Especiais'
};

const RANGED_WEAPON_CATEGORIES = new Set(['Arma de Disparo (1 Mão)', 'Arma de Disparo (2 Mãos)']);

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

const ANIMAL_ATTRIBUTE_POINTS = { primary: 6, secondary: 4, tertiary: 3, max: 5 };
const ANIMAL_UNIVERSAL_PARTICLES = [
    ...magicData.funcoes.map(particle => ({ ...particle, type: 'Função' })),
    ...magicData.objetos.map(particle => ({ ...particle, type: 'Objeto' })),
];

const isWeaponEquipment = (item: Equipment): item is Weapon => {
    return (item as Weapon).dano !== undefined;
};

const isProtectionEquipment = (item: Equipment): item is Armor => {
    return item.category === 'Armadura' || item.category === 'Escudo';
};

const isAmmunitionEquipment = (item: Equipment): item is Ammunition => {
    return item.category === 'Munição';
};

import { SheetPrivacy } from "@/components/character/SheetPrivacy";
import { CreationDraftStatus } from "@/components/character/wizard/CreationDraftStatus";
import { draftField, draftStep, useRitualDraft } from "@/components/character/wizard/useRitualDraft";
import type { WizardProps } from '../../wizard';


export const CharacterCreationWizard = ({ permissions, playerName, defaultAvatar, onCreate, onCancel, draftKey }: WizardProps) => {
    const [mobileSummary, setMobileSummary] = useState(false);
    const [act, setAct] = useState(1);
    const content = React.useRef<HTMLElement>(null);
    useEffect(() => { content.current?.focus({ preventScroll: true }); }, [act]);

    // Compute available pathways based on permissions
    const PATHWAYS = useMemo(() => {
        return [...BASE_PATHWAYS, ...exteriorPaths.filter(path => permissions[path.key]).map(path => path.pathway)];
    }, [permissions]);

    const AVAILABLE_SEFIRAHS = useMemo(() => availableSefirahs(
        permissions.can_use_sefirah === true, permissions.allowed_sefirah_ids
    ), [permissions]);

    // Step 1: Concept and Identity
    const [characterName, setCharacterName] = useState('');
    const [portrait, setPortrait] = useState(defaultAvatar || LANDSCAPES[0].src);
    const [uploadingPortrait, setUploadingPortrait] = useState(false);
    const [clubCard, setClubCard] = useState('');
    const [characterConcept, setCharacterConcept] = useState('');
    // Companion option: Humano ou Animal
    const [companionType, setCompanionType] = useState<'humano' | 'animal'>('humano');
    const [humanStartMode, setHumanStartMode] = useState<'mundano' | 'beyonder'>('mundano');
    const [companionOrigin, setCompanionOrigin] = useState<'Despertado' | 'Herdeiro' | 'Antigo'>('Despertado');
    const [companionMold, setCompanionMold] = useState<'Predador Ápice' | 'Predador Astuto' | 'Sobrevivente Adaptável'>('Predador Ápice');
    const [companionPathway, setCompanionPathway] = useState<string>('');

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
    const [animalParticleChoices, setAnimalParticleChoices] = useState<string[]>([]);
    const [investigativeSpecializations, setInvestigativeSpecializations] = useState<InvestigativeSpecializations>({});

    // Step 4: Pathway and Particles
    const [selectedPathway, setSelectedPathway] = useState<string>('');
    const [startingNodeId, setStartingNodeId] = useState('');
    // Secondary/extra pathways (multiclass)
    const [selectedSecondaryPathways, setSelectedSecondaryPathways] = useState<string[]>([]);
    const [selectedHumanInnateAbility, setSelectedHumanInnateAbility] = useState<string>('');

    useEffect(() => {
        // Validate the restored value, even when the first render still has an empty path.
        setSelectedPathway(path => PATHWAYS.includes(path) ? path : '');
        setCompanionPathway(path => PATHWAYS.includes(path) ? path : '');
        const limit = permissions.can_create_pathways ? Math.max(0, (permissions.max_pathways ?? 1) - 1) : 0;
        setSelectedSecondaryPathways(previous => {
            const next = previous.filter(path => PATHWAYS.includes(path)).slice(0, limit);
            return next.length === previous.length ? previous : next;
        });
    }, [PATHWAYS, permissions]);

    // Step 5: Bloodline
    const [selectedBloodline, setSelectedBloodline] = useState<string>('none');
    const [selectedSefirahId, setSelectedSefirahId] = useState<string>('');

    // Step 7: Affiliation
    const [selectedAffiliation, setSelectedAffiliation] = useState<string>('none');
    const [swornRank, setSwornRank] = useState<number>(0);

    // Step 8: Backgrounds (Antecedentes)
    const [allocatedBackgrounds, setAllocatedBackgrounds] = useState<Backgrounds>({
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
    const [packedItems, setInventory] = useState<Equipment[]>([]);
    const [equipmentTab, setEquipmentTab] = useState<EquipmentShopTab>('armas_uma_mao');

    // Step 9: Âncoras
    const [anchorSlots, setAnchorSlots] = useState<(AnchorItem | null)[]>([{ conviction: '', symbol: '', type: 'amor' }, null, null]);
    const anchors = anchorSlots.filter((anchor): anchor is AnchorItem => anchor !== null);
    const [anchorDogmas, setAnchorDogmas] = useState<[string, string, string]>(['', '', '']);

    const isHuman = companionType === 'humano';
    const isHumanMundaneStart = isHuman && humanStartMode === 'mundano';
    const isHumanBeyonderStart = isHuman && humanStartMode === 'beyonder';

    const bloodline = companionType === 'animal' ? null : BLOODLINES.find(b => b.id === selectedBloodline);
    const faction = isHuman ? AFFILIATIONS.find(a => a.id === selectedAffiliation && a.id !== 'none') : undefined;
    const affiliationStatus = faction ? Math.min(swornRank, isHumanMundaneStart ? 1 : BEYONDERS_STARTING_BACKGROUND_CAP) : 0;
    const inherited = bloodline?.mechanics.freeBackgrounds;
    const freeStatus = Math.max(inherited?.status ?? 0, faction?.mechanics.freeStatus ?? 0);
    const freeResources = Math.max(inherited?.recursos ?? 0, faction?.mechanics.initialBackgrounds?.find(b => b.type === 'recursos')?.value ?? 0);
    const floors: Backgrounds = {
        status: Math.max(freeStatus, affiliationStatus), recursos: freeResources,
        aliados: inherited?.aliados ?? 0, contatos: inherited?.contatos ?? 0, mentor: inherited?.mentor ?? 0,
    };
    const backgrounds: Backgrounds = { ...allocatedBackgrounds };
    for (const key of Object.keys(floors) as (keyof Backgrounds)[]) {
        backgrounds[key] = Math.max(allocatedBackgrounds[key], floors[key]);
    }

    const attributeConfig = companionType === 'animal'
        ? ANIMAL_ATTRIBUTE_POINTS
        : { ...MUNDANE_ATTRIBUTE_POINTS, max: isHumanMundaneStart ? 3 : 5 };

    const skillConfig = isHumanMundaneStart ? BEYONDERS_STARTING_SKILLS.mundane : BEYONDERS_STARTING_SKILLS.awakened;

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

    const getAttributeAllocation = (ratings: AttributeScores) => getAwakeningAttributeAllocation(
        attributePriorities.map(({ category, points }) => ({
            priorityPoints: points,
            ratings: ATTRIBUTE_CATEGORIES[category].map(attr => ratings[attr]),
        })),
    );
    const awakeningAttributesRemaining = isHumanBeyonderStart ? getAttributeAllocation(attributes).remaining : 0;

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

    const inventory = useMemo(() => packedItems.filter(item => item.na <= nivelAcesso), [packedItems, nivelAcesso]);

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

    const orderAttributes = (order: number[]) => {
        const budgets = [attributeConfig.primary, attributeConfig.secondary, attributeConfig.tertiary];
        setAttributePriorities(prev => prev.map((p,i) => ({ ...p, points: budgets[order.indexOf(i)] ?? 0 })));
    };

    // Attribute adjustment
    const adjustAttribute = (attr: keyof AttributeScores, delta: number) => {
        setAttributes(prev => {
            const newValue = prev[attr] + delta;
            const maxAttributeValue = attributeConfig.max;

            // Validate new value
            if (newValue < 1 || newValue > maxAttributeValue) return prev;

            if (attr === 'espiritualidade' || (companionType === 'animal' && attr === 'inteligencia')) return prev;

            // Find which category this attribute belongs to
            const category = (Object.keys(ATTRIBUTE_CATEGORIES) as AttributeCategory[]).find(cat =>
                ATTRIBUTE_CATEGORIES[cat].includes(attr)
            );

            if (!category) return prev;

            const { used, available } = getCategoryPoints(category);

            // Check if we have points available for increase
            if (delta > 0 && available <= 0) return prev;
            const next = { ...prev, [attr]: newValue };
            if (delta > 0 && (isHumanBeyonderStart ? getAttributeAllocation(next).remaining < 0 : used + delta > available)) return prev;
            return next;
        });
    };
    const orderSkills = (order: number[]) => {
        const levels = ['primary', 'secondary', 'tertiary'] as const;
        const budgets = skillConfig.budgets;
        setSkillPriorities(prev => prev.map((p,i) => {
            const rank = order.indexOf(i);
            return { ...p, priority: levels[rank] ?? null, points: budgets[rank] ?? 0 };
        }));
    };

    // Skill adjustment
    const adjustSkill = (skill: string, delta: number) => {
        setSkills(prev => {
            const currentValue = prev[skill] || 0;
            const newValue = currentValue + delta;
            const skillCap = companionType === 'animal' ? 1 : skillConfig.max;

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
                    const remaining = isInvestigativa ? 1 - investigativeSkillsUsed : 3 - animalGeneralSkillsUsed;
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

    const allAttributePrioritiesAssigned = new Set(attributePriorities.map(p => p.points)).size === 3;
    const allAttributePointsUsed = isHumanBeyonderStart
        ? awakeningAttributesRemaining === 0 && getAttributeAllocation(attributes).hasMundaneBase
        : attributePriorities.every(({ category }) => {
            const { used, available } = getCategoryPoints(category);
            return used === available;
        });
    const canProceedStep2 = allAttributePrioritiesAssigned && allAttributePointsUsed
        && Object.values(ATTRIBUTE_CATEGORIES).flat().every(attr =>
            attributes[attr] <= attributeConfig.max && (companionType !== 'animal' || attr !== 'inteligencia' || attributes[attr] === 1));

    const validSkills = Object.entries(skills).every(([name, value]) => value <= (name === 'Ocultismo' ? skillConfig.maxOccultism : skillConfig.max));
    const canProceedStep3 = validSkills && (companionType === 'animal'
        ? (animalGeneralSkillsUsed === 3) && (investigativeSkillsUsed === 1) && hasRequiredOficiosSpecialization
        : (
            skillPriorities.every(priority => priority.priority !== null) &&
            investigativePointsAvailable === 0 &&
            fisicasPointsAvailable === 0 &&
            sociaisPointsAvailable === 0 &&
            hasRequiredOficiosSpecialization
        ));
    const startingNodes = getPathwayBaseNodes(companionType === 'animal' ? companionPathway : selectedPathway, 9);
    const startingNode = startingNodes.find(node => node.id === startingNodeId);
    const hasStartingPower = !startingNodes.length || Boolean(startingNode);
    const canProceedStep4 = companionType === 'animal'
        ? PATHWAYS.includes(companionPathway) && animalParticleChoices.length === 2 && hasStartingPower
        : (isHumanMundaneStart
            ? true
            : (selectedPathway !== '' && hasStartingPower && (humanInnateAbilities.length === 0 || selectedHumanInnateAbility !== '')));
    const canProceedStep6 = isHumanMundaneStart ? affiliationStatus <= 1 : true; // Mundano limita afiliação a 1

    // Calculate available background points
    const usedBackgroundPoints = backgrounds.aliados - floors.aliados + backgrounds.contatos - floors.contatos
        + backgrounds.mentor - floors.mentor + backgrounds.status - floors.status + backgrounds.recursos - floors.recursos
        + customBackgrounds.reduce((sum, bg) => sum + bg.points, 0);
    const getAvailableBackgroundPoints = { total: BEYONDERS_STARTING_BACKGROUNDS, used: usedBackgroundPoints, freeStatus, freeResources };

    const canProceedStep7 = getAvailableBackgroundPoints.used === getAvailableBackgroundPoints.total;
    const canProceedStep9 = Boolean(anchorSlots[0]?.conviction.trim() && anchorSlots[0]?.symbol.trim())
        && anchorSlots.every(anchor => !anchor || Boolean(anchor.conviction.trim() && anchor.symbol.trim()))
        && (isHumanMundaneStart || new Set(anchorDogmas.map(dogma => dogma.trim().toLocaleLowerCase('pt-BR')).filter(Boolean)).size === 3);

    // Adjust background values
    const adjustBackground = (bg: keyof Backgrounds, delta: number) => {
        const next = backgrounds[bg] + delta;
        if (next < floors[bg] || next > BEYONDERS_STARTING_BACKGROUND_CAP || (delta > 0 && usedBackgroundPoints >= BEYONDERS_STARTING_BACKGROUNDS)) return;
        setAllocatedBackgrounds(prev => ({ ...prev, [bg]: next === floors[bg] ? 0 : next }));
    };

    const handleCreateCustomBackground = () => {
        if (!newBgName.trim() || newBgPoints < 1 || newBgPoints > BEYONDERS_STARTING_BACKGROUND_CAP) return;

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
            if (newPoints < 1 || newPoints > BEYONDERS_STARTING_BACKGROUND_CAP) return bg;

            const { used, total } = getAvailableBackgroundPoints;
            const pointsAfterChange = used - bg.points + newPoints;
            if (pointsAfterChange > total) return bg;

            return { ...bg, points: newPoints };
        }));
    };

    const [isPrivate, setPrivate] = useState(false);
    const draft = useRitualDraft(draftKey ?? null, {
        isPrivate: draftField(isPrivate, setPrivate),
        act: draftStep(act, setAct, 8, 1),
        characterName: draftField(characterName, setCharacterName),
        portrait: draftField(portrait, setPortrait),
        clubCard: draftField(clubCard, setClubCard),
        characterConcept: draftField(characterConcept, setCharacterConcept),
        companionType: draftField(companionType, setCompanionType),
        humanStartMode: draftField(humanStartMode, setHumanStartMode),
        companionOrigin: draftField(companionOrigin, setCompanionOrigin),
        companionMold: draftField(companionMold, mold => {
            if (Object.hasOwn(BEYONDERS_ANIMAL_MOLD_BONUSES, mold)) setCompanionMold(mold);
        }),
        companionPathway: draftField(companionPathway, setCompanionPathway),
        attributePriorities: draftField(attributePriorities, setAttributePriorities),
        attributes: draftField(attributes, setAttributes),
        skillPriorities: draftField(skillPriorities, setSkillPriorities),
        skills: draftField(skills, setSkills),
        animalParticleChoices: draftField(animalParticleChoices, setAnimalParticleChoices),
        investigativeSpecializations: draftField(investigativeSpecializations, setInvestigativeSpecializations),
        selectedPathway: draftField(selectedPathway, setSelectedPathway),
        startingNodeId: draftField(startingNodeId, setStartingNodeId),
        selectedSecondaryPathways: draftField(selectedSecondaryPathways, setSelectedSecondaryPathways),
        selectedBloodline: draftField(selectedBloodline, setSelectedBloodline),
        selectedSefirahId: draftField(selectedSefirahId, setSelectedSefirahId),
        selectedAffiliation: draftField(selectedAffiliation, setSelectedAffiliation),
        swornRank: draftField(swornRank, setSwornRank),
        allocatedBackgrounds: draftField(allocatedBackgrounds, setAllocatedBackgrounds),
        customBackgrounds: draftField(customBackgrounds, setCustomBackgrounds),
        isCreatingCustomBg: draftField(isCreatingCustomBg, setIsCreatingCustomBg),
        newBgName: draftField(newBgName, setNewBgName),
        newBgDesc: draftField(newBgDesc, setNewBgDesc),
        newBgPoints: draftField(newBgPoints, setNewBgPoints),
        newBgNaBonus: draftField(newBgNaBonus, setNewBgNaBonus),
        packedItems: draftField(packedItems, setInventory),
        equipmentTab: draftField(equipmentTab, setEquipmentTab),
        anchorSlots: draftField(anchorSlots, setAnchorSlots),
        anchorDogmas: draftField(anchorDogmas, setAnchorDogmas),
    });

    const [isCreating, setIsCreating] = useState(false);
    const [saveError, setSaveError] = useState("");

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

    if (companionType === 'animal') {
        const moldBonuses = BEYONDERS_ANIMAL_MOLD_BONUSES[companionMold];
        for (const key of Object.keys(moldBonuses) as Array<keyof AttributeScores>) {
            finalAttributes[key] += 1;
        }
    }
    finalAttributes.espiritualidade = isHumanMundaneStart ? 0 : 1;
    const activePathway = PATHWAYS_DATA[companionType === 'animal' ? companionPathway : selectedPathway];
    const fragileCompanion = companionType === 'animal' && companionMold === 'Predador Astuto';
    const pathResources = activePathway && getBeyondersPathwayResources(
        activePathway, Math.max(0, finalAttributes.vigor - Number(fragileCompanion)), finalAttributes.espiritualidade,
    );
    const HP = isHumanMundaneStart ? 5 + finalAttributes.vigor : (pathResources?.maxVitality ?? 0);
    const PE = isHumanMundaneStart ? 0 : (pathResources?.maxSpirituality ?? 0)
        + (companionType === 'animal' && companionOrigin === 'Herdeiro' ? 5 : 0);
    const computedSanityMax = isHumanMundaneStart ? 10 : (activePathway?.sanidade ?? 7);

    const createCharacter = async () => {
        setIsCreating(true);

        try {
            setSaveError("");
            const startingPath = companionType === 'animal' ? companionPathway : selectedPathway;
            let particleId = Date.now();
            const learnedParticles: LearnedParticle[] = isHumanMundaneStart ? [] : getPathwayDomainParticlesForSeq(startingPath, 9).map(particle => ({
                id: ++particleId, type: particle.type, name: particle.name, palavra: particle.translation,
                description: particle.translation, isDomain: true, acquisitionMethod: 'innate',
            }));
            if (companionType === 'animal') {
                for (const particle of ANIMAL_UNIVERSAL_PARTICLES) {
                    if (animalParticleChoices.includes(particle.palavra)) {
                        learnedParticles.push({
                            id: ++particleId, type: particle.type, name: particle.nome, palavra: particle.palavra,
                            description: particle.desc, acquisitionMethod: 'universal',
                        });
                    }
                }
            }

            // Build companion payload first if creating an animal companion
            const companionPayload = (companionType === 'animal' && companionPathway)
                ? (() => {
                    const companionAttrs = { ...finalAttributes };


                    const firstAbilityId = Date.now();
                    const companionAbilities = (PATHWAYS_DATA[companionPathway]?.poderesInatos ?? [])
                        .filter(power => String(power.seq).trim() === '9')
                        .map((power, index) => ({
                            id: firstAbilityId + index,
                            name: power.nome,
                            description: [power.desc, power.bonus, power.burden].filter(Boolean).join('\n\n'),
                            acquisitionMethod: 'free',
                            seqName: '9'
                        }));

                    return {
                        type: 'animal',
                        origin: companionOrigin,
                        biologicalMold: companionMold,
                        pathway: companionPathway,
                        attributes: companionAttrs,
                        habilidadesBeyonder: companionAbilities,
                        learnedParticles,
                        basePE: PE,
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

            const finalSkills = { ...skills };

            // Apply bloodline bonuses/penalties (skip for animals)

            const selectedSefirah = companionType === 'animal' ? null : getSefirahById(selectedSefirahId);

            // Apply starting skills from bloodline
            if (bloodline?.mechanics?.startingSkills) {
                bloodline.mechanics.startingSkills.forEach(skillData => {
                    const skillKey = skillData.skill.toLowerCase();
                    finalSkills[skillKey] = (finalSkills[skillKey] || 0) + skillData.dots;
                });
            }

            // Get affiliation data (skip for animals)
            const affiliation = companionType === 'animal' ? null : AFFILIATIONS.find(a => a.id === selectedAffiliation);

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
                    points: companionType === 'animal' && skillPoints ? getAttrValue(finalAttributes, attrMap[skillName]) : skillPoints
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
                    points: companionType === 'animal' && skillPoints ? getAttrValue(finalAttributes, attrMap[skillName]) : skillPoints
                };
            });

            // Ocultismo is a hybrid skill — stored separately so the new sheet
            // can display it in its own dedicated section.
            const ocultismoKey = Object.keys(finalSkills).find(k => k.toLowerCase() === 'ocultismo');
            const occultismSelected = ocultismoKey ? finalSkills[ocultismoKey] : 0;
            const ocultismoPoints = companionType === 'animal' && occultismSelected ? finalAttributes.inteligencia : occultismSelected;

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

                const rating = companionType === 'animal' && skillPoints ? getAttrValue(finalAttributes, attrMap[skillName]) : skillPoints;
                return {
                    name: skillName,
                    attr: attrMap[skillName] || 'INT',
                    points: rating,
                    maxPts: rating, // reserva inicial = pontos alocados na criação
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
                    .filter((a) => a.conviction.trim() !== '' && a.symbol.trim() !== '')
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

            const humanity = isHumanMundaneStart ? 10 : 9;
            const divinity = 10 - humanity;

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
                    ...(startingNode && !isHumanMundaneStart && {
                        skillTreeUnlocked: [startingNode.id],
                        skillTreeFreeUnlockedIds: [startingNode.id],
                        skillTreeFreeUnlockedNodeIds: [startingNode.id],
                    }),
                    mundaneSkillPriority: isHumanMundaneStart ? skillPriorities.find(p => p.priority === 'primary')?.category === 'investigative' ? 'investigative' : 'general' : undefined,
                    mundaneSkillOrder: isHumanMundaneStart ? [...skillPriorities].sort((a, b) => b.points - a.points).map(p => p.category === 'geral' ? 'general' : p.category) : undefined,
                    companion: companionPayload && {
                        ...companionPayload,
                        skills: {
                            ...Object.fromEntries([...habilidadesGerais, ...habilidadesSociais, ...habilidadesInvestigativas]
                                .map(skill => [skill.name, skill.points])),
                            Ocultismo: ocultismoPoints,
                        },
                    },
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
                    humanity,
                    divinity,
                    willPoints: humanity,
                    whisperPoints: divinity,
                    corruptionStage: 0, // Estágio 0: Estável
                    anomaly: '',
                    compulsion: '',
                    // Campos legados (para compatibilidade)
                    willpower: humanity,
                    maxWillpower: humanity,
                    sanity: computedSanityMax,
                    maxSanity: computedSanityMax,
                    pa: 0,
                    maxPa: 100,
                    paDisponivel: 0,
                    paTotalGasto: 0,
                    purifiedDiceThisSequence: 0,
                    assimilationDice: finalAttributes.espiritualidade,
                    maxAssimilationDice: finalAttributes.espiritualidade,
                    resources: { assimilationDice: finalAttributes.espiritualidade, sequence: 9 },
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
                    avatarHealthy: isPortraitSrc(portrait) ? portrait : '',
                    avatarHurt: '',
                    avatarDisturbed: '',
                    avatarInsane: ''
                }
            };

            await onCreate(newAgentData, isPrivate);
            draft.clear();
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
    const actValid = [canProceedStep1 && !uploadingPortrait && (!portrait || isPortraitSrc(portrait)), canProceedStep4,
        true, canProceedStep2, canProceedStep3, canProceedStep6 && canProceedStep7, true, canProceedStep9][act - 1];
    const sequence = animal ? [1, 2, 4, 5, 8] : isHumanMundaneStart ? [1, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8];
    const position = sequence.indexOf(act);
    useEffect(() => setMobileSummary(false), [act]);
    const pathway = animal ? companionPathway : isHumanMundaneStart ? '' : selectedPathway;
    const medal = getPathwaySymbolSrc(pathway);
    const tarot = BEYONDERS_TAROT_DECK.find(card => card.id === clubCard);
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

    return (
        <div className="beyonders-ritual relative isolate flex h-dvh flex-col overflow-hidden bg-[#080a12] text-slate-100 [color-scheme:dark] [&_.font-display]:tracking-wide [&_.font-display]:text-[#f3e6c8] [&_label]:font-medium">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                {LANDSCAPES.map((art, i) => <img key={art.id} src={art.src} alt="" className={'absolute inset-0 size-full scale-105 object-cover transition-opacity duration-1000 motion-reduce:transition-none ' + (i + 1 === act ? 'opacity-30' : 'opacity-0')} />)}
                <div className="absolute inset-0 bg-linear-to-t from-[#080a12] via-[#080a12]/70 to-indigo-950/40" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(8,10,18,0.96)_95%)]" />
            </div>
            <header className="relative z-20 shrink-0 border-b border-[#d6aa5e]/15 bg-[#090b12]/90 backdrop-blur-md px-4 py-3 sm:px-8">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                    <div><p className="ritual-inscription text-xs uppercase tracking-[0.22em] text-[#d6aa5e]">Clube do Tarô</p>
                        <h1 className="font-display text-lg sm:text-2xl">Ritual Acima da Névoa Cinza</h1>
                        <CreationDraftStatus draft={draft} busy={isCreating || uploadingPortrait} />
                    </div>
                    <div className="flex shrink-0 items-center gap-2 sm:gap-4"><span className="tabular-nums text-sm text-slate-300">{position + 1} / {sequence.length}</span><button className="min-h-11 px-2 text-sm text-slate-300" disabled={isCreating} onClick={onCancel}>Sair</button></div>
                </div>
            </header>
            <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_320px]">
                <main key={act} ref={content} tabIndex={-1} aria-label={ACTS[act - 1]} className={'min-w-0 space-y-6 overflow-y-auto focus:outline-none overscroll-contain px-4 py-6 sm:px-8 ' + (mobileSummary ? 'hidden lg:block' : '')}>
                    <div><p className="ritual-inscription text-xs uppercase tracking-widest text-[#d6aa5e]">Ato {roman[position]}</p>
                        <h2 className="ritual-act-title text-3xl text-[#f3e6c8] sm:text-4xl">{ACTS[act - 1]}</h2></div>
                    <SheetPrivacy checked={isPrivate} onChange={setPrivate} disabled={isCreating} beyonders />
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
                        <ImageUpload value={portrait || null} onChange={url => setPortrait(url ?? '')} label="Retrato" onUploadingChange={setUploadingPortrait} showPreview squarePreview />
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

                    {act === 4 && (
                        <Step2Attributes
                            companionType={companionType as any}
                            isHumanMundaneStart={isHumanMundaneStart}
                            attributeConfig={attributeConfig}
                            attributePriorities={attributePriorities as any}
                            attributes={attributes as any}
                            onOrder={orderAttributes}
                            adjustAttribute={adjustAttribute as any}
                            getCategoryPoints={getCategoryPoints as any}
                            getAttributeFullName={getAttributeFullName as any}
                            attributeCategories={ATTRIBUTE_CATEGORIES as any}
                            awakeningRemaining={isHumanBeyonderStart ? awakeningAttributesRemaining : undefined}
                            hasMundaneBase={!isHumanBeyonderStart || getAttributeAllocation(attributes).hasMundaneBase}
                        />
                    )}

                    {act === 5 && (
                        <Step3Skills
                            companionType={companionType as any}

                            skillPriorities={skillPriorities as any}
                            onOrder={orderSkills}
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
                        <div className="space-y-4">
                        <Step4Pathway
                            companionType={animal ? 'animal' : 'humano'}
                            pathwayDisplayNames={PATHWAY_DISPLAY_NAMES}
                            pathwaysData={PATHWAYS_DATA}
                            selectedPathway={animal ? companionPathway : selectedPathway}
                            setSelectedPathway={animal ? setCompanionPathway : setSelectedPathway}
                            pathways={PATHWAYS}
                            pathwayDescriptions={PATHWAY_DESCRIPTIONS}
                            permissions={permissions}
                            selectedSecondaryPathways={selectedSecondaryPathways}
                            setSelectedSecondaryPathways={setSelectedSecondaryPathways}
                        />
                        {startingNodes.length > 0 && (
                            <fieldset className="space-y-2">
                                <legend className="font-display mb-2">Habilidade gratuita da Sequência 9</legend>
                                {startingNodes.map(node => (
                                    <label key={node.id} className="btn-ghost-glass flex min-h-11 items-center gap-3 px-3">
                                        <input type="radio" className="input-dark" name="beyonders-starting-node" checked={node.id === startingNodeId}
                                            onChange={() => setStartingNodeId(node.id)} />
                                        {node.label}
                                    </label>
                                ))}
                            </fieldset>
                        )}
                        {animal && companionPathway && (
                            <fieldset className="flex flex-wrap gap-2">
                                <legend className="font-display mb-2">Partículas Universais · {animalParticleChoices.length}/2</legend>
                                {ANIMAL_UNIVERSAL_PARTICLES.map(particle => {
                                    const selected = animalParticleChoices.includes(particle.palavra);
                                    return <button type="button" key={particle.palavra} className="btn-ghost-glass min-h-11 px-3"
                                        aria-pressed={selected} disabled={!selected && animalParticleChoices.length >= 2}
                                        onClick={() => setAnimalParticleChoices(previous => selected ? previous.filter(word => word !== particle.palavra) : [...previous, particle.palavra])}>
                                        {particle.palavra} · {particle.nome}
                                    </button>;
                                })}
                            </fieldset>
                        )}
                        </div>
                    )}
                    {/* Step 5: Bloodline - Skip for Animal Companions */}
                    {act === 3 && companionType !== 'animal' && (
                        <Step5Bloodline
                            bloodlines={BLOODLINES}
                            selectedBloodline={selectedBloodline}
                            setSelectedBloodline={setSelectedBloodline}
                        />
                    )}

                    {/* Step 6: Affiliation - Skip for Animal Companions */}
                    {act === 6 && companionType !== 'animal' && (
                        <Step6Affiliation
                            affiliations={AFFILIATIONS}
                            selectedAffiliation={selectedAffiliation}
                            onConfirm={(id, rank) => {
                                setSelectedAffiliation(id);
                                setSwornRank(rank);
                            }}
                            isHumanMundaneStart={isHumanMundaneStart}
                            affiliationStatus={affiliationStatus}
                        />
                    )}

                    {/* Step 7: Backgrounds - Skip for Animal Companions */}
                    {act === 6 && companionType !== 'animal' && (
                        <Step7Backgrounds
                            getAvailableBackgroundPoints={getAvailableBackgroundPoints}
                            selectedBloodline={selectedBloodline}
                            selectedAffiliation={selectedAffiliation}
                            backgrounds={backgrounds}
                            floors={floors}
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
                    {act === 7 && !animal && (
                        <Step8Equipment
                            nivelAcesso={nivelAcesso}
                            espacosUsados={espacosUsados}
                            capacidadeCarga={capacidadeCarga}
                            equipmentTab={equipmentTab}
                            setEquipmentTab={(tab) => setEquipmentTab(tab as EquipmentShopTab)}
                            equipmentTabLabels={EQUIPMENT_TAB_LABELS as Record<string, string>}
                            catalog={equipmentByTab}
                            inventory={inventory}
                            replaceInventory={setInventory}
                            availableEquipment={availableEquipment}
                            selectedEquipmentIds={selectedEquipmentIds}
                            isWeaponEquipment={isWeaponEquipment}
                            isProtectionEquipment={isProtectionEquipment}
                            isAmmunitionEquipment={isAmmunitionEquipment}
                            toggleEquipment={toggleEquipment}
                        />
                    )}

                    {/* Step 9: Âncoras */}
                    {act === 8 && (
                        <Step9Anchors
                            anchors={anchorSlots}
                            setAnchors={setAnchorSlots}
                            requireDogmas={!isHumanMundaneStart}
                            anchorDogmas={anchorDogmas}
                            setAnchorDogmas={setAnchorDogmas}
                        />
                    )}
                </main>
                <aside id="ritual-live-card" aria-label="Carta viva do personagem" className={(mobileSummary ? 'flex' : 'hidden') + ' mx-3 my-2 min-h-0 flex-col overflow-hidden rounded-t-[6rem] rounded-b-xl border-4 border-double border-[#d6aa5e]/50 bg-[#111422]/95 text-center lg:ml-0 lg:mr-5 lg:flex'}>
                    <div tabIndex={0} aria-label="Resumo e etapas" className="min-h-0 flex-auto overflow-y-auto overscroll-contain px-4 pt-3 pb-1 [scrollbar-width:thin]">
                    <LiveCardSummary portrait={portrait} characterName={characterName} characterConcept={characterConcept}
                        tarot={tarot} medal={medal} pathwayName={PATHWAY_DISPLAY_NAMES[pathway]} HP={HP} PE={PE}
                        humanity={isHumanMundaneStart ? '10 ◆ 0' : '9 ◆ 1'}>
                        {bloodline && <div className="flex flex-col items-center gap-1 text-xs text-amber-200">
                            {bloodline.id !== 'none' && <BeyondersCrest id={bloodline.id} kind="bloodline" name={bloodline.name} />}
                            {bloodline.id !== 'none' || act === 3 ? `Linhagem · ${bloodline.cost} PB` : null}
                        </div>}
                        {faction && <div className="flex flex-col items-center gap-1 text-xs text-amber-200"><BeyondersCrest id={faction.id} kind="faction" name={faction.name} />Status {affiliationStatus}</div>}
                    </LiveCardSummary>
                    </div>
                    <ol className="mx-4 shrink-0 border-t border-amber-200/15 pt-2 pb-3 text-left">{sequence.map((n, i) => <li key={n} aria-current={n === act ? 'step' : undefined} className="text-sm text-slate-400 leading-5 aria-[current=step]:text-amber-200">
                        <span className="mr-2 inline-block w-6 tabular-nums">{n < act ? '✓' : roman[i]}</span>{ACTS[n - 1]}</li>)}</ol>
                </aside>
            </div>
            <footer className="shrink-0 border-t border-amber-200/25 bg-[#0d101b] px-3 py-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
                {saveError && <p role="alert" className="text-center text-rose-300">{saveError}</p>}
                <div className="mx-auto flex max-w-7xl items-center gap-2">
                    <button type="button" aria-expanded={mobileSummary} aria-controls="ritual-live-card" className="ml-10 min-h-11 text-sm text-amber-200 lg:hidden" onClick={() => setMobileSummary(v => !v)}>{mobileSummary ? 'Fechar resumo' : 'Carta Viva'}</button>
                    <button className="ml-auto min-h-11 rounded-lg border border-slate-600 px-3 text-sm disabled:opacity-40" disabled={position === 0 || isCreating} onClick={() => setAct(sequence[position - 1])}>Voltar</button>
                    <button className="min-h-11 rounded-lg bg-[#d6aa5e] px-3 text-sm font-semibold text-[#15121a] disabled:bg-[#403b40] disabled:text-slate-400 enabled:shadow-[0_0_15px_#cba96035] sm:px-6" disabled={!actValid || isCreating}
                        onClick={() => act === 8 ? void createCharacter() : setAct(sequence[position + 1])}>
                        {act === 8 ? (isCreating ? 'Selando…' : '✦ Selar Destino & Abrir Ficha') : 'Próximo'}
                    </button>
                </div>
            </footer>
        </div>
    );
};
