import { expect, it } from "vitest";
import { havenOptions } from "./domainPurchases";
import { havenFamilies, havenFamily } from "./havenFamilies";

it("mantém cada instalação em uma única família e separa os defeitos", () => {
  for (const option of havenOptions) {
    const group = havenFamily(option);
    expect(havenFamilies.filter(label => label === group)).toHaveLength(1);
    expect(group === "Defeitos").toBe(Boolean(option.flaw));
  }
});
it("exibe melhorias desconhecidas e preserva a classificação de defeito", () => {
  const extra = { name: "Elevador", minHaven: 1, max: 2 };
  expect(havenFamily(extra)).toBe("Outras melhorias");
  expect(havenFamily({...extra, flaw:true})).toBe("Defeitos");
});
