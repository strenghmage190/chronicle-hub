export function computeFormulaMaxForCharacter(character: any, formula?: string): number | undefined {
  if (!formula) return undefined;
  const raw = character || {};
  const attrsCandidate = raw.attributes || raw.attrs || raw;

  const readAttr = (key: string): number | undefined => {
    if (!attrsCandidate) return undefined;

    // Normalize key for search
    const nKey = norm(key);

    // Helper to search in arrays like character.attributes.fisicos
    const searchInArray = (arr: any[]) => {
      if (!Array.isArray(arr)) return undefined;
      const found = arr.find(item => norm(item.name || item.label || "") === nKey);
      return (found && typeof found.value === 'number') ? found.value : undefined;
    };

    // 1. Search in common category arrays (PRIORITY for new sheet)
    const categories = ['fisicos', 'sociais', 'mentais', 'espiritual', 'physical', 'social', 'mental', 'spiritual'];
    for (const cat of categories) {
      const val = searchInArray((attrsCandidate as any)[cat]);
      if (typeof val === 'number') return val;
    }

    // 2. Direct check on candidates (legacy or flat objects)
    const candidates = [key, key.replace(/[^a-z]/g, ''),
      key === 'destreza' ? 'dexterity' : key === 'inteligencia' ? 'intelligence' : key === 'forca' ? 'strength' : key === 'vigor' ? 'vigor' : key === 'carisma' ? 'charisma' : key === 'manipulacao' ? 'manipulation' : key === 'autocontrole' ? 'composure' : key === 'percepcao' ? 'perception' : key === 'raciocinio' ? 'reasoning' : undefined
    ].filter(Boolean) as string[];

    for (const c of candidates) {
      if (typeof (attrsCandidate as any)[c] === 'number') return (attrsCandidate as any)[c];
    }

    // 3. Fallback to legacy nested objects
    for (const c of candidates) {
      if (attrsCandidate.attributes && typeof attrsCandidate.attributes[c] === 'number') return attrsCandidate.attributes[c];
      if (attrsCandidate.physical && typeof attrsCandidate.physical[c] === 'number') return attrsCandidate.physical[c];
      if (attrsCandidate.mental && typeof attrsCandidate.mental[c] === 'number') return attrsCandidate.mental[c];
    }

    return undefined;
  };
  if (!attrsCandidate) return undefined;

  const norm = (s: string) => s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9\s]/gi, '')
    .toLowerCase()
    .trim();

  const getMaestriaLimit = (seq: number): number => {
    if (seq >= 8) return 1;
    if (seq >= 6) return 2;
    if (seq >= 4) return 3;
    if (seq >= 2) return 4;
    if (seq >= 1) return 5;
    return 1;
  };

  const mapping: Record<string, string> = {
    'forca': 'forca', 'força': 'forca', 'destreza': 'destreza', 'vigor': 'vigor',
    'carisma': 'carisma', 'manipulacao': 'manipulacao', 'manipulação': 'manipulacao',
    'autocontrole': 'autocontrole', 'percepcao': 'percepcao', 'percepção': 'percepcao',
    'inteligencia': 'inteligencia', 'inteligência': 'inteligencia', 'raciocinio': 'raciocinio', 'raciocínio': 'raciocinio',
    'espiritualidade': 'espiritualidade',
    'presenca': 'carisma', 'presença': 'carisma'
  };

  const prepared = formula.replace(/\-/g, '+-');
  const parts = prepared.split('+').map(p => p.trim()).filter(Boolean);
  let sum = 0;
  for (const part of parts) {
    const num = parseInt(part, 10);
    if (!isNaN(num)) { sum += num; continue; }

    const n = norm(part);
    if (n === 'maestria') {
      sum += getMaestriaLimit(character.sequence || 9);
      continue;
    }

    if (n.includes('sequencia') || n.includes('sequence') || n === 'seq' || n === '-seq') {
      const seqVal = Number(character.sequence) || 9;
      if (part.startsWith('-')) {
        sum -= seqVal;
      } else {
        sum += seqVal;
      }
      continue;
    }

    if (n.includes('sorte') || n.includes('luck')) {
      const luckVal = typeof character.luckRating === 'number' ? character.luckRating : (typeof character.luckPoints === 'number' ? character.luckPoints : 0);
      sum += luckVal;
      continue;
    }

    let found = false;
    for (const key of Object.keys(mapping)) {
      if (n.includes(norm(key))) {
        const attrKey = mapping[key];
        const val = readAttr(attrKey);
        if (typeof val === 'number') { sum += val; found = true; break; }
        const altVal = readAttr(attrKey === 'destreza' ? 'dexterity' : attrKey === 'inteligencia' ? 'intelligence' : attrKey);
        if (typeof altVal === 'number') { sum += altVal; found = true; break; }
      }
    }
    if (!found) {
      const readSkill = (key: string): number | undefined => {
        const skills = character.habilidades || {};
        const searchInList = (list: any[]) => {
          if (!Array.isArray(list)) return undefined;
          const foundSkill = list.find(item => norm(item.name || item.label || "") === norm(key));
          return (foundSkill && typeof (foundSkill.points ?? foundSkill.value ?? foundSkill.pts) === 'number')
            ? (foundSkill.points ?? foundSkill.value ?? foundSkill.pts)
            : undefined;
        };
        for (const group of ['gerais', 'sociais', 'investigativas']) {
          const val = searchInList(skills[group]);
          if (typeof val === 'number') return val;
        }
        return undefined;
      };

      const skillVal = readSkill(part.replace(/^-/, ''));
      if (typeof skillVal === 'number') {
        if (part.startsWith('-')) {
          sum -= skillVal;
        } else {
          sum += skillVal;
        }
        found = true;
      }
    }
  }
  return sum > 0 ? sum : undefined;
}
