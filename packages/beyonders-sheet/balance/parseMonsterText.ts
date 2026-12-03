import type { Attributes, EnemyAttack, EnemyAbility } from '../types';

export const parseMonsterText = (text: string) => {
    const lines = text.split('\n');
    
    // Initial structures
    const attributes: Attributes = {
        forca: 3,
        destreza: 3,
        vigor: 3,
        carisma: 2,
        manipulacao: 2,
        autocontrole: 2,
        percepcao: 3,
        inteligencia: 2,
        raciocinio: 2,
        espiritualidade: 1
    };
    
    const skills = {
        vontade: 3,
        vigor: 3,
        percepcao: 3,
        inteligencia: 2,
        raciocinio: 2
    };

    let name = '';
    let description = '';
    let threatLevel: 'Baixa' | 'Média' | 'Alta' | 'Crítica' = 'Média';
    let recommendedSequence = '';
    let healthPoints = 20;
    let initiative = 3;
    let initiativeBreakdown = '';
    let defense = 3;
    let defenseBreakdown = '';
    let absorption = 3;
    let absorptionBreakdown = '';
    let movement = 6;
    let espiritualidade = 1;
    
    const attacks: EnemyAttack[] = [];
    const abilities: EnemyAbility[] = [];
    const vulnerabilities: string[] = [];
    const weaknesses: string[] = [];
    let notes = '';

    // Regex patterns (tested on clean strings without asterisks)
    const threatRegex = /(?:Nível de Perigo|Perigo|Ameaça):\s*([a-zA-Záàâãéèêíïóôõöúç]+)/i;
    const sequenceRegex = /(?:Seq\.|Sequência|Desafio para Seq\.)\s*(\d+)/i;
    const hpRegex = /(?:Vitalidade|PV|Pontos de Vida):\s*(\d+)/i;
    const pvAlternativeRegex = /(\d+)\s*PV/i;
    const defenseRegex = /Defesa:\s*(\d+)(?:\s*\((.*?)\))?/i;
    const absorptionRegex = /Absorção:\s*(\d+)(?:\s*\((.*?)\))?/i;
    const movementRegex = /(?:Movimento|Deslocamento):\s*(\d+)/i;

    // Attributes regexes
    const forcaRegex = /Força\s*(\d+)/i;
    const destrezaRegex = /Destreza\s*(\d+)/i;
    const vigorRegex = /Vigor\s*(\d+)/i;
    const carismaRegex = /Carisma\s*(\d+)/i;
    const manipulacaoRegex = /Manipulação\s*(\d+)/i;
    const autocontroleRegex = /(?:Autocontrole|Vontade)\s*(\d+)/i;
    const percepcaoRegex = /Percepção\s*(\d+)/i;
    const inteligenciaRegex = /Inteligência\s*(\d+)/i;
    const raciocinioRegex = /Raciocínio\s*(\d+)/i;
    const espiritualidadeRegex = /Espiritualidade:\s*(\d+)/i;

    // Helper to map threat string
    const mapThreat = (val: string): 'Baixa' | 'Média' | 'Alta' | 'Crítica' => {
        const v = val.toLowerCase();
        if (v.includes('baix')) return 'Baixa';
        if (v.includes('méd') || v.includes('med')) return 'Média';
        if (v.includes('alt')) return 'Alta';
        if (v.includes('crít') || v.includes('crit')) return 'Crítica';
        return 'Média';
    };

    let currentSection = ''; // 'attributes', 'abilities', 'tactics', etc.
    let currentItem: any = null;  // For parsing multi-line attacks/abilities

    const flushCurrentItem = () => {
        if (currentItem) {
            if (currentItem.isAttack) {
                attacks.push({
                    name: currentItem.name,
                    dicePool: currentItem.dicePool || 3,
                    damage: currentItem.damage || '1d6',
                    qualities: currentItem.qualities || '',
                    notes: currentItem.notes || ''
                });
            } else {
                abilities.push({
                    name: currentItem.name,
                    actionType: currentItem.actionType || 'Passivo',
                    description: currentItem.description || '',
                    effects: currentItem.effects || ''
                });
            }
            currentItem = null;
        }
    };

    for (let i = 0; i < lines.length; i++) {
        const rawLine = lines[i];
        const line = rawLine.replace(/\*/g, '').trim(); // Remove all asterisks for simple parsing
        if (!line) continue;

        // Title detection
        if (rawLine.trim().startsWith('#')) {
            flushCurrentItem();
            let nameMatch = line.match(/^(?:#\s*)?(?:FICHA DE AMEAÇA|AMEAÇA):\s*(.*)/i);
            if (!nameMatch) {
                nameMatch = line.match(/^#\s*(.*)/);
            }
            if (nameMatch) {
                name = nameMatch[1].trim();
            }
            continue;
        }

        // Threat & sequence line (e.g. *Nível de Perigo: Médio...*)
        if (line.toLowerCase().includes('perigo:') || line.toLowerCase().includes('ameaça:')) {
            flushCurrentItem();
            const threatMatch = line.match(threatRegex);
            if (threatMatch) {
                threatLevel = mapThreat(threatMatch[1]);
            }
            const seqMatch = line.match(sequenceRegex);
            if (seqMatch) {
                recommendedSequence = `Sequência ${seqMatch[1]}`;
            }
            
            // Description can be the rest of the text inside parentheses
            const descMatch = line.match(/\((.*?)\)/);
            if (descMatch) {
                description = descMatch[1];
            }
            continue;
        }

        // Check for sections headers
        if (line.toLowerCase().includes('atributos:')) {
            flushCurrentItem();
            currentSection = 'attributes';
            continue;
        }
        if (line.toLowerCase().includes('habilidades e poderes:') || line.toLowerCase().includes('habilidades:') || line.toLowerCase().includes('poderes:')) {
            flushCurrentItem();
            currentSection = 'abilities';
            continue;
        }
        if (line.toLowerCase().includes('tática de combate:') || line.toLowerCase().includes('táticas:') || line.toLowerCase().includes('tática:')) {
            flushCurrentItem();
            currentSection = 'tactics';
            const tatContent = line.replace(/^(?:tática de combate|táticas|tática):\s*/i, '').trim();
            if (tatContent) {
                notes = tatContent;
            }
            continue;
        }

        // Parse section specific or line-by-line attributes
        if (currentSection === 'attributes') {
            // Match attributes
            const fMatch = line.match(forcaRegex); if (fMatch) attributes.forca = parseInt(fMatch[1]);
            const dMatch = line.match(destrezaRegex); if (dMatch) attributes.destreza = parseInt(dMatch[1]);
            const vMatch = line.match(vigorRegex); if (vMatch) {
                attributes.vigor = parseInt(vMatch[1]);
                skills.vigor = parseInt(vMatch[1]);
            }
            const cMatch = line.match(carismaRegex); if (cMatch) attributes.carisma = parseInt(cMatch[1]);
            const mMatch = line.match(manipulacaoRegex); if (mMatch) attributes.manipulacao = parseInt(mMatch[1]);
            
            const aMatch = line.match(autocontroleRegex);
            if (aMatch) {
                attributes.autocontrole = parseInt(aMatch[1]);
                skills.vontade = parseInt(aMatch[1]); // Map Vontade to skills.vontade
            }
            
            const pMatch = line.match(percepcaoRegex); if (pMatch) {
                attributes.percepcao = parseInt(pMatch[1]);
                skills.percepcao = parseInt(pMatch[1]);
            }
            const iMatch = line.match(inteligenciaRegex); if (iMatch) {
                attributes.inteligencia = parseInt(iMatch[1]);
                skills.inteligencia = parseInt(iMatch[1]);
            }
            const rMatch = line.match(raciocinioRegex); if (rMatch) {
                attributes.raciocinio = parseInt(rMatch[1]);
                skills.raciocinio = parseInt(rMatch[1]);
            }
            
            const espMatch = line.match(espiritualidadeRegex);
            if (espMatch) {
                attributes.espiritualidade = parseInt(espMatch[1]);
                espiritualidade = parseInt(espMatch[1]);
            } else if (line.toLowerCase().includes('espiritualidade')) {
                const numberOnly = line.replace(/[^\d]/g, '');
                if (numberOnly) {
                    attributes.espiritualidade = parseInt(numberOnly);
                    espiritualidade = parseInt(numberOnly);
                }
            }

            // Stats inside attributes block
            const hpMatch = line.match(hpRegex) || line.match(pvAlternativeRegex);
            if (hpMatch) {
                healthPoints = parseInt(hpMatch[1]);
            }
            
            // Handle combined line: Defesa: 7 (Esquiva Tática) | Absorção: 4 (Máscara de gás...)
            const parts = line.split('|');
            for (const part of parts) {
                const defMatch = part.match(defenseRegex);
                if (defMatch) {
                    defense = parseInt(defMatch[1]);
                    if (defMatch[2]) defenseBreakdown = defMatch[2].trim();
                }
                const absMatch = part.match(absorptionRegex);
                if (absMatch) {
                    absorption = parseInt(absMatch[1]);
                    if (absMatch[2]) absorptionBreakdown = absMatch[2].trim();
                }
            }

            const movMatch = line.match(movementRegex);
            if (movMatch) {
                movement = parseInt(movMatch[1]);
            }
            continue;
        }

        if (currentSection === 'tactics') {
            notes += (notes ? '\n' : '') + line;
            continue;
        }

        // Abilities and Powers section parsing
        if (currentSection === 'abilities') {
            // Check if line starts with a list item and is not indented (so it's a main bullet point)
            const isNewItem = (rawLine.trim().startsWith('-') || rawLine.trim().startsWith('*') || rawLine.trim().startsWith('•')) && 
                              !/^\s+/.test(rawLine) && 
                              rawLine.includes('**');
                              
            if (isNewItem) {
                flushCurrentItem();
                
                // Parse bullet point name: e.g. - **Imunidade Tóxica (Passivo):** Ele respira...
                // Handle colon inside/outside bold marks
                const titleMatch = rawLine.match(/^(?:-|\*|•)\s*\*\*(.*?)\*\*(?::)?\s*(.*)/);
                if (titleMatch) {
                    let fullTitle = titleMatch[1].trim();
                    if (fullTitle.endsWith(':')) {
                        fullTitle = fullTitle.slice(0, -1).trim();
                    }
                    const restText = titleMatch[2].replace(/\*/g, '').trim(); // Remove asterisks from description text
                    
                    // Detect name and action type from title
                    let namePart = fullTitle;
                    let actionTypePart: 'Ação Principal' | 'Ação Livre' | 'Reação' | 'Passivo' | 'Ação de Movimento' = 'Passivo'; // default
                    
                    const actionTypeMatch = fullTitle.match(/(.*?)\((.*?)\)/);
                    if (actionTypeMatch) {
                        namePart = actionTypeMatch[1].trim();
                        const typeText = actionTypeMatch[2].toLowerCase();
                        if (typeText.includes('passiv')) actionTypePart = 'Passivo';
                        else if (typeText.includes('reaç') || typeText.includes('reac')) actionTypePart = 'Reação';
                        else if (typeText.includes('principal') || typeText.includes('primari')) actionTypePart = 'Ação Principal';
                        else if (typeText.includes('movimento') || typeText.includes('deslocamento')) actionTypePart = 'Ação de Movimento';
                        else if (typeText.includes('livre') || typeText.includes('bônus') || typeText.includes('bonus') || typeText.includes('bónus')) actionTypePart = 'Ação Livre';
                    }
                    
                    currentItem = {
                        name: namePart,
                        actionType: actionTypePart,
                        description: restText,
                        effects: '',
                        isAttack: false,
                        notes: restText
                    };
                }
            } else if (currentItem) {
                // We are inside sub-lines of an ability/attack
                // Clean any leading dashes/bullets from sublines like: - Teste: ...
                const subLine = line.replace(/^[-•\s\*]*/, '').trim();
                
                // Check if it lists attack/damage
                const attackMatch = subLine.match(/^(?:Ataque|Testar):\s*(.*)/i);
                const damageMatch = subLine.match(/^Dano:\s*(.*)/i);
                const testMatch = subLine.match(/^(?:Teste):\s*(.*)/i);
                const effectMatch = subLine.match(/^(?:Efeito):\s*(.*)/i);
                
                if (attackMatch) {
                    currentItem.isAttack = true;
                    // Extract dice pool: e.g. 8 dados
                    const diceMatch = attackMatch[1].match(/(\d+)\s*dados/i);
                    if (diceMatch) {
                        currentItem.dicePool = parseInt(diceMatch[1]);
                    } else {
                        const rawNumber = attackMatch[1].replace(/[^\d]/g, '');
                        if (rawNumber) currentItem.dicePool = parseInt(rawNumber);
                    }
                    // Capture qualities from parentheses
                    const parenMatch = attackMatch[1].match(/\((.*?)\)/);
                    if (parenMatch) {
                        currentItem.qualities = parenMatch[1].trim();
                    }
                } else if (damageMatch) {
                    currentItem.isAttack = true;
                    currentItem.damage = damageMatch[1].trim();
                } else if (testMatch) {
                    currentItem.effects = (currentItem.effects ? currentItem.effects + '\n' : '') + `Teste: ${testMatch[1].trim()}`;
                } else if (effectMatch) {
                    currentItem.effects = (currentItem.effects ? currentItem.effects + '\n' : '') + `Efeito: ${effectMatch[1].trim()}`;
                } else {
                    // Normal description continuation
                    if (currentItem.isAttack) {
                        currentItem.notes = (currentItem.notes ? currentItem.notes + '\n' : '') + subLine;
                    } else {
                        currentItem.description = (currentItem.description ? currentItem.description + '\n' : '') + subLine;
                    }
                }
            }
        }
    }
    
    flushCurrentItem();

    // Reconstruct creatureSkills
    const creatureSkills = [
        { name: 'Vontade', attr: 'Autocontrole', points: skills.vontade },
        { name: 'Vigor', attr: 'Vigor', points: skills.vigor },
        { name: 'Percepção', attr: 'Percepção', points: skills.percepcao },
        { name: 'Inteligência', attr: 'Inteligência', points: skills.inteligencia },
        { name: 'Raciocínio', attr: 'Inteligência', points: skills.raciocinio }
    ];

    return {
        name,
        description,
        threatLevel,
        recommendedSequence,
        attributes,
        espiritualidade,
        skills,
        creatureSkills,
        healthPoints,
        initiative,
        initiativeBreakdown,
        defense,
        defenseBreakdown,
        absorption,
        absorptionBreakdown,
        movement,
        attacks,
        abilities,
        vulnerabilities,
        weaknesses,
        notes
    };
};
