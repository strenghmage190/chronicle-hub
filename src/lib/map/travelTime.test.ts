import { describe, expect, it } from "vitest";
import {
  clampTerrainFactor,
  estimateTravelTimeMinutes,
  formatDistanceMeters,
  formatTravelDuration,
  summarizeRouteTravel,
} from "./travelTime";

describe("travelTime", () => {
  it("estima tempo de viagem por meio de transporte e terreno", () => {
    expect(estimateTravelTimeMinutes(0, "walk")).toBe(0);
    expect(estimateTravelTimeMinutes(4500, "walk", 1)).toBe(60);
    expect(estimateTravelTimeMinutes(4500, "car", 1)).toBe(6);
    expect(estimateTravelTimeMinutes(4500, "walk", 2)).toBe(120);
  });

  it("limita o multiplicador de terreno entre 0.25 e 4.0", () => {
    expect(clampTerrainFactor(0.01)).toBe(0.25);
    expect(clampTerrainFactor(10)).toBe(4);
    expect(clampTerrainFactor(null)).toBe(1);
  });

  it("formata distâncias e durações em pt-BR", () => {
    expect(formatDistanceMeters(420)).toBe("420 m");
    expect(formatDistanceMeters(2350)).toBe("2,35 km");
    expect(formatTravelDuration(0)).toBe("< 1 min");
    expect(formatTravelDuration(45)).toBe("45 min");
    expect(formatTravelDuration(135)).toBe("2h 15min");
    expect(formatTravelDuration(26 * 60)).toBe("1d 2h");
  });

  it("gera resumo completo da rota", () => {
    const summary = summarizeRouteTravel(9000, "horse", 1);
    expect(summary.distanceLabel).toBe("9,00 km");
    expect(summary.durationLabel).toBe("45 min");
    expect(summary.modeLabel).toBe("Montaria / Bici");
  });
});
