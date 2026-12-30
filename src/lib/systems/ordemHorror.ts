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
