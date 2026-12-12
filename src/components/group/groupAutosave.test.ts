import { expect, it } from "vitest";
import { createDefaultGroupSheet } from "@/lib/systems/groupSheet";
import { editableFields, mergeGroupPatch } from "./groupAutosave";
it("envia somente campos alterados sem publicar permissões ou reservas", () => {
  const before = createDefaultGroupSheet("c", "assimilacao");
  const next = {
    ...before,
    notes: "Luz",
    allowPlayerEdit: !before.allowPlayerEdit,
    memberIds: ["x"],
    assimilacao: { ...before.assimilacao, creationPointsTotal: 33 },
  };
  expect(editableFields(before, next, "assimilacao", false)).toEqual({ notes: "Luz" });
  expect(editableFields(before, next, "assimilacao", true)).toEqual({ notes: "Luz", memberIds: ["x"] });
});
it("mantém a primeira versão para conferir conflitos de favores", () => {
  const a = { fields: { "vampire.boons": [1] }, before: [] };
  const b = { fields: { "vampire.boons": [2], notes: "Texto" }, before: [] };
  const merged = mergeGroupPatch(a, b);
  expect(merged.before).toBe(a.before);
  expect(merged.fields).toEqual(b.fields);
});
