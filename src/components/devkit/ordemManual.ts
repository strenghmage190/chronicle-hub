import { conditions as basicConditions } from "./ordemStudyConditions";
import { fearRows, woundRows } from "@/lib/systems/ordemHorror";
import { getOrdemExposureSteps } from "@/lib/systems/ordem";
import { normalizeSkill, type Edition } from "./ordemRoll";
import { milestones } from "./ordemIdentity";
import type { SealName } from "./OrdemShieldSeal";

export type ManualPage = {
  id: string; title: string; seal: SealName; source: string; note: string; rows: [string, string][];
};

const basic = "Básico 1.3 · PDF ";
const beta = "Playtest beta · Missões 1 e 2 · PDF ";
const legacy = "Renascimento Legado · PDF ";

function difficulty(variant: boolean): ManualPage {
  const values = variant ? [10, 15, 20, 30, 40, 50, 60] : [5, 10, 15, 20, 25, 30, 35];
  return {
    id: "dt", title: "Dificuldades", seal: "rolagem", source: variant ? legacy + "196, 204" : basic + "85",
    note: variant ? "Tabela opcional para desafios criados pelo mestre. Preserve as DTs das criaturas."
      : "Use a tabela para definir a DT da tarefa. Igualar a dificuldade já é suficiente.",
    rows: ["Fácil", "Média", "Difícil", "Muito difícil", "Formidável", "Heroica", "Quase impossível"]
      .map((label, i) => [label, "DT " + values[i]]),
  };
}

const conditions: ManualPage = {
  id: "conditions", title: "Condições", seal: "credencial", source: basic + "98, 320–321",
  note: "Morrendo e enlouquecendo têm contagens separadas. Três inícios de turno na mesma cena, mesmo intercalados, levam à morte ou à insanidade.",
  rows: [
    ["Sangrando", "No início do turno, Vigor DT 20. Na falha, perca 1d6 PV. No sucesso, estabilize. Outra pessoa pode usar uma ação completa e Medicina DT 20."],
    ["Machucado", "Metade dos PV máximos ou menos."],
    ["Morrendo", "Com 0 PV. Medicina DT 20, +5 por estabilização anterior nesta cena."],
    ["Perturbado", "Abaixo de metade da SAN. Na primeira vez na cena, receba um efeito de insanidade."],
    ["Enlouquecendo", "Com 0 SAN. Diplomacia DT 20, +5 por vez que já foi acalmado na cena. Recuperar SAN também encerra a condição."],
    ["Vulnerável", "−2 na Defesa."],
  ],
};

const ranges: ManualPage = {
  id: "ranges", title: "Alcances", seal: "combate", source: basic + "65, 129",
  note: "Cada quadrado representa 1,5 m. Confira o alcance indicado na arma ou no ritual.",
  rows: [["Curto", "9 m · 6 quadrados"], ["Médio", "18 m · 12 quadrados"], ["Longo", "36 m · 24 quadrados"], ["Extremo", "90 m · 60 quadrados"]],
};

const resources: ManualPage = {
  id: "resources", title: "PE por turno", seal: "gerador", source: basic + "33",
  note: "Limite básico por NEX. Mesmo acima do limite, uma habilidade pode ser usada pelo custo mínimo se houver PE suficiente.",
  rows: Array.from({ length: 20 }, (_, i) => {
    const nex = i === 19 ? 99 : (i + 1) * 5;
    return [nex + "%", getOrdemExposureSteps(nex) + " PE"];
  }),
};

const vigil: ManualPage[] = [
  { id: "dt", title: "Testes e DT", seal: "rolagem", source: beta + "10–12",
    note: "Some o dado do atributo e o da perícia. A DT padrão é 7, salvo indicação específica.",
    rows: [["Sucesso", "Soma igual ou superior à DT."], ["Sucesso crítico", "Dois resultados iguais, ambos de 6 ou mais."],
      ["Falha crítica", "Dois resultados 1."], ["Passos", "d4 → d6 → d8 → d10 → d12. Respeite os limites indicados pelo efeito."]] },
  { id: "injuries", title: "Lesões", seal: "credencial", source: beta + "21–22",
    note: "Ao chegar a 0 PV por dano letal ou perder PV já em zero, teste Físico + Vigor. Comece em DT 7 e some 3 por teste de lesão anterior na cena.",
    rows: [["Sucesso crítico", "Recupere 1 PV e saia de inconsciente e moribundo."], ["Sucesso", "Fica inconsciente e moribundo."],
      ["Falha", "Role a lesão com d20 e o bônus de patamar."], ["Falha crítica", "Morte."],
      ["Moribundo", "Teste morte no fim de cada rodada a partir da próxima. A DT aumenta em 3 por teste de morte anterior na cena."]] },
  { id: "trauma", title: "Traumas e PD", seal: "segredo", source: beta + "23",
    note: "Teste Emoção + Disciplina se um efeito externo reduzir a determinação a 0 PD ou se sofrer dano emocional já em zero.",
    rows: [["Primeiro teste", "DT 7"], ["Repetições", "+3 por teste de trauma anterior nesta cena."], ["Sucesso", "Sem efeito adicional."],
      ["Falha", "Role d20 na tabela de trauma."], ["Patamar", "Iniciante +0, veterano +1, elite +2 e lenda +3 na tabela."]] },
  { id: "ranges", title: "Ataques e alcance", seal: "combate", source: beta + "18, 20–21",
    note: "Resolva a fase geral antes dos ataques à distância e, por último, dos ataques corpo a corpo.",
    rows: [["Ataque básico", "DT 7"], ["Alcance longo", "DT 10 com arma à distância."], ["Cobertura leve", "+3 na DT do ataque à distância. Em alcance longo, DT 13."], ["Cobertura total", "Impede o ataque."]] },
  { id: "armor", title: "Armadura e queda", seal: "gerador", source: beta + "24",
    note: "Os pontos de armadura são fornecidos pelos itens e não se recuperam neste playtest.",
    rows: [["Ao sofrer dano", "Gaste 1 ponto como ação livre para reduzir o dano em 10."], ["Limite", "Só 1 ponto por ocorrência de dano."],
      ["Caído", "Reduza um passo nos testes físicos, inclusive Luta."], ["Contra alvo caído", "Aumente um passo no ataque."]] },
];

const scene: ManualPage = {
  id: "scene", title: "Membrana e urgência", seal: "membrana", source: "Controles do escudo",
  note: "A Membrana altera o desgaste da mesa. Mudar a urgência não avança a Membrana nem modifica os recursos dos agentes.",
  rows: [],
};

export function fieldManual(edition: Edition): ManualPage[] {
  if (edition === "vigilia") return [...vigil, scene];
  const variant = edition === "legado";
  const tests: ManualPage = variant ? {
    id: "tests", title: "Conversão e críticos", seal: "segredo", source: legacy + "196–197",
    note: "Reformulação opcional dos testes. Exemplo com Intelecto 3 e bônus +10, convertendo um dado, role 2d20 +13.",
    rows: [["Conversão", "Cada d20 extra pode virar +3. Mantenha ao menos um dado."], ["Sucesso crítico", "Resultado 10 ou mais acima da DT."], ["Falha crítica", "Resultado 10 ou mais abaixo da DT."]],
  } : {
    id: "tests", title: "Testes e perícias", seal: "segredo", source: basic + "85–86",
    note: "Exemplo com Agilidade 2 e bônus +5. Se os dados mostrarem 8 e 14, use 14 e some 5 para chegar a 19.",
    rows: [["Atributo", "Role um d20 por ponto e mantenha o maior."], ["Atributo zero", "Role dois d20 e mantenha o menor."],
      ["Perícia", "Some o bônus ao dado escolhido."], ["Sucesso automático", "Um 20 natural no dado mantido supera a DT."]],
  };
  const progression: ManualPage = {
    id: "progression", title: "Trilha e origem", seal: "gerador", source: legacy + "11–12",
    note: "A afinidade acompanha o poder de trilha em NEX 50%. A escolha de origem continua relevante depois da criação.",
    rows: [["Origem", "5%, 25%, 45%, 75% e 95%"], ["Trilha", milestones("legado", "").map(n => n + "%").join(", ")],
      ["Treinamento geral", "15%, 35%, 55%, 65% e 85%"], ["Afinidade", "50%"]],
  };
  const extra: ManualPage[] = variant ? [conditions] : [
    {...conditions, rows:basicConditions.map(c=>[c.name,c.note])},
    {id:"fear",title:"Efeitos de Medo",seal:"credencial",source:"Sobrevivendo ao Horror · 88–89",
      note:"Regra opcional. Ao zerar SAN por dano mental ou sofrer mais dano mental com SAN zero, role 2d10. Some 1 por ocorrência anterior na cena e avance se repetir um efeito ativo. Use PD quando aplicável.",rows:fearRows},
    {id:"wounds",title:"Ferimentos debilitantes",seal:"credencial",source:"Sobrevivendo ao Horror · 105",
      note:"Regra opcional. Na falha de Fortitude por dano massivo, role 1d6 em vez de zerar PV. Os ferimentos se acumulam.",rows:woundRows},
  ];
  return [difficulty(variant), tests, ...extra, ranges, variant ? progression : resources, {
    ...scene, source: "Urgência · " + basic + "91", rows: [["Muito baixo", "6 rodadas"], ["Baixo", "5 rodadas"], ["Médio", "4 rodadas"], ["Alto", "3 rodadas"], ["Muito alto", "2 rodadas"]],
  }];
}

export function manualTerm(query: string) {
  return normalizeSkill(query).replace(/^nex\s*(?=\d)/, "");
}

export function searchManual(pages: ManualPage[], query: string) {
  const term = manualTerm(query);
  return pages.filter(page => normalizeSkill([page.title, page.note, ...page.rows.flat()].join(" ")).includes(term));
}
