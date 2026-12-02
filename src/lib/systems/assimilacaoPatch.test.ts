import { expect, it } from "vitest";
import { normalizeAssimilacaoData } from "./assimilacao";
import { diffAssimilacaoFields, overlayAssimilacaoFields } from "./assimilacaoPatch";

it("preserva o gasto do rolador e alterações do mestre durante a edição", () => {
  const initial = normalizeAssimilacaoData({});
  const patch = diffAssimilacaoFields(initial, {
    ...initial, notes: "Repouso", instincts: { ...initial.instincts, percepcao: 4 },
  });
  expect(patch).toEqual({ "systemData.notes": "Repouso", "systemData.instincts.percepcao": 4 });
  const remote = { ...initial, determinationPoints: 0, instincts: { ...initial.instincts, potencia: 3 } };
  expect(overlayAssimilacaoFields(remote, patch)).toMatchObject({
    determinationPoints: 0, notes: "Repouso", instincts: { percepcao: 4, potencia: 3 },
  });
});
