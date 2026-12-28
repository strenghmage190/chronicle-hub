import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { buildStaticCompendiumItem, mapRawEntry } from "@/lib/compendium/officialShared";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { CompendiumMechanics, renderCompendiumRuleText } from "./CompendiumMechanics";

describe("mecânicas do Compêndio", () => {
  it("reúne os dados do ritual e usa a DT da ficha", () => {
    const item = buildStaticCompendiumItem({
      id: "corpo-adaptado", nome: "Corpo Adaptado", sistema: "ordem_paranormal", categoria: "Ritual",
      acao: "padrao", alcance: "Toque", alvoOuArea: "1 pessoa", duracao: "Cena",
      descricao: "Resistência: Fortitude anula",
    });
    const html = renderToStaticMarkup(createElement(CompendiumMechanics, { item, ritualDt: 17 }));

    for (const field of ["Execução", "Padrão", "Alcance", "Toque", "Alvo / Área", "1 pessoa",
      "Duração", "Cena", "Resistência", "Fortitude anula", "DT do Ritual", "17"]) {
      expect(html).toContain(`>${field}<`);
    }
  });

  it("mostra o pré-requisito de entradas antigas do catálogo", () => {
    const item = mapRawEntry({
      id: "antigo", nome: "Poder", sistema: "Ordem", categoria: "Poder",
      descricao: "Gasta 3 PE para frenesi: seus ataques ignoram 10 de RD.", prerequisitos: "Trilha: Berserker", livro_fonte: "Teste", pagina: "",
    }, "ordem_paranormal");
    const html = renderToStaticMarkup(createElement(CompendiumMechanics, { item }));
    expect(html).toContain(">Pré-requisitos<");
    expect(html).toContain(">Trilha: Berserker<");
    expect(html).toContain(">3 PE<");
    expect(html).not.toContain(">Alcance<");
  });

  it("mantém custos zero, cura e modificadores de RD em linhas separadas", () => {
    const base = buildStaticCompendiumItem({ id: "poder", nome: "Poder", sistema: "generic", categoria: "Poder" });
    const item = {
      ...base,
      custos: [{ id: "c", quantidade: 0, recurso: "Mana", porUsoOuTurno: "uso" }],
      instanciasDanoCura: [{
        id: "cura", tipoInstancia: "cura", formula: "2d8", tipoDano: "PV",
        ignoraResistencia: false, multiplicaCritico: false, escalonamento: "",
      }],
      modificadores: [{ id: "rd", alvoTipo: "resistencia_dano", alvo: "Físico", valorOuCondicao: "+5", ativoQuando: "equipado" }],
      rolagem: { ...base.rolagem,
        resistencia: { habilitado: false, atributoOuPericia: "Fortitude", dtModo: "fixa",
          dtValorOuFormula: "15", efeitoSucesso: "", efeitoFalha: "" } },
    } satisfies typeof base;
    const html = renderToStaticMarkup(createElement(CompendiumMechanics, { item }));
    expect(html).toContain("0 Mana por uso");
    expect(html).toContain(">Cura<");
    expect(html).toContain("2d8 · PV");
    expect(html).toContain(">RD<");
    expect(html).toContain("+5 · Físico · Equipado");
    expect(html).not.toContain("Fortitude");
  });

  it("destaca valores mecânicos no texto sem reescrever a descrição", () => {
    const content = "Gasta **3 PE** para frenesi: ignora 10 de RD e recupera 2d8 PV. Recebe +2 em ataques. Na página 50.";
    const html = renderToStaticMarkup(createElement(MarkdownContent, {
      content, renderText: renderCompendiumRuleText,
    }));
    for (const value of ["3 PE", "10 de RD", "2d8 PV", "[+]2"]) {
      expect(html).toMatch(new RegExp(`font-mono-num[^>]*>${value}</strong>`));
    }
    expect(html).toContain("Na página 50.");
  });
});
