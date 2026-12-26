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
