import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { DiceFace } from "../DiceFace";
import { V20DicePanel } from "./V20DicePanel";

const props = {
  label: "Destreza + Furtividade", pool: 4, difficulty: 9, effectiveDifficulty: 10,
  specialty: false, willpower: false, canSpend: true, rolling: false, untrainedSkill: true,
  needsAttribute: false, untrainedKnowledge: false,
  onLabel: vi.fn(), onPool: vi.fn(), onDifficulty: vi.fn(), onSpecialty: vi.fn(),
  onWillpower: vi.fn(), onRoll: vi.fn(),
};

it("oferece todas as dificuldades e mostra o ajuste da perícia na ação", () => {
  const html = renderToStaticMarkup(createElement(V20DicePanel, props));
  expect(html.match(/aria-pressed="(?:true|false)">\d+<\/button>/g)).toHaveLength(9);
  expect(html).toContain('aria-pressed="true">9</button>');
  expect(html).toContain("Rolar 4d10 (Dif 10)");
});

it("bloqueia a rolagem sem conhecimento e inibe o gasto quando indisponível", () => {
  const html = renderToStaticMarkup(createElement(V20DicePanel, { ...props, untrainedSkill: false, untrainedKnowledge: true, canSpend: false }));
  expect(html).toContain("Conhecimento exige");
  expect(html).toMatch(/<input[^>]+type="checkbox"[^>]+disabled/);
  expect(html).toMatch(/<button[^>]+disabled[^>]*>Rolar/);
});

it("marca a face pela dificuldade da rolagem V20", () => {
  const face = (difficulty: number) => renderToStaticMarkup(createElement(DiceFace, { kind: "v20", value: 6, difficulty }));
  expect(face(6)).toContain("6 · sucesso");
  expect(face(7)).toContain("6 · sem sucesso");
});

it("preserva a dificuldade padrão do V20 antigo e não muda outros sistemas", () => {
  const face = (kind: "v20" | "ordem" | "generic", difficulty?: number) =>
    renderToStaticMarkup(createElement(DiceFace, { kind, value: 6, difficulty }));
  expect(face("v20")).toEqual(face("v20", 6));
  expect(face("ordem")).toEqual(face("ordem", 10));
  expect(face("generic")).toEqual(face("generic", 10));
});
