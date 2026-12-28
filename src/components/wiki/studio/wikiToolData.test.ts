import { expect, test } from "vitest";
import { wikiStyle } from "@/lib/wiki/wikiStyle";
import { auditWiki, batchNames, printSummary, recordFields, tagged } from "./wikiToolData";
import type { Article } from "./worldData";

const one: Article = {
  campaignId: "A",
  id: "1",
  name: "João",
  tags: ["rel:aliada", "Velho"],
  alliedFactionIds: ["2"],
  isVisible: true,
};
const two: Article = { campaignId: "A", id: "2", name: "joao", isVisible: true };

test("etiquetas preservam relações e recusam truncamento", () => {
  expect(tagged(one, "Novo", true)).toEqual(["rel:aliada", "Velho", "Novo"]);
  expect(tagged(one, "velho", false)).toEqual(["rel:aliada"]);
  expect(tagged(one, "Rel:hostil", true)).toBeNull();
  expect(tagged({ ...one, tags: Array.from({ length: 15 }, (_, i) => String(i)) }, "Outro", true)).toBeNull();
  expect(tagged(two, "Novo", true)).toEqual(["Novo"]);
});
test("criação ignora linhas vazias e acusa nomes repetidos", () => {
  expect(batchNames("  Helena \n\n Ana ", [one])).toEqual(["Helena", "Ana"]);
  expect(batchNames("joao", [one])).toBeNull();
  expect(batchNames("Bob\nBOB", [])).toBeNull();
});
test("auditoria identifica duplicatas, referências indisponíveis e sugere só relações seguras", () => {
  const source = { ...one, leaderNpcId: "inexistente", philosophy: "@{location:removido}" };
  const audit = (target: Article) => auditWiki("faction", [source, target], []);
  expect(audit(two)[0].issues).toHaveLength(3);
  expect(audit(two)[0].suggestions[0]).toMatchObject({ target: two, patch: { alliedFactionIds: ["1"] } });
  expect(audit({ ...two, rivalFactionIds: ["1"] })[0].suggestions).toHaveLength(0);
  expect(auditWiki("faction", [{ ...one, isVisible: false }, two], [])[0].suggestions).toHaveLength(0);
});
test("resumo impresso exclui segredos, detalhes parciais, referências privadas e blocos especiais", () => {
  const npc: Article = {
    id: "3",
    name: "Maria",
    visibilityState: "revealed",
    publicBio: "Texto @{npc:2}\n:::spoiler\nsegredo\n:::",
    quickStats: "segredo",
  };
  expect(printSummary({ ...npc, visibilityState: "partial" }, [])).toBeNull();
  expect(printSummary({ ...npc, visibilityState: "hidden" }, [])).toBeNull();
  expect(printSummary(npc, [{ type: "npc", id: "2", name: "segredo", published: false, href: "" }])).toEqual({
    name: "Maria",
    text: "Texto [indisponível]",
  });
  expect(printSummary({ ...one, isVisible: false }, [])).toBeNull();
  expect(recordFields(npc, []).get("Estatísticas")).toBe("segredo");
});

test("comparação preserva zeros e sinaliza vínculos personalizados indisponíveis", () => {
  const row = {
    ...one,
    wikiStyle: wikiStyle({
      fields: [
        { label: "Caixa", value: "0", type: "number" },
        { label: "Dona", value: "npc:ausente", type: "relation" },
      ],
    }),
  };
  const fields = recordFields(row, []);
  expect(fields.get("Campo · Caixa")).toBe("0");
  expect(fields.get("Campo · Dona")).toBe("Vínculo indisponível");
  expect(auditWiki("faction", [row, two], [])[0].issues).toContain("Vínculo indisponível · Dona");
});

test("a comparação mostra cálculos e omite o campo condicional inativo", () => {
  const wiki = wikiStyle({ fields: [
    { label:"Limite", type:"number", value:"7" },
    { label:"Dobro", type:"formula", formula:{ left:"Limite", op:"*", constant:"2" } },
    { label:"Detalhes", value:"inativo", when:{ field:"Limite", equals:"0" } },
  ]});
  const fields=recordFields({...one,wikiStyle:wiki},[]);
  expect(fields.get("Campo · Dobro")).toBe("14");
  expect(fields.has("Campo · Detalhes")).toBe(false);
});
