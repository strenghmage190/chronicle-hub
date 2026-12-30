import type { Campaign } from "../v5/types";
import type { OrdemMetersData } from "@/components/character/ordemDossierData";
import { fieldCheck, rollDie } from "@/components/devkit/ordemField";
import type { Effect } from "@/components/devkit/ordemEffects";
// Sobrevivendo ao Horror, tabela 2.2 (pp. 88–89) e ferimentos debilitantes (p. 105).
export const fearTable: [string,string,string?][] = [
  ["Encorajamento","Recupere 1 SAN por 5% de NEX e use +1d20 uma vez na cena."],
  ["Surto de adrenalina","+5 para atacar e causar dano até o fim da cena. Vontade DT 20 para agir sem agredir."],
  ["Hesitação","Atordoado por uma rodada.","Atordoado"],
  ["Fraqueza","Fraco.","Fraco"],
  ["Lapso","Frustrado. Memórias antigas ficam imprecisas.","Frustrado"],
  ["Ansiedade","O próximo teste falha. Pode desperdiçar uma ação padrão para evitar a consequência."],
  ["Desorientação","Desprevenido.","Desprevenido"],
  ["Desespero","Falha em testes de Vontade."],
  ["Histeria","−1d20 em todos os testes por 1d4 rodadas."],
  ["Abalo","Abalado.","Abalado"],
  ["Alucinação","Se o maior d20 for ímpar, o teste falha."],
  ["Susto","Apavorado.","Apavorado"],
  ["Confusão","Confuso.","Confuso"],
  ["Paralisia","Paralisado por 1d4 rodadas e depois abalado.","Paralisado"],
  ["Pavor","Fuja. Ações de concentração têm 50% de falha. Após escapar, fica abalado."],
  ["Desmaio","Inconsciente.","Inconsciente"],
  ["Trauma","Como Paralisia. Role 1d6 para a perda permanente de atributo. Com 6, não há perda.","Paralisado"],
  ["Loucura","Enlouquecendo.","Enlouquecendo"],
  ["Choque sistêmico","Morrendo.","Morrendo"],
];
export const woundTable = ["Agilidade","Força","Intelecto","Presença","Vigor","Superficial"];
export const fearRows = fearTable.map(([name,note],i):[string,string]=>[(i===18?"20+":i+2)+" · "+name,note]);
export const woundRows = woundTable.map((name,i):[string,string]=>[(i+1)+" · "+name,
  i===5 ? "Sem penalidade." : "−1d20 em testes desse atributo."+(i===4?" Reduz PV máximos em 1 por 5% de NEX ou por nível.":"")]);

// A mesa escolhe a regra e informa o resultado final, já com os modificadores.
export function fearEffect(total:number,rollD4=()=>1+Math.floor(Math.random()*4)):Effect {
  const [fear,note,condition]=fearTable[Math.min(20,total)-2];
  const rounds=total===4 ? 1 : [10,15,18].includes(total) ? rollD4() : 0;
  return {name:condition ?? "Medo · "+fear, note, fear, kind:"condition",
    scene:total<=3, ...(rounds && {rounds})};
}

export function woundEffect(die:number):Effect {
  const wound=["agi","for","int","pre","vig"][die-1];
  return {name:"Ferimento · "+woundTable[die-1],note:woundRows[die-1][1],kind:"injuries",...(wound && {wound})};
}

export type HorrorRules = Pick<Campaign,"ordemFear"|"ordemWounds">;
export function horrorRules(campaign: HorrorRules & Pick<Campaign,"ordemEdition"|"system">):HorrorRules {
  if ((campaign.system && campaign.system!=="ordem_paranormal") ||
      (campaign.ordemEdition && campaign.ordemEdition!=="arquivo")) return {};
  return {...(campaign.ordemFear===true && {ordemFear:true}),...(campaign.ordemWounds===true && {ordemWounds:true})};
}

export function recoverFear(effects:Effect[]) {
  return effects.filter(e=>!e.fear || e.scene || !!e.rounds);
}

// Entrada em dano líquido, após resistências e PV temporários. Nunca chamar na prévia.
export function resolveHorror(m:OrdemMetersData, key:"pv"|"san"|"pd", hit:number, rules:HorrorRules,
  value:(key:string)=>number, roll=rollDie, pdLimit=0) {
  if (!(hit>0)) return;
  const danger={...m.danger};
  const log=(line:string)=>[line,...m.horrorLog.slice(0,4)];
  if (key==="pv") {
    if (!rules.ordemWounds || hit*2<m.pvMax || hit>=m.pv) return;
    const dt=15+2*Math.floor(hit/10);
    const faces:number[]=[];
    const check=fieldCheck(value,m.activePowers,"vig","Fortitude",dt,sides=>{
      const n=roll(sides);
      faces.push(n);
      return n;
    });
    const lines=["Dano massivo · "+hit+" PV","d20 ["+faces.join(", ")+"]",check.line];
    const effects=[...m.effects];
    if (!check.ok) {
      const die=roll(6);
      const wound=woundEffect(die);
      lines.push("1d6 = "+die+" · "+woundTable[die-1]);
      if (wound.wound) effects.push(wound);
    }
    return {effects,danger,horrorLog:log(lines.join(" · "))};
  }

  if (!rules.ordemFear || key!==(m.determination?"pd":"san") || hit<m[key]) return;
  const count=m.fearCount;
  const a=roll(10), b=roll(10);
  const sum=a+b+count;
  let total=Math.min(20,sum);
  while (total<20 && (m.effects.some(e=>e.fear===fearTable[total-2][0]) || (total===19 && danger.mad))) total++;
  const effect=fearEffect(total,()=>roll(4));
  const lines=["Medo · 2d10 ["+a+", "+b+"]"+(count?" +"+count:"")+" = "+sum,
    (total>sum?"Avançou para "+total+" · ":"")+effect.fear];
  let effects=[...m.effects];
  let recovered=0;
  if (total===20) danger.dying=true;
  else if (total===19) danger.mad=true;
  else {
    effects.push(effect);
    if (effect.rounds) lines.push(effect.rounds+" rodada(s)");
    if (total===18) {
      const die=roll(6);
      lines.push("Trauma · 1d6 = "+die+(die===6?" · sem perda":" · aplique −1 permanente em "+woundTable[die-1]));
    }
    if (total===2) {
      recovered=Math.min(m.determination?pdLimit:m.sanMax,Math.floor(m.nex/5));
      if (recovered>0) {
        danger.mad=false;
        effects=recoverFear(effects);
      }
      lines.push("+"+recovered+" "+key.toUpperCase());
    }
  }
  return {danger,effects,fearCount:count+1,horrorLog:log(lines.join(" · ")),
    ...(key==="pd"?{pd:recovered}:{san:recovered})};
}

export function horrorFields(result:NonNullable<ReturnType<typeof resolveHorror>>) {
  const prefix="ordemDossiers.arquivo.meters.";
  return Object.fromEntries(Object.entries(result).map(([key,value])=>[
    key==="san" || key==="pd" ? key+"Current" : prefix+key,value,
  ]));
}
