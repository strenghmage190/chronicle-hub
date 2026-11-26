import { describe, expect, it } from "vitest";
import { applyGenericResourceDelta, createDefaultGenericData } from "./generic";
import { applyOrdemResourceDelta, createDefaultOrdemData } from "./ordem";

describe("Ordem Paranormal System Rules", () => {
  it("clamps PV, SAN, PE and NEX within valid bounds", () => {
    const base = createDefaultOrdemData(); // pvMax 16, sanMax 16, peMax 4, nex 5
    expect(applyOrdemResourceDelta(base, "pv", -20).pvCurrent).toBe(0);
    expect(applyOrdemResourceDelta(base, "pv", 10).pvCurrent).toBe(16);
    expect(applyOrdemResourceDelta(base, "san", -5).sanCurrent).toBe(11);
    expect(applyOrdemResourceDelta(base, "pe", -2).peCurrent).toBe(2);
    expect(applyOrdemResourceDelta(base, "nex", 200).nex).toBe(99);
    expect(applyOrdemResourceDelta(base, "nex", -50).nex).toBe(0);
  });
});

describe("Generic Free System Rules", () => {
  it("updates only the targeted custom resource and clamps to [0, max]", () => {
    const base = createDefaultGenericData();
    const afterDamage = applyGenericResourceDelta(base, "hp", -7);
    expect(afterDamage.resources.find((r) => r.id === "hp")?.current).toBe(13);
    expect(afterDamage.resources.find((r) => r.id === "energy")?.current).toBe(15);

    const overhealed = applyGenericResourceDelta(afterDamage, "hp", 99);
    expect(overhealed.resources.find((r) => r.id === "hp")?.current).toBe(20);
  });
});
