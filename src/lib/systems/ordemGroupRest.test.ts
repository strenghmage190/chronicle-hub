import { expect, it, vi } from "vitest";
import type { CharacterData } from "../v5/types";
import { resolveGroup, type Choice, type Refuge } from "./ordemGroupRest";

const agent=(id:string,origin="Investigador")=>({id,name:id,userId:id,system:"ordem_paranormal",isPrivate:false,
  systemData:{nex:35,origem:origin,attributes:{int:2},skills:{Medicina:10},pvCurrent:0,pvMax:60,peCurrent:0,peMax:50,sanCurrent:2,sanMax:30,
    ordemDossiers:{arquivo:{meters:{effects:[{wound:"vig",name:"Vigor",kind:"injuries",note:""}]}}}}
} as unknown as CharacterData);
const sheet=[agent("a","Chef"),agent("b"),agent("c")];
const scene:Refuge={round:"night",phase:"open",condition:"confortavel",byRank:false,ids:["a","b","c"],names:["a","b","c"]};
const plan:Choice={first:"dormir",second:"relaxar",meal:"nutritivo",extra:"",targets:[],patient:"",wound:0};
it("conta só os outros agentes relaxando e distribui os dois pratos do Chef a quem se alimenta",()=>{
  const meal={...plan,second:"alimentar"} as const;
  const r=resolveGroup(scene,sheet,[{...meal,extra:"energetico"},meal,plan],()=>20);
  expect(r[1].fields).toMatchObject({pvCurrent:21,peCurrent:21});
  expect(r[2].fields).toMatchObject({pvCurrent:14,peCurrent:14,sanCurrent:16});
  const friends=resolveGroup(scene,sheet,[plan,plan,plan],()=>20);
  expect(friends[0].fields.sanCurrent).toBe(18);
});
it("um teste de cuidados atende até INT e tratar remove apenas o ferimento escolhido antes do sono",()=>{
  const roll=vi.fn(()=>17);
  const doctor={...plan,first:"cuidados",second:"tratar",targets:["b","c"],patient:"c"} as const;
  const choices:Choice[]=[{...doctor,targets:["b","c"]},plan,plan];
  const result=resolveGroup(scene,sheet,choices,roll);
  expect(roll).toHaveBeenCalledTimes(4);
  expect(result[0].receipt.tests).toHaveLength(2);
  expect(result[1].fields.pvCurrent).toBe(21);
  expect(result[2].fields["ordemDossiers.arquivo.meters.effects"]).toEqual([]);
  const fail=resolveGroup(scene,sheet,choices,()=>1);
  expect(fail[1].fields.pvCurrent).toBe(14);
  expect(fail[2].fields["ordemDossiers.arquivo.meters.effects"]).toHaveLength(1);
  const awake=resolveGroup(scene,sheet,[choices[0],plan,{...plan,first:"ler"}],()=>20);
  expect(awake[2].fields["ordemDossiers.arquivo.meters.effects"]).toHaveLength(1);
  expect(awake[2].fields.pvCurrent).toBeUndefined();
});
it("recusa alvos inválidos, dados secretos, treino ausente e vantagens declaradas pelo cliente",()=>{
  for(const bad of [{first:"cuidados",targets:["b","b"]},{first:"cuidados",targets:["x"]},{first:"alimentar",extra:"favorito"},{second:"dormir"},{first:"inexistente"}]){
    expect(()=>resolveGroup(scene,sheet,[plan,{...plan,...bad} as Choice,plan],()=>20)).toThrow();
  }
  expect(()=>resolveGroup(scene,[{...sheet[0],isPrivate:true},...sheet.slice(1)],[plan,plan,plan],()=>20)).toThrow();
  const untrained={...sheet[0],systemData:{...sheet[0].systemData,skills:{}}};
  expect(()=>resolveGroup(scene,[untrained,...sheet.slice(1)],[{...plan,first:"cuidados",targets:["b"]},plan,plan],()=>20)).toThrow();
  expect(resolveGroup(scene,sheet,[{...plan,companions:99,assisted:true} as Choice,plan,plan],()=>20)[0].fields.pvCurrent).toBe(14);
});
