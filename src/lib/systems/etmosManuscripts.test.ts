import { it, expect } from "vitest";
import { manuscripts, suggestions } from "./etmosManuscripts";
import { initialEtmos, quotas } from "./etmos";
it("sugere partículas editáveis de nível 1 apenas com manuscrito", () => {
  expect(suggestions()).toEqual({});
  const q = quotas(initialEtmos());
  manuscripts.forEach((_, i) => {
    const d = suggestions(i);
    for (const k of ["actions", "objects", "traits"] as const) expect(d[k]).toHaveLength(q[k]);
  });
});
