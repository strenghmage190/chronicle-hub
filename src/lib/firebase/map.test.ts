import { describe, expect, it } from "vitest";
import {
  assertNoUndefinedPayload,
  buildMapConfigData,
  buildMapFogData,
  buildMapHexCreateData,
  buildMapHexUpdateData,
  buildMapLabelCreateData,
  buildMapPinCreateData,
  buildMapRouteCreateData,
  buildMapSketchCreateData,
  buildMapZoneCreateData,
  computeRouteLengthMeters,
  normalizeMapId,
  normalizeMapLayer,
  normalizeMapPinCategory,
  sanitizeMapPoints,
} from "./map";

describe("map Firestore payload sanitization", () => {
  it("persists polygons strictly as { lat, lng } objects", () => {
    const data = buildMapZoneCreateData("campaign-1", {
      name: "Domínio",
      lat: -23.55,
      lng: -46.63,
      radius: 600,
      shape: "polygon",
      points: [
        { lat: -23.55, lng: -46.63 },
        // Legacy tuple shape must be normalized before it reaches Firestore.
        [-23.56, -46.64] as unknown as { lat: number; lng: number },
        { lat: -23.57, lng: -46.62 },
      ],
    });

    expect(data.shape).toBe("polygon");
    expect(data.points).toEqual([
      { lat: -23.55, lng: -46.63 },
      { lat: -23.56, lng: -46.64 },
      { lat: -23.57, lng: -46.62 },
    ]);
    expect((data.points as unknown[]).some((point) => Array.isArray(point))).toBe(false);
    expect(Object.values(data).every((value) => value !== undefined)).toBe(true);
  });

  it("stores a circle when fewer than three vertices are supplied", () => {
    const data = buildMapZoneCreateData("campaign-1", {
      name: "Círculo",
      lat: 0,
      lng: 0,
      radius: 500,
      shape: "polygon",
      points: [
        { lat: 0, lng: 0 },
        { lat: 1, lng: 1 },
      ],
    });

    expect(data.shape).toBe("circle");
    expect(data.points).toEqual([]);
  });

  it("never sends undefined fields in pin payloads", () => {
    const data = buildMapPinCreateData("campaign-1", {
      label: "Ponto",
      lat: -23.5,
      lng: -46.6,
      factionId: undefined,
      locationId: undefined,
      npcId: undefined,
      createdBy: "user-1",
    });

    expect(data.factionId).toBeNull();
    expect(data.locationId).toBeNull();
    expect(data.npcId).toBeNull();
    expect(Object.values(data).every((value) => value !== undefined)).toBe(true);
    expect(() => assertNoUndefinedPayload(data, "pin do mapa")).not.toThrow();
  });

  it("never sends undefined fields in config and fog payloads", () => {
    const config = buildMapConfigData({
      mode: "geo",
      imageUrl: undefined,
      centerLat: Number.NaN,
      bounds: null,
    });
    const fog = buildMapFogData({ strokes: undefined, partyToken: null });

    expect(config.imageUrl).toBeNull();
    expect(config.centerLat).toBe(-23.5505);
    expect(config.bounds).toBeNull();
    expect(fog.strokes).toEqual([]);
    expect(fog.partyToken).toBeNull();
    expect(Object.values(config).every((value) => value !== undefined)).toBe(true);
    expect(Object.values(fog).every((value) => value !== undefined)).toBe(true);
  });

  it("normalizes legacy ids and invalid points", () => {
    expect(normalizeMapPinCategory("hunt")).toBe("animals");
    expect(normalizeMapPinCategory("haven")).toBe("shelter");
    expect(normalizeMapPinCategory("region")).toBe("city");
    expect(normalizeMapPinCategory("custom")).toBe("note");
    expect(normalizeMapPinCategory("water")).toBe("water");
    expect(normalizeMapPinCategory("unknown")).toBe("note");

    expect(sanitizeMapPoints([{ lat: 1, lng: 2 }, [3, 4], { lat: "x", lng: 2 }])).toEqual([
      { lat: 1, lng: 2 },
      { lat: 3, lng: 4 },
    ]);
  });

  it("rejects payloads containing undefined values", () => {
    expect(() => assertNoUndefinedPayload({ factionId: undefined }, "teste")).toThrow(
      /undefined/
    );
    expect(() =>
      assertNoUndefinedPayload({ points: [{ lat: 1, lng: undefined }] }, "teste")
    ).toThrow(/undefined/);
  });

  it("normalizes mapId and thematic layers safely", () => {
    expect(normalizeMapId("main")).toBe("main");
    expect(normalizeMapId("sub_pin123")).toBe("sub_pin123");
    expect(normalizeMapId("invalid/id")).toBe("main");
    expect(normalizeMapId(undefined)).toBe("main");

    expect(normalizeMapLayer("political")).toBe("political");
    expect(normalizeMapLayer("underground")).toBe("underground");
    expect(normalizeMapLayer("paranormal")).toBe("paranormal");
    expect(normalizeMapLayer("player_notes")).toBe("player_notes");
    expect(normalizeMapLayer("unknown")).toBe("general");
  });

  it("sanitizes pin subMapId, mapId, and layer without undefined", () => {
    const data = buildMapPinCreateData("campaign-1", {
      label: "Elísio",
      lat: -23.55,
      lng: -46.63,
      mapId: "sub_abc",
      layer: "political",
      subMapId: undefined,
    });

    expect(data.mapId).toBe("sub_abc");
    expect(data.layer).toBe("political");
    expect(data.subMapId).toBeNull();
    expect(() => assertNoUndefinedPayload(data, "pin")).not.toThrow();
  });

  it("builds valid route payloads and rejects routes with fewer than 2 points", () => {
    const route = buildMapRouteCreateData("campaign-1", {
      name: "Rota de Patrulha",
      style: "dashed",
      layer: "underground",
      points: [
        { lat: -23.55, lng: -46.63 },
        [-23.56, -46.64] as unknown as { lat: number; lng: number },
      ],
    });

    expect(route.style).toBe("dashed");
    expect(route.layer).toBe("underground");
    expect(route.mapId).toBe("main");
    expect(route.points).toEqual([
      { lat: -23.55, lng: -46.63 },
      { lat: -23.56, lng: -46.64 },
    ]);
    expect(() => assertNoUndefinedPayload(route, "rota")).not.toThrow();

    expect(() =>
      buildMapRouteCreateData("campaign-1", {
        name: "Curta",
        points: [{ lat: 0, lng: 0 }],
      })
    ).toThrow(/2 pontos/);
  });

  it("sanitizes pixelsPerMeter, hiddenLayers, directional, and computes route length", () => {
    const cfg = buildMapConfigData({
      mode: "image",
      pixelsPerMeter: 25,
      hiddenLayers: ["underground", "invalid" as unknown as "general", "underground"],
    });
    expect(cfg.pixelsPerMeter).toBe(25);
    expect(cfg.hiddenLayers).toEqual(["underground"]);
    expect(() => assertNoUndefinedPayload(cfg, "config")).not.toThrow();

    const route = buildMapRouteCreateData("campaign-1", {
      name: "Investigação",
      directional: true,
      points: [
        { lat: 0, lng: 0 },
        { lat: 0, lng: 100 },
      ],
    });
    expect(route.directional).toBe(true);

    expect(
      computeRouteLengthMeters(
        [
          { lat: 0, lng: 0 },
          { lat: 0, lng: 100 },
        ],
        true,
        25
      )
    ).toBeCloseTo(4, 2);

    const geoDist = computeRouteLengthMeters(
      [
        { lat: -23.55, lng: -46.63 },
        { lat: -23.55, lng: -46.62 },
      ],
      false
    );
    expect(geoDist).toBeGreaterThan(900);
    expect(geoDist).toBeLessThan(1200);
  });

  it("builds valid map label payloads and zoom/display options without undefined", () => {
    const label = buildMapLabelCreateData("campaign-1", {
      text: "OLD BELLGRAVE",
      lat: -23.55,
      lng: -46.63,
      size: "lg",
      font: "serif",
      outline: true,
      minZoom: 10,
      maxZoom: 18,
    });
    expect(label.text).toBe("OLD BELLGRAVE");
    expect(label.size).toBe("lg");
    expect(label.font).toBe("serif");
    expect(label.minZoom).toBe(10);
    expect(label.maxZoom).toBe(18);
    expect(() => assertNoUndefinedPayload(label, "label")).not.toThrow();
  });

  it("accepts player_map in normalizeMapId and builds valid sketch payloads", () => {
    expect(normalizeMapId("player_map")).toBe("player_map");
    expect(normalizeMapId("refuge_main")).toBe("refuge_main");
    expect(normalizeMapId("refuge_ficha-2")).toBe("refuge_ficha-2");

    const sketch = buildMapSketchCreateData("campaign-1", {
      mapId: "player_map",
      points: [
        { lat: 100, lng: 200 },
        { lat: 120, lng: 240 },
      ],
      color: "#d4a359",
      weight: 4,
      createdBy: "user-1",
      createdByName: "Alice",
    });

    expect(sketch.mapId).toBe("player_map");
    expect(sketch.color).toBe("#d4a359");
    expect(sketch.weight).toBe(4);
    expect(sketch.createdBy).toBe("user-1");
    expect(sketch.createdByName).toBe("Alice");
    expect(() => assertNoUndefinedPayload(sketch, "sketch")).not.toThrow();

    expect(() =>
      buildMapSketchCreateData("campaign-1", {
        points: [{ lat: 10, lng: 20 }],
      })
    ).toThrow(/2 pontos/);
  });

  it("sanitizes certainty and resourceStatus on pins without undefined", () => {
    const pin = buildMapPinCreateData("campaign-1", {
      mapId: "player_map",
      label: "Fonte d'Água",
      lat: 800,
      lng: 1200,
      certainty: "rumor",
      resourceStatus: "depleted",
    });

    expect(pin.certainty).toBe("rumor");
    expect(pin.resourceStatus).toBe("depleted");
    expect(() => assertNoUndefinedPayload(pin, "pin")).not.toThrow();
  });

  it("builds and updates mapHex payloads without undefined fields", () => {
    const created = buildMapHexCreateData("campaign-1", {
      q: 2,
      r: -1,
      name: "Mata do Pinhal",
      biome: "forest",
      danger: "caution",
      certainty: "rumor",
      looted: false,
      resources: {
        wood: "available",
        water: "scarce",
        bogus: "available" as unknown as "available",
      } as Record<string, "available" | "scarce">,
      notes: "Pegadas frescas",
      createdBy: "user-1",
      createdByName: "Alice",
    });

    expect(created.mapId).toBe("player_map");
    expect(created.q).toBe(2);
    expect(created.r).toBe(-1);
    expect(created.biome).toBe("forest");
    expect(created.danger).toBe("caution");
    expect(created.certainty).toBe("rumor");
    expect(created.resources).toEqual({ wood: "available", water: "scarce" });
    expect(() => assertNoUndefinedPayload(created, "hex")).not.toThrow();

    const updated = buildMapHexUpdateData({
      looted: true,
      resources: { wood: "depleted" },
    });
    expect(updated.looted).toBe(true);
    expect(updated.resources).toEqual({ wood: "depleted" });
    expect("createdAt" in updated).toBe(false);
    expect(() => assertNoUndefinedPayload(updated, "hex update")).not.toThrow();
  });
});
