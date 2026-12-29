import { expect, it } from "vitest";
import { archiveKey, legacyCards, sceneSpotlight, storeCard } from "./ordemSceneArchive";
import { initialScenes } from "../devkit/ordemScenes";

it("preserva a cena anterior e mantém consequências e testes fora da projeção", () => {
  const old = { title: "Rio", situation: "Escureceu", suggestedTestLabel: "Vontade / Ocultismo", effect: "Não conte", threatHint: "Lobo" };
  const cards = legacyCards([null, old]);
  expect(cards).toHaveLength(1);
  expect(cards[0].secret).toContain("Lobo");
  expect(cards[0].secret).toContain("Não conte");
  expect(sceneSpotlight(cards[0], "gm")).toEqual({ kind: "custom", title: "Rio", body: "Escureceu", subtitle: "",
    imageUrl: "/images/ordem/papers/lab-porta.webp", triggeredBy: "gm" });
  const saved = storeCard([], -1, { ...cards[0], title: "Outro" });
  expect(cards[0].title).toBe("Rio");
  expect(saved[0].title).toBe("Outro");
});

it.each(["arquivo","vigilia","legado"] as const)("separa dados por campanha, Mestre e edição em %s", edition => {
  const key = archiveKey("a", "gm", edition);
  expect(key).not.toBe(archiveKey("b", "gm", edition));
  expect(key).not.toBe(archiveKey("a", "co", edition));
  expect(key).not.toBe(archiveKey("a", "gm", edition === "arquivo" ? "legado" : "arquivo"));
  const { cards } = initialScenes(edition);
  const saved = storeCard(cards, 0, { ...cards[0], title: "Nova" });
  expect(saved).toHaveLength(cards.length);
  expect(saved[0].title).toBe("Nova");
  expect(cards[0].title).not.toBe("Nova");
});
