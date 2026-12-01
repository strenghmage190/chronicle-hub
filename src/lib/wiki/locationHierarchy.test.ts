import { describe, expect, it } from "vitest";
import type { CampaignLocation } from "@/lib/v5/types";
import {
  buildLocationTree,
  getLocationAncestors,
  getLocationDescendantIds,
  wouldCreateLocationCycle,
} from "./locationHierarchy";

function makeLoc(
  id: string,
  name: string,
  parentLocationId: string | null = null
): CampaignLocation {
  return {
    id,
    campaignId: "camp-1",
    name,
    district: "",
    imageUrl: null,
    factionId: null,
    controllerNpcId: null,
    rules: "",
    description: "",
    isVisible: true,
    parentLocationId,
  };
}

describe("locationHierarchy", () => {
  it("detects self, direct, and deep cycles", () => {
    const locs = [
      makeLoc("world", "Brasil", null),
      makeLoc("city", "São Paulo", "world"),
      makeLoc("district", "Centro", "city"),
      makeLoc("building", "Teatro", "district"),
    ];

    expect(wouldCreateLocationCycle(locs, "city", "city")).toBe(true);
    expect(wouldCreateLocationCycle(locs, "world", "city")).toBe(true);
    expect(wouldCreateLocationCycle(locs, "world", "building")).toBe(true);
    expect(wouldCreateLocationCycle(locs, "building", "city")).toBe(false);
    expect(wouldCreateLocationCycle(locs, "district", null)).toBe(false);
  });

  it("computes ordered breadcrumb ancestors and descendant sets safely", () => {
    const locs = [
      makeLoc("world", "Brasil", null),
      makeLoc("city", "São Paulo", "world"),
      makeLoc("district", "Centro", "city"),
      makeLoc("building", "Teatro", "district"),
    ];

    const ancestors = getLocationAncestors(locs, "building");
    expect(ancestors.map((a) => a.id)).toEqual(["world", "city", "district"]);

    const descendants = getLocationDescendantIds(locs, "city");
    expect(Array.from(descendants).sort()).toEqual(["building", "district"]);
  });

  it("builds nested location tree and breaks malformed cycles cleanly", () => {
    const locs = [
      makeLoc("city", "São Paulo", null),
      makeLoc("district", "Bela Vista", "city"),
      makeLoc("cycA", "Ciclo A", "cycB"),
      makeLoc("cycB", "Ciclo B", "cycA"),
    ];

    const tree = buildLocationTree(locs);
    const sp = tree.find((n) => n.location.id === "city")!;
    expect(sp.children).toHaveLength(1);
    expect(sp.children[0].location.id).toBe("district");
    expect(sp.children[0].depth).toBe(1);

    // Cycle nodes are still included without infinite recursion
    const allIds = new Set<string>();
    const walk = (nodes: typeof tree) => {
      for (const n of nodes) {
        allIds.add(n.location.id);
        walk(n.children);
      }
    };
    walk(tree);
    expect(allIds.size).toBe(4);
  });
});
