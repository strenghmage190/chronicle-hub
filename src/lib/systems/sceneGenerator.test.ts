import { describe, expect, it } from "vitest";
import { generatePlayableScene } from "./sceneGenerator";

describe("sceneGenerator", () => {
  it("generates biome-specific Assimilação scenes with dice roll metadata", () => {
    const scene = generatePlayableScene("assimilacao", {
      biome: "assimilated",
      rng: () => 0.1,
    });
    expect(scene.title).toBeTruthy();
    expect(scene.assimInstinct).toBe("resolucao");
    expect(scene.assimAptitude).toBe("biologia");
    expect(scene.weather).toBeTruthy();
  });

  it("includes custom GM events in the pool", () => {
    const scene = generatePlayableScene("vtm_v5", {
      customEvents: [
        {
          title: "Emboscada Sabá",
          situation: "Furgão sem placa fecha a rua.",
          suggestedTestLabel: "Raciocínio + Prontidão",
          effect: "Iniciativa imediata.",
        },
      ],
      rng: () => 0.99,
    });
    expect(scene.title).toBe("Emboscada Sabá");
  });
});
