import { expect, it } from "vitest";
import { survivorTalents, scarCost } from "./ordemSurvivor";

it("só habilita Entendido para Esperto e filtra perícias inválidas ao reabrir", () => {
  const data = { classe: "Sobrevivente", trilha: "Esperto", survivorStage: 4,
    skills: { Luta: 5, Crime: 5, Medicina: 10, Vontade: 0 },
    ordemDossiers: { arquivo: { survivorTalents: { understood: ["Luta", "Crime", "Crime", "Vontade", "Medicina"] } } },
  };
  expect(survivorTalents(data, "arquivo").understood).toEqual(["Crime", "Medicina"]);
  expect(survivorTalents({ ...data, survivorStage: 3 }, "arquivo").understood).toEqual([]);
  expect(survivorTalents(data, "legado").understood).toEqual([]);
  expect(survivorTalents({ ...data, survivorStage: 5 }, "vigilia").scarred).toBe(false);
});

it("calcula os dois sacrifícios permanentes e bloqueia o segundo uso na sessão", () => {
  const ready = { pvMax: 10, pv: 9, effortMax: 4, effort: 4, used: false, danger: "Sangue" };
  expect(scarCost("physical", ready)).toEqual({ effortMax: 3, effort: 3 });
  expect(scarCost("mental", ready)).toEqual({ pvMax: 9, pv: 9 });
  expect(scarCost("effort", { ...ready, pv: 4 })).toEqual({ pvMax: 9, pv: 4 });
  expect(scarCost("mental", { ...ready, used: true })).toBeUndefined();
  expect(scarCost("physical", { ...ready, effortMax: 1 })).toBeUndefined();
  expect(scarCost("effort", { ...ready, danger: "" })).toBeUndefined();
});
