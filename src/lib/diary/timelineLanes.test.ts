import { expect, it } from "vitest";
import { timelineLanes } from "./timelineLanes";

const npcs = [
  { id: "a", name: "A" },
  { id: "b", name: "B" },
];
const entry = (id: string, start: number, linkedNpcIds: string[]) => ({
  kind: "event" as const,
  id,
  era: "",
  title: id,
  isVisible: true,
  startIndex: start,
  endIndex: start,
  event: { linkedNpcIds, linkedFactionIds: ["f"] },
});

it("repete um marco em cada faixa sem projetar vínculos inacessíveis", () => {
  const items = [entry("1", 0, ["a", "b", "secret"]), entry("2", 10, ["a"]), entry("3", 20, ["secret"])];
  const result = timelineLanes(items, "npc", 3, npcs, [], true);
  expect(result.labels.map((g) => g.label)).toEqual(["Sem vínculo", "B", "A"]);
  expect(result.packed.map((g) => g.item.id)).toEqual(["3", "1", "1", "2"]);
  expect(result.paths).toEqual([{ from: 2, to: 3, label: "A" }]);
  expect(timelineLanes(items, "faction", 3, [], [{ id: "f", name: "F" }], true).paths).toHaveLength(2);
});
it("liga vizinhos cronológicos uma vez e respeita a opção desligada", () => {
  const items = [entry("2", 2, ["a", "b"]), entry("1", 1, ["a", "b"])];
  const layout = timelineLanes(items, "all", 5, npcs, [], true);
  expect(layout.paths).toHaveLength(1);
  expect(layout.packed[0].item.id).toBe("1");
  expect(timelineLanes(items, "all", 5, npcs, [], false).paths).toHaveLength(0);
});

it("agrupa por capítulo com a era como alternativa para marcos antigos", () => {
  const modern = { ...entry("1", 1, []), event: { chapter: "Ruptura" } };
  const legacy = { ...entry("2", 2, []), era: "Prólogo" };
  const result = timelineLanes([modern, legacy], "chapter", 3, [], [], false);
  expect(result.labels.map((g) => g.label)).toEqual(["Prólogo", "Ruptura"]);
});
