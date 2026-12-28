import { expect, it } from "vitest";
import { chronology, relationParents, generateNpc } from "./npcBook";
import type { Note } from "@/lib/firebase/wikiSession";
const entry: Note = {
  id: "a",
  text: "Pista",
  date: "2026-01-01",
  session: 1,
  category: "relation",
};
it("preserva o histórico e impede que uma relação vire ancestral de si mesma", () => {
  const child = { ...entry, id: "b", parent: "a", session: 2 };
  const rows = [
    entry,
    child,
    { ...entry, id: "c", parent: "b" },
    { ...entry, id: "d" },
  ];
  expect(relationParents(rows, "a").map((n) => n.id)).toEqual(["d"]);
  expect(chronology(rows)[0].id).toBe("b");
  expect(rows[0]).toBe(entry);
});
it("não transporta segredos nem estatísticas privadas para o gerador público", () => {
  for (const system of [
    "vtm_v5",
    "vtm_v20",
    "etmos",
    "ordem_paranormal",
    "beyonders",
    "assimilacao",
    "generic",
  ] as const) {
    const data = generateNpc(system);
    expect(data.name).toBeTruthy();
    expect(data).not.toHaveProperty("secret");
    expect(data).not.toHaveProperty("block");
  }
});
