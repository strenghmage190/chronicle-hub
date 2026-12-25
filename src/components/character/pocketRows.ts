import type { CharacterData } from "@/lib/v5/types";
import type { CampaignSystem } from "@/lib/systems/types";
import { applyCharacterTrackerField } from "@/lib/v5/rules";
import {
  normalizeGenericData,
  applyGenericResourceDelta,
} from "@/lib/systems/generic";
import {
  normalizeOrdemData,
  applyOrdemResourceDelta,
} from "@/lib/systems/ordem";
import {
  normalizeV20Data,
  applyV20ResourceDelta,
  applyV20HealthDelta,
} from "@/lib/systems/v20";
import { normalizeEtmos, limits, adjust } from "@/lib/systems/etmos";
import {
  normalizeAssimilacaoData,
  applyAssimilacaoResourceDelta,
  getTotalHealthMax,
} from "@/lib/systems/assimilacao";

export type PocketRow = {
  id: string;
  label: string;
  current: number;
  max?: number;
  change: (delta: number) => Partial<CharacterData>;
};
export function pocketRows(
  sheet: CharacterData,
  system: CampaignSystem,
  proezas = false,
): PocketRow[] {
  const raw = sheet.systemData;
  // Apenas os campos alterados pelo cálculo. Uma ficha antiga pode ter extensões próprias.
  function delta<T extends object>(before: T, after: T) {
    const changed = Object.fromEntries(
      Object.entries(after).filter(
        ([key, value]) => before[key as keyof T] !== value,
      ),
    );
    return { systemData: { ...raw, ...changed } };
  }
  switch (system) {
    case "vtm_v5":
      return [
        {
          id: "hunger",
          label: "Fome",
          current: sheet.hunger,
          max: 5,
          change: (d) => applyCharacterTrackerField(sheet, "hunger", d),
        },
        ...(["health", "willpower"] as const).flatMap((field) =>
          (["superficial", "aggravated"] as const).map((kind) => ({
            id: field + kind,
            label:
              (field === "health" ? "Vitalidade" : "Vontade") +
              " · " +
              (kind === "superficial" ? "superficial" : "agravado"),
            current:
              kind === "superficial" ? sheet[`${field}Superficial`] : sheet[`${field}Aggravated`],
            max: sheet[`${field}Max`],
            change: (d: number) =>
              applyCharacterTrackerField(sheet, `${field}_${kind}`, d),
          })),
        ),
      ];
    case "vtm_v20": {
      const a = normalizeV20Data(raw, sheet.generation);
      return [
        {
          id: "blood",
          label: "Sangue",
          current: a.bloodPoolCurrent,
          max: a.bloodPoolMax,
          change: (d) => delta(a, applyV20ResourceDelta(a, "blood", d)),
        },
        {
          id: "will",
          label: "Vontade",
          current: a.willpowerTemp,
          max: a.willpowerPerm,
          change: (d) => delta(a, applyV20ResourceDelta(a, "willpowerTemp", d)),
        },
        {
          id: "damage",
          label: "Dano total · ajustar contusivo",
          current: a.healthBoxes.filter((v) => v !== "none").length,
          max: 7,
          change: (d) =>
            delta(a, applyV20HealthDelta(a, "bashing", d > 0 ? 1 : -1)),
        },
      ];
    }
    case "ordem_paranormal": {
      const a = normalizeOrdemData(raw);
      return (["pv", "san", "pe"] as const).map((id) => ({
        id,
        label: id.toUpperCase(),
        current: a[`${id}Current`],
        max: a[`${id}Max`],
        change: (d) => delta(a, applyOrdemResourceDelta(a, id, d)),
      }));
    }
    case "etmos": {
      const a = normalizeEtmos(raw),
        caps = limits(a, proezas);
      return (["stress", "wounds"] as const).map((id) => ({
        id,
        label: id === "stress" ? "Estresse" : "Ferimentos",
        current: a[id],
        max: caps[id],
        change: (d) => delta(a, adjust(a, id, d)),
      }));
    }
    case "assimilacao": {
      const a = normalizeAssimilacaoData(raw);
      return [
        {
          id: "health",
          label: "Dano",
          current: a.healthDamage,
          max: getTotalHealthMax(a.instincts.potencia, a.instincts.resolucao),
          change: (d) =>
            delta(a, applyAssimilacaoResourceDelta(a, "healthDamage", d)),
        },
        {
          id: "determination",
          label: "Determinação",
          current: a.determinationPoints,
          max: a.determinationLevel,
          change: (d) =>
            delta(
              a,
              applyAssimilacaoResourceDelta(a, "determinationPoints", d),
            ),
        },
        {
          id: "assimilation",
          label: "Assimilação",
          current: a.assimilationPoints,
          max: a.assimilationLevel,
          change: (d) =>
            delta(a, applyAssimilacaoResourceDelta(a, "assimilationPoints", d)),
        },
      ];
    }
    case "generic": {
      const a = normalizeGenericData(raw);
      return a.resources.map(({ id, label, current, max }) => ({
        id,
        label,
        current,
        max,
        change: (d) => delta(a, applyGenericResourceDelta(a, id, d)),
      }));
    }
    case "beyonders":
      return [];
  }
}
