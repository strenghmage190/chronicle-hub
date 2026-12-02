import type { CampaignSystem } from "@/lib/systems/types";

export type BoonType = "trivial" | "minor" | "major" | "blood";
export type BoonStatus = "active" | "settled";

export interface GroupBoon {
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

export interface VampireGroupData {
  coterieType: string;
  domain: {
    chasse: number;
    lien: number;
    portillon: number;
  };
  backgrounds: GroupBackgroundItem[];
  boons: GroupBoon[];
}

export interface AssimilacaoGroupData {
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
  threats: string[];
  stockpile: GroupInventoryItem[];
}

export interface TeamGroupData {
  rankOrTier: string;
  resources: GroupResourceBar[];
  inventory: GroupInventoryItem[];
  contactsAndLeads: string;
}

export interface GroupSheetData {
  id: "main";
  campaignId: string;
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
    default:
      return "Grupo";
  }
}

function defaultTeamResources(system: CampaignSystem): GroupResourceBar[] {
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
  system: CampaignSystem
): GroupSheetData {
  return {
    id: "main",
    campaignId,
    allowPlayerEdit: true,
    name: defaultGroupName(system),
    subtitle: "",
    imageUrl: null,
    locationId: null,
    pinId: null,
    notes: "",
    vampire: {
      coterieType: "",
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
      boons: [],
    },
    assimilacao: {
      population: 10,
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
  system: CampaignSystem
): GroupSheetData {
  const base = createDefaultGroupSheet(campaignId, system);
  if (!raw) return base;

  const rawVampire = raw.vampire ?? base.vampire;
  const rawDomain = rawVampire.domain ?? base.vampire.domain;
  const rawAssim = raw.assimilacao ?? base.assimilacao;
  const rawInfra = rawAssim.infrastructure ?? base.assimilacao.infrastructure;
  const rawTeam = raw.team ?? base.team;

  return {
    id: "main",
    campaignId,
    allowPlayerEdit: typeof raw.allowPlayerEdit === "boolean" ? raw.allowPlayerEdit : base.allowPlayerEdit,
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name : base.name,
    subtitle: typeof raw.subtitle === "string" ? raw.subtitle : "",
    imageUrl: typeof raw.imageUrl === "string" ? raw.imageUrl : null,
    locationId: typeof raw.locationId === "string" ? raw.locationId : null,
    pinId: typeof raw.pinId === "string" ? raw.pinId : null,
    notes: typeof raw.notes === "string" ? raw.notes : "",
    vampire: {
      coterieType: typeof rawVampire.coterieType === "string" ? rawVampire.coterieType : "",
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
      boons: Array.isArray(rawVampire.boons)
        ? rawVampire.boons.map((boon) => ({
            id: String(boon.id ?? ""),
            debtor: String(boon.debtor ?? ""),
            creditor: String(boon.creditor ?? ""),
            type: boon.type ?? "minor",
            reason: String(boon.reason ?? ""),
            status: boon.status === "settled" ? "settled" : "active",
            ...(boon.createdAt ? { createdAt: String(boon.createdAt) } : {}),
          }))
        : [],
    },
    assimilacao: {
      population: clampGroupMetric(Number(rawAssim.population ?? base.assimilacao.population), 0, 999),
      morale: clampGroupMetric(Number(rawAssim.morale ?? base.assimilacao.morale), 0, 10),
      infrastructure: {
        defense: clampGroupMetric(Number(rawInfra.defense ?? 1), 0, 10),
        supplies: clampGroupMetric(Number(rawInfra.supplies ?? 2), 0, 10),
        workshop: clampGroupMetric(Number(rawInfra.workshop ?? 0), 0, 10),
        infirmary: clampGroupMetric(Number(rawInfra.infirmary ?? 0), 0, 10),
        energy: clampGroupMetric(Number(rawInfra.energy ?? 0), 0, 10),
      },
      projects: Array.isArray(rawAssim.projects)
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
        : [],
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
    },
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
    },
    updatedAt: raw.updatedAt,
    updatedBy: typeof raw.updatedBy === "string" ? raw.updatedBy : undefined,
  };
}
