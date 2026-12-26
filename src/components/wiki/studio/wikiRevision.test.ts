import { expect, test } from "vitest";
import { patchDiff, draftConflicts } from "./wikiRevision";

test("compara só chaves da revisão, preserva falso e detecta alterações na galeria", () => {
  const source = {
    name: "Antes",
    isVisible: true,
    tags: ["vivo"],
    gallery: [{ id: "a", url: "/a", caption: "Arte" }],
  };
  expect(
    patchDiff(source, { isVisible: false, tags: ["vivo"], gallery: [] }),
  ).toEqual(["isVisible", "gallery"]);
  expect(
    patchDiff(source, { gallery: [{ url: "/a", caption: "Arte", id: "a" }] }),
  ).toEqual([]);
});
test("conflito requer edição distinta nos dois lados", () => {
  const base = { name: "Antes", quote: "Frase" };
  const patch = { name: "Depois", quote: "Nova", roleTitle: "X" };
  expect(draftConflicts({ name: "Outra", quote: "Nova" }, base, patch)).toEqual(
    ["name"],
  );
  expect(
    draftConflicts(
      { name: "Antes", quote: "Frase", roleTitle: "Y" },
      base,
      patch,
    ),
  ).toEqual(["roleTitle"]);
});

import { draftWrite, resolveWikiConflict } from "./wikiRevision";
test("desfazer apaga somente o rascunho sincronizado nesta edição", () => {
  expect(draftWrite({ name: "A" }, {}, { name: "B" })).toBeNull();
  expect(draftWrite({ name: "A" }, { name: "A" }, undefined)).toBeUndefined();
  expect(draftWrite({ name: "A" }, { name: "B" }, undefined)).toEqual({
    name: "B",
  });
});
test("resolver nome não aceita automaticamente outros conflitos", () => {
  const base = { id: "a", name: "Ana", tags: ["um"] },
    patch = { name: "Bia", tags: ["dois"] },
    live = { id: "a", name: "Clara", tags: ["três"] };
  const result = resolveWikiConflict(base, patch, live, "name", false);
  expect(result.base.name).toBe("Clara");
  expect(result.patch).toEqual({ tags: ["dois"] });
  expect(draftConflicts(live, result.base, result.patch)).toEqual(["tags"]);
});
