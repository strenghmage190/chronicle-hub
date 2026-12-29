import type { Edition } from "@/lib/systems/ordemEdition";
import { skillCatalog } from "../devkit/ordemSkillCatalog";
import { progressionFor, spendChoice } from "./ordemProgression";

export function OrdemAdvancement({
  data,
  edition,
  save,
  disabled,
}: {
  data: Record<string, unknown>;
  edition: Edition;
  save: (fields: Record<string, unknown>) => void;
  disabled: boolean;
}) {
  const { choices, values, marks, survivor } = progressionFor(data, edition);
  const { attrs, list } = skillCatalog(edition);
  const remaining = choices.reduce((sum, c) => sum + c.count - c.used.length, 0);
  return (
    <details className="ordem-live-limits ordem-advancement">
      <summary>Progressão{remaining ? " · " + remaining + " a distribuir" : " · marcos"}</summary>
      {choices.map((c) => {
        const attr = c.kind === "attribute";
        const options = attr ? attrs.map((a) => [a.key, a.label]) : list.map((s) => [s.name, s.name]);
        return (
          <label key={c.id}>
            {survivor ? "Estágio " + c.at : c.at + "%"} ·{" "}
            {attr ? "Atributo" : c.kind === "new" ? "Nova perícia" : "Treinamento"} ·{" "}
            {c.count - c.used.length} restante(s)
            <select
              disabled={disabled}
              value=""
              onChange={(e) => {
                const patch = spendChoice(data, edition, c.id, e.target.value);
                if (Object.keys(patch).length) save(patch);
              }}
            >
              <option value="">Escolher {attr ? "atributo" : "perícia"}</option>
              {options.map(([key, label]) => {
                const before = values[key] ?? 0,
                  next = before + (attr ? 1 : 5);
                if (
                  c.used.includes(key) ||
                  next > c.cap ||
                  (!before && c.kind === "skill" && edition === "arquivo")
                )
                  return null;
                return (
                  <option key={key} value={key}>
                    {label} · {before} → {next}
                  </option>
                );
              })}
            </select>
          </label>
        );
      })}
      {marks.map((mark) => (
        <small key={mark}>{mark}</small>
      ))}
      {!marks.length && <small>Avance na ficha para liberar os próximos marcos.</small>}
    </details>
  );
}
