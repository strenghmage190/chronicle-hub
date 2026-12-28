import { expect, it } from "vitest";
import { initialScenes, drawScene, saveScene, projection } from "./ordemScenes";

it.each(["arquivo", "vigilia", "legado"] as const)("sorteia outra cena em %s sem perder as salvas", edition => {
  const deck = initialScenes(edition);
  for (const chance of [0, .51, .9999]) {
    const next = drawScene(deck, chance);
    expect(next.selected).not.toBe(deck.selected);
    expect(next.cards[next.selected]).toBeDefined();
  }
  expect(deck.selected).toBe(0);
});

it("cria e edita sem alterar a cena de origem ou outra versão", () => {
  const deck = initialScenes("arquivo");
  const card = { ...deck.cards[0], title: "  Chuva  " };
  const created = saveScene(deck, card, true);
  expect(created.cards[created.selected].title).toBe("Chuva");
  const edited = saveScene(created, { ...card, title: "Temporal" }, false);
  expect(edited.cards).toHaveLength(deck.cards.length + 1);
  expect(edited.cards[edited.selected].title).toBe("Temporal");
  expect(edited.cards[0]).toEqual(deck.cards[0]);
  expect(initialScenes("arquivo")).toEqual(deck);
});

it("projeta somente os campos públicos e permite começar sem cartas", () => {
  const empty = initialScenes("vigilia", true);
  expect(drawScene(empty)).toEqual(empty);
  const card = initialScenes("legado").cards[0];
  const deck = saveScene(empty, card, true);
  expect(drawScene(deck)).toEqual(deck);
  const { title, text, art, mood } = card;
  expect(projection(card)).toEqual({ title, text, art, mood });
});
