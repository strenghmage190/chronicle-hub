import { expect, it } from "vitest";
import { sheetElement, studyElement } from "./OrdemAffinity";

it("mantém Medo antes de transcender, mesmo com conexão ou manifestação de outro elemento", () => {
  const sample = { nex: 50, manifestation: "Energia", connection: "Energia", affinity: "" };
  expect(studyElement(sample)).toBe("Medo");
  expect(studyElement({ nex: 35, affinity: "Energia" })).toBe("Medo");
  expect(studyElement({ nex: 50, affinity: "Desconhecido" })).toBe("Medo");
});

it.each(["Sangue", "Morte", "Conhecimento", "Energia"])("aplica a identidade de %s após a afinidade", affinity => {
  expect(studyElement({ nex: 50, affinity })).toBe(affinity);
});

it("troca apenas a aparência local sem conceder afinidade ou alterar NEX", () => {
  const agent = Object.freeze({nex:5, affinity:""});
  for (const name of ["Sangue","Morte","Conhecimento","Energia","Medo"]) {
    expect(sheetElement(agent,name)).toBe(name);
    expect(studyElement(agent)).toBe("Medo");
  }
  expect(sheetElement({nex:50, affinity:"Morte"},"inválido")).toBe("Morte");
});
