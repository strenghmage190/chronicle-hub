import { expect, it } from "vitest";
import { fieldManual, searchManual } from "./ordemManual";

const base = fieldManual("arquivo");
const beta = fieldManual("vigilia");
const legacy = fieldManual("legado");

it("consulta a tabela do Básico 1.3, PDFs 33, 85 e 321", () => {
  const resources = base.find(p => p.id === "resources")!;
  expect(resources.rows).toContainEqual(["95%", "19 PE"]);
  expect(resources.rows).toContainEqual(["99%", "20 PE"]);
  expect(searchManual(base, "NEX 99%")).toEqual([resources]);
  expect(base[0].rows).toContainEqual(["Fácil", "DT 5"]);
  expect(searchManual(base, "sangrando")[0].rows.find(([k]) => k === "Sangrando")?.[1]).toContain("Vigor DT 20");
});

it("separa as DTs opcionais do Legado e os testes da Vigília", () => {
  expect(legacy[0].rows).toContainEqual(["Fácil", "DT 10"]);
  expect(legacy[0].rows).toContainEqual(["Quase impossível", "DT 60"]);
  expect(searchManual(beta, "trauma").length).toBeGreaterThan(0);
  expect(searchManual(beta, "PE por turno")).toEqual([]);
  expect(searchManual(legacy, "PE por turno")).toEqual([]);
});

it("busca títulos e conteúdo sem depender de acentos", () => {
  expect(searchManual(base, "  vulneravel ")[0].id).toBe("conditions");
  expect(searchManual(beta, "LESOES")[0].id).toBe("injuries");
  expect(searchManual(base, "xyz")).toEqual([]);
  expect(searchManual(base, "")).toEqual(base);
});

it("confronta o apêndice inteiro e separa a tabela 2.2 e ferimentos opcionais do suplemento", () => {
  const names = "Abalado|Agarrado|Alquebrado|Apavorado|Asfixiado|Atordoado|Caído|Cego|Confuso|Debilitado|Desprevenido|Doente|Em chamas|Enjoado|Enlouquecendo|Enredado|Envenenado|Esmorecido|Exausto|Fascinado|Fatigado|Fraco|Frustrado|Imóvel|Inconsciente|Indefeso|Lento|Machucado|Morrendo|Ofuscado|Paralisado|Pasmo|Perturbado|Petrificado|Sangrando|Surdo|Surpreendido|Vulnerável";
  expect(base.find(p=>p.id==="conditions")!.rows.map(r=>r[0])).toEqual(names.split("|"));
  expect(base.find(p=>p.id==="fear")!.rows).toHaveLength(19);
  expect(base.find(p=>p.id==="wounds")!.rows).toHaveLength(6);
  expect(legacy.some(p=>p.id==="fear")).toBe(false);
});
