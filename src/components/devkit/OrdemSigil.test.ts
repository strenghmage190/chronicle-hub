import { expect, it } from "vitest";
import { sigilFor } from "./OrdemSigil";

it("mantém a família das artes e reconhece poderes e itens específicos", () => {
  expect(sigilFor("Ritual", "Cicatrização")).toBe("ritual");
  expect(sigilFor("Habilidade de trilha", "NEX 20% - Dar uma Pista")).toBe("pista");
  expect(sigilFor("Poder", "Surto Temporal")).toBe("temporal");
  expect(sigilFor("Poder de origem", "Estudo")).toBe("origem");
  expect(sigilFor("Poder de classe", "Estudo")).toBe("classe");
  expect(sigilFor("Item amaldiçoado", "Sangue")).toBe("reliquia");
  expect(sigilFor("Habilidade de trilha", "Estudo")).toBe("trilha");
});
