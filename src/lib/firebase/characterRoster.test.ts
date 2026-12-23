import type { QuerySnapshot } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCharacterRosterReader } from "./characterRoster";

function row(id: string, name: string) {
  return { id, data: vi.fn(() => ({ name, hunger: 0, isPrivate: false })), get: () => null };
}

function snapshot(docs: ReturnType<typeof row>[], changed: string[] = [], fromCache = false) {
  return {
    metadata: { fromCache }, docs,
    docChanges: () => changed.map(id => ({ doc: { id } })),
  } as unknown as QuerySnapshot;
}

it("reutiliza só fichas intactas e reordena inclusões, edições e remoções", () => {
  const read = createCharacterRosterReader();
  const a = row("1", "Ana"), b = row("2", "Beto");
  const first = read(snapshot([a, b]))!;
  const renamed = row("1", "Zeca");
  const second = read(snapshot([renamed, b, row("3", "Cris")], ["1", "3"]))!;
  expect(second.map(c => c.name)).toEqual(["Beto", "Cris", "Zeca"]);
  expect(second[0]).toBe(first[1]);
  expect(second[0]).toMatchObject({ hunger: 0, isPrivate: false });
  expect(b.data).toHaveBeenCalledTimes(1);
  expect(read(snapshot([renamed, b], ["3"]))!.map(c => c.id)).toEqual(["2", "1"]);
  expect(read(snapshot([], ["1", "2"]))).toEqual([]);
});

it("ignora metadados e reconstrói a lista após snapshot local descartado", () => {
  const read = createCharacterRosterReader();
  const before = row("1", "Antes"), after = row("1", "Depois");
  read(snapshot([before]));
  expect(read(snapshot([before]))).toBeUndefined();
  expect(read(snapshot([after], ["1"], true))).toBeUndefined();
  expect(read(snapshot([after]))![0].name).toBe("Depois");
});

it("isola consultas entre campanhas e papéis mesmo com IDs repetidos", () => {
  const master = createCharacterRosterReader(), player = createCharacterRosterReader();
  const a = row("1", "Reservada"), b = row("1", "Pública");
  master(snapshot([a]));
  expect(player(snapshot([b]))![0].name).toBe("Pública");
  expect(master(snapshot([a], ["1"]))![0].name).toBe("Reservada");
});
