import { expect, it } from "vitest";
import { packEtmos, initialEtmos, normalizeEtmos } from "./etmos";
import { receivedItem } from "./etmosItems";
import { nextDay } from "./etmosModules";
import { pair, command, scenario, settle, prepare, sceneDefaults } from "./etmosScene";
const d = initialEtmos();
const helper = { ...d, theory: ["Inspirador", "Culinária"] };
it("limita inspiração por destinatário e refeição por dia", () => {
  const b = pair(helper, d, "Inspirar").target;
  expect(b.effort).toBe(1);
  expect(() => pair(helper, b, "Inspirar")).toThrow();
  expect(pair(helper, nextDay(b), "Inspirar").target.effort).toBe(1);
  expect(pair(helper, d, "Refeição").target.meal).toBe("Comum");
});
it("gasta a carga de quem aplica, limita a cura no alvo", () => {
  const source = { ...d, items: [receivedItem("a", "Pano", "Cura Menor", true, "")] };
  const { actor, target } = pair(source, { ...d, wounds: 3 }, "Cura Menor");
  expect(actor.items[0].charges).toBe(9);
  expect(target).toMatchObject({ wounds: 2, healing: 1 });
  expect(() => pair(actor, { ...target, healing: 2 }, "Cura Menor")).toThrow();
});
it("partilha exige consentimento, sintonia e saldo da última magia", () => {
  const a = {
    ...d,
    stress: 4,
    shareLeft: 3,
    link: "Sol",
    items: [receivedItem("a", "Aro", "Conjuração Partilhada", false, "")],
  };
  expect(() => pair(a, a, "Partilhar", 2, "b")).toThrow();
  const b = { ...a, accept: 2 };
  const r = pair(a, b, "Partilhar", 2, "b");
  expect(r.target).toMatchObject({ stress: 6, accept: 0 });
  expect(r.actor).toMatchObject({ stress: 2, shareLeft: 1 });
  expect(() => pair(r.actor, b, "Partilhar", 1, "b")).toThrow();
  expect(() => pair(a, { ...b, link: "Lua" }, "Partilhar", 1, "b")).toThrow();
});
const pet = {
  ...d,
  familiar: "Pena",
  gifts: ["Golpe simples", "Treinado · Corpo", "Grimório compartilhado"],
  actions: ["Ev Invocar"],
  objects: ["Eli Elemento"],
  traits: ["Ig Fogo"],
  shared: ["Ev Invocar", "Eli Elemento", "Ig Fogo"],
};
it("golpe exige alcance, usa Corpo e consome interação", () => {
  expect(() => command(pet, "Golpe", 6, 2, () => 0)).toThrow();
  const r = command(pet, "Golpe", 5, 1, () => 0);
  expect(r.data.strike).toBe(5);
  expect(() => command(r.data, "Mover", 6, 0, () => 0)).toThrow();
  expect(command(pet, "Regular", 6, 0, () => 0).data.petStress).toBe(1);
});
it("cenários desligados preservam fichas antigas", () => {
  expect(scenario(normalizeEtmos({}), {}, sceneDefaults, 2)).toMatchObject({ error: "", grade: 2 });
});
it("gravação, fonte e desgaste do totem são independentes", () => {
  const s = { etmosPrepared: true, etmosFocus: true, etmosSource: true };
  const opts = { ...sceneDefaults, key: "Luz", source: "Córrego", affinity: true };
  expect(scenario(d, s, opts, 2).error).toBeTruthy();
  const a = prepare({ ...d, totem: "Aro", capacity: 1 }, opts.key, 2);
  expect(a.stress).toBe(2);
  expect(scenario(a, s, opts, 2).grade).toBe(1);
  const b = settle(a, s, opts, 3);
  expect(b.wear).toBe(3);
  expect(scenario(b, s, opts, 2).error).toBeTruthy();
  expect(scenario(b, { etmosSource: true }, opts, 2).error).toBeTruthy();
});

it("a cena respeita o contrato de 60 chaves do Firestore", () => {
  const data = { ...d, prepared: ["frase"], interaction: true, shared: ["Ev Invocar"], wear: 3 };
  const stored = packEtmos({ ...data, extra: "preservar" });
  expect(Object.keys(stored).length).toBeLessThanOrEqual(60);
  expect(stored).toMatchObject({ extra: "preservar", scene: { wear: 3 } });
  expect(normalizeEtmos(stored)).toEqual(data);
});
it("extensão de sentidos cobra uma vez ao passar de dez minutos no dia", () => {
  const a = command({ ...pet, gifts: ["Extensão de sentidos"] }, "Sentidos", 6, 10).data;
  expect(a.stress).toBe(0);
  const b = command({ ...a, interaction: false }, "Sentidos", 6, 1).data;
  expect(b.stress).toBe(1);
  expect(command({ ...b, interaction: false }, "Sentidos", 6, 1).data.stress).toBe(1);
  expect(nextDay(b).senseMinutes).toBe(0);
});
it("golpe contra outro orador confere Aparar e não permite reaplicar", () => {
  const attacker = { ...pet, strike: 7 };
  expect(() => pair(attacker, { ...d, practice: ["Aparar"] }, "Golpe do familiar")).toThrow();
  const { actor, target } = pair(attacker, d, "Golpe do familiar");
  expect(target.wounds).toBe(1);
  expect(() => pair(actor, target, "Golpe do familiar")).toThrow();
});
