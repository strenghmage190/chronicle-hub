import { expect, it, vi } from "vitest";
import { subscribeBeyondersResources } from "./beyondersResources";

const firestore = vi.hoisted(() => ({ doc: vi.fn(), onSnapshot: vi.fn() }));
vi.mock("firebase/firestore", () => firestore);
vi.mock("./config", () => ({ requireFirebaseDb: () => "db" }));

it("acompanha alterações na ficha vinculada, inclusive Vitalidade e Sequência zero", () => {
  const stop = vi.fn();
  firestore.onSnapshot.mockReturnValue(stop);
  const update = vi.fn();
  const unsubscribe = subscribeBeyondersResources("mesa", "agente", update);
  expect(firestore.doc).toHaveBeenCalledWith("db", "campaigns", "mesa", "characters", "agente", "beyonders", "sheet");
  const [, notify, fail] = firestore.onSnapshot.mock.calls[0];
  for (const vitality of [5, 0]) {
    notify({ data: () => ({ agent: { character: {
      pathway: "CAMINHO DO DEVORADOR", sequence: 9, boonSequence: 0, customMaxVitality: 8, vitality,
    } } }) });
    expect(update.mock.lastCall?.[0]).toMatchObject({
      primaryPathway: "CAMINHO DO DEVORADOR", sequence: 0, vitality: { current: vitality, max: 8 },
    });
  }
  fail(new Error("permission-denied"));
  expect(update).toHaveBeenLastCalledWith(null);
  expect(unsubscribe).toBe(stop);
});
