import { describe, expect, it, vi, afterEach } from "vitest";
import { templatesFor } from "./worldTemplates";
import {
  readDrafts,
  readShelf,
  draftScope,
  templateKey,
  makeDraft,
  parseMold,
  articleFields,
  matchingTemplates,
} from "./worldDrafts";

describe("criação de registros", () => {
  it("separa mesas, usuários, pai, cópias e moldes sem depender de identidade referencial", () => {
    const scope = draftScope("a", "b", "generic");
    expect(scope).not.toEqual(draftScope("b", "a", "generic"));
    expect(scope).not.toEqual(draftScope("a", "b", "generic", "p"));
    expect(scope).not.toEqual(draftScope("a", "b", "generic", undefined, "c"));
    const hostile = () => templatesFor("beyonders", "npc")[0];
    expect(templateKey("npc", hostile())).toEqual(
      templateKey("npc", hostile()),
    );
    const blank = templatesFor("generic", "npc").at(-1)!;
    expect(templateKey("npc", blank)).not.toEqual(
      templateKey("location", blank),
    );
  });
  it("duplica oculto sem propagar campos privados, id ou timestamps", () => {
    const template = templatesFor("generic", "npc")[0];
    const source = {
      id: "id",
      name: "Luna",
      avatarUrl: "/luna",
      visibilityState: "revealed" as const,
      relationship: "neutral" as const,
      roleTitle: "Médica",
      publicBio: "História",
      secret: "oculto",
      appearance: "Casaco",
      gallery: [{ id: "a", url: "/img", caption: "Retrato" }],
      createdAt: 15,
    };
    const copy = makeDraft("generic", "npc", template, undefined, source);
    const fields = articleFields("npc", template, copy, source);
    expect(fields).toMatchObject({
      roleTitle: "Médica",
      avatarUrl: "/luna",
      visibilityState: "hidden",
      relationship: "neutral",
      publicBio: "História",
    });
    expect(fields.appearance).toBe("Casaco");
    expect(fields.gallery).toEqual(source.gallery);
    expect(JSON.stringify(fields)).not.toContain("oculto");
    expect(fields).not.toHaveProperty("createdAt");
    expect(fields).not.toHaveProperty("id");
  });
  it("mantém o local pai e o tipo ao duplicar um local", () => {
    const template = templatesFor("generic", "location")[0];
    const source = {
      id: "abc",
      name: "Bar",
      parentLocationId: "pai",
      locationType: "room" as const,
      description: "Uma sala",
    };
    const draft = makeDraft("generic", "location", template, undefined, source);
    expect(articleFields("location", template, draft, source)).toMatchObject({
      parentLocationId: "pai",
      locationType: "room",
      description: "Uma sala",
      isVisible: false,
    });
  });
  it("valida o molde e filtra imagens, vínculos, estado, chaves extras e documentos incompatíveis", () => {
    const base = templatesFor("generic", "npc")[0].title;
    const raw = {
      version: 1,
      system: "generic",
      kind: "npc",
      title: "Viajante",
      base,
      values: {
        roleTitle: "Peregrino",
        locationId: "outro",
        visibilityState: "revealed",
        image: "externa",
        secret: "não",
        relationship: "errada",
      },
      concept: "Aliado",
    };
    expect(parseMold(raw, "generic")?.values).toEqual({
      roleTitle: "Peregrino",
    });
    expect(parseMold(raw, "vtm_v5")).toBeNull();
    expect(parseMold({ ...raw, base: "inexistente" }, "generic")).toBeNull();
    expect(parseMold({ ...raw, kind: "constructor" }, "generic")).toBeNull();
    expect(parseMold(null, "generic")).toBeNull();
  });
  it("busca tags, descrição e campos sem acentos", () => {
    const templates = templatesFor("vtm_v5", "npc");
    expect(matchingTemplates(templates, "camarilla")[0].title).toContain(
      "Corte",
    );
    expect(matchingTemplates(templates, "geracao")[0].title).toContain("Corte");
    expect(matchingTemplates(templates, "zzz")).toEqual([]);
  });
});

afterEach(() => vi.unstubAllGlobals());
it("recupera A após trocar A → B → A e não mistura outra campanha", () => {
  const scope = draftScope("uid", "a", "beyonders");
  const [a, b] = templatesFor("beyonders", "npc");
  const data = {
    [templateKey("npc", a)]: {
      ...makeDraft("beyonders", "npc", a),
      name: "Primeiro",
      combat: false,
      image: null,
    },
    [templateKey("npc", b)]: {
      ...makeDraft("beyonders", "npc", b),
      name: "Outro",
    },
  };
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => (key === scope ? JSON.stringify(data) : null),
  });
  const saved = readDrafts(scope, "beyonders");
  const [first, second] = templatesFor("beyonders", "npc");
  expect(saved[templateKey("npc", first)]).toMatchObject({
    name: "Primeiro",
    combat: false,
    image: null,
  });
  expect(saved[templateKey("npc", second)].name).toBe("Outro");
  expect(readDrafts(draftScope("uid", "b", "beyonders"), "beyonders")).toEqual(
    {},
  );
  expect(readDrafts(scope, "vtm_v5")).toEqual({});
});
it("tolera armazenamento indisponível e dados antigos", () => {
  vi.stubGlobal("sessionStorage", { getItem: () => "{corrompido" });
  vi.stubGlobal("localStorage", {
    getItem: () => JSON.stringify({ favorites: [1, "ok"], molds: [null] }),
  });
  expect(readDrafts("x", "generic")).toEqual({});
  expect(readShelf("x", "generic")).toEqual({
    favorites: ["ok"],
    recent: [],
    molds: [],
  });
});

it("usa o padrão da categoria de NPC e preserva a edição do rascunho e da cópia", () => {
  const template = templatesFor("generic", "npc")[0];
  const model = {
    title: "Reserva",
    category: template.title,
    fields: [{ label: "Saldo", value: "dado de outro NPC", defaultValue: "1" }],
  };
  const draft = makeDraft("generic", "npc", template);
  expect(
    articleFields("npc", template, draft, undefined, [
      { ...model, category: "Outro" },
    ]).wikiStyle,
  ).toBeUndefined();
  const initial = articleFields("npc", template, draft, undefined, [
    model,
  ]).wikiStyle!;
  expect(initial.fields[0].value).toBe("1");
  initial.fields[0].value = "0";
  expect(
    articleFields(
      "npc",
      template,
      { ...draft, fieldStyle: initial },
      undefined,
      [model],
    ).wikiStyle?.fields[0].value,
  ).toBe("0");
  expect(
    articleFields(
      "npc",
      template,
      draft,
      { name: "Cópia", id: "1", wikiStyle: initial },
      [model],
    ).wikiStyle?.fields[0].value,
  ).toBe("0");
});
