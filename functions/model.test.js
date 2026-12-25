import { test } from "node:test";
import assert from "node:assert/strict";
import { Timestamp } from "firebase-admin/firestore";
import {
  allowed,
  apply,
  differences,
  expires,
  active,
  recreate,
  write,
} from "./model.js";

test("30 e 90 dias, borda exclusiva", () => {
  for (const days of [30, 90]) {
    const entry = { expiresAt: expires(Timestamp.fromMillis(0), days === 90) };
    for (const n of [-1, 0, 1])
      assert.equal(active(entry, days * 86400000 + n), n < 0);
  }
});
test("habilidade isolada, zeros e falso sem troca de dono, XP ou inventário", () => {
  const a = {
    userId: "p",
    xpTotal: 5,
    skills: { a: 1, b: true },
    inventory: [1],
    systemData: { xp: 4 },
  };
  const b = {
    userId: "q",
    xpTotal: 9,
    skills: { a: 0, b: false },
    inventory: [],
    systemData: { xp: 7 },
  };
  const changes = differences(a, b, "characters");
  assert.equal(changes.length, 3);
  assert.deepEqual(apply(a, changes, [0, 1]), {
    ...a,
    skills: { a: 0, b: false },
  });
  assert.equal(a.skills.a, 1);
  assert.throws(() => apply(a, changes, [-1]));
});
test("notas e subficha privadas, checkpoint e revogação", () => {
  const player = { uid: "p", system: "vtm_v5" };
  const co = { uid: "c", gm: true, system: "vtm_v5" };
  const owner = { userId: "p" };
  const note = { kind: "v5Notes", owner: "p" };
  assert.ok(!allowed(co, note, null, owner));
  assert.ok(allowed(player, note, null, owner));
  assert.ok(!allowed(co, { kind: "beyonders", owner: "p" }, null, owner));
  assert.ok(!allowed(co, { kind: "npcs", point: "x" }));
  assert.ok(
    !allowed(player, { kind: "characters", owner: "p" }, { userId: "q" }),
  );
});
test("memorial e controles de cena protegidos, NPC volta oculto", () => {
  assert.throws(() =>
    recreate("characters", { assimilationMemorialAt: true }, { gm: true }),
  );
  assert.equal(
    recreate("npcs", { visibilityState: "revealed" }, { gm: true })
      .visibilityState,
    "hidden",
  );
  assert.deepEqual(
    differences(
      { status: 1, revision: 1 },
      { status: 0, revision: 2 },
      "scenePlans",
    ),
    [],
  );
});
test("precondição conserva precisão da revisão, criação rejeita ID reocupado", () => {
  const t = new Timestamp(0, 123456000);
  assert.equal(
    write("x", { exists: true, updateTime: t }, { n: 0 }).currentDocument
      .updateTime,
    "1970-01-01T00:00:00.123456000Z",
  );
  assert.deepEqual(
    write("x", { exists: false }, { flag: false }).currentDocument,
    { exists: false },
  );
});
