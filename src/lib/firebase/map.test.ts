import { describe, expect, it } from "vitest";
import {
  assertNoUndefinedPayload,
  buildMapConfigData,
  buildMapFogData,
  buildMapPinCreateData,
  buildMapZoneCreateData,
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
});
