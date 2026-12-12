import { describe, expect, it } from "vitest";
import { nextDeadline, markDue } from "./conditionTurns";
import { snapshotEncounter, instantiateEncounter } from "./encounterTemplates";
import { prepareInitiative, resolveOrdemTies } from "./sceneInitiative";
import { createDefaultCharacterPayload } from "@/lib/v5/rules";
import { emptyCargo, reconcileCargo, tallyExpedition, type Expedition } from "./expedition";
import type { InitiativeEntry } from "@/lib/v5/types";

const pc: InitiativeEntry = {
  id: "p",
  name: "Alba",
  characterId: "1",
  kind: "pc",
  conditions: ["Ferida"],
  initiative: 3,
  notes: "",
};
const npc: InitiativeEntry = { ...pc, id: "n", kind: "npc", characterId: undefined };
const character = {
  ...createDefaultCharacterPayload({ campaignId: "c", userId: "u", name: "Alba", playerName: "Ana" }),
  id: "1",
};
describe("condições e preparação de cenas", () => {
  it("avisa no próximo turno escolhido e mantém o lembrete até a decisão", () => {
    const deadline = nextDeadline("Ferida", "p", 3, ["p", "n"], "p");
    const e = { ...pc, deadlines: [deadline] };
    expect(deadline.round).toBe(4);
    expect(markDue(e, 3, "n")).toBe(e);
    expect(markDue(e, 4, "p").deadlines[0].due).toBe(true);
    expect(nextDeadline("Ferida", "n", 3, ["p", "n"], "p").round).toBe(3);
  });
  it("remapeia âncoras e isola reservas e condições de cada cópia", () => {
    const entries = snapshotEncounter(
      [
        {
          ...pc,
          deadlines: [{ label: "Ferida", anchor: "n", round: 4 }],
          sceneResources: [{ id: "pv", label: "Vida", current: 3, max: 5 }],
        },
        npc,
      ],
      [],
      3,
    );
    const t = { id: "t", name: "Torre", entries };
    const copy = instantiateEncounter(t);
    const other = instantiateEncounter(t);
    expect(copy[0].deadlines?.[0]).toMatchObject({ round: 2, anchor: copy[1].id });
    copy[0].sceneResources![0].current = 0;
    copy[0].conditions.pop();
    expect(other[0].sceneResources![0].current).toBe(3);
    expect(entries[0].conditions).toEqual(["Ferida"]);
    expect(other[0].id).not.toBe(copy[0].id);
  });
  it("usa iniciativa fixa de V5 e o lado iniciador em Assimilação", () => {
    const c = {
      ...character,
      attributes: { ...character.attributes, composure: 2 },
      skills: { ...character.skills, awareness: 1 },
    };
    const rows = prepareInitiative([npc, pc], [c], "vtm_v5", "sheet", () => {
      throw Error("V5 não rola");
    });
    expect(rows.map((e) => [e.id, e.initiative])).toEqual([
      ["p", 3],
      ["n", 3],
    ]);
    expect(prepareInitiative([pc, npc], [c], "assimilacao", "narrator")[0].id).toBe("n");
  });
  it("desempata Ordem sem deslocar NPCs e mantém o resultado da primeira rolagem", () => {
    const b = { ...pc, id: "b", characterId: "2" };
    const rolls = [0, 0, 0.99, 0.99];
    const rows = [{ ...npc, id: "first", initiative: 20 }, pc, npc, b];
    const result = resolveOrdemTies(rows, [character, { ...character, id: "2" }], () => rolls.shift() ?? 0);
    expect(result.map((r) => r.id)).toEqual(["first", "b", "n", "p"]);
    expect(result.map((r) => r.initiative)).toEqual([20, 3, 3, 3]);
  });
  it("aplica a opção fixa e o d10 da V20 e preserva valores manuais no genérico", () => {
    expect(prepareInitiative([pc], [character], "vtm_v20", "sheet")[0].initiative).toBe(10);
    expect(prepareInitiative([pc], [character], "vtm_v20", "roll", () => 0)[0].initiative).toBe(5);
    expect(prepareInitiative([pc], [character], "generic", "sheet")[0].initiative).toBe(pc.initiative);
  });
  it("usa achados anteriores nas próximas paradas, sem permitir gasto antecipado", () => {
    const trip: Expedition = {
      id: "trip", title: "Trilha", status: "away", party: [],
      carried: { ...emptyCargo(), water: 1 },
      stops: [
        { id: "poço", title: "Poço", consumed: emptyCargo(), found: { ...emptyCargo(), water: 3 }, wounds: "" },
        { id: "ponte", title: "Ponte", consumed: { ...emptyCargo(), water: 2 }, found: emptyCargo(), wounds: "Corte" },
      ],
    };
    const total = tallyExpedition(trip);
    expect(total.remaining.water).toBe(2);
    expect(reconcileCargo(emptyCargo(), trip.carried, total).water).toBe(2);
    expect(() => tallyExpedition({ ...trip, stops: [...trip.stops!].reverse() })).toThrow();
  });
  it("conserva o estoque durante a ida e o retorno e recusa consumo impossível", () => {
    const stock = { ...emptyCargo(), water: 9 },
      load = { ...emptyCargo(), water: 6 };
    const away = reconcileCargo(stock, load);
    expect(away.water).toBe(3);
    expect(
      reconcileCargo(away, load, {
        consumed: { ...emptyCargo(), water: 4 },
        found: { ...emptyCargo(), plants: 3 },
      }),
    ).toMatchObject({ water: 5, plants: 3 });
    expect(() =>
      reconcileCargo(away, load, { consumed: { ...load, water: 7 }, found: emptyCargo() }),
    ).toThrow();
  });
});
