import { requestDiceRoll } from "@/lib/dice/dispatch";
import { beyondersSheetOptions } from "@/lib/dice/sheetOptions";
import type { AgentData } from "../../../../packages/beyonders-sheet/types";
import { resolveAttackRuntime } from "../../../../packages/beyonders-sheet/utils/combatLogic";
import { enemySequence } from "@/lib/systems/beyondersEnemy";
import type { BeyondersCombatant } from "@/lib/systems/beyondersArena";

const pillars = {
  Físicos: ["forca", "destreza", "vigor"],
  Sociais: ["carisma", "manipulacao", "autocontrole"],
  Mentais: ["inteligencia", "raciocinio", "percepcao"],
  Espiritual: ["espiritualidade"],
};
function pillarOf(name: string) {
  const key = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return Object.entries(pillars).find(([, keys]) => keys.includes(key))?.[0] ?? "Outros";
}

export function ArenaTraits({ c, agent, tab }: { c: BeyondersCombatant; agent?: AgentData; tab: string }) {
  const enemy = c.isEnemy ? c.enemySnapshot : undefined;
  const context = agent && beyondersSheetOptions({ ...agent, attributes: { ...agent.attributes } });
  const sequence = enemy ? enemySequence(enemy) : context?.sequence;
  const roll = (label: string, d6: number, d10: number, damageFormula?: string) =>
    requestDiceRoll({
      label,
      npcRoll: c.isEnemy,
      characterId: c.isEnemy ? undefined : c.characterId,
      characterName: c.name,
      beyondersPool: { d6, d10, d12: 0, sequence },
      damageFormula,
      ...(damageFormula && { rollContext: { kind: "attack", attackName: label, sequence: sequence ?? 9 } }),
    });
  if (tab === "Atributos") {
    const attributes = enemy
      ? Object.entries(enemy.attributes)
      : (context?.attrs.map((a) => [a.label, a.value ?? 0] as const) ?? []);
    return (
      <div className="grid grid-cols-2 gap-1.5">
        {[...Object.keys(pillars), "Outros"].map(pillar => {
          const group = attributes.filter(([name]) => pillarOf(name) === pillar);
          return group.length > 0 && <section key={pillar} className="rounded border border-[var(--border)] p-2">
            <h4 className="font-display mb-1">{pillar}</h4>
            {group.map(([name, value]) => (
          <button key={name} onClick={() => roll(name, value, 0)}>
            {name} · {value}
          </button>
        ))}</section>;
        })}
        {enemy?.creatureSkills?.map((skill, i) => (
          <button
            key={i}
            onClick={() =>
              roll(
                skill.name,
                enemy.attributes[skill.attr as keyof typeof enemy.attributes] ?? 0,
                skill.points,
              )
            }
          >
            {skill.name} · {skill.points}
          </button>
        ))}
      </div>
    );
  }
  if (tab === "Poderes / Rituais") {
    const powers = enemy
      ? enemy.abilities
      : [...(agent?.habilidadesBeyonder ?? []), ...(agent?.rituais ?? [])];
    return (
      <div className="space-y-2">
        {powers.map((power, i) => (
          <details key={i}>
            <summary className="cursor-pointer text-sm">{power.name} {"actionType" in power && <small className="lotm-chip">{String(power.actionType)}</small>}</summary>
            <p className="text-xs text-[var(--text-secondary)]">
              {power.description}
            </p>
          </details>
        ))}
        {enemy?.notes && <p className="text-sm">{enemy.notes}</p>}
        {!powers.length && !enemy?.notes && (
          <p className="text-sm text-[var(--text-muted)]">Nenhum poder registrado.</p>
        )}
      </div>
    );
  }
  return (
    <>
      {!!agent?.attacks?.length && <h4 className="mb-1 font-display">Ataques</h4>}
      {agent?.attacks?.map((attack) => {
        const attr = (key?: string) =>
          context?.attrs.find((a) => a.key === key?.toLowerCase() || a.label === key)?.value ?? 0;
        const d6 = attr(attack.attribute) + attr(attack.secondaryAttribute);
        const result = resolveAttackRuntime({
          attack,
          attributeValue: attr(attack.attribute),
          secondaryAttributeValue: attr(attack.secondaryAttribute),
          skillValue: context?.skills.find((s) => s.label === attack.skill)?.value ?? 0,
        });
        return (
          <button
            className="shield-attack" key={attack.id}
            onClick={() =>
              roll(
                attack.name,
                Math.min(d6, result.attackPool),
                Math.max(0, result.attackPool - d6),
                result.damageFormula,
              )
            }
          >
            <span><strong>{attack.name}</strong><small>{result.damageFormula}</small></span> <span className="lotm-chip">{result.attackPool} dados</span>
          </button>
        );
      })}
    </>
  );
}
