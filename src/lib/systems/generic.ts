export type GenericResourceColor = "red" | "blue" | "purple" | "emerald" | "amber";

export interface GenericResourceBar {
  id: string;
  label: string;
  current: number;
  max: number;
  color: GenericResourceColor;
}

export interface GenericAttribute {
  id: string;
  label: string;
  value: string;
}

export interface GenericSkill {
  id: string;
  label: string;
  value: string;
  notes: string;
}

export interface GenericAbility {
  id: string;
  name: string;
  cost: string;
  description: string;
}

export interface GenericSystemData {
  archetype: string;
  levelLabel: string;
  resources: GenericResourceBar[];
  attributes: GenericAttribute[];
  skills: GenericSkill[];
  abilities: GenericAbility[];
}

export function createDefaultGenericData(): GenericSystemData {
  return {
    archetype: "",
    levelLabel: "Nível 1",
    resources: [
      { id: "hp", label: "Vida", current: 20, max: 20, color: "red" },
      { id: "energy", label: "Energia / Mana", current: 15, max: 15, color: "blue" },
      { id: "sanity", label: "Sanidade / Foco", current: 10, max: 10, color: "purple" },
    ],
    attributes: [
      { id: "attr-for", label: "Força", value: "2" },
      { id: "attr-agi", label: "Agilidade", value: "2" },
      { id: "attr-int", label: "Intelecto", value: "2" },
      { id: "attr-pre", label: "Presença", value: "2" },
    ],
    skills: [
      { id: "sk-inv", label: "Investigação", value: "+2", notes: "" },
      { id: "sk-per", label: "Percepção", value: "+2", notes: "" },
      { id: "sk-fur", label: "Furtividade", value: "+1", notes: "" },
    ],
    abilities: [],
  };
}

export function normalizeGenericData(raw?: Record<string, unknown>): GenericSystemData {
  const defaults = createDefaultGenericData();
  if (!raw) return defaults;
  return {
    ...defaults,
    ...(raw as Partial<GenericSystemData>),
    resources: Array.isArray(raw.resources)
      ? (raw.resources as GenericResourceBar[])
      : defaults.resources,
    attributes: Array.isArray(raw.attributes)
      ? (raw.attributes as GenericAttribute[])
      : defaults.attributes,
    skills: Array.isArray(raw.skills)
      ? (raw.skills as GenericSkill[])
      : defaults.skills,
    abilities: Array.isArray(raw.abilities)
      ? (raw.abilities as GenericAbility[])
      : defaults.abilities,
  };
}

export function applyGenericResourceDelta(
  data: GenericSystemData,
  resourceId: string,
  delta: number
): GenericSystemData {
  return {
    ...data,
    resources: data.resources.map((res) =>
      res.id === resourceId
        ? {
            ...res,
            current: Math.max(0, Math.min(Math.max(1, res.max), res.current + delta)),
          }
        : res
    ),
  };
}
