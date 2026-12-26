import { expect, it } from "vitest";
import {
  wikiStyle,
  formatWikiField,
  presetFields,
  type WikiField,
} from "./wikiStyle";
it("preserva zeros, campos personalizados e opções desligadas", () => {
  const style = wikiStyle({
    x: 0,
    y: 0,
    hideEmpty: false,
    fields: [{ label: "Voz", value: "0" }],
  });
  expect(style).toMatchObject({
    x: 0,
    y: 0,
    hideEmpty: false,
    fields: [{ label: "Voz", value: "0" }],
  });
});
it("limita tamanho, descarta chaves extras e trata registros antigos", () => {
  const style = wikiStyle({
    secret: "não salvar",
    color: "url(x)",
    zoom: 999,
    fields: [null, ...Array(40).fill({ label: "a", value: "b", gm: true })],
  });
  expect(style.fields).toHaveLength(30);
  expect(style.fields[0]).toEqual({ label: "a", value: "b" });
  expect(style).not.toHaveProperty("secret");
  expect(style.color).toBe("");
  expect(style.zoom).toBe(200);
  expect(wikiStyle(undefined).hideEmpty).toBe(true);
});

it("normaliza tipos sem reclassificar referências ou segredos como texto", () => {
  const fields = [
    { label: "Chance", type: "progress", value: "0", max: 5, group: "Combate" },
    { label: "Ligação", type: "relation", value: "npc:42" },
    { label: "Cena", type: "image", value: "photo-id" },
    { label: "Bandeira", value: "photo-id" },
    { label: "Bandeira", type: "text", value: "Vermelha" },
    { label: "Trilha", type: "audio", value: "https://example.test/audio" },
    { label: "Prazo", type: "date", value: "2026-12-31" },
    { label: "Fases", type: "checklist", value: "A", options: "A\nB" },
    { label: "Dados", type: "multi", value: "A\nB", options: "A\nB" },
  ];
  const style = wikiStyle({
    fields: [
      ...fields,
      { label: "Privado", type: "secret", value: "x" },
      { label: "Sem tipo conhecido", type: "link", value: "x" },
    ],
  });
  expect(style.fields).toEqual(fields);
  expect(style.fields.map(formatWikiField)).toEqual([
    "0 / 5",
    "",
    "",
    "",
    "Vermelha",
    "",
    "31/12/2026",
    "☑ A\n☐ B",
    "A, B",
  ]);
});
it("salva modelos com estrutura e sem os valores atuais", () => {
  const fields: WikiField[] = [
    { label: "Aliado", type: "relation", value: "npc:b" },
    { label: "Estado", type: "select", options: "A\nB", value: "B" },
  ];
  expect(presetFields(fields)).toEqual(
    fields.map((f) => ({ ...f, value: "" })),
  );
  expect(fields[1].value).toBe("B");
});

it("não reaproveita campos restritos nem mesmo sem destinatários", () => {
  const fields = [
    { label: "Só mestre", value: "x", recipients: [] },
    { label: "Privado", value: "y", recipients: ["p"] },
  ];
  expect(wikiStyle({ fields }).fields).toEqual([]);
  expect(presetFields(fields)).toEqual([]);
});

it("não guarda valores de opções removidas nem escolhas inexistentes", () => {
  const fields = [
    { label: "Estado", type: "select", value: "Excluído", options: "Ativo" },
    { label: "Passos", type: "checklist", value: "A\nB", options: "B\nC" },
    { label: "Itens", type: "multi", value: "A\nA", options: "A\nB" },
  ];
  expect(wikiStyle({ fields }).fields.map((f) => f.value)).toEqual([
    "",
    "B",
    "A",
  ]);
});
