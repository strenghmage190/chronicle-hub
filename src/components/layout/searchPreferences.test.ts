import { it, expect } from "vitest";
import {
  searchSources,
  readShelf,
  remember,
  visibleShelf,
  shortcutCommand,
  defaultKeys,
} from "./searchPreferences";

it("combina fontes antigas da conta e deixa de mostrar registros revogados", () => {
  const data: Record<string, string> = {
    'chronicle:wiki:["u","c",false,"npc"]:favorites': '["x","y"]',
    'chronicle:night-links:["c","u",false]': '{"pins":["/c/c/documents"]}',
  };
  const shelf = readShelf("c", "u", false, (k) => data[k] ?? null);
  expect(
    visibleShelf(shelf.pins, [{ id: "npc-x" }, { id: "nav-docs" }]),
  ).toEqual([{ id: "npc-x" }, { id: "nav-docs" }]);
  expect(readShelf("c", "v", false, (k) => data[k] ?? null).pins).toEqual([]);
  expect(remember(remember([], "npc-x"), "npc-x")).toEqual(["npc-x"]);
  expect(
    readShelf("c", "u", false, () => {
      throw Error();
    }),
  ).toMatchObject({ pins: [], recent: [] });
});
it("preserva atalhos do navegador e ignora repetição e composição", () => {
  const key = {
    key: "k",
    ctrlKey: true,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    isComposing: false,
    repeat: false,
  };
  expect(shortcutCommand(key, defaultKeys, false)).toBe("search");
  for (const extra of [
    { isComposing: true },
    { repeat: true },
    { shiftKey: true },
    { key: "r" },
  ])
    expect(
      shortcutCommand({ ...key, ...extra }, defaultKeys, false),
    ).toBeUndefined();
  expect(
    shortcutCommand(
      { ...key, key: "t", ctrlKey: false },
      { search: "k", dice: "t" },
      false,
    ),
  ).toBe("dice");
});

it("inscreve só as categorias presentes nas listas da busca", () => {
  const shelf = { pins: ["npc-a", "nav-characters", "npc-b"], recent: ["nav-lobby", "comp-c", "char-d"] };
  expect(searchSources("Favoritos", shelf, false)).toBe("npc");
  expect(searchSources("Recentes", shelf, false)).toBe("char,comp");
  expect(searchSources("Tudo", shelf, false)).toBe("");
  expect(searchSources("Tudo", shelf, true).split(",")).toHaveLength(8);
  expect(searchSources("Atalhos", shelf, true)).toBe("");
});
