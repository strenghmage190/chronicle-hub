import { useState } from "react";
import { gearStats } from "@/lib/compendium/arsenal";
import { Dices } from "lucide-react";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import {
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
} from "@/lib/systems/assimilacao";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { assimilationDamageDice, resolveWeaponDamage } from "@/lib/compendium/weapons";

export function WeaponActions({
  item,
  characterId,
  initialStrength = 1,
  onDamage,
}: {
  item: CompendiumItem;
  characterId?: string;
  initialStrength?: number;
  onDamage: (
    result: ReturnType<typeof resolveWeaponDamage>,
    critical: boolean,
  ) => Promise<void>;
}) {
  const [margin, setMargin] = useState(0);
  const [strength, setStrength] = useState(initialStrength);
  const [critical, setCritical] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const stats = gearStats(item);
  const weapon = item.arma!;
  const v5 = item.sistema === "vtm_v5";
  const v20 = item.sistema === "vtm_v20";
  const roll = item.rolagem;
  const effect = item.equipamento?.campos["Efeito no conflito"];
  const canRollDamage = !effect || assimilationDamageDice(item) > 0;
  const base = v5
    ? `margem + ${weapon.danoBase}`
    : v20
      ? `${weapon.somaForca ? "Força + " : ""}${weapon.danoBase} + sucessos adicionais (d10)`
      : (item.sistema === "assimilacao" || item.sistema === "etmos")
        ? weapon.danoBase
        : stats.formula;
  function attack() {
    requestDiceRoll({
      label: `${item.nome} · ${roll.atributo} + ${roll.pericia}`,
      characterId,
      ordemWeapon:
        item.sistema === "ordem_paranormal"
          ? { criticalThreshold: stats.threshold, onAttackResult: setCritical }
          : undefined,
      attackFormula: item.sistema === "generic" ? roll.formulaDados : undefined,
      damageFormula: item.sistema === "beyonders" ? stats.formula : undefined,
      beyondersModifier:
        item.sistema === "beyonders" ? stats.attack : undefined,
      weaponTraits: {
        attribute: roll.atributo,
        skill: roll.pericia,
        secondaryAttribute: item.equipamento?.campos["Atributo secundário"],
        bonus: stats.attack,
      },
      v20Diff: v20
        ? Number(item.equipamento?.campos.Dificuldade || 6)
        : undefined,
      assimInstinct: ASSIMILACAO_INSTINCTS.find(
        (i) => i.label === roll.atributo,
      )?.key,
      assimAptitude: [...ASSIMILACAO_PRACTICES, ...ASSIMILACAO_KNOWLEDGES].find(
        (i) => i.label === roll.pericia,
      )?.key,
    });
  }
  return (
    <div className="space-y-3">
      <p>
        {item.alcance} · {effect || `Dano ${base} (${weapon.tipoDano})`}
      </p>
      <button className="codex-filter" onClick={attack}>
        <Dices size={16} /> Atacar
      </button>
      {canRollDamage && <button
        type="button"
        className="codex-filter"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        Dano
      </button>}
      {canRollDamage && expanded && (
        <form
          className="compendium-filter-fields mt-3 flex flex-wrap items-end gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await onDamage(
                resolveWeaponDamage(item, margin, strength, critical),
                critical,
              );
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Falha ao publicar dano.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {(v5 || v20) && (
            <label>
              {v5 ? "Margem de vitória" : "Sucessos além do primeiro"}
              <input
                type="number"
                min={0}
                max={100}
                required
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
              />
            </label>
          )}
          {(v20 || item.sistema === "ordem_paranormal") && weapon.somaForca && (
            <label>
              Força
              <input
                type="number"
                min={0}
                max={50}
                required
                value={strength}
                onChange={(e) => setStrength(Number(e.target.value))}
              />
            </label>
          )}
          {item.sistema === "ordem_paranormal" && (
            <label>
              <input
                type="checkbox"
                checked={critical}
                onChange={(e) => setCritical(e.target.checked)}
              />{" "}
              Crítico ({stats.threshold}+ no dado, ×{stats.multiplier})
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="codex-filter">
            Publicar dano na mesa
          </button>
        </form>
      )}
    </div>
  );
}
