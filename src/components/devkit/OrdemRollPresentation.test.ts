import { LegadoHand, LegadoVerdict } from "./LegadoRoll";
import { LegadoInvestigation } from "./LegadoInvestigation";
import OrdemRecordedRoll from "./OrdemRecordedRoll";
import { powerInfo } from "./ordemPowers";
import { OrdemPath, OrdemPowerDetails } from "./OrdemPowerDetails";
import { createElement, type ComponentProps } from "react";
import { jsx } from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { OrdemConjurationResult, OrdemRitualOverview } from "./OrdemGrimoireDetails";
import { OrdemRollModal, RollStage } from "./OrdemRollModal";
import { conjure, grimoire } from "./ordemCasting";
import { pool, resolve } from "./ordemRoll";

it("fica legível qual dado foi mantido e quanto a conjuração consumiu", () => {
  const [art] = grimoire.legado;
  const rolls = [17, 16];
  const receipt = conjure(art, 0, {
    pe: 20, pd: 0, pv: 10, pvMax: 12, san: 15, sanMax: 15, determination: false, used: [],
  }, pool("legado", 2, 15), () => rolls.shift()!);
  const html = renderToStaticMarkup(createElement(OrdemConjurationResult, {
    edition: "legado", receipt, completedLabel: "Ritual conjurado",
    balance: { before: 20, after: 17, resource: "PE" },
  }));
  expect(html).toContain('data-faceted="true"');
  expect(html).toMatch(/data-kept="true"[^>]*><b>17<\/b>/);
  expect(html).toMatch(/data-kept="false"[^>]*><b>16<\/b>/);
  expect(html).toContain(">Descartado<");
  expect(html).toContain("20 → 17 PE");
  expect(html).toContain(">3 PE<");
  expect(html).toContain(">Sucesso<");
});

it("mostra os dois dados da Vigília como usados e diferencia dados por rolar", () => {
  const check = pool("vigilia", 8, 6);
  const rolls = [4, 3];
  const stage = { edition: "vigilia" as const, attr: "men", faces: check.faces, faceted: true };
  const html = renderToStaticMarkup(createElement(RollStage, { ...stage, rolls, result: resolve(check, rolls, 7) }));
  expect(html.match(/data-kept="true"/g)).toHaveLength(2);
  expect(html).not.toContain("Descartado");
  const ready = renderToStaticMarkup(createElement(RollStage, { ...stage, rolls: [], result: null }));
  expect(ready).not.toContain("Descartado");
  expect(ready).toContain(">d8<");
  expect(ready).toContain(">d6<");
});

it("deixa a última rolagem acima dos dados do teste", () => {
  const attribute = { key: "agi", label: "Agilidade", short: "AGI" };
  const html = renderToStaticMarkup(createElement(OrdemRollModal, {
    edition: "legado", attribute, attrs: [attribute], skills: [], value: () => 2, close() {},
    lastRoll: { label: "Intuição", total: 32, outcome: "Sucesso" },
  }));
  expect(html).toContain("Última rolagem");
  expect(html).toContain("Intuição");
  expect(html.indexOf("Última rolagem")).toBeLessThan(html.indexOf("or-stage"));
});

it("compacta os metadados e deixa o custo para a barra do ritual", () => {
  const [art] = grimoire.legado;
  const html = renderToStaticMarkup(createElement(OrdemRitualOverview, { art, index: 1 }));
  expect(html).toContain("og-ritual-chips");
  expect(html).toContain(">Médio<");
  expect(html).toContain(">Movimento<");
  expect(html).not.toContain(">Custo<");
});

it("separa os marcos da trilha e mantém as regras de cada habilidade visíveis", () => {
  const html = renderToStaticMarkup(createElement(OrdemPath, {
    nex: 35, text: "Introdução.\nNEX 10% - Início. Ignora 10 de RD.\nMais detalhes.\nNEX 40% — Avanço. Custa 3 PE.",
  }));
  for (const part of ["Introdução.", "NEX 10%", "Início", "Mais detalhes.", "NEX 40%", "Avanço", "10 de RD", "3 PE", "NEX atingido", "Faltam 5%"]) expect(html).toContain(part);
});

it("preserva custo, requisitos, afinidade e fórmulas separadas da ativação", () => {
  const info = powerInfo("Pré-requisitos: Morte 2\nPré-requisito: Morte 2.\nDano: 2d6 + 3 de Morte\nCura: 1d8 PV\nGasta 3 PE.\nAfinidade: Soma +2.");
  expect(info).toMatchObject({ cost: "3 PE", requirement: "Morte 2", affinity: "Soma +2." });
  const props = { art: grimoire.arquivo[2], info, stats: {
    pe: 12, pd: 0, pv: 10, pvMax: 12, san: 15, sanMax: 15, determination: false, used: [],
  } };
  const html = renderToStaticMarkup(createElement(OrdemPowerDetails, props));
  expect(html).toContain("Rolar dano");
  expect(html).toContain("Rolar cura");
  expect(html).toContain("Afinidade");
  expect(renderToStaticMarkup(createElement(OrdemPowerDetails, { ...props, readOnly: true }))).not.toContain("Rolar dano");
});

it("o Pavor dissolve só faces menores, preservando empate e descarte", () => {
  const html = renderToStaticMarkup(createElement(RollStage, {
    edition: "vigilia", attr: "men", faceted: true, faces: [8, 6, 4], rolls: [4, 2, 1],
    result: { total: 4, keptIndex: null }, gamma: { fear: 4, die: 8, discard: 2 },
  }));
  expect(html).toContain('class="or-seal"');
  expect(html).toContain(">4</b></div>");
  expect(html.match(/data-fate="lost"/g)).toHaveLength(1);
  expect(html).toContain('data-fate="fear"');
  expect(html).toContain(">Pavor d8<");
  expect(html).toContain(">Descartado<");
});

it("ao vencer o Pavor, fragmenta só o dado de medo e preserva o resultado", () => {
  const html = renderToStaticMarkup(createElement(RollStage, {
    edition: "vigilia", attr: "fis", faceted: true, faces: [8, 6], rolls: [6, 6],
    result: { total: 12, keptIndex: null }, gamma: { fear: 1, die: 20, discard: -1 },
  }));
  expect(html.match(/class="gx-ember"/g)).toHaveLength(18);
  expect(html).toContain('data-fate="won"');
  expect(html).not.toContain('data-fate="lost"');
  expect(html).toContain(">12</b>");
});

it("marca o crítico real da arma, o 20 mantido e o desastre apenas na bancada de Ordem 1", () => {
  const render = (rolls: number[], dt: number, critical = false, studyElement?: string, attr = 2) => {
    const dice = pool("arquivo", attr);
    const result = { ...resolve(dice, rolls, dt), critical };
    return renderToStaticMarkup(createElement(RollStage, {
      studyElement, edition: "arquivo", attr: "agi", faces: dice.faces, rolls, result, faceted: true,
    }));
  };
  for (const element of ["Sangue", "Medo", "Conhecimento", "Energia", "Morte"]) {
    expect(render([19, 2], 15, true, element)).toContain('data-omen="critical"');
    expect(render([1, 1], 15, false, element)).toContain('data-omen="disaster"');
    expect(render([1, 20], 30, false, element)).toContain('data-omen="natural"');
  }
  expect(render([19, 4], 21, false, "Medo")).not.toContain("data-omen");
  expect(render([1, 1], 1, false, "Medo")).not.toMatch(/data-omen|DESASTRE/);
  expect(render([20, 1], 15, false, "Medo", 0)).not.toContain("data-omen");
  expect(render([1, 1], 15)).not.toContain("data-omen");
});

it("preserva a face natural na conta, mostra o total e evita um segundo selo sobre o ritual", () => {
  const stage = { edition: "arquivo" as const, attr: "agi", faces: [20, 20], rolls: [20, 6],
    result: { total: 35, keptIndex: 0, critical: true }, faceted: true };
  for (const studyElement of ["Medo", "Sangue", "Morte", "Conhecimento", "Energia"]) {
    const html = renderToStaticMarkup(createElement(RollStage, { ...stage, studyElement }));
    expect(html).toMatch(/class="or-seal".*?op1-apparition.*?data-kept="true".*?<title>35<\/title>.*?class="or-dice".*?data-kept="false".*?<title>6<\/title>/);
    expect(html).toContain("20 + 15 = 35");
    expect(html).not.toContain("op1-traces");
  }
  expect(renderToStaticMarkup(createElement(RollStage, stage))).not.toContain("op1-apparition");
  expect(renderToStaticMarkup(createElement(RollStage, { ...stage, studyElement: "Morte", compact: true }))).not.toContain("op1-apparition");
});

it("desenha o total de dano somado, inclusive zero, bônus e penalidades, sem mudar outras fichas", () => {
  for (const total of [0, 1, 20, 127, -5]) {
    const stage = { edition: "arquivo" as const, attr: "agi", faces: [20], rolls: [10],
      result: { total, keptIndex: null }, faceted: true };
    const html = renderToStaticMarkup(createElement(RollStage, { ...stage, studyElement: "Medo" }));
    expect(html).toContain(`<title>${total}</title>`);
    expect(renderToStaticMarkup(createElement(RollStage, stage))).not.toContain("op1-numeral");
  }
});

it("identifica o dado usado pela posição, mesmo com empate ou mantendo o menor", () => {
  const stage = { edition: "arquivo" as const, attr: "agi", faces: [20, 20], faceted: true };
  for (const studyElement of ["Medo", "Sangue", "Morte", "Conhecimento", "Energia"]) {
    for (const rolls of [[20, 3], [1, 1]]) {
      const result = resolve(pool("arquivo", 0), rolls, 15);
      const html = renderToStaticMarkup(createElement(RollStage, { ...stage, studyElement, rolls, result }));
      const dice = html.split('class="op1-die"').slice(1);
      expect(dice).toHaveLength(2);
      expect(dice[0]).toContain('data-kept="true"');
      dice.forEach(die => {
        const i = Number(die.match(/data-index="(\d+)"/)?.[1]);
        expect(die).toContain(`data-die-element="${studyElement}"`);
        expect(die).toContain(`<title>${rolls[i]}</title>`);
        expect(die).toContain(i === result.keptIndex ? ">Usado<" : ">Descartado<");
      });
      expect(renderToStaticMarkup(createElement(RollStage, { ...stage, rolls, result }))).not.toContain("op1-die");
    }
  }
});

it("não antecipa o descarte nem perde o tipo de dado ao somar dano", () => {
  const stage = { edition: "arquivo" as const, attr: "agi", faces: [6, 8], faceted: true, studyElement: "Morte" };
  const ready = renderToStaticMarkup(createElement(RollStage, { ...stage, rolls: [], result: null }));
  expect(ready).not.toMatch(/data-kept|Descartado|Usado/);
  expect(ready.match(/>\?</g)).toHaveLength(2);
  const hit = renderToStaticMarkup(createElement(RollStage, { ...stage, rolls: [5, 2], result: { total: 7, keptIndex: null } }));
  expect(hit.match(/data-kept="true"/g)).toHaveLength(2);
  expect(hit).toContain(">d6<");
  expect(hit).toContain(">d8<");
  expect(hit).not.toContain("Descartado");
});

it("gira as faces antes da revelação sem sortear valores nem anunciar o resultado", async () => {
  const { OrdemThrowFrame } = await import("./OrdemThrow");
  for (const element of ["Medo", "Sangue", "Morte", "Conhecimento", "Energia"]) {
    const draw = (seconds: number) => renderToStaticMarkup(createElement(OrdemThrowFrame, {
      element, faces: [4, 6, 8, 10, 12, 20], rolls: [2, 6, 1, 10, 9, 18], seconds,
    }));
    const frame = draw(.32);
    expect(frame).toBe(draw(.32));
    expect(frame).not.toBe(draw(.7));
    expect(frame.match(/data-toss-die=/g)).toHaveLength(6);
    expect(frame).toContain(`data-throw="${element}"`);
    expect(frame).not.toMatch(/NaN|Infinity|data-kept|data-omen|Usado|Descartado|Total/);
  }
});

it("usa o traço do elemento nas cinco faces e mantém só o terceiro dado", async () => {
  const { OrdemThrowFrame } = await import("./OrdemThrow");
  const faces = [20, 20, 20, 20, 20], rolls = [7, 12, 20, 3, 16];
  const frame = renderToStaticMarkup(createElement(OrdemThrowFrame, { element: "Morte", faces, rolls, seconds: .5 }));
  expect(frame.match(/data-toss-die="20"/g)).toHaveLength(5);
  expect(frame).not.toContain("<text");
  expect(frame).toContain("5d20");
  const result = resolve(pool("arquivo", 5), rolls, 15);
  const html = renderToStaticMarkup(createElement(RollStage, {
    studyElement: "Morte", edition: "arquivo", attr: "agi", faces, rolls, result, faceted: true,
  }));
  expect(html.match(/data-kept="false"/g)).toHaveLength(4);
  expect(html.match(/data-kept="true"/g)).toHaveLength(1);
  expect(html).toMatch(/data-kept="true".*?<title>20<\/title>/);
});

it("alinha a face sorteada para a frente e deixa seu algarismo em pé antes de mover os dados", async () => {
  const { OrdemThrowFrame } = await import("./OrdemThrow");
  for (const sides of [4, 6, 8, 10, 12, 20]) {
    const rolls = Array.from({ length: sides }, (_, i) => i + 1);
    const frame = renderToStaticMarkup(createElement(OrdemThrowFrame, {
      element: "Morte", faces: rolls.map(() => sides), rolls, seconds: 1.1,
    }));
    const dice = frame.split('data-toss-die=').slice(1);
    expect(dice).toHaveLength(sides);
    dice.forEach((die, i) => {
      const front = die.match(/data-face="(\d+)"[^>]*transform="matrix\(([^)]+)\)/g) ?? [];
      const flat = front.filter(face => {
        const mat = face.split("matrix(")[1].split(" ").map(parseFloat);
        return mat.every((v, j) => Math.abs(v - [1, 0, 0, 1, 0, 0][j]) < .001);
      });
      expect(flat).toHaveLength(1);
      expect(flat[0]).toContain(`data-face="${i + 1}"`);
    });
  }
});

it("só transforma 15 em 20 depois que o +5 chega, sem anunciar um 20 natural", async () => {
  const { OrdemElementDie } = await import("./OrdemElementDie");
  for (const element of ["Medo", "Sangue", "Morte", "Conhecimento", "Energia"]) {
    const frame = (seconds: number, total = 20) => renderToStaticMarkup(createElement(OrdemElementDie, {
      element, kept: true, value: 15, total, seconds,
    }));
    expect(frame(.45)).toContain("<title>15</title>");
    expect(frame(.45)).not.toContain("data-modifier");
    expect(frame(.95)).toContain('data-modifier="5"');
    expect(frame(.95)).toContain("<title>+5</title>");
    expect(frame(.95)).not.toContain("<title>20</title>");
    expect(frame(1.7)).toContain("<title>20</title>");
    expect(frame(1.7)).not.toContain("data-modifier");
    expect(frame(1, 12)).toContain("<title>-3</title>");
    expect(frame(1.7, 0)).toContain("<title>0</title>");
    expect(frame(1, 15)).not.toContain("data-modifier");
    const rolls = [15, 7];
    const html = renderToStaticMarkup(createElement(RollStage, { edition: "arquivo", studyElement: element,
      attr: "int", faces: [20, 20], rolls, result: resolve(pool("arquivo", 2, 5), rolls, 18), faceted: true }));
    expect(html).toContain("15 + 5 = 20");
    expect(html).not.toContain("data-omen");
  }
});

it("mantém um bônus só no dado e discrimina as fontes logo abaixo da soma", () => {
  const rolls = [15, 7];
  const stage = (modifier: number, pending = false) => renderToStaticMarkup(createElement(RollStage, {
    edition: "arquivo", studyElement: "Medo", attr: "int", faces: [20, 20], rolls,
    result: resolve(pool("arquivo", 2, 5 + modifier), rolls, 15), faceted: true,
    sources: [["Perícia", 5], ["Item", modifier], ["Empenho", 0]], onTotal: pending ? () => {} : undefined,
  }));
  expect(stage(2)).toMatch(/15 \+ 7 = 22.*op1-sources.*\+5.*Perícia.*\+2.*Item.*Descartado/);
  expect(stage(2)).not.toContain("Empenho");
  expect(stage(2, true)).toContain('class="op1-sources" data-pending="true"');
  expect(stage(-5)).toMatch(/<title>15<\/title>.*\+5.*Perícia.*−5.*Item/);
  expect(stage(-5)).not.toContain("15 + 0");
});

it("usa Medo nos testes da mesa do Arquivo sem ativar as regras da ficha", () => {
  const attribute = { key: "int", label: "Intelecto", short: "INT" };
  const render = (edition: "arquivo" | "legado" | "vigilia", element?: string) => renderToStaticMarkup(
    createElement(OrdemRollModal, {
      edition, attribute, attrs: [attribute], skills: [], value: () => 1, close() {},
      table: { actors: ["Mestre"], element, secret: true, value: () => 5, log() {} },
    })
  );
  const plain = render("arquivo");
  expect(plain).toContain('data-master-dice="Medo"');
  expect(plain.match(/class="op1-die"/g)).toHaveLength(5);
  expect(plain).toContain("Somente o mestre");
  expect(plain).not.toContain("Atributo do teste");
  expect(render("arquivo","Morte")).toContain('data-master-dice="Morte"');
  expect(render("arquivo","Realidade")).toContain('data-master-dice="Medo"');
  expect(render("vigilia")).not.toContain("data-master-dice");
  expect(render("legado")).not.toContain("data-master-dice");
});

it("anima os dados já sorteados da ameaça e preserva o recibo para fórmulas sem animação", () => {
  const render = (faces: number[], rolls: number[], total: number) => renderToStaticMarkup(
    jsx(OrdemRecordedRoll, {
      roll: { faces, rolls, total, keptIndex: null, bonus: 6, sources: [["Dano fixo", 6]] },
      element: "Energia", children: "Recibo",
    } satisfies ComponentProps<typeof OrdemRecordedRoll>)
  );
  const damage = render([8, 8], [2, 4], 12);
  expect(damage).toContain('data-throw="Energia"');
  expect(damage.match(/data-toss-die="8"/g)).toHaveLength(2);
  expect(damage).toContain("Ver resultado");
  expect(damage).not.toContain("Recibo");
  expect(render([], [], 6)).toBe("Recibo");
  expect(render([8, 8], [4, 2], 8)).toBe("Recibo");
  expect(render([100], [42], 48)).toBe("Recibo");
});

it("abre a investigação de Legado sem pacto e preserva um dado na troca (PDF 197)", () => {
  const html = renderToStaticMarkup(createElement(LegadoInvestigation));
  expect(html).toContain("3d20 +5");
  expect(html.match(/Sacrificar dado/g)).toHaveLength(2);
  expect(html).toContain('data-reveal=""');
  expect(pool("legado", 3, 5, 2).formula).toBe("1d20 +11");
});

it("reserva o dado base de Legado e só permite devolver as cartas sacrificadas", () => {
  const hand = (count: number, traded: number[]) => renderToStaticMarkup(
    createElement(LegadoHand, { count, traded, change() {} })
  );
  const zero = hand(0, []);
  expect(zero.match(/aria-label="d20"/g)).toHaveLength(2);
  expect(zero).not.toContain("<button");
  const cards = hand(3, [3]);
  expect(cards).toContain(">Base<");
  expect(cards).not.toContain("Sacrificar dado 1");
  expect(cards).toContain("Sacrificar dado 2 por +3");
  expect(cards).toContain("Devolver dado 3");
  expect(cards.match(/aria-label="d20"/g)).toHaveLength(2);
});

it("mostra o grau e o bônus fixo separados no teste de Legado", () => {
  const attribute = { key: "int", label: "Intelecto", short: "INT" };
  const skill = "Investigação";
  const html = renderToStaticMarkup(createElement(OrdemRollModal, {
    edition: "legado", attribute, attrs: [attribute], skill, skills: [{ name: skill, attr: "int" }],
    value: key => key === skill ? 19 : 3, close() {},
    legadoCheck: {
      skills: { base: () => 15, fixedBonus: () => 4, update() {}, setFixedBonus() {} },
      san: 15, sanMax: 30,
    },
  }));
  expect(html).toContain("Expert +15 · Fixo +4");
  expect(html).toContain("3d20 +19");
  expect(html).toContain("Só agora");
});

it("leva o retrato e as trocas do Legado à ficha sem depender da bancada", () => {
  const attribute = { key: "int", label: "Intelecto", short: "INT" };
  const render = (edition: "legado" | "arquivo" | "vigilia") => renderToStaticMarkup(createElement(OrdemRollModal, {
    edition, attribute, attrs: [attribute], skill: "Investigação", skills: [{ name: "Investigação", attr: "int" }],
    value: key => key === "int" ? 3 : 5, close() {},
  }));
  const html = render("legado");
  expect(html).toContain('data-face="investigacao"');
  expect(html).toContain("03h17");
  expect(html.match(/Sacrificar dado/g)).toHaveLength(2);
  expect(html).toContain("3d20 +5");
  for (const other of ["arquivo", "vigilia"] as const) expect(render(other)).not.toContain("rlp-check-hand");
});

it("mantém o lugar da carta trocada e o dado escolhido na revelação", () => {
  const rolls = [8, 20];
  const result = resolve(pool("legado", 3, 5, 1), rolls, 30);
  const html = renderToStaticMarkup(createElement(LegadoHand, {count: 3, traded: [2], change() {}, result, rolls}));
  expect(result.outcome).toBe("Falha");
  expect(html).toMatch(/Face 8.*Descartado.*\+3.*Trocado.*Face 20.*Usado/);
  expect(html).not.toContain("<button");
});

it("gira os sólidos do Legado e pousa sem herdar o selo de Medo", async () => {
  const { OrdemThrowFrame } = await import("./OrdemThrow");
  const draw = (seconds: number) => renderToStaticMarkup(createElement(OrdemThrowFrame, {
    element: "Legado", faces: [20, 12], rolls: [17, 8], seconds,
  }));
  expect(draw(.25)).not.toBe(draw(.7));
  const landing = draw(1.45);
  expect(landing).toContain("rlp-astrolabe");
  expect(landing).not.toMatch(/data-landing|NaN|Infinity/);
  expect(landing).toContain('data-face="17" opacity="1"');
});

it("separa bônus fixo, treino, troca e ajuste no resultado do Legado", () => {
  const html = renderToStaticMarkup(createElement(LegadoVerdict, {
    label: "Sucesso crítico", total: 33, kept: 13, dt: 20,
    sources: [["Treino",15], ["Fixo",4], ["Troca",3], ["Ajuste",-2]],
  }));
  for (const part of ["rlp-astrolabe", "Sucesso crítico", "13 acima", "+15 Treino", "+4 Fixo", "+3 Troca", "−2 Ajuste"]) expect(html).toContain(part);
});

it("expõe as parcelas do dano em vez de repetir o total", () => {
  const html = renderToStaticMarkup(createElement(LegadoVerdict, {
    label: "Dano", total: 12, kept: [6, 6], sources: [],
  }));
  expect(html).toContain("6 + 6 = 12");
});
