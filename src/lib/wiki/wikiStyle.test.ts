import { expect, it } from "vitest";
import {
  normalizeWikiFields,
  visibleWikiFields,
  wikiFieldError,
  applyFieldPreset,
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
it("oculta sem apagar, exige só o que aparece e aceita zero", () => {
  const fields = normalizeWikiFields([
    { label: "Tipo", value: "A" },
    {
      label: "Custo",
      value: "",
      required: true,
      when: { field: "Tipo", equals: "B" },
    },
  ]);
  expect(visibleWikiFields(fields)).toHaveLength(1);
  expect(wikiFieldError(fields)).toBe("");
  fields[0].value = "B";
  expect(wikiFieldError(fields)).toContain("Custo");
  fields[1].value = "0";
  expect(wikiFieldError(fields)).toBe("");
});
it("calcula com campos numéricos, rejeita divisões inválidas e fontes ambíguas", () => {
  const fields = normalizeWikiFields([
    { label: "Pontos", type: "number", value: "8" },
    { label: "Peso", type: "number", value: "2" },
    {
      label: "Total",
      type: "formula",
      value: "999",
      formula: { left: "Pontos", op: "/", right: "Peso" },
    },
  ]);
  expect(visibleWikiFields(fields)[2].value).toBe("4");
  fields[1].value = "0";
  expect(wikiFieldError(fields)).toContain("Total");
  fields[1].value = "2";
  expect(visibleWikiFields([...fields, fields[1]])[2].value).toBe("");
  expect(normalizeWikiFields(fields, true)).toHaveLength(2);
});
it("herda apenas padrões explícitos e estilos válidos", () => {
  const fields = presetFields([
    {
      label: "Fôlego",
      type: "progress",
      value: "4",
      defaultValue: "0",
      max: 7,
      min: -2,
      pinned: true,
    },
  ]);
  const style = applyFieldPreset(wikiStyle(null), {
    title: "Patrulha",
    fields,
    columns: 3,
    sections: { appearance: { icon: "◇", color: "#123456" } },
  });
  expect(style.fields[0]).toMatchObject({
    value: "0",
    pinned: true,
    min: -2,
    max: 7,
  });
  expect(fields[0].value).toBe("");
  expect(style.columns).toBe(3);
  expect(style.sections?.appearance?.icon).toBe("◇");
  expect(
    wikiStyle({ sections: { appearance: { color: "url(x)" } } }).sections
      ?.appearance?.color,
  ).toBeUndefined();
});
it("preserva prazo privado, remove prazo público e falha fechado em data inválida", () => {
  const item = {
    label: "Pista",
    value: "X",
    recipients: ["a"],
    expiresAt: "2027-01-02T00:00:00.000Z",
  };
  expect(normalizeWikiFields([item], true)).toEqual([item]);
  expect(
    normalizeWikiFields([{ ...item, expiresAt: "invalido" }], true)[0]
      .recipients,
  ).toEqual([]);
  expect(
    normalizeWikiFields([{ ...item, recipients: undefined }])[0],
  ).not.toHaveProperty("expiresAt");
});
