import { advancePowerTurn, fieldReflexes } from "./ordemPowers";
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

it("Surto Temporal usa a afinidade real, renova por turno e preserva usos da cena", () => {
  const agent = { ...stats, affinity: "Morte", nex: 50, used: ["Outro"] };
  const result = cast(surge, 0, agent, null, () => 1);
  expect(result.patch).toMatchObject({ pe: 9, turnUses: ["Surto Temporal"], activePowers: [
    { name: surge.name, affinity: "Morte", duration: "Turno" },
  ] });
  const after = { ...agent, ...result.patch };
  expect(restriction(surge, 0, after)).toContain("turno");
  const renewed = { ...after, ...advancePowerTurn(after) };
  expect(renewed.used).toEqual(["Outro"]);
  expect(renewed.activePowers).toEqual([]);
  expect(restriction(surge, 0, renewed)).toBe("");
  for (const regular of [{ ...agent, affinity: "Sangue" }, { ...agent, nex: 45 }]) {
    const normal = { ...regular, ...cast(surge, 0, regular, null, () => 1).patch };
    expect(restriction(surge, 0, { ...normal, ...advancePowerTurn(normal) })).toContain("cena");
  }
});

it("aplica o custo e a duração da afinidade e expira sem cobrar de novo", () => {
  const art = { ...surge, once: undefined, forms: [{ label: "Base", cost: 3,
    text: "Duração: Cena\nProteção.\nAfinidade: Custo: 1 PE\nDuração: 2 rodadas\nRD: 5" }] };
  const agent = { ...stats, affinity: "Morte", nex: 50, pe: 1 };
  expect(restriction(art, 0, agent)).toBe("");
  const { patch } = cast(art, 0, agent, null, () => 1);
  expect(patch.pe).toBe(0);
  expect(patch.activePowers?.[0].rounds).toBe(2);
  const next = advancePowerTurn(patch);
  expect(next.activePowers[0].rounds).toBe(1);
  expect(advancePowerTurn(next).activePowers).toEqual([]);
});

it("Campo Protetor aplica Reflexos só com Energia e remove no próximo turno", () => {
  const art = { ...surge, name: "Campo Protetor", detail: "Energia · Poder paranormal", book: "Livro de Regras",
    once: undefined, forms: [{ label: "Base", cost: 1, text: "Esquiva.\nAfinidade: Recebe +5 em Reflexo." }] };
  const agent = { ...stats, affinity: "Energia", nex: 50 };
  const { patch } = cast(art, 0, agent, null, () => 1);
  expect(fieldReflexes(patch.activePowers!)).toBe(5);
  expect(restriction(art, 0, { ...agent, ...patch })).toContain("ativo");
  expect(fieldReflexes(advancePowerTurn(patch).activePowers)).toBe(0);
  expect(fieldReflexes(cast(art, 0, stats, null, () => 1).patch.activePowers!)).toBe(0);
});

it("altera as fórmulas de afinidade sem modificar o poder da ficha", () => {
  const power = { ...surge, once: undefined, forms: [{ label: "Base", cost: 1,
    text: "Dano: 2d6 de Morte\nCura: 1d4 PV\nAfinidade: Dano: 3d6 de Morte\nCura: 2d4 PV" }] };
  const linked = cast(power, 0, { ...stats, nex: 50, affinity: "Morte" }, null, () => 1);
  expect(linked.power?.fields.get("Dano")).toBe("3d6 de Morte");
  expect(linked.power?.fields.get("Cura")).toBe("2d4 PV");
  expect(cast(power, 0, stats, null, () => 1).power?.fields.get("Dano")).toBe("2d6 de Morte");
});

it("respeita a determinação da ficha Gamma e soma Curandeiro uma vez",()=>{
 const gamma={...stats,determination:true,pd:22,pdLimit:30,healingBonus:3};
 expect(cast(rune,1,gamma,null,()=>2).patch.pd).toBe(27);
 expect(cast(rune,1,gamma,null,()=>10).patch.pd).toBe(30);
 expect(cast(rune,0,gamma,null,()=>2).patch.pv).toBe(20);
});

it("reserva Pavor para um ataque sem permitir uma segunda cobrança", () => {
  const statsPD = { ...stats, determination: true };
  const powers = grimoire.vigilia.filter(art => art.kind === "Pavor");
  const { patch } = cast(powers[0], 0, statsPD, null, () => 1);
  expect(patch).toMatchObject({ pd: 14, activePowers: [{preparedFear:"control"}] });
  expect(restriction(powers[1], 0, {...statsPD, ...patch})).toBe("Pavor já preparado");
});
