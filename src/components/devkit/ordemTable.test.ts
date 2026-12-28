import { expect, it } from "vitest";
import { pool } from "./ordemRoll";
import { recordTest, tableHistory } from "./ordemTable";

const roll = { actor: "Lia Costa", attribute: "Intelecto", skill: "Ocultismo", dice: pool("legado", 3, 5, 1), rolls: [4, 16], dt: 14 };
const secret = recordTest({ ...roll, secret: true });
const visible = recordTest({ ...roll, actor: "César", secret: false });

it("guarda fórmula, dados e veredito da rolagem original", () => {
  expect(secret).toMatchObject({ total: 24, outcome: "Sucesso crítico", keptIndex: 1, dice: { formula: "2d20 +8" } });
});

it("não retorna testes secretos nem pela busca na lista pública", () => {
  const history = [secret, visible];
  expect(tableHistory(history, "public", "Lia")).toEqual([]);
  expect(tableHistory(history, "public", "ocultismo")).toEqual([visible]);
  expect(tableHistory(history, "all", "cesar")).toEqual([visible]);
  expect(tableHistory(history, "secret", "")).toEqual([secret]);
});

it("mantém os dois dados da Vigília mesmo em falha crítica", () => {
  expect(recordTest({ ...roll, secret: false, dice: pool("vigilia", 8, 6), rolls: [1, 1], dt: 2 }))
    .toMatchObject({ total: 2, outcome: "Falha crítica", keptIndex: null });
});
