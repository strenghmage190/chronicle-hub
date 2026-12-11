import { describe, expect, it } from "vitest";
import {
  HEX_ORIGIN,
  HEX_RADIUS,
  axialToLatLng,
  computeFrontierHexes,
  hexDistance,
  hexHasAvailableResource,
  hexKey,
  hexPolygonVertices,
  latLngToAxial,
  pinMatchesResource,
  smoothSketchPoints,
} from "./hexGrid";

describe("hexGrid math & stroke smoothing", () => {
  it("roundtrips axialToLatLng and latLngToAxial across positive and negative coords", () => {
    const coords = [
      { q: 0, r: 0 },
      { q: 1, r: 0 },
      { q: 0, r: -1 },
      { q: -2, r: 3 },
      { q: 4, r: -3 },
      { q: -1, r: -1 },
    ];
    for (const c of coords) {
      const pt = axialToLatLng(c.q, c.r);
      expect(latLngToAxial(pt.lat, pt.lng)).toEqual(c);
    }
  });

  it("computes symmetric axial hex distances from (0, 0)", () => {
    expect(hexDistance({ q: 0, r: 0 }, { q: 0, r: 0 })).toBe(0);
    expect(hexDistance({ q: 0, r: 0 }, { q: 1, r: -1 })).toBe(1);
    expect(hexDistance({ q: 0, r: 0 }, { q: 2, r: -1 })).toBe(2);
    expect(hexDistance({ q: -1, r: 2 }, { q: 2, r: -1 })).toBe(3);
    expect(hexDistance({ q: 2, r: -1 }, { q: -1, r: 2 })).toBe(3);
  });

  it("generates 6 equidistant pointy-top polygon vertices", () => {
    const verts = hexPolygonVertices(0, 0, HEX_RADIUS, HEX_ORIGIN);
    expect(verts).toHaveLength(6);
    for (const v of verts) {
      const dist = Math.hypot(v.lat - HEX_ORIGIN.lat, v.lng - HEX_ORIGIN.lng);
      expect(dist).toBeCloseTo(HEX_RADIUS, 2);
    }
  });

  it("expands frontier hexes organically around (0, 0) without duplicates", () => {
    const initial = computeFrontierHexes([]);
    expect(initial).toHaveLength(6);
    expect(initial.some((h) => h.key === "0_0")).toBe(false);

    const expanded = computeFrontierHexes(["0_0", "1_0"]);
    const keys = expanded.map((h) => h.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).not.toContain("0_0");
    expect(keys).not.toContain("1_0");
    expect(keys).toContain("2_0");
    expect(keys).toContain("1_-1");
    expect(expanded.length).toBe(8);
  });

  it("grows around distant refuges without creating sectors at the old origin", () => {
    const keys = computeFrontierHexes(["8_-3", "-6_4"]).map((hex) => hex.key);
    expect(keys).toHaveLength(12);
    expect(keys).toContain("9_-3");
    expect(keys).toContain("-5_4");
    expect(keys).not.toContain("1_0");
  });

  it("matches hex and pin resources while respecting looted and depleted states", () => {
    expect(
      hexHasAvailableResource({ looted: false, resources: { wood: "available" } }, "wood")
    ).toBe(true);
    expect(
      hexHasAvailableResource({ looted: false, resources: { wood: "scarce" } }, "wood")
    ).toBe(true);
    expect(
      hexHasAvailableResource({ looted: false, resources: { wood: "depleted" } }, "wood")
    ).toBe(false);
    expect(
      hexHasAvailableResource({ looted: true, resources: { wood: "available" } }, "wood")
    ).toBe(false);

    expect(pinMatchesResource({ category: "water", resourceStatus: "intact" }, "water")).toBe(
      true
    );
    expect(pinMatchesResource({ category: "water", resourceStatus: "depleted" }, "water")).toBe(
      false
    );
    expect(pinMatchesResource({ category: "resources", resourceStatus: "partial" }, "wood")).toBe(
      true
    );
  });

  it("smooths freehand strokes, preserves endpoints, and respects maxPoints", () => {
    const short = [
      { lat: 10, lng: 10 },
      { lat: 20, lng: 20 },
    ];
    expect(smoothSketchPoints(short)).toEqual(short);

    const jittery = Array.from({ length: 120 }, (_, i) => ({
      lat: 800 + Math.sin(i * 0.15) * 40 + (i % 2 === 0 ? 0.5 : -0.5),
      lng: 1200 + i * 3,
    }));
    const smoothed = smoothSketchPoints(jittery, 60);
    expect(smoothed.length).toBeGreaterThanOrEqual(2);
    expect(smoothed.length).toBeLessThanOrEqual(60);
    expect(smoothed[0]).toEqual(jittery[0]);
    expect(smoothed[smoothed.length - 1]).toEqual(jittery[jittery.length - 1]);
  });

  it("formats hex keys cleanly", () => {
    expect(hexKey(-0, 0)).toBe("0_0");
    expect(hexKey(-2, 3)).toBe("-2_3");
  });
});
