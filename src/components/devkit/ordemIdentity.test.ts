import { expect, it } from "vitest";
import { milestones, sampleIdentity, trailOptions } from "./ordemIdentity";

it("separa as trilhas de classe das trilhas renascidas e dos perfis", () => {
  expect(trailOptions("arquivo", "Combatente")).not.toContain("Graduado");
  expect(trailOptions("legado", "")).toEqual(expect.arrayContaining(["Graduado", "Exorcista"]));
  expect(trailOptions("vigilia", "")).toEqual([]);
  expect(sampleIdentity("legado").role).toBe("");
});

it("distingue os marcos de trilha das três versões", () => {
  expect(milestones("arquivo", "Especialista")).toEqual([10, 40, 65, 99]);
  expect(milestones("arquivo", "Sobrevivente")).toEqual([]);
  expect(milestones("legado", "")).toEqual([10,20,30,40,50,60,70,80,90,99]);
  expect(milestones("vigilia", "Analista")).toEqual([]);
});
