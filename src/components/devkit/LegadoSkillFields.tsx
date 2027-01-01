import { useState } from "react";
import { trainingLevels } from "./ordemSkillCatalog";

export type LegadoSkillEdit = {
  base: (name: string) => number;
  update: (name: string, value: number) => void;
  fixedBonus: (name: string) => number;
  setFixedBonus: (name: string, value: number) => void;
};

export function LegadoSkillFields({ name, skills, locked, disabled }: {
  name: string;
  skills: LegadoSkillEdit;
  locked?: boolean;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const fixed = skills.fixedBonus(name);
  return <>
    <label>Treino
      <select aria-label={"Treino de " + name} value={skills.base(name)} disabled={disabled || locked}
        onChange={e => skills.update(name, Number(e.target.value))}>
        {trainingLevels.map((grade, i) => <option key={grade} value={i * 5}>{grade} +{i * 5}</option>)}
      </select>
    </label>
    <label>Bônus fixo
      <input aria-label={"Bônus fixo de " + name} type="text" inputMode="text" autoComplete="off"
        className="font-mono-num" disabled={disabled}
        value={draft ?? (fixed > 0 ? "+" + fixed : String(fixed))}
        onFocus={e => e.currentTarget.select()}
        onChange={e => {
          const text = e.target.value;
          if (!/^[+-]?\d*$/.test(text)) return;
          const next = Number(text);
          if (Number.isSafeInteger(next)) skills.setFixedBonus(name, next);
          else if (text !== "+" && text !== "-") return;
          setDraft(text);
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />
    </label>
  </>;
}
