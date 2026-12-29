import { normalizeRefugeWorkers, type RefugeWorker } from "./refugeWorkers";
import type { CampaignSystem } from "@/lib/systems/types";

export type BoonType = "trivial" | "minor" | "major" | "blood";
export type BoonStatus = "active" | "settled";

export interface GroupBoon {
  debtorNpcId?:string;
  creditorNpcId?:string;
  settlement?:{scene:string;price:string};
  id: string;
  debtor: string;
  creditor: string;
  type: BoonType;
  reason: string;
  status: BoonStatus;
  createdAt?: string;
}

export interface GroupBackgroundItem {
  id: string;
  name: string;
  dots: number;
  notes?: string;
}

export interface GroupProjectItem {
  id: string;
  title: string;
  current: number;
  max: number;
  notes?: string;
  completed?: boolean;
}

export interface GroupInventoryItem {
  id: string;
  name: string;
  quantity: number;
  quality?: string;
  uses?: number;
  maxUses?: number;
  notes?: string;
}

export interface GroupResourceBar {
  id: string;
  label: string;
  current: number;
  max: number;
}

export interface VampireCoterieMeritFlaw {
  id: string;
  name: string;
  kind: "merit" | "flaw";
  dots: number;
  notes?: string;
}

export interface VampireGroupData {
  coterieType: string;
  coteriePointsTotal: number;
  havenDots: number;
  domain: {
    chasse: number;
    lien: number;
    portillon: number;
  };
  backgrounds: GroupBackgroundItem[];
  meritsAndFlaws: VampireCoterieMeritFlaw[];
  boons: GroupBoon[];
}

export type RefugioStatKey =
  | "population"
  | "reserves"
  | "mobility"
  | "defense"
  | "morale"
  | "belligerence";

export type RefugioReserveTypeKey =
  | "water"
  | "plants"
  | "animals"
  | "wood"
  | "minerals"
  | "biomass";

export type RefugioBuildingCategory =
  | "recursos"
  | "infraestrutura"
  | "defesa"
  | "social"
  | "especial";

export interface RefugioStatValue {
  current: number;
  max: number;
}

export type RefugioStatsMap = Record<RefugioStatKey, RefugioStatValue>;

export type RefugioReserveBreakdown = Record<RefugioReserveTypeKey, number>;

export interface AssimilacaoBuilding {
  id: string;
  name: string;
  category: RefugioBuildingCategory;
  cost: number;
  level: number;
  effect: string;
  built: boolean;
  appliedBonus?: number;
  notes?: string;
  hexQ?: number;
  hexR?: number;
}

export interface AssimilacaoGroupData {
  mapPosition?: { q: number; r: number };
  grants?: number;
  creationPointsTotal: number;
  stats: RefugioStatsMap;
  reserveBreakdown: RefugioReserveBreakdown;
  buildings: AssimilacaoBuilding[];
  population: number;
  morale: number;
  infrastructure: {
    defense: number;
    supplies: number;
    workshop: number;
    infirmary: number;
    energy: number;
  };
  projects: GroupProjectItem[];
  residentNpcIds: string[];
  workers?: RefugeWorker[];
  refugeDay?: number;
  refugeRadius?: number;
  threats: string[];
  stockpile: GroupInventoryItem[];
}

export interface OrdemBaseOperation {
  id: string;
  title: string;
  status: "ativa" | "concluida" | "arquivada";
  notes: string;
}

export interface OrdemBaseData {
  rankOrTier: string;
  creditTier: string;
  resources: GroupResourceBar[];
  inventory: GroupInventoryItem[];
  contactsAndLeads: string;
  operations: OrdemBaseOperation[];
  facilities: string[];
}

export interface BeyondersTarotSeat {
  id: string;
  codename: string;
  arcanaId: string;
  pathway: string;
  sequence: string;
  characterId?: string;
  notes: string;
}

export interface BeyondersSealedArtifact {
  id: string;
  name: string;
  grade: "0" | "1" | "2" | "3";
  downside: string;
  status: "selado" | "em_uso" | "perdido";
}

export interface BeyondersMeetingLog {
  id: string;
  date: string;
  summary: string;
}

export interface BeyondersOrgData {
  rankOrTier: string;
  headquarters: string;
  resources: GroupResourceBar[];
  inventory: GroupInventoryItem[];
  contactsAndLeads: string;
  tarotSeats: BeyondersTarotSeat[];
  sealedArtifacts: BeyondersSealedArtifact[];
  meetingLogs: BeyondersMeetingLog[];
}

export interface EtmosSanctuaryPortal {
  id: string;
  name: string;
  destination: string;
  condition: string;
}

export interface EtmosSanctuaryCharm {
  id: string;
  name: string;
  effect: string;
  active: boolean;
}

export interface EtmosSanctuaryData {
  sanctuaryRank: string;
  sanctuaryWorld: string;
  resources: GroupResourceBar[];
  inventory: GroupInventoryItem[];
  contactsAndLeads: string;
  portals: EtmosSanctuaryPortal[];
  localCharms: EtmosSanctuaryCharm[];
}

export interface TeamGroupData {
  rankOrTier: string;
  resources: GroupResourceBar[];
  inventory: GroupInventoryItem[];
  contactsAndLeads: string;
  creditTier?: string;
  operations?: OrdemBaseOperation[];
  facilities?: string[];
  headquarters?: string;
  tarotSeats?: BeyondersTarotSeat[];
  sealedArtifacts?: BeyondersSealedArtifact[];
  meetingLogs?: BeyondersMeetingLog[];
  sanctuaryRank?: string;
  sanctuaryWorld?: string;
  portals?: EtmosSanctuaryPortal[];
  localCharms?: EtmosSanctuaryCharm[];
}

export interface GroupSheetData {
  id: string;
  campaignId: string;
  memberIds: string[] | null;
  allowPlayerEdit: boolean;
  name: string;
  subtitle: string;
  imageUrl: string | null;
  locationId: string | null;
  pinId: string | null;
  notes: string;
  vampire: VampireGroupData;
  assimilacao: AssimilacaoGroupData;
  team: TeamGroupData;
  updatedAt?: unknown;
  updatedBy?: string;
}

export const BOON_TYPE_LABELS: Record<BoonType, string> = {
  trivial: "Trivial",
  minor: "Menor",
  major: "Maior",
  blood: "De Sangue",
};

export interface CoterieTypePreset {
  id: string;
  name: string;
  summary: string;
  suggestedDomain: { chasse: number; lien: number; portillon: number };
}

export const COTERIE_TYPE_PRESETS: CoterieTypePreset[] = [
  {
    id: "cerberus",
    name: "Cérberos (Cerberus)",
    summary: "Guardiões de um local, relíquia ou domínio específico.",
    suggestedDomain: { chasse: 1, lien: 0, portillon: 2 },
  },
  {
    id: "fang-gang",
    name: "Gangue de Presas (Fang Gang)",
    summary: "Bando violento focado em território, intimidação e combate.",
    suggestedDomain: { chasse: 2, lien: 0, portillon: 1 },
  },
  {
    id: "hunting-party",
    name: "Grupo de Caça (Hunting Party)",
    summary: "Especialistas em capturar alvos ou presas difíceis.",
    suggestedDomain: { chasse: 3, lien: 0, portillon: 0 },
  },
  {
    id: "plumaires",
    name: "Plumaires",
    summary: "Coterie social e artística ligada à alta sociedade e Elysium.",
    suggestedDomain: { chasse: 2, lien: 2, portillon: 0 },
  },
  {
    id: "vehme",
    name: "Vehme",
    summary: "Investigadores e executores da Máscara na cidade.",
    suggestedDomain: { chasse: 1, lien: 2, portillon: 0 },
  },
  {
    id: "blood-cult",
    name: "Culto de Sangue (Blood Cult)",
    summary: "Vampiros que lideram ou exploram um rebanho devoto.",
    suggestedDomain: { chasse: 2, lien: 2, portillon: 1 },
  },
  {
    id: "champions",
    name: "Campeões (Champions)",
    summary: "Defensores de uma causa mortal ou facção na cidade.",
    suggestedDomain: { chasse: 1, lien: 3, portillon: 0 },
  },
  {
    id: "commando",
    name: "Comando (Commando)",
    summary: "Unidade tática de operações secretas e sabotagem.",
    suggestedDomain: { chasse: 1, lien: 0, portillon: 2 },
  },
  {
    id: "day-watch",
    name: "Vigília Diurna (Day Watch)",
    summary: "Focados em proteção durante o dia com carniçais e seguranças.",
    suggestedDomain: { chasse: 1, lien: 1, portillon: 2 },
  },
  {
    id: "marechal",
    name: "Marechal (Maréchal)",
    summary: "Guarda pessoal ou braço direito de um Príncipe ou Barão.",
    suggestedDomain: { chasse: 2, lien: 0, portillon: 1 },
  },
  {
    id: "nomads",
    name: "Nômades (Nomads)",
    summary: "Viajantes sem domínio fixo que cruzam territórios.",
    suggestedDomain: { chasse: 0, lien: 0, portillon: 0 },
  },
  {
    id: "questari",
    name: "Questari",
    summary: "Exploradores em busca de mistérios, artefatos ou conhecimento.",
    suggestedDomain: { chasse: 1, lien: 1, portillon: 0 },
  },
  {
    id: "regency",
    name: "Regência (Regency)",
    summary: "Guardiões temporários do legado de um ancião ausente.",
    suggestedDomain: { chasse: 2, lien: 1, portillon: 2 },
  },
  {
    id: "sbirri",
    name: "Sbirri",
    summary: "Infiltrados disfarçados atuando como agentes duplos.",
    suggestedDomain: { chasse: 1, lien: 1, portillon: 1 },
  },
  {
    id: "watchmen",
    name: "Sentinelas (Watchmen)",
    summary: "Patrulheiros de fronteiras contra invasores e Lupinos.",
    suggestedDomain: { chasse: 1, lien: 2, portillon: 1 },
  },
];

export function getChasseHuntingDifficulty(chasseDots: number): number | null {
  const dots = clampGroupMetric(chasseDots, 0, 5);
  if (dots <= 0) return null;
  return Math.max(2, 7 - dots);
}

export function calculateCoterieSpentPoints(data: VampireGroupData): number {
  const domainSum = data.domain.chasse + data.domain.lien + data.domain.portillon;
  const bgSum = data.backgrounds.reduce((sum, bg) => sum + Math.max(0, bg.dots), 0);
  const meritsSum = data.meritsAndFlaws.reduce(
    (sum, item) => sum + (item.kind === "merit" ? Math.max(0, item.dots) : -Math.max(0, item.dots)),
    0
  );
  return domainSum + Math.max(0, data.havenDots) + bgSum + meritsSum;
}

export const REFUGIO_STAT_META: {
  key: RefugioStatKey;
  label: string;
  hint: string;
}[] = [
  { key: "population", label: "População", hint: "~10 pessoas por nível" },
  { key: "reserves", label: "Reservas", hint: "Capacidade de estocagem" },
  { key: "mobility", label: "Mobilidade", hint: "Deslocamento do grupo" },
  { key: "defense", label: "Defesa", hint: "Proteção contra ameaças" },
  { key: "morale", label: "Moral", hint: "Coesão e esperança" },
  { key: "belligerence", label: "Beligerância", hint: "Postura militar / conflito" },
];

export const REFUGIO_RESERVE_TYPE_META: {
  key: RefugioReserveTypeKey;
  label: string;
}[] = [
  { key: "water", label: "Água" },
  { key: "plants", label: "Plantas / Grãos" },
  { key: "animals", label: "Animais / Carne" },
  { key: "wood", label: "Madeira" },
  { key: "minerals", label: "Minerais / Sucata" },
  { key: "biomass", label: "Biomassa" },
];

export const ASSIMILACAO_BUILDING_CATALOG: Omit<AssimilacaoBuilding, "id" | "built">[] = [
  {
    name: "Fonte de Água / Cisterna",
    category: "recursos",
    cost: 2,
    level: 1,
    effect: "Garante abastecimento hídrico regular e sustenta maior População.",
  },
  {
    name: "Celeiro & Despensa",
    category: "recursos",
    cost: 2,
    level: 1,
    effect: "Amplia capacidade de estocagem de alimentos e plantas (+teto de Reservas).",
  },
  {
    name: "Horta / Estufa Protegida",
    category: "recursos",
    cost: 2,
    level: 1,
    effect: "Produção contínua de plantas e redução de crises de escassez.",
  },
  {
    name: "Oficina de Manufaturas",
    category: "infraestrutura",
    cost: 2,
    level: 1,
    effect: "Permite manutenção, reparo e criação de equipamentos e melhorias.",
  },
  {
    name: "Enfermaria",
    category: "infraestrutura",
    cost: 2,
    level: 1,
    effect: "Tratamento de ferimentos graves (Medicina) e contenção de doenças.",
  },
  {
    name: "Dormitórios Estruturados",
    category: "social",
    cost: 1,
    level: 1,
    effect: "Melhora descanso completo dos Infectados e estabiliza Moral.",
  },
  {
    name: "Muralha / Paliçada",
    category: "defesa",
    cost: 2,
    level: 1,
    effect: "Reforça o perímetro contra invasões e criaturas assimiladas (+Defesa).",
  },
  {
    name: "Torre de Vigia & Sinais",
    category: "defesa",
    cost: 1,
    level: 1,
    effect: "Antecipa ameaças externas e melhora reação a cercos.",
  },
  { name: "Posto de Caça / Armadilhas", category: "recursos", cost: 2, level: 1, effect: "Produz Animais com caçadores alocados." },
  { name: "Serraria / Lenheiro", category: "recursos", cost: 2, level: 1, effect: "Produz Madeira com coletores alocados." },
  { name: "Garimpo / Posto de Sucata", category: "recursos", cost: 2, level: 1, effect: "Produz Minerais com coletores alocados." },
  { name: "Compostagem / Laboratório", category: "especial", cost: 2, level: 1, effect: "Converte sobras de alimentos em Biomassa." },
  {
    name: "Gerador / Rede de Energia",
    category: "especial",
    cost: 3,
    level: 1,
    effect: "Alimenta iluminação, rádio e equipamentos avançados da base.",
  },
  {
    name: "Ponto de Escambo",
    category: "social",
    cost: 1,
    level: 1,
    effect: "Facilita trocas com outros refúgios e viajantes do Colapso.",
  },
];

export type RefugeBlueprint = Omit<AssimilacaoBuilding, "id" | "built">;
export type RefugePayment = "points" | "supplies" | "grant";
export const BUILDING_CATEGORIES = { defesa: "Defesa", recursos: "Sobrevivência", infraestrutura: "Infraestrutura", social: "Moral", especial: "Especial" };
export const BUILDING_TERMS: Record<string, {
  stat?: RefugioStatKey;
  facility?: keyof AssimilacaoGroupData["infrastructure"];
  benefit: string;
  materials: Partial<RefugioReserveBreakdown>;
}> = {
  "Fonte de Água / Cisterna": { stat: "population", benefit: "+1 teto de População", materials: {wood: 1, minerals: 2} },
  "Celeiro & Despensa": { stat: "reserves", benefit: "+1 teto de Reservas", materials: {wood: 2, minerals: 1} },
  "Horta / Estufa Protegida": { stat: "reserves", benefit: "+1 teto de Reservas", materials: {plants: 2, biomass: 1} },
  "Posto de Caça / Armadilhas": { benefit: "Produção de Animais", materials: { wood: 2, plants: 1 } },
  "Serraria / Lenheiro": { benefit: "Produção de Madeira", materials: { wood: 1, minerals: 2 } },
  "Garimpo / Posto de Sucata": { benefit: "Produção de Minerais", materials: { wood: 2, minerals: 1 } },
  "Compostagem / Laboratório": { benefit: "Produção de Biomassa", materials: { wood: 1, minerals: 1, biomass: 1 } },
  "Oficina de Manufaturas": { facility: "workshop", benefit: "Oficina de itens", materials: {wood: 2, minerals: 1} },
  "Enfermaria": { facility: "infirmary", benefit: "Tratamento de ferimentos", materials: {plants: 2, minerals: 1} },
  "Dormitórios Estruturados": { stat: "morale", benefit: "+1 teto de Moral", materials: {wood: 2} },
  "Muralha / Paliçada": { stat: "defense", benefit: "+1 teto de Defesa", materials: {wood: 2, minerals: 1} },
  "Torre de Vigia & Sinais": { stat: "defense", benefit: "+1 teto de Defesa", materials: {wood: 2} },
  "Gerador / Rede de Energia": { facility: "energy", benefit: "Energia na base", materials: {minerals: 3, biomass: 1} },
  "Ponto de Escambo": { stat: "mobility", benefit: "+1 teto de Mobilidade", materials: {wood: 1, animals: 1} },
};

export function refugePrice(data: AssimilacaoGroupData, plan: RefugeBlueprint, payment: RefugePayment) {
  if (payment === "grant") return {label: "Concessão do Mestre", missing: ""};
  if (payment === "points") {
    const total = plan.cost * plan.level;
    const deficit = total - (data.creationPointsTotal - calculateRefugioSpentPoints(data));
    return {label: total + " pts", missing: total > 0 && deficit > 0 ? "Faltam " + deficit + " pts" : ""};
  }
  const materials = BUILDING_TERMS[plan.name]?.materials;
  if (!materials) return {label: "", missing: "Sem preço em suprimentos"};
  const price: string[] = [];
  const missing: string[] = [];
  for (const {key,label} of REFUGIO_RESERVE_TYPE_META) {
    const required = materials[key] ?? 0;
    if (!required) continue;
    price.push(required + " " + label);
    const deficit = required - data.reserveBreakdown[key];
    if (deficit > 0) missing.push(deficit + " " + label);
  }
  return {label: price.join(" + "), missing: missing.length ? "Faltam " + missing.join(" + ") : ""};
}

export function startRefugeBuilding(data: AssimilacaoGroupData, plan: RefugeBlueprint, id: string, payment: RefugePayment, steps = 3) {
  if (data.buildings.some(b => b.id === id)) return data;
  const { missing } = refugePrice(data, plan, payment);
  if (missing) throw new Error(missing);
  const reserveBreakdown = {...data.reserveBreakdown};
  if (payment === "supplies") {
    for (const {key} of REFUGIO_RESERVE_TYPE_META) reserveBreakdown[key] -= BUILDING_TERMS[plan.name].materials[key] ?? 0;
  }
  const building = {...plan, id, cost: payment === "points" ? plan.cost : 0, built: false};
  return {...data, reserveBreakdown, grants: (data.grants ?? 0) + Number(payment === "grant"),
    buildings: [...data.buildings, building],
    projects: [...data.projects, {id, title: plan.name, current: 0, max: clampGroupMetric(steps, 1, 20)}],
  };
}

export function advanceRefugeProject(data: AssimilacaoGroupData, id: string, delta: number): AssimilacaoGroupData {
  const project = data.projects.find(p => p.id === id);
  if (!project) throw new Error("Esta obra já foi encerrada.");
  const projects = applyProjectStep(data.projects, id, delta);
  const next = projects.find(p => p.id === id)!;
  if (project.current === next.current && !next.completed) throw new Error("A obra já está no limite.");
  if (!next.completed) return {...data, projects};
  const existing = data.buildings.find(b => b.id === id);
  if (existing?.built) return { ...data, projects: projects.filter(p => p.id !== id) };
  const building = existing ?? {
    id, name: project.title, category: "especial", cost: 0, level: 1, effect: project.notes || "", built: false,
  };
  const terms = BUILDING_TERMS[building.name];
  const stats = terms?.stat ? applyRefugioStatDelta(data.stats, terms.stat, "max", 1) : data.stats;
  const infrastructure = {...data.infrastructure};
  if (terms?.facility) infrastructure[terms.facility] = applyNumericDelta(infrastructure[terms.facility], 1, 0, 10);
  const appliedBonus = terms?.stat ? stats[terms.stat].max - data.stats[terms.stat].max :
    terms?.facility ? infrastructure[terms.facility] - data.infrastructure[terms.facility] : 0;
  return {...data, stats, infrastructure, projects: projects.filter(p => p.id !== id),
    buildings: [...data.buildings.filter(b => b.id !== id), {...building, built: true, appliedBonus}]};
}

export function editRefugeBuilding(data: AssimilacaoGroupData, id: string, action: "remove" | "upgrade" | "downgrade") {
  const building = data.buildings.find(b => b.id === id && (action === "remove" || b.built));
  if (!building) throw new Error("A construção já foi removida.");
  if (action !== "remove") {
    const level = applyNumericDelta(building.level, action === "upgrade" ? 1 : -1, 1, 10);
    if (level === building.level) throw new Error("Nível limite atingido.");
    const available = data.creationPointsTotal - calculateRefugioSpentPoints(data);
    if (action === "upgrade" && building.cost > 0 && available < building.cost) throw new Error("Pontos insuficientes para aumentar o nível.");
    return {...data, buildings: data.buildings.map(b => b.id === id ? {...b, level} : b)};
  }
  const terms = BUILDING_TERMS[building.name];
  const bonus = building.appliedBonus ?? 0;
  const stats = bonus && terms?.stat ? applyRefugioStatDelta(data.stats, terms.stat, "max", -bonus) : data.stats;
  const infrastructure = {...data.infrastructure};
  if (bonus && terms?.facility) infrastructure[terms.facility] = applyNumericDelta(infrastructure[terms.facility], -bonus, 0, 10);
  const workers = (data.workers ?? []).map((w) =>
    w.buildingId === id ? { ...w, buildingId: null, role: "idle" as const, sourceHexKey: null } : w
  );
  return {
    ...data,
    stats,
    population: stats.population.current,
    morale: stats.morale.current,
    infrastructure,
    buildings: data.buildings.filter(b => b.id !== id),
    projects: data.projects.filter(p => p.id !== id),
    workers,
  };
}

export function refugeRingRadius(
  populationCurrent: number,
  buildings: AssimilacaoBuilding[],
  minRadius = 2
): number {
  let growth = Math.max(2, Math.min(8, Math.round(minRadius)));
  if (populationCurrent >= 15 || buildings.length >= 36) growth = Math.max(growth, 4);
  else if (populationCurrent >= 9 || buildings.length >= 18) growth = Math.max(growth, 3);
  return buildings.reduce((radius, { hexQ, hexR }) => {
    if (hexQ == null || hexR == null) return radius;
    return Math.max(radius, Math.min(8, Math.max(Math.abs(hexQ), Math.abs(hexR), Math.abs(hexQ + hexR))));
  }, growth);
}

export function refugeEffectiveRadius(data: AssimilacaoGroupData): number {
  return refugeRingRadius(data.stats.population.current, data.buildings, data.refugeRadius);
}

export function generateRefugeHexCoords(
  radius: number
): Array<{ q: number; r: number; key: string }> {
  const coords: Array<{ q: number; r: number; key: string }> = [];
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      coords.push({
        q: q === 0 ? 0 : q,
        r: r === 0 ? 0 : r,
        key: `${q === 0 ? 0 : q}_${r === 0 ? 0 : r}`,
      });
    }
  }
  return coords;
}

export function resolveRefugeHexAssignments(
  buildings: AssimilacaoBuilding[],
  coords: Array<{ q: number; r: number; key: string }>
): Map<string, AssimilacaoBuilding> {
  const result = new Map<string, AssimilacaoBuilding>();
  const validKeys = new Set(coords.map((c) => c.key));

  for (const b of buildings) {
    if (
      typeof b.hexQ === "number" &&
      typeof b.hexR === "number" &&
      Number.isInteger(b.hexQ) &&
      Number.isInteger(b.hexR)
    ) {
      const k = `${b.hexQ}_${b.hexR}`;
      if (k !== "0_0" && validKeys.has(k) && !result.has(k)) {
        result.set(k, b);
      }
    }
  }

  return result;
}

export function placeRefugeBuilding(
  data: AssimilacaoGroupData,
  buildingId: string,
  q: number,
  r: number
): AssimilacaoGroupData {
  if (q === 0 && r === 0) {
    throw new Error("O hexágono central pertence ao Núcleo do Refúgio.");
  }
  const radius = refugeEffectiveRadius(data);
  const dist = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
  if (!Number.isInteger(q) || !Number.isInteger(r) || dist > radius) {
    throw new Error("Setor fora da planta do Refúgio.");
  }
  if (!data.buildings.some((building) => building.id === buildingId)) {
    throw new Error("Construção não encontrada.");
  }
  if (data.buildings.some((building) => building.id !== buildingId && building.hexQ === q && building.hexR === r)) {
    throw new Error("Já existe uma construção neste setor.");
  }
  const buildings = data.buildings.map((building) =>
    building.id === buildingId ? { ...building, hexQ: q, hexR: r } : building
  );
  const nextRadius = dist >= radius && radius < 8 ? Math.min(8, dist + 1) : data.refugeRadius;
  return {
    ...data,
    ...(nextRadius != null ? { refugeRadius: nextRadius } : {}),
    buildings,
  };
}

export function remainingGroupHealth(total: number, damage: number) {
  return clampGroupMetric(total - damage, 0, total);
}

export function calculateRefugioDependents(populationCurrent: number): number {
  return Math.floor(Math.max(0, Math.round(populationCurrent)) / 6);
}

export function calculateRefugioSpentPoints(data: AssimilacaoGroupData): number {
  const statsCost = Object.values(data.stats).reduce(
    (sum, stat) => sum + Math.max(0, Math.round(stat.current)),
    0
  );
  const buildingsCost = data.buildings.reduce(
    (sum, b) => sum + Math.max(0, Math.round(b.cost)) * Math.max(1, Math.round(b.level || 1)),
    0
  );
  return statsCost + buildingsCost;
}

export function applyRefugioStatDelta(
  stats: RefugioStatsMap,
  key: RefugioStatKey,
  bound: "current" | "max",
  delta: number
): RefugioStatsMap {
  const target = stats[key] ?? { current: 0, max: 5 };
  if (bound === "max") {
    const nextMax = applyNumericDelta(target.max, delta, 1, 50);
    const nextCurrent = clampGroupMetric(target.current, 0, nextMax);
    return {
      ...stats,
      [key]: { current: nextCurrent, max: nextMax },
    };
  }
  const nextCurrent = applyNumericDelta(target.current, delta, 0, Math.max(1, target.max));
  return {
    ...stats,
    [key]: { current: nextCurrent, max: Math.max(1, target.max) },
  };
}

export function clampGroupMetric(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function applyNumericDelta(
  current: number,
  delta: number,
  min: number,
  max: number
): number {
  return clampGroupMetric((Number.isFinite(current) ? current : min) + delta, min, max);
}

export function applyProjectStep(
  projects: GroupProjectItem[],
  projectId: string,
  delta: number
): GroupProjectItem[] {
  return projects.map((project) => {
    if (project.id !== projectId) return project;
    const safeMax = Math.max(1, Math.round(project.max || 1));
    const nextCurrent = applyNumericDelta(project.current, delta, 0, safeMax);
    return {
      ...project,
      max: safeMax,
      current: nextCurrent,
      completed: nextCurrent >= safeMax,
    };
  });
}

export function toggleBoonStatus(boons: GroupBoon[], boonId: string): GroupBoon[] {
  return boons.map((boon) => {
    if (boon.id !== boonId) return boon;
    return {
      ...boon,
      status: boon.status === "active" ? "settled" : "active",
    };
  });
}

function defaultGroupName(system: CampaignSystem): string {
  switch (system) {
    case "vtm_v5":
    case "vtm_v20":
      return "Coterie sem Nome";
    case "assimilacao":
      return "Refúgio sem Nome";
    case "ordem_paranormal":
      return "Base da Equipe";
    case "etmos": return "Santuário de Brasilis";
    default:
      return "Grupo";
  }
}

function defaultTeamResources(system: CampaignSystem): GroupResourceBar[] {
  if(system==="etmos") return [];
  if (system === "ordem_paranormal") {
    return [
      { id: "budget", label: "Verba / Recursos", current: 3, max: 5 },
      { id: "security", label: "Segurança da Base", current: 3, max: 5 },
      { id: "intel", label: "Pistas / Inteligência", current: 0, max: 10 },
    ];
  }
  return [
    { id: "supplies", label: "Suprimentos", current: 3, max: 5 },
    { id: "morale", label: "Moral do Grupo", current: 3, max: 5 },
  ];
}

export function createDefaultGroupSheet(
  campaignId: string,
  system: CampaignSystem,
  sheetId = "main"
): GroupSheetData {
  return {
    id: sheetId,
    campaignId,
    memberIds: null,
    allowPlayerEdit: true,
    name: defaultGroupName(system),
    subtitle: "",
    imageUrl: null,
    locationId: null,
    pinId: null,
    notes: "",
    vampire: {
      coterieType: "",
      coteriePointsTotal: 4,
      havenDots: 0,
      domain: {
        chasse: 0,
        lien: 0,
        portillon: 0,
      },
      backgrounds: [
        { id: "bg-allies", name: "Aliados", dots: 0 },
        { id: "bg-herd", name: "Rebanho", dots: 0 },
        { id: "bg-resources", name: "Recursos", dots: 0 },
        { id: "bg-contacts", name: "Contatos", dots: 0 },
        { id: "bg-status", name: "Status", dots: 0 },
      ],
      meritsAndFlaws: [],
      boons: [],
    },
    assimilacao: {
      creationPointsTotal: 12,
      stats: {
        population: { current: 2, max: 4 },
        reserves: { current: 2, max: 4 },
        mobility: { current: 1, max: 2 },
        defense: { current: 1, max: 2 },
        morale: { current: 3, max: 6 },
        belligerence: { current: 1, max: 2 },
      },
      reserveBreakdown: {
        water: 2,
        plants: 2,
        animals: 1,
        wood: 1,
        minerals: 0,
        biomass: 0,
      },
      buildings: [],
      population: 2,
      morale: 3,
      infrastructure: {
        defense: 1,
        supplies: 2,
        workshop: 0,
        infirmary: 0,
        energy: 0,
      },
      projects: [],
      residentNpcIds: [],
      threats: [],
      stockpile: [],
    },
    team: {
      rankOrTier: system === "ordem_paranormal" ? "Recruta" : "",
      resources: defaultTeamResources(system),
      inventory: [],
      contactsAndLeads: "",
    },
  };
}

export function normalizeGroupSheet(
  raw: Partial<GroupSheetData> | null | undefined,
  campaignId: string,
  system: CampaignSystem,
  sheetId = "main"
): GroupSheetData {
  const base = createDefaultGroupSheet(campaignId, system, sheetId);
  if (!raw) return base;

  const rawVampire = raw.vampire ?? base.vampire;
  const rawDomain = rawVampire.domain ?? base.vampire.domain;
  const rawAssim = raw.assimilacao ?? base.assimilacao;
  const rawInfra = rawAssim.infrastructure ?? base.assimilacao.infrastructure;
  const rawTeam = raw.team ?? base.team;

  return {
    id: sheetId,
    campaignId,
    memberIds: Array.isArray(raw.memberIds) ? raw.memberIds.filter((id) => typeof id === "string") : null,
    allowPlayerEdit: typeof raw.allowPlayerEdit === "boolean" ? raw.allowPlayerEdit : base.allowPlayerEdit,
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name : base.name,
    subtitle: typeof raw.subtitle === "string" ? raw.subtitle : "",
    imageUrl: typeof raw.imageUrl === "string" ? raw.imageUrl : null,
    locationId: typeof raw.locationId === "string" ? raw.locationId : null,
    pinId: typeof raw.pinId === "string" ? raw.pinId : null,
    notes: typeof raw.notes === "string" ? raw.notes : "",
    vampire: {
      coterieType: typeof rawVampire.coterieType === "string" ? rawVampire.coterieType : "",
      coteriePointsTotal: clampGroupMetric(Number(rawVampire.coteriePointsTotal ?? 4), 0, 50),
      havenDots: clampGroupMetric(Number(rawVampire.havenDots ?? 0), 0, 3),
      domain: {
        chasse: clampGroupMetric(Number(rawDomain.chasse ?? 0), 0, 5),
        lien: clampGroupMetric(Number(rawDomain.lien ?? 0), 0, 5),
        portillon: clampGroupMetric(Number(rawDomain.portillon ?? 0), 0, 5),
      },
      backgrounds: Array.isArray(rawVampire.backgrounds)
        ? rawVampire.backgrounds.map((bg) => ({
            id: String(bg.id ?? ""),
            name: String(bg.name ?? ""),
            dots: clampGroupMetric(Number(bg.dots ?? 0), 0, 5),
            ...(typeof bg.notes === "string" ? { notes: bg.notes } : {}),
          }))
        : base.vampire.backgrounds,
      meritsAndFlaws: Array.isArray(rawVampire.meritsAndFlaws)
        ? rawVampire.meritsAndFlaws.map((item) => ({
            id: String(item.id ?? ""),
            name: String(item.name ?? ""),
            kind: item.kind === "flaw" ? "flaw" : "merit",
            dots: clampGroupMetric(Number(item.dots ?? 1), 1, 5),
            ...(typeof item.notes === "string" ? { notes: item.notes } : {}),
          }))
        : [],
      boons: Array.isArray(rawVampire.boons)
        ? rawVampire.boons.map((boon) => ({
            id: String(boon.id ?? ""),
            ...(boon.debtorNpcId && {debtorNpcId:boon.debtorNpcId}),
            ...(boon.creditorNpcId && {creditorNpcId:boon.creditorNpcId}),
            ...(boon.settlement && {settlement:boon.settlement}),
            debtor: String(boon.debtor ?? ""),
            creditor: String(boon.creditor ?? ""),
            type: boon.type ?? "minor",
            reason: String(boon.reason ?? ""),
            status: boon.status === "settled" ? "settled" : "active",
            ...(boon.createdAt ? { createdAt: String(boon.createdAt) } : {}),
          }))
        : [],
    },
    assimilacao: (() => {
      const legacyPop = clampGroupMetric(Number(rawAssim.population ?? base.assimilacao.population), 0, 50);
      const legacyMorale = clampGroupMetric(Number(rawAssim.morale ?? base.assimilacao.morale), 0, 50);
      const rawStats = (rawAssim.stats ?? {}) as Partial<RefugioStatsMap>;
      const normStat = (key: RefugioStatKey, fallbackCur: number, fallbackMax: number): RefugioStatValue => {
        const entry = rawStats[key];
        const max = clampGroupMetric(Number(entry?.max ?? fallbackMax), 1, 50);
        const current = clampGroupMetric(Number(entry?.current ?? fallbackCur), 0, max);
        return { current, max };
      };
      const rawRes = (rawAssim.reserveBreakdown ?? {}) as Partial<RefugioReserveBreakdown>;
      return {
        ...(rawAssim.mapPosition && Number.isSafeInteger(rawAssim.mapPosition.q) && Number.isSafeInteger(rawAssim.mapPosition.r)
          ? { mapPosition: { q: rawAssim.mapPosition.q, r: rawAssim.mapPosition.r } } : {}),
        grants: clampGroupMetric(Number(rawAssim.grants ?? 0), 0, Number.MAX_SAFE_INTEGER),
        creationPointsTotal: clampGroupMetric(Number(rawAssim.creationPointsTotal ?? base.assimilacao.creationPointsTotal), 0, 200),
        stats: {
          population: normStat("population", legacyPop, Math.max(4, legacyPop * 2)),
          reserves: normStat("reserves", Number(rawInfra.supplies ?? 2), Math.max(4, Number(rawInfra.supplies ?? 2) * 2)),
          mobility: normStat("mobility", base.assimilacao.stats.mobility.current, base.assimilacao.stats.mobility.max),
          defense: normStat("defense", Number(rawInfra.defense ?? 1), Math.max(2, Number(rawInfra.defense ?? 1) * 2)),
          morale: normStat("morale", legacyMorale, Math.max(6, legacyMorale * 2)),
          belligerence: normStat("belligerence", base.assimilacao.stats.belligerence.current, base.assimilacao.stats.belligerence.max),
        },
        reserveBreakdown: {
          water: clampGroupMetric(Number(rawRes.water ?? base.assimilacao.reserveBreakdown.water), 0, 999),
          plants: clampGroupMetric(Number(rawRes.plants ?? base.assimilacao.reserveBreakdown.plants), 0, 999),
          animals: clampGroupMetric(Number(rawRes.animals ?? base.assimilacao.reserveBreakdown.animals), 0, 999),
          wood: clampGroupMetric(Number(rawRes.wood ?? base.assimilacao.reserveBreakdown.wood), 0, 999),
          minerals: clampGroupMetric(Number(rawRes.minerals ?? base.assimilacao.reserveBreakdown.minerals), 0, 999),
          biomass: clampGroupMetric(Number(rawRes.biomass ?? base.assimilacao.reserveBreakdown.biomass), 0, 999),
        },
        buildings: Array.isArray(rawAssim.buildings)
          ? rawAssim.buildings.map((b) => ({
              id: String(b.id ?? ""),
              name: String(b.name ?? ""),
              category: b.category ?? "infraestrutura",
              cost: clampGroupMetric(Number(b.cost ?? 1), 0, 20),
              level: clampGroupMetric(Number(b.level ?? 1), 1, 10),
              effect: String(b.effect ?? ""),
              built: Boolean(b.built),
              ...(b.appliedBonus ? {appliedBonus: b.appliedBonus} : {}),
              ...(typeof b.notes === "string" ? { notes: b.notes } : {}),
              ...(typeof b.hexQ === "number" && Number.isFinite(b.hexQ)
                ? { hexQ: clampGroupMetric(b.hexQ, -8, 8) }
                : {}),
              ...(typeof b.hexR === "number" && Number.isFinite(b.hexR)
                ? { hexR: clampGroupMetric(b.hexR, -8, 8) }
                : {}),
            }))
          : [],
        population: legacyPop,
        morale: legacyMorale,
        infrastructure: {
          defense: clampGroupMetric(Number(rawInfra.defense ?? 1), 0, 10),
          supplies: clampGroupMetric(Number(rawInfra.supplies ?? 2), 0, 10),
          workshop: clampGroupMetric(Number(rawInfra.workshop ?? 0), 0, 10),
          infirmary: clampGroupMetric(Number(rawInfra.infirmary ?? 0), 0, 10),
          energy: clampGroupMetric(Number(rawInfra.energy ?? 0), 0, 10),
        },
        projects: [...(Array.isArray(rawAssim.projects)
          ? rawAssim.projects.map((p) => {
              const safeMax = Math.max(1, Math.round(Number(p.max ?? 1)));
              const safeCur = clampGroupMetric(Number(p.current ?? 0), 0, safeMax);
              return {
                id: String(p.id ?? ""),
                title: String(p.title ?? ""),
                current: safeCur,
                max: safeMax,
                completed: safeCur >= safeMax,
                ...(typeof p.notes === "string" ? { notes: p.notes } : {}),
              };
            })
          : []), ...(Array.isArray(rawAssim.buildings) ? rawAssim.buildings : [])
            .filter(b => !b.built && !rawAssim.projects?.some(p => p.id === b.id))
            .map(b => ({id: b.id, title: b.name, current: 0, max: 3}))],
        workers: normalizeRefugeWorkers(rawAssim.workers),
        refugeDay: clampGroupMetric(Number(rawAssim.refugeDay ?? 0), 0, 9999),
        ...(rawAssim.refugeRadius != null
          ? { refugeRadius: clampGroupMetric(Number(rawAssim.refugeRadius), 2, 8) }
          : {}),
        residentNpcIds: Array.isArray(rawAssim.residentNpcIds)
          ? rawAssim.residentNpcIds.map(String)
          : [],
        threats: Array.isArray(rawAssim.threats)
          ? rawAssim.threats.map(String).filter(Boolean)
          : [],
        stockpile: Array.isArray(rawAssim.stockpile)
          ? rawAssim.stockpile.map((item) => ({
              id: String(item.id ?? ""),
              name: String(item.name ?? ""),
              quantity: Math.max(0, Math.round(Number(item.quantity ?? 1))),
              ...(typeof item.quality === "string" ? { quality: item.quality } : {}),
              ...(typeof item.uses === "number" ? { uses: item.uses } : {}),
              ...(typeof item.maxUses === "number" ? { maxUses: item.maxUses } : {}),
              ...(typeof item.notes === "string" ? { notes: item.notes } : {}),
            }))
          : [],
      };
    })(),
    team: {
      rankOrTier: typeof rawTeam.rankOrTier === "string" ? rawTeam.rankOrTier : base.team.rankOrTier,
      resources: Array.isArray(rawTeam.resources)
        ? rawTeam.resources.map((r) => {
            const safeMax = Math.max(1, Math.round(Number(r.max ?? 5)));
            return {
              id: String(r.id ?? ""),
              label: String(r.label ?? ""),
              current: clampGroupMetric(Number(r.current ?? 0), 0, safeMax),
              max: safeMax,
            };
          })
        : base.team.resources,
      inventory: Array.isArray(rawTeam.inventory)
        ? rawTeam.inventory.map((item) => ({
            id: String(item.id ?? ""),
            name: String(item.name ?? ""),
            quantity: Math.max(0, Math.round(Number(item.quantity ?? 1))),
            ...(typeof item.quality === "string" ? { quality: item.quality } : {}),
            ...(typeof item.notes === "string" ? { notes: item.notes } : {}),
          }))
        : [],
      contactsAndLeads: typeof rawTeam.contactsAndLeads === "string" ? rawTeam.contactsAndLeads : "",
      ...(typeof rawTeam.creditTier === "string" ? { creditTier: rawTeam.creditTier } : {}),
      ...(Array.isArray(rawTeam.operations)
        ? {
            operations: rawTeam.operations.map((op) => ({
              id: String(op.id ?? ""),
              title: String(op.title ?? ""),
              status:
                op.status === "concluida" || op.status === "arquivada"
                  ? op.status
                  : "ativa",
              notes: typeof op.notes === "string" ? op.notes : "",
            })),
          }
        : {}),
      ...(Array.isArray(rawTeam.facilities)
        ? { facilities: rawTeam.facilities.map(String).filter(Boolean) }
        : {}),
      ...(typeof rawTeam.headquarters === "string" ? { headquarters: rawTeam.headquarters } : {}),
      ...(Array.isArray(rawTeam.tarotSeats)
        ? {
            tarotSeats: rawTeam.tarotSeats
              .filter((s) => Boolean(s) && typeof s === "object")
              .map((seat) => ({
                id: String(seat.id ?? ""),
                codename: String(seat.codename ?? ""),
                arcanaId: String(seat.arcanaId ?? ""),
                pathway: String(seat.pathway ?? ""),
                sequence: String(seat.sequence ?? ""),
                ...(typeof seat.characterId === "string" ? { characterId: seat.characterId } : {}),
                notes: typeof seat.notes === "string" ? seat.notes : "",
              })),
          }
        : {}),
      ...(Array.isArray(rawTeam.sealedArtifacts)
        ? {
            sealedArtifacts: rawTeam.sealedArtifacts
              .filter((a) => Boolean(a) && typeof a === "object")
              .map((art) => ({
                id: String(art.id ?? ""),
                name: String(art.name ?? ""),
                grade:
                  art.grade === "0" || art.grade === "1" || art.grade === "2" || art.grade === "3"
                    ? art.grade
                    : "3",
                downside: typeof art.downside === "string" ? art.downside : "",
                status:
                  art.status === "em_uso" || art.status === "perdido"
                    ? art.status
                    : "selado",
              })),
          }
        : {}),
      ...(Array.isArray(rawTeam.meetingLogs)
        ? {
            meetingLogs: rawTeam.meetingLogs
              .filter((l) => Boolean(l) && typeof l === "object")
              .map((log) => ({
                id: String(log.id ?? ""),
                date: String(log.date ?? ""),
                summary: typeof log.summary === "string" ? log.summary : "",
              })),
          }
        : {}),
      ...(typeof rawTeam.sanctuaryRank === "string" ? { sanctuaryRank: rawTeam.sanctuaryRank } : {}),
      ...(typeof rawTeam.sanctuaryWorld === "string" ? { sanctuaryWorld: rawTeam.sanctuaryWorld } : {}),
      ...(Array.isArray(rawTeam.portals)
        ? {
            portals: rawTeam.portals
              .filter((p) => Boolean(p) && typeof p === "object")
              .map((portal) => ({
                id: String(portal.id ?? ""),
                name: String(portal.name ?? ""),
                destination: typeof portal.destination === "string" ? portal.destination : "",
                condition: typeof portal.condition === "string" ? portal.condition : "",
              })),
          }
        : {}),
      ...(Array.isArray(rawTeam.localCharms)
        ? {
            localCharms: rawTeam.localCharms
              .filter((c) => Boolean(c) && typeof c === "object")
              .map((charm) => ({
                id: String(charm.id ?? ""),
                name: String(charm.name ?? ""),
                effect: typeof charm.effect === "string" ? charm.effect : "",
                active: Boolean(charm.active),
              })),
          }
        : {}),
    },
    updatedAt: raw.updatedAt,
    updatedBy: typeof raw.updatedBy === "string" ? raw.updatedBy : undefined,
  };
}

export function normalizeOrdemBaseData(sheet: GroupSheetData): OrdemBaseData {
  const t = sheet.team;
  return {
    rankOrTier: t.rankOrTier || "Recruta",
    creditTier: typeof t.creditTier === "string" && t.creditTier.trim() ? t.creditTier : "Baixo (Cat. I)",
    resources: t.resources.map((r) => ({ ...r })),
    inventory: t.inventory.map((item) => ({ ...item })),
    contactsAndLeads: t.contactsAndLeads ?? "",
    operations: Array.isArray(t.operations)
      ? t.operations.map((op) => ({ ...op }))
      : [],
    facilities: Array.isArray(t.facilities) ? [...t.facilities] : [],
  };
}

export function normalizeBeyondersGroupData(sheet: GroupSheetData): BeyondersOrgData {
  const t = sheet.team;
  return {
    rankOrTier: t.rankOrTier || "Círculo Secreto",
    headquarters: typeof t.headquarters === "string" ? t.headquarters : "",
    resources: t.resources.map((r) => ({ ...r })),
    inventory: t.inventory.map((item) => ({ ...item })),
    contactsAndLeads: t.contactsAndLeads ?? "",
    tarotSeats: Array.isArray(t.tarotSeats)
      ? t.tarotSeats.map((seat) => ({ ...seat }))
      : [],
    sealedArtifacts: Array.isArray(t.sealedArtifacts)
      ? t.sealedArtifacts.map((art) => ({ ...art }))
      : [],
    meetingLogs: Array.isArray(t.meetingLogs)
      ? t.meetingLogs.map((log) => ({ ...log }))
      : [],
  };
}

export function normalizeEtmosGroupData(sheet: GroupSheetData): EtmosSanctuaryData {
  const t = sheet.team;
  return {
    sanctuaryRank:
      typeof t.sanctuaryRank === "string" && t.sanctuaryRank.trim()
        ? t.sanctuaryRank
        : t.rankOrTier || "Escola de Bairro",
    sanctuaryWorld:
      typeof t.sanctuaryWorld === "string" && t.sanctuaryWorld.trim()
        ? t.sanctuaryWorld
        : "Fronteira",
    resources: t.resources.map((r) => ({ ...r })),
    inventory: t.inventory.map((item) => ({ ...item })),
    contactsAndLeads: t.contactsAndLeads ?? "",
    portals: Array.isArray(t.portals) ? t.portals.map((p) => ({ ...p })) : [],
    localCharms: Array.isArray(t.localCharms) ? t.localCharms.map((c) => ({ ...c })) : [],
  };
}
