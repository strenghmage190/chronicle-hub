import { experienceLevel, peritoPath, peritoSkills } from "@/lib/systems/ordemEffort";
import { survivorTalents, survivorChoicesPath } from "@/lib/systems/ordemSurvivor";
import type { Edition } from "@/lib/systems/ordemEdition";
import { skillCatalog } from "../devkit/ordemSkillCatalog";
import { advanceFields, experienceFields, progressionFor, spendChoice } from "./ordemProgression";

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
  const { choices, values, marks, survivor, level } = progressionFor(data, edition);
  const experience = experienceLevel(data);
  const talents = survivorTalents(data, edition);
  const perito = peritoSkills(data, values);
  const { attrs, list } = skillCatalog(edition);
  const remaining = choices.reduce((sum, c) => sum + c.count - c.used.length, 0);
  return (
    <details className="ordem-live-limits ordem-advancement">
      <summary>Progressão{remaining ? " · " + remaining + " a distribuir" : " · marcos"}</summary>
      {edition === "arquivo" && !survivor && (data.optionalRules as { nexAndXp?: boolean } | undefined)?.nexAndXp !== false &&
        (experience === undefined ? <button type="button" disabled={disabled} onClick={() =>
          save(experienceFields(data, level === 99 ? 20 : Math.max(1, Math.floor(level / 5))))}>Separar nível de experiência do NEX</button> :
          <><label>Nível de experiência
            <select aria-label="Nível de experiência" disabled={disabled} value={experience} onChange={event => save(experienceFields(data, Number(event.target.value)))}>
              {Array.from({length: 20}, (_, index) => <option key={index + 1}>{index + 1}</option>)}
            </select>
          </label>
          <label>NEX real (%)
            <input aria-label="NEX real" type="number" min="0" max="99" step="1"
              key={String(data.nex)} defaultValue={Number(data.nex ?? 0)} disabled={disabled}
              onBlur={event => {
                const input = event.currentTarget;
                if (input.value !== "" && input.validity.valid) save(advanceFields(data, edition, Number(input.value)));
              }} />
          </label></>)}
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
      {edition === "arquivo" && data.classe === "Especialista" && [0, 1].map(index => (
        <label key={index}>Perito · perícia {index + 1}
          <select disabled={disabled} value={perito[index] ?? ""} onChange={event => {
            const skills = [...perito];
            skills[index] = event.target.value;
            save({ [peritoPath]: skills.filter(Boolean) });
          }}>
            <option value="">Escolher perícia treinada</option>
            {list.filter(({name}) => name !== "Luta" && name !== "Pontaria" && name !== perito[1 - index] && (values[name] ?? 0) >= 5)
              .map(({name}) => <option key={name}>{name}</option>)}
          </select>
        </label>
      ))}
      {talents.canUnderstand && [0, 1].map(index => (
        <label key={index}>Entendido · perícia {index + 1}
          <select disabled={disabled} value={talents.understood[index] ?? ""} onChange={event => {
            const skills = [...talents.understood];
            skills[index] = event.target.value;
            save({ [survivorChoicesPath + ".understood"]: skills.filter(Boolean) });
          }}>
            <option value="">Escolher perícia treinada</option>
            {talents.eligible.filter(skill => skill !== talents.understood[1 - index]).map(skill =>
              <option key={skill}>{skill}</option>)}
          </select>
        </label>
      ))}
      {talents.scarred && <>
        <label>Cicatrizado · perigo paranormal
          <input key={talents.danger} disabled={disabled} defaultValue={talents.danger} maxLength={100}
            placeholder="Ex. criatura de Sangue" onBlur={event => {
              const danger = event.target.value.trim();
              if (danger !== talents.danger) save({ [survivorChoicesPath + ".danger"]: danger });
            }} />
        </label>
        <small>{talents.used ? "Cicatrizado foi usado nesta sessão." : "Reação de Cicatrizado disponível em Defesa."}</small>
        {talents.used && <button type="button" disabled={disabled}
          onClick={() => save({ [survivorChoicesPath + ".scarUsed"]: false })}>Renovar Cicatrizado · nova sessão</button>}
      </>}
      {marks.map((mark) => (
        <small key={mark}>{mark}</small>
      ))}
      {!marks.length && <small>Avance na ficha para liberar os próximos marcos.</small>}
    </details>
  );
}
