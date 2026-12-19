import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { initialEtmos } from "./etmos";
import { codeOf, vocabulary } from "./etmosLexicon";
import {
  ETMOS_PDF_TEMPLATE_URL,
  etmosPdfFileName,
  fillEtmosPdf,
  GRIMOIRE_CHECKBOXES,
  sanitizePdfText,
} from "./etmosPdf";

const templateBytes = readFileSync(resolve(process.cwd(), "public/assets/etmos/ficha-etmos.pdf"));

describe("etmosPdf", () => {
  it("cobre 100% das 70 partículas do vocabulário no mapa de checkboxes", () => {
    const allParticles = [...vocabulary.actions, ...vocabulary.objects, ...vocabulary.traits];
    expect(allParticles).toHaveLength(70);
    for (const term of allParticles) {
      const code = codeOf(term);
      expect(GRIMOIRE_CHECKBOXES[code], `Faltando coordenada para ${term} (${code})`).toBeDefined();
    }
  });

  it("sanitiza caracteres não-WinAnsi e preserva pontuação pt-BR", () => {
    expect(sanitizePdfText("Ação − 100%\r\nLinha 2 🔥")).toBe("Ação - 100%\nLinha 2 ");
    expect(sanitizePdfText("“Grimório” — 1º Ano • Nível 3")).toBe("“Grimório” — 1º Ano • Nível 3");
  });

  it("permite editar, desmarcar e reabrir as duas páginas sem perder os dados", async () => {
    const data = { ...initialEtmos(), age: "16", Físico: 13, actions: ["Ev Invocar"], valuePosition: "0" };
    const doc = await PDFDocument.load(await fillEtmosPdf(templateBytes, { name: "Ariel", data }));
    const form = doc.getForm();
    expect(form.getTextField("characterName").getText()).toBe("Ariel");
    expect(form.getTextField("effort").getText()).toBe("0");
    expect(form.getTextField("growthPhysical_3").getText()).toBe("3");
    expect(form.getRadioGroup("valuePosition").getSelected()).toBe("0");
    expect(form.getCheckBox("corpo_1").isChecked()).toBe(true);
    expect(form.getCheckBox("grimorio_EV").isChecked()).toBe(true);
    for (const code of Object.keys(GRIMOIRE_CHECKBOXES))
      expect(form.getCheckBox("grimorio_" + code)).toBeDefined();
    form.getTextField("age").setText("17");
    form.getTextField("future").setText("Aprender magia\nViajar");
    form.getCheckBox("grimorio_EV").uncheck();
    form.getRadioGroup("valuePosition").select("4");
    const saved = (await PDFDocument.load(await doc.save())).getForm();
    expect(saved.getTextField("age").getText()).toBe("17");
    expect(saved.getTextField("future").getText()).toBe("Aprender magia\nViajar");
    expect(saved.getCheckBox("grimorio_EV").isChecked()).toBe(false);
    expect(saved.getRadioGroup("valuePosition").getSelected()).toBe("4");
  });

  it("gera nome de arquivo seguro a partir do nome do personagem", () => {
    expect(etmosPdfFileName("João da Silva & Cia")).toBe("ficha-etmos-joao-da-silva-cia.pdf");
    expect(etmosPdfFileName("   ")).toBe("ficha-etmos.pdf");
  });

  it("preenche uma ficha completa mantendo 2 páginas A4 válidas", async () => {
    const d = {
      ...initialEtmos(),
      Corpo: 3,
      Alma: 4,
      Mente: 5,
      level: 3,
      effort: 2,
      wounds: 1,
      stress: 14, // 4 + Alma(4) = 8 => excesso 6 (Exausto)
      Físico: 13, // 2 caixas cheias + 3/5 parcial
      Emocional: 25, // 5 caixas cheias
      Mental: 7, // 1 caixa cheia + 2/5 parcial
      world: "Fantástico",
      origins: ["Aluno modelo", "Afinidade natural", "Piloto"],
      extras: ["História", "Fogo", ""],
      practice: ["Diplomacia", "Diplomacia", "Artesão", "Perspicácia"],
      theory: ["Medicina", "Computação", "Expert em oratória"],
      oral: ["Ev Invocar"],
      specialty: "Alquimista",
      rudiments: ["Expressão", "Instinto"],
      totem: "Um pião de ipê do meu avô",
      equipment: "Caderno de campo, giz ritualístico, lanterna e cantil de cobre.",
      items: [
        {
          id: "item-1",
          name: "Frasco de Cura Menor",
          effect: "Recupera ferimentos",
          phrase: "AnIvi",
          consumable: true,
          target: 10,
          base: 8,
          sessions: 5,
          charges: 7,
          active: true,
        },
      ],
      familiar: "Corvo de Bronze",
      bond: 3,
      studying: "As Origens da Língua",
      notes: "Observou uma fenda luminosa atrás da biblioteca escolar durante o intervalo.",
      spells: [
        { words: "EvEliIg", intent: "Invocar chama controlada na palma da mão", grade: 1 },
        { words: "AmIviPhys", intent: "Escudo breve contra impactos", grade: 2 },
      ],
      actions: ["Ev Invocar", "Am Proteger", "Al Alterar"],
      objects: ["Eli Elemento", "Ivi Pessoa", "Ora Flora"],
      traits: ["Ig Fogo", "Phys Corpo", "Tox Veneno", "Ocul Visão"],
    };

    const out = await fillEtmosPdf(templateBytes, {
      name: "Helena Vasconcelos",
      playerName: "Mariana Costa",
      concept: "Aprendiz de arquivista e oradora do 3º ano",
      data: d,
      proezas: false,
    });

    expect(out.slice(0, 5)).toEqual(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])); // %PDF-
    const loaded = await PDFDocument.load(out);
    expect(loaded.getPageCount()).toBe(2);
    const size1 = loaded.getPage(0).getSize();
    expect(Math.round(size1.width)).toBe(595);
    expect(Math.round(size1.height)).toBe(842);
    expect(ETMOS_PDF_TEMPLATE_URL).toBe("/assets/etmos/ficha-etmos.pdf");
  });

  it("preserva compatibilidade com ficha antiga/vazia, level 6, proezas e textos longos", async () => {
    const d = {
      ...initialEtmos(),
      Corpo: 0,
      Alma: 0,
      Mente: 0,
      level: 6,
      stress: 120,
      wounds: 0,
      effort: 0,
      notes: "Texto muito longo ".repeat(80) + "🔥",
      equipment: "Item de inventário ".repeat(40),
    };

    const out = await fillEtmosPdf(templateBytes, {
      name: "Orador Sem Dados 🔥",
      data: d,
      proezas: true,
    });

    const loaded = await PDFDocument.load(out);
    expect(loaded.getPageCount()).toBe(2);
  });
});
