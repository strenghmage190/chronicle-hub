import { expect, it } from "vitest";
import { archetypes, enemyPreset, setEtmosPool } from "./enemies";
import type { CampaignSystem } from "../systems/types";
import { scaleEnemy, rollField, mutationMatches } from "./forgeDraft";
import { rollDraft } from "./npcDraft";
import { ASSIMILACAO_MUTATIONS_CATALOG } from "../compendium/assimilacao";

it.each(Object.keys(archetypes) as CampaignSystem[])(
  "escala o padrão de %s sem deixar valores anteriores",
  (system) => {
    expect(scaleEnemy(enemyPreset(system), "elite")).toEqual(
      enemyPreset(system, "elite"),
    );
  },
);
it("preserva dano, reservas, ações alteradas e dados adicionais ao trocar a escala", () => {
  const b = enemyPreset("vtm_v5");
  b.hpCurrent = 3;
  b.hpSuperficial = 2;
  b.standardPools.social = 99;
  b.disciplinesOrPowers = ["X"];
  b.attacks[0].poolOrFormula = "12";
  b.attacks[0].notes = "Ajuste";
  const next = scaleEnemy(b, "elite");
  expect(next.hpCurrent).toBe(next.hpMax - 2);
  expect(next.standardPools.social).toBe(99);
  expect(next.standardPools.physical).toBe(8);
  expect(next.disciplinesOrPowers).toEqual(["X"]);
  expect(next.attacks[0]).toMatchObject({
    poolOrFormula: "12",
    notes: "Ajuste",
  });
  expect(next.attacks[1].poolOrFormula).toBe("8");
  expect(b.hpCurrent).toBe(3);
});
it("preserva o VD manual e aceita novo VD sem apagar defesa zero, ataques próprios ou ações removidas", () => {
  const b = enemyPreset("ordem_paranormal", "standard", "Cultista", 80);
  b.defense = 0;
  b.attacks = [{ ...b.attacks[0], id: "manual", poolOrFormula: "1d20" }];
  const scaled = scaleEnemy(b, "elite");
  expect(scaled.vd).toBe(80);
  const updated = scaleEnemy(scaled, "elite", "Cultista", 200);
  expect(updated).toMatchObject({ vd: 200, defense: 0, attacks: b.attacks });
  expect(updated.hpMax).toBe(
    enemyPreset("ordem_paranormal", "elite", "Cultista", 200).hpMax,
  );
});
it("preserva atributo de Etmos com sua ação ao trocar arquétipo", () => {
  const b = setEtmosPool(enemyPreset("etmos"), "mental", 0);
  const next = scaleEnemy(b, "elite", "Humanoide fantástico");
  expect(next.standardPools.mental).toBe(0);
  expect(next.attacks[1].poolOrFormula).toBe("2d6+0");
});
it("sorteia só o campo solicitado e mantém ficha e segredo", () => {
  const b = rollDraft("generic", [], undefined, [], () => 0);
  const next = rollField(b, "roleTitle", ["Vigia"], () => 0.7);
  expect(next).toEqual({ ...b, roleTitle: "Vigia" });
});
it("combina categoria, efeito e custo do primeiro nível da mutação", () => {
  const card = ASSIMILACAO_MUTATIONS_CATALOG[0];
  expect(mutationMatches(card, "determinacao", card.category, "A")).toBe(true);
  expect(mutationMatches(card, "", "", "X")).toBe(false);
  expect(mutationMatches(card, "", "outra", "")).toBe(false);
});

it("separa segredo, estatísticas e perfil do grupo, sem gravar o segredo no favorito", async () => {
  const { splitDraft } = await import("./forgeDraft");
  const draft = rollDraft("generic", ["Vigia"], undefined, [], () => 0);
  const data = splitDraft(draft, true);
  expect(data.identity).not.toHaveProperty("secret");
  expect(data.identity).not.toHaveProperty("block");
  expect(data.secret).toEqual(draft.secret);
  expect(data.stats.exceptions).toContain("Ajuste manual");
  expect(draft.block.exceptions).toBe("");
});
