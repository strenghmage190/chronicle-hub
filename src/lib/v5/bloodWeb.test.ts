import { expect, it } from "vitest";
import { characterWeb, emptyWeb, newNode, sources, syncWeb } from "./bloodWeb";
import type { Advantage, CharacterData } from "./types";
import { createDefaultCharacterPayload } from "./rules";

const contact: Advantage = { id: "contact", name: "Contatos", description: "", dots: 1, type: "background" };
const initial = sources("Eva", "Brujah", "Camarilla", [contact], []);
it("conserva o dossiê, o fio e a posição ao reconciliar as origens", () => {
  const web = syncWeb(emptyWeb, initial);
  const n = web.nodes.find((n) => n.sourceKey === "source:merit:contact")!;
  Object.assign(n, { x: 21, y: 73, name: "Nina", wireType: "secret", secret: "Investiga a corte" });
  const next = syncWeb(web, sources("Helena", "Toreador", "Anarquistas", [{ ...contact, dots: 3 }], []));
  expect(next.nodes[0]).toMatchObject({ name: "Helena", note: "Toreador" });
  expect(next.nodes[1].wireLabel).toBe("Barão");
  expect(next.nodes[2]).toMatchObject({
    name: "Nina",
    wireType: "secret",
    x: 21,
    y: 73,
    secret: n.secret,
    wireLabel: "Contatos · 3•",
  });
});
it("remove ligações órfãs e mantém vínculos livres e rótulos personalizados", () => {
  const web = syncWeb(emptyWeb, initial);
  const custom = newNode("custom:1", "Livre", "Rival", "enemy");
  web.nodes.push(custom);
  web.nodes[0].wireLabel = "Dívida antiga";
  web.crossEdges.push({
    id: "e",
    fromId: custom.id,
    toId: web.nodes[2].id,
    wireType: "enemy",
    label: "Rivalidade",
  });
  const next = syncWeb(web, sources("Eva", "Brujah", "", [], []));
  expect(next.nodes.map((n) => n.wireLabel)).toEqual(["Dívida antiga", "Rival"]);
  expect(next.crossEdges).toEqual([]);
});
it("reconstitui fichas antigas e inclui apenas pilares preenchidos", () => {
  const web = characterWeb({
    sire: "Eva",
    advantages: [{ ...contact, id: "predator:Beco:0" }],
    touchstones: [
      { id: "I", name: "Ana", conviction: "Proteja os vivos", bond: "Família" },
      { id: "II", name: "", conviction: "", bond: "" },
    ],
  } as CharacterData);
  expect(web.nodes.map((n) => n.sourceKey)).toEqual([
    "source:sire",
    "source:predator:Beco:0",
    "source:touchstone:I",
  ]);
  expect(web.nodes[2].note).toBe("Proteja os vivos");
});

it("leva o sentimento e a lembrança do Abraço ao fio do Senhor", () => {
  const web = characterWeb({
    ...createDefaultCharacterPayload({ campaignId: "c", userId: "u", name: "Celina", playerName: "Clara" }),
    id: "celina",
    sire: "Eva",
    systemData: { sireClan: "Brujah", sireFeeling: "Desaparecido", embraceMemory: "Uma chave no bolso" },
  });
  expect(web.nodes[0]).toMatchObject({
    name: "Eva",
    wireLabel: "Desaparecido",
    wireType: "blood",
    status: "missing",
    note: "Brujah · Uma chave no bolso",
  });
});

it("abre vínculos para antecedentes próprios e reserva o Refúgio e o Status ao domínio", () => {
  const rows = ["Rede portuária", "Refúgio", "Status"].map(name => ({ ...contact, id: name, name }));
  const nodes = sources("", "", "", rows, []);
  expect(nodes.slice(1)).toMatchObject([{ sourceKey: "source:merit:Rede portuária", wireType: "network", originLabel: "Ato VII · 1•" }]);
});
