import {fearStep} from "./gammaFear";
import { consequence, drawEffect } from "../devkit/ordemEffects";
import { loss, tier, rollFace, type Gamma, type Result } from "./gamma";
import type { OrdemMetersData } from "./ordemDossierData";

export function resolveCondition(r: Result, m: OrdemMetersData, g: Gamma, pdLimit: number, roll = rollFace) {
  const fields: Record<string, unknown> = {};
  const patch: Partial<Gamma> = {};
  const kind = r.condition;
  if (!kind) return { fields, patch };
  const check = consequence(true, kind, r.outcome);
  let effect = check.effect;
  let table = "";
  if (check.draw) {
    const rank = tier(m.level);
    const valid = Array.from({ length: 20 }, (_, i) => i + 1).filter((d) =>
      drawEffect("vigilia", kind, d, rank, m.effects),
    );
    const die = valid[roll(valid.length) - 1];
    effect = drawEffect("vigilia", kind, die, rank, m.effects)!;
    table = "d20 (" + die + ") + " + rank + " · ";
  }
  fields["meters." + kind] = m[kind] + 1;
  if (kind === "injuries" && (check.recover || check.draw)) {
    fields["meters.effects"] = m.effects.filter(
      (e) => !e.name.startsWith("Moribundo") && !(check.recover && e.name === "Inconsciente"),
    );
  }
  const active = (fields["meters.effects"] as typeof m.effects | undefined) ?? m.effects;
  if (
    effect &&
    !effect.instant &&
    (effect.name === "Laceração profunda" || !active.some((e) => e.name === effect.name))
  ) {
    fields["meters.effects"] = [...active, effect];
  }
  if (effect?.name === "Pânico") patch.fear = fearStep(g.fear,1);
  for (const k of ["pv", "pd"] as const) {
    const amount = k === "pv" && check.recover ? 1 : (effect?.[k] ?? 0);
    const t = k === "pv" ? "tempPV" : "tempPD";
    if (amount < 0) {
      const hit = loss(m[k], g[t], -amount);
      fields["meters." + k] = hit.current;
      patch[t] = hit.temp;
    } else if (amount > 0) fields["meters." + k] = Math.min(k === "pv" ? m.pvMax : pdLimit, m[k] + amount);
  }
  const summary = table + (effect?.name ?? (check.recover ? "Recupera 1 PV e desperta" : "Sem trauma"));
  patch.warn = summary;
  return { fields, patch, summary };
}
