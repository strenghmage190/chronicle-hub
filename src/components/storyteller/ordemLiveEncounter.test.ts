import { it, expect } from "vitest";
import { forgeNpcId, copyAttack, loadEncounter, splitEncounter } from "./ordemLiveEncounter";
import { arrange, fighter, remove } from "../devkit/ordemEncounter";

const old = { active: true, sceneName: "Torre", round: 4, turnIndex: 1, entries: [
  { id: "a", name: "Agente", initiative: 0, kind: "pc" as const, characterId: "char", notes: "Antiga", conditions: ["Caído"] },
  { id: "b", name: "Guia", initiative: 2, kind: "npc" as const, npcId: "npc", notes: "", conditions: [] },
] };

it("preserva a ordem manual, os vínculos e as condições ao retirar e reincluir", () => {
  const state = loadEncounter(old, "arquivo", null, ["char"], []);
  expect(state.active).toBe("b");
  expect(splitEncounter(old,state).scene.entries).toEqual(old.entries);
  const {scene,privateState} = splitEncounter(old, remove(state,"a"));
  const next = loadEncounter(scene,"arquivo",privateState,["other","char"],[]);
  const agent = next.reserve.find(r=>r.id==="a")!;
  expect(agent.agent).toBe(1);
  expect(splitEncounter(scene, arrange(next,agent)).scene.entries).toContainEqual(old.entries[0]);
});

it("separa segredos da projeção e preserva fase, zero e histórico", () => {
  const state = loadEncounter(old,"vigilia",null,[],[]);
  const threat = {...fighter("c","Ameaça",true), name:"Vulto", hp:0, notes:"Segredo"};
  const {scene,privateState} = splitEncounter(old,{...arrange(state,threat),phase:2,past:[["b"]],used:["c"]});
  expect(JSON.stringify(scene)).not.toContain("Segredo");
  expect(scene.turnIndex).toBe(1);
  const next = loadEncounter(scene,"vigilia",privateState,[],[]);
  expect(next.rows[2]).toMatchObject(threat);
  expect(next).toMatchObject({phase:2,past:[["b"]],used:["c"]});
});

it("troca de edição mantém os PV sem converter defesa em armadura nem reativar a cena", () => {
  const paused = {...old,active:false};
  const state = loadEncounter(paused,"arquivo",null,[],[]);
  const threat = {...fighter("c","Ameaça"),name:"Vulto",hp:7,defense:19};
  const {scene,privateState} = splitEncounter(paused,arrange(state,threat));
  expect(scene.active).toBe(false);
  const beta = loadEncounter(scene,"vigilia",privateState,[],[]);
  expect(beta.phase).toBe(0);
  expect(beta.rows.find(r=>r.id==="c")).toMatchObject({hp:7,defense:0});
  const saved = splitEncounter(scene,beta);
  expect(loadEncounter(saved.scene,"arquivo",saved.privateState,[],[]).rows.find(r=>r.id==="c"))
    .toMatchObject({hp:7,defense:19});
});

it("marca condições antigas no avanço, sem antecipar no retorno", () => {
  const timed = {...old,turnIndex:0,entries:[{...old.entries[0],deadlines:[{label:"Caído",anchor:"b",round:4}]},old.entries[1]]};
  const state = loadEncounter(timed,"arquivo",null,[],[]);
  const next = splitEncounter(timed,{...state,active:"b"}).scene;
  expect(next.entries[0].deadlines?.[0].due).toBe(true);
  expect(timed.entries[0]).not.toEqual(next.entries[0]);
});

it.each(["arquivo","legado","vigilia"] as const)("aplica só a condição confirmada sem publicar a ficha do NPC em %s", edition => {
  const state = loadEncounter(old, edition, null, ["char"], []);
  state.rows[1].notes = "segredo";
  const { scene, privateState } = splitEncounter(old, state, { id: "a", label: "Atordoado" });
  expect(scene.entries[0].conditions).toEqual(["Caído","Atordoado"]);
  expect(JSON.stringify(scene)).not.toContain("segredo");
  expect(loadEncounter(scene, edition, privateState, ["char"], []).rows[1].notes).toBe("segredo");
  expect(splitEncounter(scene,state,{ id:"a", label:"Atordoado" }).scene.entries).toEqual(scene.entries);
});

it.each(["arquivo","legado","vigilia"] as const)("copia a Forja sem alterar o original nem revelar notas em %s", edition => {
  const attack = { id:"x", name:"Garras", poolOrFormula:"3d20+5", damageFormula:"1d8", notes:"segredo" };
  const state = loadEncounter(old, edition, null, [], []);
  const row = copyAttack(state.rows[1], attack, edition, "Luta");
  expect(row.kind).toBe("NPC");
  if (edition === "vigilia") expect(row.vigilia?.actions[0]).toMatchObject({ skill:"Luta", extra:"1d8", bonus:null });
  else expect(row.profile?.actions[0]).toMatchObject({ test:"3d20+5", damage:"1d8" });
  expect(JSON.stringify(state)).not.toContain("segredo");
  state.rows[1] = row;
  const { scene, privateState } = splitEncounter(old,state);
  expect(JSON.stringify(scene)).not.toContain("segredo");
  expect(JSON.stringify(privateState)).toContain("segredo");
});

it("mantém o vínculo com a Forja na reserva e na iniciativa sem herdar o vínculo em cópias", () => {
  const state = loadEncounter(old, "arquivo", null, ["char"], []);
  const npc = state.rows[1];
  expect(forgeNpcId(npc)).toBe("npc");
  expect(forgeNpcId(remove(state, npc.id).reserve.find(r => r.id === npc.id)!)).toBe("npc");
  expect(forgeNpcId({ ...npc, id:"cópia" })).toBeUndefined();
  expect(forgeNpcId(state.rows[0])).toBeUndefined();
});

it("mantém o token do bestiário na ficha privada após editar e reabrir", () => {
  const state = loadEncounter(old, "arquivo", null, [], []);
  const threat = { ...fighter("c", "Ameaça"), name: "Vulto", portrait: "token.png", hp: 0 };
  const { scene, privateState } = splitEncounter(old, arrange(state, threat));
  expect(JSON.stringify(scene)).not.toContain("token.png");
  const restored = loadEncounter(scene, "arquivo", privateState, [], []);
  expect(restored.rows.find(row => row.id === "c")).toMatchObject(threat);
  expect(restored.rows.find(row => row.id === "a")?.portrait).toBeUndefined();
});
