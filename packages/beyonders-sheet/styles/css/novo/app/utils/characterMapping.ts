import { canonicalPathwayName } from "../../../../../data/pathwayChoices";
import { characterData as fallbackData } from "../data/characterData";
import { initialHabilidadesState } from "../../../../../constants";
import { caminhosData } from "../../../../../data/beyonders-data";
import type { AncorasData } from "../components/AncorasTabContent";

export const ATTR_KEY: Record<string, string> = {
  FOR: 'forca', DES: 'destreza', VIG: 'vigor', CAR: 'carisma',
  MAN: 'manipulacao', AUT: 'autocontrole', PER: 'percepcao',
  INT: 'inteligencia', RAC: 'raciocinio', ESP: 'espiritualidade',
};

export const ATTR_TOKENS = new Set([
  'forca',
  'destreza',
  'vigor',
  'carisma',
  'manipulacao',
  'autocontrole',
  'percepcao',
  'inteligencia',
  'raciocinio',
  'espiritualidade',
]);

export const ATTR_KEYS_FOR_AWAKENING = [
  'forca',
  'destreza',
  'vigor',
  'carisma',
  'manipulacao',
  'autocontrole',
  'percepcao',
  'inteligencia',
  'raciocinio',
] as const;

export const normalizeSkillName = (value: string | undefined | null) =>
  (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export function canonicalSkillName(name: string): string {
  const normalized = normalizeSkillName(name);
  if (normalized === 'empatia c/ animais' || normalized === 'empatia com animais') return 'Empatia com Animais';
  if (normalized === 'oficios') return 'Ofícios';
  if (normalized === 'prontidao') return 'Prontidão';
  if (normalized === 'expressao') return 'Expressão';
  if (normalized === 'intimidacao') return 'Intimidação';
  if (normalized === 'labia') return 'Lábia';
  if (normalized === 'conducao') return 'Condução';
  if (normalized === 'sobrevivencia') return 'Sobrevivência';
  if (normalized === 'academicos') return 'Acadêmicos';
  if (normalized === 'ciencia') return 'Ciência';
  if (normalized === 'investigacao') return 'Investigação';
  if (normalized === 'financas') return 'Finanças';
  if (normalized === 'politica') return 'Política';
  if (normalized === 'religiao') return 'Religião';
  if (normalized === 'provocacao') return 'Provocação';
  if (normalized === 'seducao') return 'Sedução';
  if (normalized === 'disfarce') return 'Disfarce';
  return name;
}

export function getAttrValue(attrs: Record<string, number> | undefined, abbr: string): number {
  if (!attrs) return 0;
  // Try 3-letter abbreviation map first (FOR, DES, PER, ...)
  const mapped = ATTR_KEY[abbr?.toUpperCase()];
  if (mapped !== undefined) return attrs[mapped] ?? 0;
  // Try NFD-normalised lowercase to handle accented full names (e.g. 'Força' → 'forca')
  const normalized = abbr?.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return attrs[normalized] ?? 0;
}

export function mapSkillsGerais(
  raw: any[] | undefined,
  attrs: Record<string, number> | undefined,
) {
  const rawArray = Array.isArray(raw) ? raw : [];
  if (rawArray.length === 0) return fallbackData.skillsGerais;

  const mapped = fallbackData.skillsGerais.map(fallbackSkill => {
    const h = rawArray.find(r => canonicalSkillName(r.name) === canonicalSkillName(fallbackSkill.name));
    const pts = h ? (h.pts ?? h.points ?? 0) : 0;
    return { name: fallbackSkill.name, attr: fallbackSkill.attr, pts, total: getAttrValue(attrs, fallbackSkill.attr) + pts };
  });

  rawArray.forEach(h => {
    const name = canonicalSkillName(h.name);
    if (!mapped.some(m => canonicalSkillName(m.name) === name)) {
      const pts = h.pts ?? h.points ?? 0;
      mapped.push({ name, attr: h.attr, pts, total: getAttrValue(attrs, h.attr) + pts });
    }
  });
  return mapped;
}

export function mapSkillsSociais(
  raw: any[] | undefined,
  attrs: Record<string, number> | undefined,
) {
  const rawArray = Array.isArray(raw) ? raw : [];
  if (rawArray.length === 0) return fallbackData.skillsSociais;

  const mapped = fallbackData.skillsSociais.map(fallbackSkill => {
    const h = rawArray.find(r => canonicalSkillName(r.name) === canonicalSkillName(fallbackSkill.name));
    const pts = h ? (h.pts ?? h.points ?? 0) : 0;
    return { name: fallbackSkill.name, attr: fallbackSkill.attr, pts, total: getAttrValue(attrs, fallbackSkill.attr) + pts };
  });

  rawArray.forEach(h => {
    const name = canonicalSkillName(h.name);
    if (!mapped.some(m => canonicalSkillName(m.name) === name)) {
      const pts = h.pts ?? h.points ?? 0;
      mapped.push({ name, attr: h.attr, pts, total: getAttrValue(attrs, h.attr) + pts });
    }
  });
  return mapped;
}

export function mapSkillsInvestigativas(
  raw: any[] | undefined,
  attrs: Record<string, number> | undefined,
) {
  const rawArray = Array.isArray(raw) ? raw : [];
  if (rawArray.length === 0) return fallbackData.skillsInvestigativas;

  const mapped = fallbackData.skillsInvestigativas.map(fallbackSkill => {
    const h = rawArray.find(r => canonicalSkillName(r.name) === canonicalSkillName(fallbackSkill.name));
    if (h) {
      const pts = h.pts ?? h.points ?? 0;
      const rawMaxPts = h.maxPts ?? h.maxPontos ?? h.max_points ?? h.pontos ?? pts;
      const especializacao = h.especializacao ?? h.especialização ?? h.specialization ?? h.specialisation ?? null;
      return {
        name: fallbackSkill.name,
        attr: fallbackSkill.attr,
        pts,
        maxPts: Math.max(rawMaxPts, pts),
        total: getAttrValue(attrs, fallbackSkill.attr) + pts,
        ...(typeof especializacao === 'string' && especializacao.trim() !== '' ? { especializacao: especializacao.trim() } : {})
      };
    } else {
      return {
        name: fallbackSkill.name,
        attr: fallbackSkill.attr,
        pts: 0,
        maxPts: 0,
        total: getAttrValue(attrs, fallbackSkill.attr)
      };
    }
  });

  rawArray.forEach(h => {
    const name = canonicalSkillName(h.name);
    if (!mapped.some(m => canonicalSkillName(m.name) === name)) {
      const pts = h.pts ?? h.points ?? 0;
      const rawMaxPts = h.maxPts ?? h.maxPontos ?? h.max_points ?? h.pontos ?? pts;
      const especializacao = h.especializacao ?? h.especialização ?? h.specialization ?? h.specialisation ?? null;
      mapped.push({
        name,
        attr: h.attr,
        pts,
        maxPts: Math.max(rawMaxPts, pts),
        total: getAttrValue(attrs, h.attr) + pts,
        ...(typeof especializacao === 'string' && especializacao.trim() !== '' ? { especializacao: especializacao.trim() } : {})
      });
    }
  });
  return mapped;
}

export function getPrimaryPathway(agent: any): string {
  const raw = (
    agent?.character?.pathways?.primary ??
    (Array.isArray(agent?.character?.pathway)
      ? agent.character.pathway[0]
      : agent?.character?.pathway) ??
    ''
  );

  const token = String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();

  if (!token || token === 'MUNDANO' || token === 'SEM CAMINHO' || token === 'NONE') {
    return '';
  }

  return canonicalPathwayName(String(raw));
}

export function hasMagicData(value: any): boolean {
  if (!value || typeof value !== 'object') return false;
  const rituals = Array.isArray(value.rituais) ? value.rituais : [];
  const particles = value.particles ?? {};
  return (
    rituals.length > 0 ||
    ['innate', 'universal', 'studied', 'revelation'].some(
      (key) => Array.isArray((particles as any)[key]) && (particles as any)[key].length > 0,
    )
  );
}

export function buildMagicFromLegacy(agent: any, ch: any) {
  const legacyRituals = Array.isArray(ch?.rituais)
    ? ch.rituais
    : Array.isArray(agent?.rituais)
      ? agent.rituais
      : [];
  const legacyParticles = Array.isArray(ch?.learnedParticles)
    ? ch.learnedParticles
    : Array.isArray(agent?.learnedParticles)
      ? agent.learnedParticles
      : [];

  if (legacyRituals.length === 0 && legacyParticles.length === 0) return null;

  const grouped = {
    innate: [] as any[],
    universal: [] as any[],
    studied: [] as any[],
    revelation: [] as any[],
  };

  legacyParticles.forEach((raw: any, idx: number) => {
    const parsedId = typeof raw?.id === 'number' ? raw.id : Number(raw?.id);
    const particle = {
      ...raw,
      id: Number.isFinite(parsedId) ? parsedId : -(idx + 1),
      type: raw?.type ?? raw?.category ?? 'Função',
      palavra: raw?.palavra ?? raw?.word ?? '',
      acquisitionMethod:
        raw?.acquisitionMethod ??
        (raw?.isDomain ? 'innate' : (raw?.domain === 'Universal' ? 'universal' : 'study')),
    };

    if (particle.acquisitionMethod === 'universal') grouped.universal.push(particle);
    else if (particle.acquisitionMethod === 'revelation') grouped.revelation.push(particle);
    else if (particle.isDomain || particle.acquisitionMethod === 'innate') grouped.innate.push(particle);
    else grouped.studied.push(particle);
  });

  return {
    rituais: legacyRituals,
    particles: grouped,
  };
}

export function hasAntecedentesData(value: any): boolean {
  if (!value || typeof value !== 'object') return false;
  const backgrounds = Array.isArray(value.backgrounds) ? value.backgrounds : [];
  const afiliacoes = Array.isArray(value.afiliacoes) ? value.afiliacoes : [];
  return backgrounds.length > 0 || afiliacoes.length > 0;
}

export function buildAntecedentesFromLegacy(agent: any) {
  const rawBackgrounds = agent?.backgrounds;
  const rawAfiliacoes = Array.isArray(agent?.afiliacoes) ? agent.afiliacoes : [];

  const backgrounds: Array<{ id: string; name: string; points: number; description: string }> = [];
  const pushBackground = (id: string, name: string, points: number, description = '') => {
    const safePoints = Math.max(0, Number(points || 0));
    if (safePoints <= 0) return;
    backgrounds.push({ id, name, points: safePoints, description });
  };

  if (rawBackgrounds && typeof rawBackgrounds === 'object') {
    pushBackground('aliados', 'Aliados', rawBackgrounds.aliados);
    pushBackground('recursos', 'Recursos', rawBackgrounds.recursos);
    pushBackground('contatos', 'Contatos', rawBackgrounds.contatos);
    pushBackground('mentor', 'Mentor', rawBackgrounds.mentor);
    pushBackground('status', 'Status', rawBackgrounds.status);

    if (Array.isArray(rawBackgrounds.custom)) {
      rawBackgrounds.custom.forEach((bg: any, idx: number) => {
        pushBackground(
          bg?.id ?? `custom-${idx}`,
          bg?.name ?? `Antecedente ${idx + 1}`,
          bg?.points,
          bg?.description ?? '',
        );
      });
    }

    if (Array.isArray(rawBackgrounds.extra)) {
      rawBackgrounds.extra.forEach((bg: any, idx: number) => {
        pushBackground(
          bg?.id ?? `extra-${idx}`,
          bg?.name ?? `Bônus ${idx + 1}`,
          bg?.level,
          bg?.description ?? '',
        );
      });
    }
  }

  if (backgrounds.length === 0 && rawAfiliacoes.length === 0) return null;

  const pointsTotal = 5;
  const pointsSpent = backgrounds.reduce((sum, item) => sum + (item.points || 0), 0);

  return {
    backgrounds,
    afiliacoes: rawAfiliacoes.map((aff: any, idx: number) => ({
      id: aff?.id ?? `aff-${idx}`,
      name: aff?.name ?? 'Afiliação',
      description: aff?.description ?? '',
      status: typeof aff?.status === 'number' ? aff.status : undefined,
    })),
    pointsAvailable: Math.max(0, pointsTotal - pointsSpent),
    pointsTotal,
  };
}

export function hasAncorasData(value: any): boolean {
  if (!value || typeof value !== 'object') return false;
  return Array.isArray(value.anchors) || Array.isArray(value.dogmas) || typeof value.maculas === 'number';
}

export function buildAncorasFromLegacy(agent: any, ch: any): AncorasData | null {
  const legacyAnchors = Array.isArray(ch?.anchors)
    ? ch.anchors
    : Array.isArray(agent?.anchors)
      ? agent.anchors
      : [];

  if (legacyAnchors.length === 0) return null;

  return {
    anchors: legacyAnchors.map((anchor: any, idx: number) => ({
      id: anchor?.id ?? `legacy-anchor-${idx}`,
      conviction: anchor?.conviction ?? '',
      symbol: anchor?.symbol ?? '',
      bondType: anchor?.bondType ?? anchor?.type ?? 'amor',
      connectionLevel:
        typeof anchor?.connectionLevel === 'number'
          ? Math.max(0, Math.min(5, Math.round(anchor.connectionLevel)))
          : 3,
      status: anchor?.status ?? 'intact',
      fissuras: typeof anchor?.fissuras === 'number' ? Math.max(0, anchor.fissuras) : 0,
      notes: anchor?.notes ?? '',
    })),
    dogmas: Array.isArray(ch?.ancorasData?.dogmas) ? ch.ancorasData.dogmas : ['', '', ''],
    maculas: typeof ch?.ancorasData?.maculas === 'number' ? ch.ancorasData.maculas : 0,
    sessionMaculas: Array.isArray(ch?.ancorasData?.sessionMaculas) ? ch.ancorasData.sessionMaculas : [],
    lastRemorsoTest: ch?.ancorasData?.lastRemorsoTest,
  };
}
