import { expect, it, vi } from "vitest";
import { getCachedOfficialCompendiumItems, loadOfficialCompendiumItems } from "./officialCatalogAsync";

const { equipment } = vi.hoisted(() => ({ equipment: vi.fn(() => []) }));
vi.mock("./arsenalCatalog", () => ({ equipmentCatalog: equipment }));

it("compartilha a antecipação com a página e permite tentar novamente após falha", async () => {
  equipment.mockImplementationOnce(() => { throw new Error("offline"); });
  await expect(loadOfficialCompendiumItems("generic")).rejects.toThrow("offline");
  expect(getCachedOfficialCompendiumItems("generic")).toBeUndefined();
  const [prefetched, opened] = await Promise.all([
    loadOfficialCompendiumItems("generic"), loadOfficialCompendiumItems("generic"),
  ]);
  expect(opened).toBe(prefetched);
  expect(getCachedOfficialCompendiumItems("generic")).toBe(opened);
  expect(getCachedOfficialCompendiumItems("vtm_v5")).toBeUndefined();
  expect(equipment).toHaveBeenCalledTimes(2);
});
