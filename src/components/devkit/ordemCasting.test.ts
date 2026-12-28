import { expect, it } from "vitest";
import { cast, conjure, grimoire, restriction, consultationReason, rollEffects } from "./ordemCasting";
import { pool } from "./ordemRoll";

const stats = { pv: 15, pvMax: 30, pe: 12, pd: 15, san: 18, sanMax: 24, determination: false, used: [] as string[] };
const [heal, shock, surge] = grimoire.arquivo;
const [rune] = grimoire.vigilia;

it("aplica a cura mesmo com falha por cinco e reduz a sanidade máxima", () => {
  const { patch } = cast(heal, 0, stats, { total: 16, outcome: "Falha" }, () => 1);
  expect(patch).toMatchObject({ pv: 21, pe: 11, san: 17, sanMax: 23 });
  expect(cast(heal, 1, stats, { total: 23, outcome: "Sucesso" }, () => 8).patch).toMatchObject({ pv: 30, pe: 9 });
});

it("converte o custo e a falha em PD sem atingir a sanidade", () => {
  const { patch } = cast(shock, 0, { ...stats, determination: true }, { total: 10, outcome: "Falha" }, () => 2);
  expect(patch.pd).toBe(13);
  expect(patch.sanMax).toBeUndefined();
  expect(patch.san).toBeUndefined();
});

it("separa o uso único da runa, o limite de cena e a falta de recursos", () => {
  const vigilia = { ...stats, determination: true };
  const { patch } = cast(rune, 1, vigilia, null, () => 10);
  expect(patch.pd).toBe(20);
  expect(restriction(rune, 0, { ...vigilia, ...patch })).toBeTruthy();
  expect(restriction(surge, 0, { ...stats, pe: 2 })).toBeTruthy();
  expect(restriction(surge, 0, { ...stats, used: [surge.name] })).toBeTruthy();
});

it("respeita o 20 natural no teste de custo do livro básico", () => {
  const { patch } = cast(heal, 0, stats, { total: 20, outcome: "Sucesso automático" }, () => 1);
  expect(patch.san).toBeUndefined();
});

it("exige NEX 35% e impede pagar duas vezes pelo mesmo golpe", () => {
  const curse = grimoire.legado[3];
  expect(restriction(curse, 0, { ...stats, nex: 30 })).toBeTruthy();
  const ready = { ...stats, nex: 35 };
  expect(restriction(curse, 0, ready)).toBe("");
  const { patch } = cast(curse, 0, ready, null, () => 1);
  expect(patch).toMatchObject({ cursed: true, pe: 10 });
  expect(restriction(curse, 0, { ...ready, ...patch })).toBeTruthy();
});

it("usa 2d4 na motivação de grau 2 sem curar quem invoca", () => {
  const bond = grimoire.vigilia.find(a => a.kind === "Relação")!;
  const result = cast(bond, 0, stats, null, sides => sides);
  expect(result.lines).toContain("PD para o aliado · 4 + 4 = 8");
  expect(result.patch.pd).toBeUndefined();
});

it("troca alcance e custo entre Base e Discente no ritual de Sangue", () => {
  const [ritual] = grimoire.legado;
  expect(ritual.forms[0]).toMatchObject({ cost: 3, facts: { range: "Curto" } });
  expect(ritual.forms[1]).toMatchObject({ cost: 6, facts: { range: "Médio" } });
  expect(ritual.facts).toMatchObject({ execution: "Movimento", target: expect.stringContaining("interlúdio") });
  expect(ritual.forms[1].text).toContain("Surja junto");
});

it("guarda dado usado, total, dificuldade e gasto da conjuração em campos distintos", () => {
  const [ritual] = grimoire.legado;
  const rolls = [17, 16];
  const receipt = conjure(ritual, 0, stats, pool("legado", 2, 15), () => rolls.shift()!);
  expect(receipt.test).toMatchObject({
    dt: 23, rolls: [17, 16], bonus: 15, result: { total: 32, outcome: "Sucesso", keptIndex: 0 },
  });
  expect(receipt.expenses).toEqual([{ resource: "PE", amount: 3 }]);
  expect(receipt.patch.pe).toBe(9);
});

it("registra as perdas reais na falha e os dados de uma runa sem teste", () => {
  const [ritual] = grimoire.legado;
  const failure = conjure(ritual, 1, { ...stats, determination: true, pd: 10 }, pool("legado", 2), () => 1);
  expect(failure.test?.result.outcome).toBe("Falha crítica");
  expect(failure.expenses).toEqual([{ resource: "PD", amount: 10 }]);
  const healFailure = conjure(heal, 0, { ...stats, pv: 28 }, pool("arquivo", 1), () => 1);
  expect(healFailure.expenses).toEqual([
    { resource: "PE", amount: 1 }, { resource: "SAN", amount: 1 }, { resource: "SAN máxima", amount: 1 },
  ]);
  expect(healFailure.effect).toMatchObject({ total: 6, text: expect.stringContaining("+2 PV") });
  const receipt = conjure(rune, 0, stats, pool("vigilia", 4, 6), () => 5);
  expect(receipt.test).toBeNull();
  expect(receipt.expenses).toEqual([]);
  expect(receipt.effect).toMatchObject({ rolls: [5], faces: [10], total: 5 });
});

it("mostra as versões Verdadeiro verificadas nos rituais nativos sem automatizar seus requisitos", () => {
  const [cicatrizacao, eletrocussao] = grimoire.arquivo;
  const [translocacao] = grimoire.legado;
  const verdadeiro = (art: typeof cicatrizacao) => art.forms.find(form => form.label === "Verdadeiro");

  expect(verdadeiro(cicatrizacao)).toMatchObject({ cost: 10, reference: true, facts: { range: "Curto", healing: "7d8 + 7 PV" } });
  expect(verdadeiro(eletrocussao)).toMatchObject({ cost: 6, reference: true, facts: { target: "Alvos escolhidos", damage: "8d6 de Energia por alvo" } });
  expect(verdadeiro(translocacao)).toMatchObject({ cost: 8, reference: true, facts: { execution: "Reação", range: "Curto" } });
  expect(verdadeiro(translocacao)?.text).toContain("afinidade com Sangue");
  expect(grimoire.vigilia[0].forms.map(form => form.label)).toEqual(["Vida", "Determinação", "Esconderijo"]);
});

it("rola o dano discente mesmo na falha e separa o custo da resistência", () => {
  const result = conjure(shock, 1, stats, pool("arquivo", 1), sides => sides === 20 ? 19 : 5);
  expect(result.patch).toEqual({ pe: 9, san: 15 });
  expect(result.effects[0]).toMatchObject({ total: 30, half: 15, rolls: [5,5,5,5,5,5] });
  expect(conjure(grimoire.legado[0], 0, stats, pool("legado", 1), () => 1).effects).toEqual([]);
});

it("resolve termos mistos, cura e limites sem executar texto arbitrário", () => {
  const run = (damage: string) => cast({ ...shock, facts: {}, forms: [
    { label: "Base", cost: 1, text: "", facts: { damage, healing: "1d6 - 2 SAN" } },
  ] }, 0, stats, null, sides => sides).effects;
  expect(run("2d8 + 1d6 + 4 de Energia")).toMatchObject([
    { total: 26, faces: [8,8,6], bonus: 4 }, { total: 4, resource: "SAN" },
  ]);
  for (const bad of ["999d6", "2d0", "3d6 + INT", "1d4 * 2", "1d6; alert()"]) expect(run(bad)).toHaveLength(1);
  expect(cast(heal, 2, stats, null, () => 8).effects[0]).toMatchObject({ total: 63, resource: "PV" });
});

it("confere círculo e afinidade antes de liberar as variantes verificadas", () => {
  expect(consultationReason(heal, heal.forms[2], { ...stats, nex: 85 })).toContain("Morte");
  expect(consultationReason(heal, heal.forms[2], { ...stats, nex: 85, affinity: "Morte" })).toBe("");
  expect(consultationReason(shock, shock.forms[1], { ...stats, nex: 20 })).toContain("2º círculo");
  expect(consultationReason(shock, shock.forms[1], { ...stats, nex: 25 })).toBe("");
});

it("repete só o efeito e calcula a cura potencial de Hemofagia sobre dano ímpar", () => {
  const art = { ...shock, name: "Hemofagia", forms: [
    { label: "Base", cost: 3, text: "", facts: { damage: "6d6 de Sangue" } },
  ] };
  const rolls = [1, 2, 3, 4, 5, 6];
  expect(rollEffects(art, 0, () => rolls.shift()!)[0]).toMatchObject({ total: 21, half: 10, drain: 10 });
  expect(rolls).toEqual([]);
});
