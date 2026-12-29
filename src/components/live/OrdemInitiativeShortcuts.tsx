import type { CharacterData } from "@/lib/v5/types";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { ordemEdition, readOrdemDossier } from "../character/ordemDossierData";
import { skillCatalog } from "../devkit/ordemSkillCatalog";
import "./ordem-shortcuts.css";

export function OrdemInitiativeShortcuts({ character, section }: {
  character: CharacterData; section?: "tests" | "powers";
}) {
  const edition = ordemEdition(character.systemData?.ordemEdition);
  const { value, allRecords } = readOrdemDossier(character, edition);
  const { attrs, list } = skillCatalog(edition);
  const entries = allRecords.filter(item => item.section !== "inventory");
  const test = (attributeKey: string, skillKey?: string) => requestDiceRoll({
    characterId: character.id, characterName: character.name, ordemTest: true,
    label: skillKey ?? attrs.find(a => a.key === attributeKey)!.label, attributeKey, skillKey,
  });
  const score = (key: string) => edition === "vigilia" ? "d" + value(key) : value(key);
  return <div className="ordem-shortcuts">
    {section !== "powers" && <>
      <div>{attrs.map(a => <button type="button" key={a.key} aria-label={a.label + " " + score(a.key)}
        onClick={() => test(a.key)}>{a.short} <b>{score(a.key)}</b></button>)}</div>
      <select aria-label={"Testar perícia de " + character.name} value="" onChange={e => {
        const skill = list.find(s => s.name === e.target.value);
        if (skill) test(skill.attr, skill.name);
      }}>
        <option value="" disabled>Testar perícia…</option>
        {list.map(s => <option key={s.name} value={s.name}>{s.name} · {score(s.name)}</option>)}
      </select>
    </>}
    {section !== "tests" && entries.map(item => <details key={item.section + item.id}>
      <summary>{item.name}{item.cost != null && <b> · {item.cost} {item.resource}</b>}</summary>
      <p>{item.text || item.kind}</p>
    </details>)}
    {section === "powers" && !entries.length && <small>Sem poderes ou rituais registrados.</small>}
  </div>;
}
