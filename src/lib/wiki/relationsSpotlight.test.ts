import { describe, expect, it } from "vitest";
import {
  buildFreeWebPath,
  classifyRelationEdgeTone,
  computePathMidpoint,
  getWebSpotlight,
} from "./relationsSpotlight";

describe("relationsSpotlight", () => {
  it("classifica fios entre aliança, conflito e mistério", () => {
    expect(classifyRelationEdgeTone({ edgeKind: "parent", label: "Família" })).toBe("alliance");
    expect(classifyRelationEdgeTone({ edgeKind: "divorced" })).toBe("conflict");
    expect(classifyRelationEdgeTone({ edgeKind: "union", label: "Emboscou o comboio" })).toBe("conflict");
    expect(classifyRelationEdgeTone({ edgeKind: "union", label: "Dívida de sangue" })).toBe("conflict");
    expect(classifyRelationEdgeTone({ edgeKind: "secret" })).toBe("mystery");
    expect(classifyRelationEdgeTone({ edgeKind: "union", isSecret: true })).toBe("mystery");
    expect(classifyRelationEdgeTone({ edgeKind: "union", label: "Segredo oculto" })).toBe("mystery");
  });

  it("calcula o holofote de vizinhança direta", () => {
    expect(getWebSpotlight(null, [])).toBeNull();

    const edges = [
      { id: "e1", sourceId: "a", targetId: "b" },
      { id: "e2", sourceId: "b", targetId: "c" },
      { id: "e3", sourceId: "d", targetId: "e" },
    ];
    const spot = getWebSpotlight("a", edges);
    expect(spot).not.toBeNull();
    expect(Array.from(spot!.nodeIds)).toEqual(["a", "b"]);
    expect(Array.from(spot!.edgeIds)).toEqual(["e1"]);
  });

  it("calcula ponto médio de path SVG e constrói curva livre", () => {
    expect(computePathMidpoint("M 10 20 L 110 220")).toEqual({ x: 60, y: 120 });
    expect(computePathMidpoint("invalid")).toBeNull();

    const path = buildFreeWebPath(0, 0, 100, 100);
    expect(path.startsWith("M 0.0 0.0 C ")).toBe(true);
    expect(computePathMidpoint(path)).toEqual({ x: 50, y: 50 });
  });
});
