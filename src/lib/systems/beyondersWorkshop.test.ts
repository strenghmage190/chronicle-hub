import { expect, it } from "vitest";
import { workshopUpdates } from "./beyondersWorkshop";
import type { Artifact } from "../../../packages/beyonders-sheet/types";
import type { WorkshopChange } from "../../../packages/beyonders-sheet/contract";

const material = { id: "ferro", name: "Ferro", qty: 2 };
const diagram = { id: 10, name: "Selo", level: 2 };
const project: WorkshopChange = { kind: "craft", id: 42, diagramId: 10, materials: ["ferro"],
  quality: 82, successes: 2, corruption: 0, acting: 1 };

it("consome o estoque atual e guarda o artefato sem duplicar uma conclusão repetida", () => {
  const sheet = { forgeLocal: { materials: [material] }, character: { inventory: { diagrams: [diagram] } } };
  const patch = workshopUpdates(sheet, project);
  expect(patch["agent.forgeLocal.materials"]).toEqual([{ ...material, qty: 1 }]);
  expect(patch["agent.character.inventory.artifacts"]).toMatchObject([{ id: 42, name: "Selo", grau: 2 }]);
  expect(workshopUpdates({ ...sheet, character: { inventory: { diagrams: [diagram], artifacts: patch["agent.character.inventory.artifacts"] as Artifact[] } } }, project)).toEqual({});
});

it("preserva diagramas importados e recusa estoque insuficiente", () => {
  const sheet = { forgeLocal: { materials: [material], blueprints: [diagram] } };
  expect(workshopUpdates(sheet, project)["agent.character.inventory.artifacts"]).toHaveLength(1);
  expect(() => workshopUpdates({ ...sheet, forgeLocal: { ...sheet.forgeLocal, materials: [{ ...material, qty: 0 }] } }, project)).toThrow("Material indisponível");
  expect(() => workshopUpdates({ forgeLocal: { materials: [material] } }, project)).toThrow("diagrama");
});

it("acrescenta materiais e amuletos pelo ID e remove apenas o amuleto usado", () => {
  expect(workshopUpdates({}, { kind: "material", material })).toEqual({ "agent.forgeLocal.materials": [material] });
  const amulet = { id: "a", frase: "Im", metal: "ouro" as const, nivel: 1, criador: "agente", bonusMaestria: 0, validade: 123 };
  const other = { ...amulet, id: "b" };
  expect(workshopUpdates({ character: { amuletos: [other] } }, { kind: "amulet", amulet })).toEqual({ "agent.character.amuletos": [other, amulet] });
  const both = { character: { amuletos: [other, amulet] } };
  expect(workshopUpdates(both, { kind: "amulet", amulet })).toEqual({});
  expect(workshopUpdates(both, { kind: "removeAmulet", id: "a" })).toEqual({ "agent.character.amuletos": [other] });
});
