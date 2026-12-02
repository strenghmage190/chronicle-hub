import React, { useState, useMemo, useEffect } from 'react';
import {
    ABYSS_DAMAGE_TIERS,
    ABYSS_RANGES,
    ABYSS_CONDITIONS,
    ABYSS_MUTATIONS,
    ABYSS_FLAWS,
    ABYSS_MODIFIERS,
    ABYSS_EXECUTION_STYLES,
    AbyssDamageTier,
    AbyssRange,
    AbyssModifier,
    AbyssExecutionStyle,
    ABYSS_CANONICAL_ABILITIES,
    AnatomyOption,
    AnatomyFlaw,
    ABYSS_PECADO_SEMENTES,
    ABYSS_CHAMAS_MODS,
    ABYSS_ANATOMIA_MODS,
    ABYSS_FRAQUEZAS_FARDOS,
    ABYSS_SEMIDEUS_DOMINIO,
    ABYSS_SEMIDEUS_MALDICAO,
    ABYSS_SEMIDEUS_CHASSI,
    ABYSS_SEMIDEUS_FARDOS,
    ABYSS_SANTO_IDIOMA,
    ABYSS_SANTO_REALIDADE,
    ABYSS_SANTO_SOBREVIVENCIA,
    ABYSS_SANTO_FARDOS,
    ABYSS_ANJO_SOBERANIA,
    ABYSS_ANJO_MALICIA,
    ABYSS_ANJO_CHASSI,
    ABYSS_ANJO_FARDOS
} from '../../../utils/abyssLogic';
import '../../master-dashboard/styles/_abyss-builder.css';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { InfernalAspect } from '../../../types';

const ComplexityIcon = () => (
    <svg className="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 12l10 10 10-10L12 2z" />
        <path d="M12 2v20M2 12h20" />
    </svg>
);

const PeIcon = () => (
    <svg className="badge-icon" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.557 9.54c-.174-.9-.636-1.782-1.341-2.52C14.77 5.532 13.06 4.302 12 3c-.93 1.176-2.229 2.502-3.192 3.696C7.575 8.244 6 10.368 6 12.516c0 3.324 2.676 6.024 6 6.024s6-2.7 6-6.024c0-1.122-.162-2.148-.443-2.976z" />
    </svg>
);

const PevCostIcon = () => (
    <svg className="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 10.5C4.5 5.25 9 3 9 3s4.5 2.25 4.5 7.5S9 18 9 18s-4.5-2.25-4.5-7.5zM15 10.5c0-5.25-4.5-7.5-4.5-7.5s-4.5 2.25-4.5 7.5 4.5 7.5 4.5 7.5s4.5-2.25 4.5-7.5z" />
        <line x1="9" y1="3" x2="9" y2="18" />
    </svg>
);

const PevGainIcon = () => (
    <svg className="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 5v14M5 12h14" />
        <circle cx="12" cy="12" r="9" />
    </svg>
);

const ForgeIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px', width: '18px', height: '18px', verticalAlign: 'text-bottom', display: 'inline-block'}}>
        <path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"></path>
    </svg>
);

const AnatomyIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px', width: '18px', height: '18px', verticalAlign: 'text-bottom', display: 'inline-block'}}>
        <path d="M15 2v2"></path>
        <path d="M15 20v2"></path>
        <path d="M9 2v2"></path>
        <path d="M9 20v2"></path>
        <path d="M15 4c0 4.4-8 7.6-8 12"></path>
        <path d="M9 4c0 4.4 8 7.6 8 12"></path>
        <line x1="9" y1="12" x2="15" y2="12"></line>
    </svg>
);

const CultIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px', width: '18px', height: '18px', verticalAlign: 'text-bottom', display: 'inline-block'}}>
        <path d="M3 21h18"></path>
        <path d="M4 21v-9"></path>
        <path d="M20 21v-9"></path>
        <path d="M8 21v-9"></path>
        <path d="M16 21v-9"></path>
        <path d="M12 21v-9"></path>
        <path d="M2 12l10-8 10 8"></path>
    </svg>
);

interface AbyssModularBuilderProps {
    sequence?: number;
    initialAspect?: InfernalAspect;
    allAspects?: InfernalAspect[];
    onSave?: (aspect: { name: string; description: string }) => void;
}

type CategoryType = 'damage' | 'execution' | 'range' | 'conditions' | 'modifiers' | 'mutations' | 'flaws';

export const AbyssModularBuilder: React.FC<AbyssModularBuilderProps> = ({ sequence, initialAspect, allAspects = [], onSave }) => {
    type ActiveMode = 'forge' | 'anatomy' | 'cult';
    const [activeMode, setActiveMode] = useState<ActiveMode>('forge');
    const [activeCategory, setActiveCategory] = useState<CategoryType>('damage');
    const [activeAnatomyTier, setActiveAnatomyTier] = useState<number>(5);

    const [anomalyName, setAnomalyName] = useState<string>('');
    const [selectedDamage, setSelectedDamage] = useState<AbyssDamageTier | null>(null);
    const [selectedRange, setSelectedRange] = useState<AbyssRange | null>(null);
    const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
    const [selectedMutations, setSelectedMutations] = useState<string[]>([]);
    const [selectedFlaws, setSelectedFlaws] = useState<string[]>([]);
    const [selectedModifiers, setSelectedModifiers] = useState<string[]>([]);
    const [selectedExecutionStyle, setSelectedExecutionStyle] = useState<AbyssExecutionStyle | null>(null);

    const [activeHelpTab, setActiveHelpTab] = useState<'geral' | 'complexidade' | 'pev' | null>(null);

    // --- Estados locais da Árvore de Anatomia Abissal (Cumulativa) ---
    const [selectedSeeds, setSelectedSeeds] = useState<string[]>([]);
    const [selectedSulfurMods, setSelectedSulfurMods] = useState<string[]>([]);
    const [selectedBodyMods, setSelectedBodyMods] = useState<string[]>([]);
    const [selectedBuildFlaws, setSelectedBuildFlaws] = useState<string[]>([]);
    const [anatomyLogs, setAnatomyLogs] = useState<string[]>([
        '🩸 A Forja dos Pecados está ativa nas profundezas da alma.',
        '🛠️ Configure sua anatomia e seus pecados nos passos abaixo.'
    ]);
    const [simulatedPe, setSimulatedPe] = useState<number>(20);
    // --- Simulação de Promoção / Sequências do Abismo ---
    const [simulatedSeq, setSimulatedSeq] = useState<number>(sequence !== undefined ? Math.min(9, Math.max(0, sequence)) : 5);
    const [promotionOverlay, setPromotionOverlay] = useState<{ active: boolean; targetSeq: number; text: string; title: string } | null>(null);

    useEffect(() => {
        if (sequence !== undefined) {
            setSimulatedSeq(Math.min(9, Math.max(0, sequence)));
        }
    }, [sequence]);

    const triggerPromotion = (targetSeq: number) => {
        let title = '';
        let text = '';
        if (targetSeq === 5) {
            title = 'A FORJA DOS PECADOS: CONSTRUTOR DE APÓSTOLO (Sequência 5)';
            text = 'No Abismo, você é o arquiteto da sua própria monstruosidade. O desejo não é mais um sussurro nas sombras, é a sua própria essência. Configure o controle mental e a anatomia do seu Diabo.';
        } else if (targetSeq === 4) {
            title = 'A FORJA DOS PECADOS: APOTEOSE (Sequência 4)';
            text = 'Um Demônio não se adapta ao campo de batalha; o campo de batalha apodrece para se adaptar ao Demônio. Você deixou de ser um mortal com poderes bizarros e se tornou um Semideus. A realidade apodrece para se adaptar a você.';
        } else if (targetSeq === 3) {
            title = 'A FORJA DOS PECADOS: O VERBO CÓSMICO (Sequência 3)';
            text = 'As Garras já não importam. A Sua Voz definhará o Universo. Configure os Ecos da sua Divindade. O demônio aprendeu a falar. E o mundo tapa os ouvidos e sangra.';
        } else if (targetSeq === 2) {
            title = 'A FORJA DOS PECADOS: O ARQUIDUQUE SANGRENTO (Sequência 2)';
            text = 'A carne é obsoleta; o sangue é o seu oceano. Torne-se o deus de sangue em campo aberto e recicle a vida numa mecânica contínua de imortalidade artificial.';
        }

        setPromotionOverlay({ active: true, targetSeq, text, title });

        setTimeout(() => {
            setSimulatedSeq(targetSeq);
            setActiveAnatomyTier(targetSeq);
            setSelectedSeeds([]);
            setSelectedSulfurMods([]);
            setSelectedBodyMods([]);
            setSelectedBuildFlaws([]);
            setSimulatedPe(20);

            setAnatomyLogs(prev => [
                `🩸 Ascendeu à Sequência ${targetSeq}! O seu corpo e poder foram reescritos de acordo com o novo tier cósmico.`,
                ...prev
            ]);
            setPromotionOverlay(null);
        }, 3500);
    };

    const characterSeq = simulatedSeq;
    const availableSequences = useMemo(() => [5, 4, 3, 2].filter(s => s >= characterSeq), [characterSeq]);

    // Orçamentos
    const maxComplexityBudget = 10 + (9 - characterSeq) * 2;
    const maxPevBudget = 5 + (9 - characterSeq);

    // PEv Global Calculado
    const otherPevUsed = useMemo(() => {
        let sum = 0;
        allAspects.forEach(aspect => {
            if (initialAspect && aspect.id === initialAspect.id) return;
            const desc = aspect.description;
            const mutationsMatch = desc.match(/(?:Chassi|Mutações):\s*([^\n.]+)/i);
            if (mutationsMatch) {
                const items = mutationsMatch[1].split(',').map(s => s.trim().toLowerCase());
                ABYSS_MUTATIONS.forEach(m => {
                    if (items.some(item => m.label.toLowerCase().includes(item))) sum += m.pevCost;
                });
            }
        });
        return sum;
    }, [allAspects, initialAspect]);

    const otherPevGained = useMemo(() => {
        let sum = 0;
        allAspects.forEach(aspect => {
            if (initialAspect && aspect.id === initialAspect.id) return;
            const desc = aspect.description;
            const flawsMatch = desc.match(/Fraquezas:\s*([^\n.]+)/i);
            if (flawsMatch) {
                const items = flawsMatch[1].split(',').map(s => s.trim().toLowerCase());
                ABYSS_FLAWS.forEach(f => {
                    if (items.some(item => f.label.toLowerCase().includes(item))) sum += f.pevGain;
                });
            }
        });
        return sum;
    }, [allAspects, initialAspect]);

    const otherAspectsMutations = useMemo(() => {
        const list: string[] = [];
        allAspects.forEach(aspect => {
            if (initialAspect && aspect.id === initialAspect.id) return;
            const desc = aspect.description;
            const match = desc.match(/(?:Chassi|Mutações):\s*([^\n.]+)/i);
            if (match) {
                const items = match[1].split(',').map(s => s.trim().toLowerCase());
                ABYSS_MUTATIONS.forEach(m => { if (items.some(i => m.label.toLowerCase().includes(i))) list.push(m.id); });
            }
        });
        return list;
    }, [allAspects, initialAspect]);

    const otherAspectsFlaws = useMemo(() => {
        const list: string[] = [];
        allAspects.forEach(aspect => {
            if (initialAspect && aspect.id === initialAspect.id) return;
            const desc = aspect.description;
            const match = desc.match(/Fraquezas:\s*([^\n.]+)/i);
            if (match) {
                const items = match[1].split(',').map(s => s.trim().toLowerCase());
                ABYSS_FLAWS.forEach(f => { if (items.some(i => f.label.toLowerCase().includes(i))) list.push(f.id); });
            }
        });
        return list;
    }, [allAspects, initialAspect]);

    // Parse Initial Aspect
    useEffect(() => {
        if (!initialAspect) {
            setAnomalyName(''); setSelectedDamage(null); setSelectedRange(null); setSelectedConditions([]); setSelectedMutations([]); setSelectedFlaws([]); setSelectedModifiers([]); setSelectedExecutionStyle(null);
            return;
        }
        setAnomalyName(initialAspect.name);
        const desc = initialAspect.description;
        const damageMatch = desc.match(/Dano:\s*([^\n(.]+)\s*\(([^\)]+)\)/i);
        if (damageMatch) setSelectedDamage(ABYSS_DAMAGE_TIERS.find(t => t.label.toLowerCase() === damageMatch[1].trim().toLowerCase()) || null);

        const execMatch = desc.match(/Execução:\s*([^\n.]+)/i);
        if (execMatch) setSelectedExecutionStyle(ABYSS_EXECUTION_STYLES.find(e => e.label.toLowerCase() === execMatch[1].trim().toLowerCase()) || null);

        const rangeMatch = desc.match(/Alcance:\s*([^\n.]+)/i);
        if (rangeMatch) setSelectedRange(ABYSS_RANGES.find(r => r.label.toLowerCase() === rangeMatch[1].trim().toLowerCase()) || null);

        const effectsMatch = desc.match(/Efeitos:\s*([^\n.]+)/i);
        if (effectsMatch) {
            const items = effectsMatch[1].split(',').map(s => s.trim().toLowerCase());
            setSelectedConditions(ABYSS_CONDITIONS.filter(c => items.some(i => c.label.toLowerCase().includes(i))).map(c => c.id));
        }

        const modifiersMatch = desc.match(/Modificadores:\s*([^\n.]+)/i);
        if (modifiersMatch) {
            const items = modifiersMatch[1].split(',').map(s => s.trim().toLowerCase());
            setSelectedModifiers(ABYSS_MODIFIERS.filter(m => items.some(i => m.label.toLowerCase().includes(i))).map(m => m.id));
        }

        const mutationsMatch = desc.match(/(?:Chassi|Mutações):\s*([^\n.]+)/i);
        if (mutationsMatch) {
            const items = mutationsMatch[1].split(',').map(s => s.trim().toLowerCase());
            setSelectedMutations(ABYSS_MUTATIONS.filter(m => items.some(i => m.label.toLowerCase().includes(i))).map(m => m.id));
        }

        const flawsMatch = desc.match(/Fraquezas:\s*([^\n.]+)/i);
        if (flawsMatch) {
            const items = flawsMatch[1].split(',').map(s => s.trim().toLowerCase());
            setSelectedFlaws(ABYSS_FLAWS.filter(f => items.some(i => f.label.toLowerCase().includes(i))).map(f => f.id));
        }
    }, [initialAspect]);

    // --- Lógica e Helpers da Árvore de Anatomia ---
    const getAnatomyLabels = (seq: number) => {
        switch(seq) {
            case 5:
                return {
                    currency: 'PM',
                    currencyName: 'Pontos de Mutação',
                    step1: 'O Núcleo do Desejo (Controle Mental)',
                    step2: 'As Chamas de Enxofre (Estilo Mágico)',
                    step3: 'A Anatomia Aberrante (Chassi Físico)',
                    step4: 'O Acordo de Malícia (Fraquezas Inerentes)',
                    step1Desc: 'Escolha 1 Gratuitamente (Sua identidade de Apóstolo)',
                    step2Desc: 'Base de Dano: 2d8 fogo. Compre modificadores.',
                    step3Desc: 'Ativo apenas transformado. Forma liberta.',
                    step4Desc: 'Até +3 PM aceitando fardos graves (Máximo de 2).'
                };
            case 4:
                return {
                    currency: 'PP',
                    currencyName: 'Pontos Profanos',
                    step1: 'A Expansão do Domínio (Miasma Dimensional)',
                    step2: 'A Maldição Primordial (Feitiçaria Conceitual)',
                    step3: 'A Forma Mítica Incompleta (Chassi Semideus)',
                    step4: 'O Fardo da Divindade (Fraquezas de Semideus)',
                    step1Desc: 'Aura passiva de 20m de corrupção.',
                    step2Desc: 'Custo em combate: 5 PE.',
                    step3Desc: 'Custo de transformação: 10 PE.',
                    step4Desc: 'Pontos profanos extras à custa de sanidade existencial.'
                };
            case 3:
                return {
                    currency: 'PB',
                    currencyName: 'Pontos de Blasfêmia',
                    step1: 'A Linguagem da Corrupção (Domínio da Voz)',
                    step2: 'A Mancha na Realidade (Alteração de Conceito)',
                    step3: 'O Truque de Sobrevivência de Santo (Ressurreição)',
                    step4: 'O Fardo da Linguagem Maligna (Fraquezas de Santo)',
                    step1Desc: 'Reação verbal para interromper feitiços.',
                    step2Desc: 'Distorção cósmica passiva.',
                    step3Desc: 'Rota de escape conceitual.',
                    step4Desc: 'Evite a presença dos deuses antigos.'
                };
            case 2:
            default:
                return {
                    currency: 'PMA',
                    currencyName: 'Pontos de Malícia',
                    step1: 'A Soberania do Sangue (Manipulação de Sangue)',
                    step2: 'A Encarnação da Malícia (Passiva de Anjo)',
                    step3: 'A Anatomia Fluida (Chassi de Anjo)',
                    step4: 'O Fardo do Arquiduque (Fraquezas de Anjo)',
                    step1Desc: 'Feitiços de controle de fluidos (6 PE).',
                    step2Desc: 'Medo instintivo e ancoragem cósmica.',
                    step3Desc: 'Forma fluida de sangue líquido (15 PE).',
                    step4Desc: 'Fuga conceptiva e vulnerabilidade solar.'
                };
        }
    };

    const testAnatomyAbility = (abilityName: string, peCost: number, effectDesc: string) => {
        if (simulatedPe < peCost) {
            setAnatomyLogs(prev => [`⚠️ Erro: Espiritualidade (PE) insuficiente para "${abilityName}". (Requer ${peCost} PE)`, ...prev]);
            return;
        }
        setSimulatedPe(prev => prev - peCost);
        setAnatomyLogs(prev => [
            `🔮 Ativou [${abilityName}] (Custo: ${peCost} PE). Efeito: ${effectDesc}`,
            ...prev
        ]);
    };

    const getStep1Options = (seq: number) => seq === 5 ? ABYSS_PECADO_SEMENTES : seq === 4 ? ABYSS_SEMIDEUS_DOMINIO : seq === 3 ? ABYSS_SANTO_IDIOMA : ABYSS_ANJO_SOBERANIA;
    const getStep2Options = (seq: number) => seq === 5 ? ABYSS_CHAMAS_MODS : seq === 4 ? ABYSS_SEMIDEUS_MALDICAO : seq === 3 ? ABYSS_SANTO_REALIDADE : ABYSS_ANJO_MALICIA;
    const getStep3Options = (seq: number) => seq === 5 ? ABYSS_ANATOMIA_MODS : seq === 4 ? ABYSS_SEMIDEUS_CHASSI : seq === 3 ? ABYSS_SANTO_SOBREVIVENCIA : ABYSS_ANJO_CHASSI;
    const getStep4Options = (seq: number) => seq === 5 ? ABYSS_FRAQUEZAS_FARDOS : seq === 4 ? ABYSS_SEMIDEUS_FARDOS : seq === 3 ? ABYSS_SANTO_FARDOS : ABYSS_ANJO_FARDOS;

    const extraPointsGranted = useMemo(() => {
        let sum = 0;
        selectedBuildFlaws.forEach(id => {
            availableSequences.forEach(seq => {
                const flaw = getStep4Options(seq).find(f => f.id === id);
                if (flaw) sum += flaw.pointsGranted;
            });
        });
        return sum;
    }, [selectedBuildFlaws, availableSequences]);

    const maxAnatomyPoints = availableSequences.length * 5 + extraPointsGranted;

    const pointsSpent = useMemo(() => {
        let sum = 0;
        selectedSeeds.forEach(id => {
            availableSequences.forEach(seq => {
                const opt = getStep1Options(seq).find(o => o.id === id);
                if (opt) sum += opt.cost;
            });
        });
        selectedSulfurMods.forEach(id => {
            availableSequences.forEach(seq => {
                const opt = getStep2Options(seq).find(o => o.id === id);
                if (opt) sum += opt.cost;
            });
        });
        selectedBodyMods.forEach(id => {
            availableSequences.forEach(seq => {
                const opt = getStep3Options(seq).find(o => o.id === id);
                if (opt) sum += opt.cost;
            });
        });
        return sum;
    }, [selectedSeeds, selectedSulfurMods, selectedBodyMods, availableSequences]);

    const remainingAnatomyPoints = maxAnatomyPoints - pointsSpent;
    const isOverAnatomyBudget = remainingAnatomyPoints < 0;
    const isMaxFlawsExceeded = selectedBuildFlaws.length > (2 * availableSequences.length);
    const isAnatomyValid = selectedSeeds.length > 0 && !isOverAnatomyBudget && !isMaxFlawsExceeded;

    // Cálculos Anomalia
    const totalComplexity = useMemo(() => {
        let sum = (selectedDamage?.complexityCost || 0) + (selectedRange?.complexityCost || 0) + (selectedExecutionStyle?.complexityCost || 0);
        selectedConditions.forEach(condId => { sum += ABYSS_CONDITIONS.find(c => c.id === condId)?.complexityCost || 0; });
        let isRussianRoulette = false;
        selectedModifiers.forEach(modId => {
            sum += ABYSS_MODIFIERS.find(m => m.id === modId)?.complexityModifier || 0;
            if (modId === 'russian_roulette') isRussianRoulette = true;
        });
        if (isRussianRoulette) sum = Math.floor(sum / 2);
        return Math.max(0, sum);
    }, [selectedDamage, selectedRange, selectedExecutionStyle, selectedConditions, selectedModifiers]);

    const totalPeCost = useMemo(() => {
        if (selectedExecutionStyle?.id === 'martyrdom') return 0;
        let sum = (selectedDamage?.peCost || 0) + (selectedRange?.peCost || 0) + (selectedExecutionStyle?.peCost || 0);
        selectedConditions.forEach(condId => { sum += ABYSS_CONDITIONS.find(c => c.id === condId)?.peCost || 0; });
        selectedModifiers.forEach(modId => { sum += ABYSS_MODIFIERS.find(m => m.id === modId)?.peModifier || 0; });
        return Math.max(0, sum);
    }, [selectedDamage, selectedRange, selectedExecutionStyle, selectedConditions, selectedModifiers]);

    const totalPevUsed = useMemo(() => {
        let sum = 0;
        selectedMutations.forEach(mutId => { sum += ABYSS_MUTATIONS.find(m => m.id === mutId)?.pevCost || 0; });
        return sum;
    }, [selectedMutations]);

    const totalPevGained = useMemo(() => {
        let sum = 0;
        selectedFlaws.forEach(flawId => { sum += ABYSS_FLAWS.find(f => f.id === flawId)?.pevGain || 0; });
        return sum;
    }, [selectedFlaws]);

    const totalGlobalPevGained = maxPevBudget + otherPevGained + totalPevGained;
    const totalGlobalPevUsed = otherPevUsed + totalPevUsed;
    const availablePev = totalGlobalPevGained - totalGlobalPevUsed;

    const isOverComplexity = totalComplexity > maxComplexityBudget;
    const isOverPev = availablePev < 0;

    const isAnatomyTab = activeMode === 'anatomy';
    const hasAnySelection = isAnatomyTab
        ? selectedSeeds.length > 0
        : (selectedDamage !== null || selectedRange !== null || selectedConditions.length > 0 || selectedMutations.length > 0 || selectedFlaws.length > 0);

    const isValid = isAnatomyTab ? isAnatomyValid : (!isOverComplexity && !isOverPev && hasAnySelection);

    const generatedAnatomyDescription = useMemo(() => {
        if (characterSeq > 5) return '';
        let desc = `### 🧬 ÁRVORE DE ANATOMIA ABISSAL (Cumulativa)\n\n`;
        availableSequences.forEach(seq => {
            const s1 = getStep1Options(seq);
            const s2 = getStep2Options(seq);
            const s3 = getStep3Options(seq);
            const s4 = getStep4Options(seq);

            let seqDesc = '';

            const seed = selectedSeeds.find(id => s1.some(o => o.id === id));
            if (seed) {
                const opt = s1.find(o => o.id === seed);
                if (opt) seqDesc += `**Núcleo:** ${opt.label} (${opt.peCost} PE)\n*${opt.description}*\n\n`;
            }
            const sulfur = selectedSulfurMods.filter(id => s2.some(o => o.id === id));
            if (sulfur.length > 0) {
                seqDesc += `**Modificadores:**\n` + sulfur.map(id => {
                    const opt = s2.find(o => o.id === id);
                    return opt ? `- **${opt.label}**: ${opt.description}` : '';
                }).filter(Boolean).join('\n') + '\n\n';
            }
            const body = selectedBodyMods.filter(id => s3.some(o => o.id === id));
            if (body.length > 0) {
                seqDesc += `**Chassi Físico:**\n` + body.map(id => {
                    const opt = s3.find(o => o.id === id);
                    return opt ? `- **${opt.label}**: ${opt.description}` : '';
                }).filter(Boolean).join('\n') + '\n\n';
            }
            const flaws = selectedBuildFlaws.filter(id => s4.some(o => o.id === id));
            if (flaws.length > 0) {
                seqDesc += `**Fardos:**\n` + flaws.map(id => {
                    const opt = s4.find(o => o.id === id);
                    return opt ? `- **${opt.label}**: ${opt.description}` : '';
                }).filter(Boolean).join('\n') + '\n\n';
            }

            if (seqDesc) {
                desc += `#### 🩸 BLOCO DA SEQUÊNCIA ${seq}\n${seqDesc}`;
            }
        });
        desc += `**[ Orçamento Global Gasto: ${pointsSpent}/${maxAnatomyPoints} PM ]**`;
        return desc;
    }, [characterSeq, availableSequences, selectedSeeds, selectedSulfurMods, selectedBodyMods, selectedBuildFlaws, pointsSpent, maxAnatomyPoints]);

    const generatedDescription = useMemo(() => {
        let desc = '';
        const hasAnatomy = selectedSeeds.length > 0 || selectedSulfurMods.length > 0 || selectedBodyMods.length > 0 || selectedBuildFlaws.length > 0;
        const hasAttack = selectedDamage !== null || selectedRange !== null || (selectedExecutionStyle && selectedExecutionStyle.id !== 'standard') || selectedConditions.length > 0 || selectedModifiers.length > 0 || selectedMutations.length > 0 || selectedFlaws.length > 0;

        if (hasAnatomy) {
            desc += generatedAnatomyDescription;
        }

        if (hasAttack) {
            if (desc) desc += '\n\n---\n\n### 🔴 MANIFESTAÇÃO DE PODER\n\n';
            if (selectedDamage) desc += `**Dano:** ${selectedDamage.label} (${selectedDamage.dice})\n`;
            if (selectedExecutionStyle && selectedExecutionStyle.id !== 'standard') desc += `**Execução:** ${selectedExecutionStyle.label}\n`;
            if (selectedRange) desc += `**Alcance:** ${selectedRange.label}\n`;
            if (selectedConditions.length > 0) {
                desc += `**Efeitos:**\n` + selectedConditions.map(id => {
                    const opt = ABYSS_CONDITIONS.find(c => c.id === id);
                    return opt ? `- **${opt.label}**` : '';
                }).filter(Boolean).join('\n') + '\n';
            }
            if (selectedModifiers.length > 0) {
                desc += `**Modificadores:**\n` + selectedModifiers.map(id => {
                    const opt = ABYSS_MODIFIERS.find(m => m.id === id);
                    return opt ? `- **${opt.label}**` : '';
                }).filter(Boolean).join('\n') + '\n';
            }
            if (selectedMutations.length > 0) {
                desc += `**Chassi/Mutações Exigidas:**\n` + selectedMutations.map(id => {
                    const opt = ABYSS_MUTATIONS.find(m => m.id === id);
                    return opt ? `- **${opt.label}**` : '';
                }).filter(Boolean).join('\n') + '\n';
            }
            if (selectedFlaws.length > 0) {
                desc += `**Fraquezas Atreladas:**\n` + selectedFlaws.map(id => {
                    const opt = ABYSS_FLAWS.find(f => f.id === id);
                    return opt ? `- **${opt.label}**` : '';
                }).filter(Boolean).join('\n') + '\n';
            }
            desc += `\n**[ Custo: ${totalPeCost} PE por ativação ]**`;
        }

        if (!hasAnatomy && !hasAttack) {
            return isAnatomyTab ? generatedAnatomyDescription : '';
        }

        return desc;
    }, [isAnatomyTab, generatedAnatomyDescription, selectedDamage, selectedRange, selectedExecutionStyle, selectedConditions, selectedModifiers, selectedMutations, selectedFlaws, totalPeCost, selectedSeeds, selectedSulfurMods, selectedBodyMods, selectedBuildFlaws]);

    const categories: { id: CategoryType; title: string; summary: string }[] = [
        { id: 'damage', title: 'Dano Base', summary: selectedDamage ? selectedDamage.label : 'Pendente' },
        { id: 'execution', title: 'Execução', summary: selectedExecutionStyle ? selectedExecutionStyle.label : 'Padrão' },
        { id: 'range', title: 'Alcance', summary: selectedRange ? selectedRange.label : 'Pendente' },
        { id: 'conditions', title: 'Efeitos', summary: selectedConditions.length > 0 ? `${selectedConditions.length} ativo(s)` : 'Nenhum' },
        { id: 'modifiers', title: 'Modificadores', summary: selectedModifiers.length > 0 ? `${selectedModifiers.length} ativo(s)` : 'Nenhum' },
        { id: 'mutations', title: 'Chassi (Mutação)', summary: selectedMutations.length > 0 ? `${selectedMutations.length} equipada(s)` : 'Padrão' },
        { id: 'flaws', title: 'Fraquezas', summary: selectedFlaws.length > 0 ? `${selectedFlaws.length} equipada(s)` : 'Nenhuma' }
    ];

    const toggleArray = (setter: React.Dispatch<React.SetStateAction<string[]>>, id: string) => {
        setter(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
    };

    return (
        <div className="abyss-builder-container">
            <header className="abyss-builder-header">
                <div className="abyss-header-glow" />
                <h2 className="abyss-title">{initialAspect ? 'Forja dos Pecados: Alterar' : 'Menu Central do Abismo'}</h2>
                <p className="abyss-subtitle">Molde a carne, profane a realidade ou gerencie seus seguidores.</p>

                <div className="abyss-mode-selector" style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'center' }}>
                    <button
                        type="button"
                        className={`abyss-mode-tab ${activeMode === 'forge' ? 'active' : ''}`}
                        onClick={(e) => { e.preventDefault(); setActiveMode('forge'); if (activeCategory === 'anatomy' as any) setActiveCategory('damage'); }}
                        style={{ padding: '10px 20px', background: activeMode === 'forge' ? '#8b0000' : '#222', color: '#fff', border: '1px solid #ff4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                        <ForgeIcon /> FORJA DE PODERES
                    </button>
                    <button
                        type="button"
                        className={`abyss-mode-tab ${activeMode === 'anatomy' ? 'active' : ''}`}
                        onClick={(e) => { e.preventDefault(); setActiveMode('anatomy'); }}
                        style={{ padding: '10px 20px', background: activeMode === 'anatomy' ? '#8b0000' : '#222', color: '#fff', border: '1px solid #ff4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                        <AnatomyIcon /> ÁRVORE DE ANATOMIA
                    </button>
                    <button
                        type="button"
                        className={`abyss-mode-tab ${activeMode === 'cult' ? 'active' : ''}`}
                        onClick={(e) => { e.preventDefault(); setActiveMode('cult'); }}
                        style={{ padding: '10px 20px', background: activeMode === 'cult' ? '#8b0000' : '#222', color: '#fff', border: '1px solid #ff4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                        <CultIcon /> CULTO DO SANGUE
                    </button>
                </div>

                <div className="abyss-promotion-selectors">
                    <span className="selector-label">Simular Ascensão:</span>
                    <div className="selectors-btn-group">
                        <button
                            type="button"
                            className={`promo-select-btn ${characterSeq === 5 ? 'active' : ''}`}
                            onClick={(e) => { e.preventDefault(); triggerPromotion(5); }}
                            disabled={promotionOverlay !== null}
                        >
                            Apóstolo (Seq 5)
                        </button>
                        <button
                            type="button"
                            className={`promo-select-btn ${characterSeq === 4 ? 'active' : ''}`}
                            onClick={(e) => { e.preventDefault(); triggerPromotion(4); }}
                            disabled={promotionOverlay !== null}
                        >
                            Semideus (Seq 4)
                        </button>
                        <button
                            type="button"
                            className={`promo-select-btn ${characterSeq === 3 ? 'active' : ''}`}
                            onClick={(e) => { e.preventDefault(); triggerPromotion(3); }}
                            disabled={promotionOverlay !== null}
                        >
                            Santo (Seq 3)
                        </button>
                        <button
                            type="button"
                            className={`promo-select-btn ${characterSeq === 2 ? 'active' : ''}`}
                            onClick={(e) => { e.preventDefault(); triggerPromotion(2); }}
                            disabled={promotionOverlay !== null}
                        >
                            Anjo (Seq 2)
                        </button>
                    </div>
                </div>
            </header>

            {/* Painel de Status Global Sempre Visível apenas na Forja para n poluir */}
            {activeMode === 'forge' && (
                <div className="abyss-status-dashboard">
                    <div className="abyss-status-metric">
                        <div className="metric-header">
                            <span>Complexidade Ativa</span>
                            <span className={isOverComplexity ? 'error-text' : ''}>{totalComplexity} / {maxComplexityBudget}</span>
                        </div>
                        <div className="abyss-budget-bar">
                            <div className={`abyss-budget-fill ${isOverComplexity ? 'over-budget' : ''}`} style={{ width: `${Math.min((totalComplexity / maxComplexityBudget) * 100, 100)}%` }} />
                        </div>
                    </div>

                    <div className="abyss-status-metric">
                        <div className="metric-header">
                            <span>PEv (Mutações Globais)</span>
                            <span className={isOverPev ? 'error-text' : 'success-text'}>{availablePev} / {maxPevBudget}</span>
                        </div>
                        <div className="abyss-budget-bar pev-bar">
                            <div className={`abyss-budget-fill pev-fill ${isOverPev ? 'over-budget' : ''}`} style={{ width: `${Math.min((Math.max(0, availablePev) / maxPevBudget) * 100, 100)}%` }} />
                        </div>
                    </div>
                </div>
            )}

            {activeMode === 'forge' && (
                <>
                    <div className="abyss-category-nav">
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                className={`abyss-category-slot ${activeCategory === cat.id ? 'active' : ''} ${cat.summary !== 'Pendente' && cat.summary !== 'Padrão' && cat.summary !== 'Nenhum' && cat.summary !== 'Nenhuma' ? 'filled' : ''}`}
                                onClick={(e) => { e.preventDefault(); setActiveCategory(cat.id); }}
                            >
                                <span className="slot-title">{cat.title}</span>
                                <span className="slot-summary">{cat.summary}</span>
                            </button>
                        ))}
                    </div>

                    <div className="abyss-active-panel">
                        <h3 className="abyss-panel-title">Selecionando: {categories.find(c => c.id === activeCategory)?.title}</h3>

                        <div className="abyss-options-list grid-view">
                            {activeCategory === 'damage' && ABYSS_DAMAGE_TIERS.map(tier => (
                                <button type="button" key={tier.label} className={`abyss-option-card ${selectedDamage?.label === tier.label ? 'selected' : ''}`} onClick={(e) => { e.preventDefault(); setSelectedDamage(selectedDamage?.label === tier.label ? null : tier); }}>
                                    <div className="abyss-option-main">
                                        <span className="abyss-option-title">{tier.label}</span>
                                        <span className="abyss-option-sub">{tier.dice} de dano</span>
                                    </div>
                                    <div className="abyss-option-badges">
                                        <span className="abyss-badge complexity"><ComplexityIcon /> {tier.complexityCost} Comp</span>
                                        {tier.peCost > 0 && <span className="abyss-badge pe"><PeIcon /> {tier.peCost} PE</span>}
                                    </div>
                                </button>
                            ))}

                            {activeCategory === 'execution' && ABYSS_EXECUTION_STYLES.map(style => (
                                <button type="button" key={style.id} className={`abyss-option-card ${(selectedExecutionStyle?.id === style.id || (!selectedExecutionStyle && style.id === 'standard')) ? 'selected' : ''}`} onClick={(e) => { e.preventDefault(); setSelectedExecutionStyle(style.id === 'standard' ? null : style); }}>
                                    <div className="abyss-option-main"><span className="abyss-option-title">{style.label}</span></div>
                                    <div className="abyss-option-badges">
                                        {style.complexityCost > 0 && <span className="abyss-badge complexity"><ComplexityIcon /> {style.complexityCost} Comp</span>}
                                        {style.peCost > 0 && <span className="abyss-badge pe"><PeIcon /> {style.peCost} PE</span>}
                                    </div>
                                </button>
                            ))}

                            {activeCategory === 'range' && ABYSS_RANGES.map(range => (
                                <button type="button" key={range.label} className={`abyss-option-card ${selectedRange?.label === range.label ? 'selected' : ''}`} onClick={(e) => { e.preventDefault(); setSelectedRange(selectedRange?.label === range.label ? null : range); }}>
                                    <div className="abyss-option-main"><span className="abyss-option-title">{range.label}</span></div>
                                    <div className="abyss-option-badges">
                                        {range.complexityCost > 0 && <span className="abyss-badge complexity"><ComplexityIcon /> {range.complexityCost} Comp</span>}
                                        {range.peCost > 0 && <span className="abyss-badge pe"><PeIcon /> {range.peCost} PE</span>}
                                    </div>
                                </button>
                            ))}

                            {activeCategory === 'conditions' && ABYSS_CONDITIONS.map(cond => (
                                <button type="button" key={cond.id} className={`abyss-option-card ${selectedConditions.includes(cond.id) ? 'selected' : ''}`} onClick={(e) => { e.preventDefault(); toggleArray(setSelectedConditions, cond.id); }}>
                                    <div className="abyss-option-main"><span className="abyss-option-title">{cond.label}</span></div>
                                    <div className="abyss-option-badges">
                                        <span className="abyss-badge complexity"><ComplexityIcon /> {cond.complexityCost} Comp</span>
                                        {cond.peCost > 0 && <span className="abyss-badge pe"><PeIcon /> {cond.peCost} PE</span>}
                                    </div>
                                </button>
                            ))}

                            {activeCategory === 'modifiers' && ABYSS_MODIFIERS.map(mod => (
                                <button type="button" key={mod.id} className={`abyss-option-card ${selectedModifiers.includes(mod.id) ? 'selected' : ''}`} onClick={(e) => { e.preventDefault(); toggleArray(setSelectedModifiers, mod.id); }}>
                                    <div className="abyss-option-main"><span className="abyss-option-title">{mod.label}</span></div>
                                    <div className="abyss-option-badges">
                                        {mod.complexityModifier < 0 && <span className="abyss-badge complexity"><ComplexityIcon /> {mod.complexityModifier} Comp</span>}
                                        {mod.peModifier < 0 && <span className="abyss-badge pe"><PeIcon /> {mod.peModifier} PE</span>}
                                    </div>
                                </button>
                            ))}

                            {activeCategory === 'mutations' && ABYSS_MUTATIONS.map(mut => {
                                const isAlreadySelectedElsewhere = otherAspectsMutations.includes(mut.id);
                                return (
                                    <button type="button" key={mut.id} disabled={isAlreadySelectedElsewhere} className={`abyss-option-card ${selectedMutations.includes(mut.id) ? 'selected' : ''}`} onClick={(e) => { e.preventDefault(); toggleArray(setSelectedMutations, mut.id); }}>
                                        <div className="abyss-option-main">
                                            <span className="abyss-option-title">{mut.label} {isAlreadySelectedElsewhere && <span style={{color: '#f59e0b', fontSize: '0.75em'}}> (Já Ativo)</span>}</span>
                                        </div>
                                        <div className="abyss-option-badges"><span className="abyss-badge pev-cost"><PevCostIcon /> -{mut.pevCost} PEv</span></div>
                                    </button>
                                );
                            })}

                            {activeCategory === 'flaws' && ABYSS_FLAWS.map(flaw => {
                                const isAlreadySelectedElsewhere = otherAspectsFlaws.includes(flaw.id);
                                return (
                                    <button type="button" key={flaw.id} disabled={isAlreadySelectedElsewhere} className={`abyss-option-card ${selectedFlaws.includes(flaw.id) ? 'selected' : ''}`} onClick={(e) => { e.preventDefault(); toggleArray(setSelectedFlaws, flaw.id); }}>
                                        <div className="abyss-option-main">
                                            <span className="abyss-option-title">{flaw.label} {isAlreadySelectedElsewhere && <span style={{color: '#888', fontSize: '0.75em'}}> (Já Ativo)</span>}</span>
                                        </div>
                                        <div className="abyss-option-badges"><span className="abyss-badge pev-gain"><PevGainIcon /> +{flaw.pevGain} PEv</span></div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}

            {activeMode === 'anatomy' && (
                <div className="abyss-active-panel anatomy-mode-panel">
                    {characterSeq > 5 ? (
                        <div style={{ textAlign: 'center', padding: '50px', color: '#888' }}>
                            <h3>Sua carne ainda é mortal.</h3>
                            <p>Sobreviva até a Sequência 5 para despertar a verdadeira anatomia.</p>
                        </div>
                    ) : (
                        <>
                            <div className="abyss-category-nav">
                                {availableSequences.map(seq => (
                                    <button
                                        type="button"
                                        key={`tier-nav-${seq}`}
                                        className={`abyss-category-slot ${activeAnatomyTier === seq ? 'active' : ''}`}
                                        onClick={(e) => { e.preventDefault(); setActiveAnatomyTier(seq); }}
                                    >
                                        <span className="slot-title">Sequência {seq}</span>
                                        <span className="slot-summary">Tier {seq === 5 ? 'Apóstolo' : seq === 4 ? 'Semideus' : seq === 3 ? 'Santo' : 'Anjo'}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="abyss-anatomy-workspace-grid cumulative" style={{ marginTop: '20px' }}>
                                <div className="abyss-anatomy-left-panel">
                                    {[activeAnatomyTier].map(seq => {
                                        const labels = getAnatomyLabels(seq);
                                        const s1Opts = getStep1Options(seq);
                                    const s2Opts = getStep2Options(seq);
                                    const s3Opts = getStep3Options(seq);
                                    const s4Opts = getStep4Options(seq);

                                    return (
                                        <div key={seq} className="anatomy-tier-block" style={{ marginBottom: '40px', borderBottom: '1px solid #333', paddingBottom: '20px' }}>
                                            <h3 style={{ color: '#ff4444', textTransform: 'uppercase', marginBottom: '15px', letterSpacing: '2px', borderLeft: '4px solid #ff4444', paddingLeft: '10px' }}>
                                                BLOCO DA SEQUÊNCIA {seq}
                                            </h3>

                                            <div className="anatomy-step-section">
                                                <div className="step-header">
                                                    <span className="step-number">Passo 1</span>
                                                    <h4>{labels.step1}</h4>
                                                </div>
                                                <p className="step-description">{labels.step1Desc}</p>
                                                <div className="anatomy-options-grid">
                                                    {s1Opts.map(opt => (
                                                        <button
                                                            type="button"
                                                            key={opt.id}
                                                            className={`anatomy-option-card ${selectedSeeds.includes(opt.id) ? 'selected' : ''}`}
                                                            onClick={(e) => { e.preventDefault(); toggleArray(setSelectedSeeds, opt.id); }}
                                                        >
                                                            <div className="option-header-row">
                                                                <span className="option-name">{opt.label}</span>
                                                                <span className="option-cost">{opt.cost > 0 ? `${opt.cost} ${labels.currency}` : 'Gratuito'}</span>
                                                            </div>
                                                            <p className="option-desc">{opt.description}</p>
                                                            {opt.peCost > 0 && <span className="option-pe-badge">{opt.peCost} PE</span>}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="anatomy-step-section">
                                                <div className="step-header">
                                                    <span className="step-number">Passo 2</span>
                                                    <h4>{labels.step2}</h4>
                                                </div>
                                                <p className="step-description">{labels.step2Desc}</p>
                                                <div className="anatomy-options-grid">
                                                    {s2Opts.map(opt => (
                                                        <button
                                                            type="button"
                                                            key={opt.id}
                                                            className={`anatomy-option-card ${selectedSulfurMods.includes(opt.id) ? 'selected' : ''}`}
                                                            onClick={(e) => { e.preventDefault(); toggleArray(setSelectedSulfurMods, opt.id); }}
                                                        >
                                                            <div className="option-header-row">
                                                                <span className="option-name">{opt.label}</span>
                                                                <span className="option-cost">{opt.cost} {labels.currency}</span>
                                                            </div>
                                                            <p className="option-desc">{opt.description}</p>
                                                            {opt.peCost > 0 && <span className="option-pe-badge">{opt.peCost} PE</span>}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="anatomy-step-section">
                                                <div className="step-header">
                                                    <span className="step-number">Passo 3</span>
                                                    <h4>{labels.step3}</h4>
                                                </div>
                                                <p className="step-description">{labels.step3Desc}</p>
                                                <div className="anatomy-options-grid">
                                                    {s3Opts.map(opt => (
                                                        <button
                                                            type="button"
                                                            key={opt.id}
                                                            className={`anatomy-option-card ${selectedBodyMods.includes(opt.id) ? 'selected' : ''}`}
                                                            onClick={(e) => { e.preventDefault(); toggleArray(setSelectedBodyMods, opt.id); }}
                                                        >
                                                            <div className="option-header-row">
                                                                <span className="option-name">{opt.label}</span>
                                                                <span className="option-cost">{opt.cost} {labels.currency}</span>
                                                            </div>
                                                            <p className="option-desc">{opt.description}</p>
                                                            {opt.peCost > 0 && <span className="option-pe-badge">{opt.peCost} PE</span>}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="anatomy-step-section">
                                                <div className="step-header">
                                                    <span className="step-number">Passo 4</span>
                                                    <h4>{labels.step4}</h4>
                                                </div>
                                                <p className="step-description">{labels.step4Desc}</p>
                                                <div className="anatomy-options-grid">
                                                    {s4Opts.map(opt => {
                                                        const isSelected = selectedBuildFlaws.includes(opt.id);
                                                        const isDisabled = !isSelected && selectedBuildFlaws.filter(fid => s4Opts.some(s4 => s4.id === fid)).length >= 2;
                                                        return (
                                                            <button
                                                                type="button"
                                                                key={opt.id}
                                                                disabled={isDisabled}
                                                                className={`anatomy-option-card flaw-card ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
                                                                onClick={(e) => { e.preventDefault(); toggleArray(setSelectedBuildFlaws, opt.id); }}
                                                            >
                                                                <div className="option-header-row">
                                                                    <span className="option-name">{opt.label}</span>
                                                                    <span className="option-bonus">+{opt.pointsGranted} {labels.currency}</span>
                                                                </div>
                                                                <p className="option-desc">{opt.description}</p>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="abyss-anatomy-right-panel">
                                <div className="abyss-anatomy-dashboard">
                                    <h4>Resumo da Árvore de Mutação</h4>
                                    <div className="anatomy-metric-row">
                                        <div className="anatomy-stat-card">
                                            <span className="stat-label">Orçamento Global</span>
                                            <span className="stat-value">{maxAnatomyPoints} PM</span>
                                        </div>
                                        <div className="anatomy-stat-card">
                                            <span className="stat-label">Gastos</span>
                                            <span className={`stat-value ${isOverAnatomyBudget ? 'error-text' : 'success-text'}`}>
                                                {pointsSpent} PM
                                            </span>
                                        </div>
                                        <div className="anatomy-stat-card">
                                            <span className="stat-label">Restante</span>
                                            <span className={`stat-value ${isOverAnatomyBudget ? 'error-text' : ''}`}>
                                                {remainingAnatomyPoints} PM
                                            </span>
                                        </div>
                                    </div>
                                    <div className="anatomy-validations-box">
                                        {selectedSeeds.length === 0 && <div className="validation-error">⚠️ Escolha ao menos um Núcleo Primordial.</div>}
                                        {isOverAnatomyBudget && <div className="validation-error">⚠️ Pontos globais excedidos!</div>}
                                        {isMaxFlawsExceeded && <div className="validation-error">⚠️ Excedeu o máximo de 2 Fardos por tier.</div>}
                                        {isAnatomyValid && <div className="validation-success">✔️ Árvore de Anatomia estruturada.</div>}
                                    </div>
                                </div>

                                {/* Logs Terminal */}
                                <div className="anatomy-logs-section">
                                    <div className="logs-header">
                                        <h4>Terminal de Resonância</h4>
                                        <button
                                            type="button"
                                            className="clear-logs-btn"
                                            onClick={(e) => { e.preventDefault(); setAnatomyLogs([]); }}
                                        >
                                            Limpar
                                        </button>
                                    </div>
                                    <div className="abyss-logs-terminal">
                                        {anatomyLogs.map((log, idx) => (
                                            <div key={idx} className="log-line">{log}</div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        </>
                    )}
                </div>
            )}

            {activeMode === 'cult' && (
                <div className="abyss-cult-placeholder" style={{ padding: '60px', textAlign: 'center', minHeight: '300px' }}>
                    <h3 style={{ color: '#ff4444', fontSize: '1.8rem', marginBottom: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CultIcon /> O Culto do Sangue
                    </h3>
                    <p style={{ color: '#888', fontSize: '1.1rem' }}>Sua legião de adoradores aguarda. A gestão de Bairros, Seguidores e Rituais será manifestada aqui.</p>
                </div>
            )}

            {/* Input para o Nome Customizado (Apenas antes de salvar, pra ficar limpo) */}
            <div className="abyss-name-input-wrapper">
                <label htmlFor="abyss-anomaly-name" className="abyss-input-label">Nome da Anomalia Abissal</label>
                <input
                    type="text"
                    id="abyss-anomaly-name"
                    placeholder="Ex: Garras do Abismo Sombrio..."
                    value={anomalyName}
                    onChange={(e) => setAnomalyName(e.target.value)}
                    className="abyss-name-input"
                />
            </div>

            {/* Resumo Contínuo (Preview Text) e Botão de Salvar */}
            <div className="abyss-builder-footer">
                <div className="abyss-preview-area">
                    <span className="abyss-preview-label">Resumo do Poder Atual:</span>
                    <div className="abyss-preview-card">
                        <h4 className="abyss-preview-name">{anomalyName.trim() || 'Nova Anomalia Abissal'}</h4>
                        <div className="abyss-preview-desc">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{generatedDescription}</ReactMarkdown>
                        </div>
                    </div>
                </div>

                <div className="abyss-action-bar">
                    <div className="abyss-action-info">
                        <div className="abyss-final-cost">
                            Custo de Ativação: <span className="abyss-highlight-pe">{totalPeCost} PE</span> (Ecos de Malícia)
                        </div>
                        <div className="abyss-validations">
                            {!hasAnySelection && <span className="validation-error">⚠️ Selecione propriedades no painel acima.</span>}
                            {isOverComplexity && <span className="validation-error">⚠️ Complexidade Excedida. Remova efeitos ou diminua o dano.</span>}
                            {isOverPev && <span className="validation-error">⚠️ Saldo de PEv Negativo. Selecione mais Fraquezas.</span>}
                            {isValid && <span className="validation-success">✔️ Anomalia pronta para a forja.</span>}
                        </div>
                    </div>

                    <button
                        type="button"
                        className="abyss-consecrate-btn"
                        disabled={!isValid || !onSave}
                        onClick={(e) => {
                            e.preventDefault();
                            if (isValid && onSave) onSave({ name: anomalyName.trim() || 'Anomalia Abissal', description: generatedDescription });
                        }}
                    >
                        {initialAspect ? 'Atualizar Carne' : 'Consagrar Anomalia'}
                    </button>
                </div>
            </div>

            {promotionOverlay && promotionOverlay.active && (
                <div className="abyss-promotion-overlay">
                    <div className="promotion-overlay-backdrop" />
                    <div className="promotion-overlay-content">
                        <div className="corruption-glitch-text" data-text={promotionOverlay.title}>
                            {promotionOverlay.title}
                        </div>
                        <p className="promotion-message-text">
                            {promotionOverlay.text}
                        </p>
                        <div className="abyss-loading-spinner">
                            <div className="blood-drip" />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
