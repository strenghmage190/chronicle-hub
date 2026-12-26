import { expect, test } from "vitest";
import {
  filteredLinks,
  filterCommands,
  moveImage,
  slashTrigger,
  stepOption,
} from "./wikiEditor";

test("vínculos reconhecem acentos e selecionados sem oferecer duplicatas", () => {
  const all = [
    { id: "a", label: "João", subtitle: "Líder" },
    { id: "b", label: "Joaquim" },
  ];
  expect(filteredLinks(all, [], " lider ").results).toEqual([all[0]]);
  expect(filteredLinks(all, ["a"], "JOAO")).toEqual({
    results: [],
    canCreate: false,
  });
  expect(filteredLinks(all, [], "Maria").canCreate).toBe(true);
});
test("atalhos distinguem consulta, texto comum e comandos com acentos", () => {
  expect(slashTrigger("Oi\n/facção")).toEqual({
    base: "Oi\n",
    query: "/facção",
  });
  expect(slashTrigger("Oi /abc")).toBeNull();
  expect(slashTrigger("https://abc/")).toBeNull();
  expect(slashTrigger("/")).toEqual({ base: "", query: "/" });
});
test("comando exato vence menção em descrição e recentes respeitam categorias", () => {
  const all = [
    {
      id: "a",
      command: "/lista",
      label: "Lista",
      description: "Citação",
      category: "Bloco" as const,
    },
    {
      id: "b",
      command: "/citacao",
      label: "Citação",
      description: "Discurso",
      category: "Bloco" as const,
    },
  ];
  expect(filterCommands(all, "/citação", "", ["a"])[0].id).toBe("b");
  expect(filterCommands(all, "", "Recentes", ["b"])).toEqual([all[1]]);
  expect(filterCommands(all, "", "Estilo", ["b"])).toEqual([]);
});
test("opções vazias e navegação circular não deixam índice inválido", () => {
  expect(stepOption(0, 1, 0)).toBe(-1);
  expect(stepOption(-1, 1, 3)).toBe(0);
  expect(stepOption(-1, -1, 3)).toBe(2);
  expect(stepOption(2, 1, 3)).toBe(0);
});
test("galeria só move índices válidos e não altera o original", () => {
  const items = ["a", "b", "c"];
  expect(moveImage(items, 0, 2)).toEqual(["b", "c", "a"]);
  expect(moveImage(items, 1, -1)).toBe(items);
  expect(items).toEqual(["a", "b", "c"]);
});
