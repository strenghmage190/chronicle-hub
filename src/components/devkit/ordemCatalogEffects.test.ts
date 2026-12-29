import { expect, it } from "vitest";
import { buildOrdemOfficialItems } from "@/lib/compendium/systems/ordem";
import { fromCatalog, sectionOf, toArt } from "../character/ordemAcervo";
import { cast, consultationReason, restriction } from "./ordemCasting";
import { powerActivation } from "./ordemPowers";
import { luckyRoll, prepareArt, receiveHit, passivePowers, incomingDamage } from "./ordemCatalogEffects";
import { checkBonus, guardBonus } from "./ordemBonuses";
import { specialAttacks, modifiedWeapon, arsenal } from "./ordemCombat";

const catalog = buildOrdemOfficialItems().filter(item => ["powers","grimoire"].includes(sectionOf(item) ?? ""))
  .map(item => toArt(fromCatalog(item), false));
const find = (name: string, book = "Livro de Regras") => catalog.find(a => a.name === name && a.book === book)!;
const stats = { pv: 10, pvMax: 30, pe: 50, san: 20, sanMax: 30, pd: 0, determination: false, nex: 55, affinity: "Energia", used: [] };
it("resolve passivos do acervo uma vez, atualiza afinidade e separa RD por elemento", () => {
  const arts = ["Precognição","Sensitivo","Golpe de Sorte","Resistir a Energia","Golpe de Sorte"].map(n => find(n));
  const active = passivePowers(arts, stats);
  expect(checkBonus(active,"Fortitude")).toBe(2);
  expect(checkBonus(active,"Diplomacia")).toBe(5);
  expect(guardBonus(active,0,"Energia")).toMatchObject({ defense:2, rd:20 });
  expect(guardBonus(active,0,"Morte").rd).toBe(0);
  expect(modifiedWeapon(arsenal.arquivo[0],active)).toMatchObject({ threat:18, multiplier:4 });
  expect(guardBonus(passivePowers(arts,{...stats,nex:45}),0,"Energia").rd).toBe(10);
});
it("resolve as duas fontes básicas, absorve o dano físico e preserva o saldo", () => {
  for (const book of ["Livro de Regras","Ordem Paranormal Livro Básico v1.3"]) {
    const art = find("Tela de Ruído",book);
    const active = cast(art,0,stats,null,()=>1).patch.activePowers!;
    expect(incomingDamage(active,12,"Morte").hit).toBe(12);
    const first = incomingDamage(active,12,"Físico");
    expect(first.hit).toBe(0);
    expect(incomingDamage(first.activePowers,20,"Físico").hit).toBe(2);
    expect(active[0].shield).toBe(30);
  }
});
it("troca os dados de retaliação por afinidade e mantém a prévia sem efeito mecânico", () => {
  const art = find("Campo Energético","Projeto Achromatopsia");
  expect(powerActivation(art,0,stats)?.fields.get("Dano")).toContain("3d8");
  expect(powerActivation(art,0,{...stats,affinity:"Morte"})?.fields.get("Dano")).toContain("1d8");
});
it("avalia todas as formas do catálogo sem alterar os registros", () => {
  const before = JSON.stringify(catalog);
  expect(catalog.length).toBeGreaterThan(2000);
  for (const art of catalog) for (const [i, form] of art.forms.entries()) {
    consultationReason(art,form,stats);
    const result = cast(art,i,stats,null,()=>1);
    if (result.applied) expect(Object.values(result.applied.bonuses ?? {}).every(Number.isFinite)).toBe(true);
  }
  expect(JSON.stringify(catalog)).toEqual(before);
});

it("mantém os custos e progressões por NEX das habilidades de trilha", () => {
  const medic = prepareArt(find("NEX 10% - Paramédico"),stats);
  expect(medic.forms.map(f => f.cost)).toEqual([2,3]);
  expect(cast(medic,1,stats,null,()=>5).effect).toMatchObject({ total:15, resource:"PV" });
  const rogue = prepareArt(find("NEX 10% - Ataque Furtivo"),stats);
  expect(cast(rogue,0,stats,null,()=>3).effect?.total).toBe(6);
  const speech = prepareArt(find("NEX 40% - Discurso Motivador"),stats);
  expect(cast(speech,0,stats,null,()=>1).applied?.bonuses?.skillDice).toBe(1);
});
it("ativa Sangue Fervente só machucado e aplica afinidade ao atributo escolhido", () => {
  const agent = { ...stats, affinity:"Sangue" };
  const art = prepareArt(find("Sangue Fervente"),agent);
  expect(restriction(art,0,{...agent,pv:20})).toContain("machucado");
  expect(cast(art,0,agent,null,()=>1,{attribute:"for"}).applied?.bonuses).toEqual({ for:2 });
});
it("aplica Escapar da Morte após RD e reserva, uma vez por cena", () => {
  const activePowers = passivePowers([find("Escapar da Morte")],{...stats,affinity:"Morte"});
  const result = receiveHit({...stats,activePowers},20,"Físico",false);
  expect(result.hit).toBe(0);
  expect(receiveHit({...stats,activePowers,used:result.used!},20,"Físico",false).hit).toBe(20);
  expect(receiveHit({...stats,activePowers},20,"Físico",true).hit).toBe(9);
});
it("conserva o custo mínimo e maximiza somente dano sob Cinerária", () => {
  const mist = find("Cinerária");
  const withMist = (i:number) => ({...stats,...cast(mist,i,stats,null,()=>1).patch});
  expect(prepareArt(find("Eletrocussão"),withMist(1)).forms[0].cost).toBe(1);
  expect(cast(find("Eletrocussão"),0,withMist(2),null,()=>1).effect?.total).toBe(18);
  expect(cast(find("Cicatrização"),0,withMist(2),null,()=>1).effect?.total).toBe(6);
});

it("Afortunado rerrola um único 1 por rolagem e exige afinidade no teste", () => {
  const agents = (affinity: string) => passivePowers([find("Afortunado")],{...stats,affinity});
  const dice = [1,5,1];
  expect([20,20].map(luckyRoll(()=>dice.shift()!,agents("Energia"),true,true))).toEqual([5,1]);
  expect(luckyRoll(()=>1,agents("Morte"),true,true)(20)).toBe(1);
  const damage = [1,4,1];
  expect([6,6].map(luckyRoll(()=>damage.shift()!,agents("Morte"),true,false))).toEqual([4,1]);
});

it("identifica afinidade pelo requisito único nos suplementos e ajusta distância e dano", () => {
  const art = find("Resmuda Lodacenta","Do Outro Lado");
  const agent = {...stats,affinity:"Morte"};
  expect(prepareArt(art,stats).forms).toHaveLength(6);
  const upgraded = prepareArt(art,agent);
  expect(upgraded.forms).toHaveLength(8);
  expect(cast(upgraded,7,agent,null,s=>s).effect?.total).toBe(64);
});

it("divide Ataque Especial pelo NEX e dobra só corpo a corpo com Potência Máxima", () => {
  const arts = [find("Ataque Especial"),find("NEX 99% - Potência Máxima")];
  expect(specialAttacks(passivePowers(arts,stats),true)).toContainEqual({ cost:4, attack:5, damage:10 });
  const active = passivePowers(arts,{...stats,nex:99});
  expect(specialAttacks(active,true)).toContainEqual({ cost:5, attack:10, damage:30 });
  expect(specialAttacks(active,false)).toContainEqual({ cost:5, attack:5, damage:15 });
});
it("multiplica o dano de Deflagração e recupera a fórmula fragmentada de Paradoxo", () => {
  expect(cast(find("Deflagração de Energia"),0,stats,null,()=>4).effect).toMatchObject({total:120,half:60});
  expect(cast(find("Paradoxo"),0,stats,null,()=>3).effect?.total).toBe(18);
});

it("mantém a reserva de Tela de Ruído ao gastar a reação em um único golpe", () => {
  const art = find("Tela de Ruído");
  const shield = cast(art,0,stats,null,()=>1).patch;
  const reaction = cast(art,1,{...stats,...shield},null,()=>1,{reaction:true}).patch;
  expect(guardBonus(reaction.activePowers!,0,"Outro").rd).toBe(30);
  const after = receiveHit({...stats,...reaction},0,"Outro",false);
  expect(guardBonus(after.activePowers,0,"Outro").rd).toBe(0);
  expect(after.activePowers[0].shield).toBe(30);
});
it("libera o custo fixo sem exigência extra e preserva custo permanente para consulta", () => {
  const form = find("Corpo Adaptado");
  expect(consultationReason(form,form.forms[1],stats)).toBe("");
  const summon = find("Convocação Instantânea");
  expect(consultationReason(summon,summon.forms[2],stats)).not.toBe("");
});

it("respeita a fonte de Gatuno e o NEX exigido por habilidades de suplemento", () => {
  const art = find("NEX 40% - Gatuno","Renascimento");
  expect(passivePowers([art],{...stats,nex:35})).toEqual([]);
  expect(passivePowers([art],stats)[0].bonuses).toEqual({ Atletismo:5, Furtividade:5 });
  expect(passivePowers([find(art.name)],stats)[0].bonuses).toEqual({ Atletismo:5, Crime:5 });
});
it("combina o passivo e o foco de Olhar Faminto sem substituir o passivo", () => {
  const agent = {...stats,affinity:"Sangue"};
  const art = prepareArt(find("Olhar Faminto","Arsenal dos Agentes"),agent);
  const passive = passivePowers([art],agent);
  const result = cast(art,0,{...agent,activePowers:passive},null,()=>1);
  expect(result.patch.pe).toBe(48);
  expect(checkBonus(result.patch.activePowers!,"Medicina")).toBe(5);
  expect(checkBonus(result.patch.activePowers!,"Pontaria")).toBe(5);
  expect(result.applied?.duration).toBe("Turno");
});
it("aplica os dois lados de Mente Entregue e sorteia duração só ao conjurar Limpeza Prática", () => {
  const lookup = (name:string) => find(name,"Biblioteca Ritualística");
  expect(cast(lookup("Mente Entregue"),0,stats,null,()=>1).applied?.bonuses).toEqual({agi:1,for:1,vig:1,int:-1,pre:-1});
  const clean = cast(lookup("Limpeza Prática"),0,stats,null,()=>3);
  expect(clean.applied?.rounds).toBe(3);
  expect(checkBonus(clean.patch.activePowers!,"Diplomacia")).toBe(2);
});

it("separa elemento escolhido de afinidade e mantém o benefício na perícia correta", () => {
  const art = find("Anatomia Alterada","Projeto Achromatopsia");
  expect(passivePowers([art],stats)).toEqual([]);
  const agent = {...stats, powerElements: { anatomy:"Energia" }};
  expect(checkBonus(passivePowers([art],agent),"Pontaria")).toBe(5);
  expect(checkBonus(passivePowers([art],agent),"Vontade")).toBe(0);
  expect(checkBonus(passivePowers([art],{...agent,affinity:"Morte"}),"Pontaria")).toBe(2);
});
it("usa a afeição para requisitos de ritual sem acionar afinidade de outro poder", () => {
  const art = find("Afeição Paranormal","Arsenal dos Agentes");
  const armor = find("Armadura de Sangue");
  const agent = {...stats,nex:99,powerElements:{ affection:"Sangue" }};
  const activePowers = passivePowers([art],agent);
  expect(consultationReason(armor,armor.forms[2],agent)).toContain("afinidade");
  expect(consultationReason(armor,armor.forms[2],{...agent,activePowers})).toBe("");
  expect(powerActivation(find("Sangue Fervente"),0,{...agent,activePowers})?.linked).toBe(false);
});
it("recupera PV por Vigor até o máximo e só dá ataque com afinidade", () => {
  const art = prepareArt(find("Absorver Hemoglobina","Projeto Achromatopsia"),stats);
  const result = cast(art,0,{...stats,pv:25,affinity:"Sangue"},null,()=>1,{vigor:4});
  expect(result.patch.pv).toBe(30);
  expect(result.applied).toMatchObject({rounds:1,bonuses:{attack:2}});
  expect(cast(art,0,stats,null,()=>1,{vigor:4}).patch).toEqual({pv:14});
});

it("aplica Casca Grossa e Técnica Letal com os marcos e benefícios do Legado", () => {
  const arts = [find("NEX 10% - Casca Grossa", "Renascimento"), find("NEX 80% - Técnica Letal", "Renascimento")];
  const at75 = passivePowers(arts,{...stats,nex:75});
  expect(at75.map(item=>item.bonuses)).toEqual([{maxPV:15,blockVig:1}]);
  expect(passivePowers(arts,{...stats,nex:80}).map(item=>item.bonuses))
    .toEqual([{maxPV:16,blockVig:1},{meleeThreat:3,lethalRecovery:1}]);
  expect(passivePowers([find("NEX 10% - Técnica Letal")],stats)[0].bonuses)
    .toEqual({meleeThreat:2});
});

it("distingue Inabalável original e renascido", () => {
  const original = passivePowers([find("NEX 65% - Inabalável")],{...stats,nex:65});
  const legacy = passivePowers([find("NEX 90% - Inabalável", "Renascimento")],{...stats,nex:90});
  expect(original[0].bonuses).toEqual({paranormal:10,mental:10,avoidOnWill:1});
  expect(legacy[0].bonuses).toEqual({paranormal:15,mental:15,avoidOnWill:1,mentalTurns:5});
});

it("libera Surto de Adrenalina em NEX distinto por livro e marca o uso na rodada",()=>{
  for (const [book, nex] of [["Livro de Regras",65],["Renascimento",60]] as const) {
    const art = find("NEX "+nex+"% - Surto de Adrenalina",book);
    expect(prepareArt(art,{...stats,nex:nex-5}).reference).toBe(true);
    const sheet = {...stats,nex};
    const prepared = prepareArt(art,sheet);
    expect(prepared.forms.map(form=>form.cost)).toEqual([5,5]);
    expect(cast(prepared,1,sheet,null,()=>1).patch).toMatchObject({
      pe:45, turnUses:[prepared.name], activePowers:[{duration:"Turno",bonuses:{extraMove:1}}],
    });
  }
});
