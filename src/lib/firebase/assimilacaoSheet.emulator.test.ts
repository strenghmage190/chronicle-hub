import { safeUuid } from "@/lib/utils";
import { deleteApp, initializeApp } from "firebase/app";
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, terminate, updateDoc, type Firestore } from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { adjustAssimilacaoPressureInSession, createCharacter, manifestAssimilation, recordAssimilationTestResult, setAssimilacaoFavoriteRoll, spendAssimilacaoRollPoints, updateAssimilacaoFields, updateCharacter } from "./characters";
import { saveHomebrewItem, subscribeHomebrewItems, type StoredHomebrewItem } from "./homebrew";
import { createEmptyHomebrewItem } from "../compendium/schema";
import { normalizeAssimilacaoData, type AssimilacaoFavoriteRoll } from "../systems/assimilacao";
import { diffAssimilacaoFields } from "../systems/assimilacaoPatch";

let db: Firestore;
vi.mock("./config", () => ({ requireFirebaseDb: () => db }));

const host = process.env.FIRESTORE_EMULATOR_HOST;
it.skipIf(!host)("preserva os dados da ficha durante rolagem, manifestação e ajustes de Pressão", async () => {
  const projectId = "demo-vampiras-qa";
  const campaignId = safeUuid();
  const campaign = await fetch(`http://${host}/v1/projects/${projectId}/databases/(default)/documents/campaigns/${campaignId}`, {
    method: "PATCH",
    headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { storytellerId: { stringValue: "gm" },
      memberIds: { arrayValue: { values: [{ stringValue: "gm" }, { stringValue: "player" }] } } } }),
  });
  expect(campaign.ok).toBe(true);
  const apps = ["gm", "player"].map(uid => initializeApp({ projectId }, uid + campaignId));
  const [gm, player] = apps.map((app, index) => {
    const client = getFirestore(app);
    const [address, port] = host!.split(":");
    connectFirestoreEmulator(client, address, Number(port), { mockUserToken: { sub: index ? "player" : "gm" } });
    return client;
  });
  try {
    db = gm;
    const trait = { ...createEmptyHomebrewItem("assimilacao"), categoria: "Característica", nome: "Tato" };
    await saveHomebrewItem(campaignId, "gm", trait);
    const secret = { ...trait, id: "privado", nome: "Segredo", isVisibleToPlayers: false };
    await saveHomebrewItem(campaignId, "gm", secret);

    db = player;
    const items = await new Promise<StoredHomebrewItem[]>((resolve, reject) => {
      const stop = subscribeHomebrewItems(campaignId, result => { stop(); resolve(result); }, reject);
    });
    expect(items.map(item => item.nome)).toEqual(["Tato"]);
    await expect(getDocFromServer(doc(player, "campaigns", campaignId, "privateHomebrewItems", secret.id)))
      .rejects.toMatchObject({ code: "permission-denied" });

    const id = await createCharacter({ campaignId, userId: "player", name: "Infectado",
      playerName: "Jogador", system: "assimilacao" });
    const ref = doc(player, "campaigns", campaignId, "characters", id);
    const initial = normalizeAssimilacaoData((await getDocFromServer(ref)).data()?.systemData);
    const patch = diffAssimilacaoFields(initial, { ...initial, notes: "Repouso",
      traits: [{ id: items[0].id, name: items[0].nome, description: "", requirement: "", cost: 1 }] });
    await spendAssimilacaoRollPoints(campaignId, id, 1, 0);
    await updateAssimilacaoFields(campaignId, id, patch);
    expect((await getDocFromServer(ref)).data()?.systemData).toMatchObject({
      notes: "Repouso", determinationPoints: initial.determinationPoints - 1, traits: [{ name: "Tato" }],
    });

    await recordAssimilationTestResult(campaignId, id, {sucesso:3, adaptacao:0, pressao:0});
    await Promise.all([1,2].map(() => manifestAssimilation(campaignId, id, {type:"draw"})));
    const read = async () => normalizeAssimilacaoData((await getDocFromServer(ref)).data()?.systemData);
    const hand = await read();
    expect(hand.mutationHand).toHaveLength(3);
    expect(hand.mutationBudget.A).toBe(3);
    expect(hand.mutations).toHaveLength(0);
    await Promise.all([1,2].map(() => manifestAssimilation(campaignId, id, {
      type:"acquire", code:hand.mutationHand[0], level:3
    })));
    const saved = await read();
    expect(saved.mutations.map(m => m.acquiredLevels)).toEqual([[3]]);
    expect(saved.mutationBudget.A).toBe(0);
    expect(saved.mutationHand).toHaveLength(0);

    const mutationId = saved.mutations[0].id;
    const appearanceNote = "Pupila fendida sob a luz";
    await updateDoc(ref, { "systemData.testFixture": "preservado" });
    await Promise.all([
      adjustAssimilacaoPressureInSession(campaignId, id, mutationId, 1),
      adjustAssimilacaoPressureInSession(campaignId, id, mutationId, 1),
      updateCharacter(campaignId, id, {
        systemDataPatch: { anatomyBody: "b" },
        mutationEdits: {
          before: saved.mutations,
          after: [{ ...saved.mutations[0], appearanceNote }],
        },
      }),
    ]);
    expect(await read()).toMatchObject({ anatomyBody: "b", mutations: [{ appearanceNote, pressures: 2 }] });
    await adjustAssimilacaoPressureInSession(campaignId, id, mutationId, 8);
    expect(await read()).toMatchObject({ lostToAssimilation: true, mutations: [{ pressures: 10 }] });
    await adjustAssimilacaoPressureInSession(campaignId, id, mutationId, -1);
    expect((await getDocFromServer(ref)).data()?.systemData).toMatchObject({
      notes: "Repouso",
      anatomyBody: "b",
      testFixture: "preservado",
      lostToAssimilation: true,
      mutations: [{ id: mutationId, appearanceNote, pressures: 9 }],
    });

    const rolls: AssimilacaoFavoriteRoll[] = [
      { instinct: "potencia", aptitude: "armas" },
      { instinct: "percepcao", aptitude: "sobrevivencia" },
      { instinct: "reacao", aptitude: "atletismo" },
      { instinct: "resolucao", aptitude: "medicina" },
      { instinct: "sagacidade", aptitude: "biologia" },
      { instinct: "influencia", aptitude: "expressao" },
    ];
    await setAssimilacaoFavoriteRoll(campaignId, id, rolls[0], true);
    await Promise.all([
      setAssimilacaoFavoriteRoll(campaignId, id, rolls[0], true),
      ...rolls.slice(1).map((roll) => setAssimilacaoFavoriteRoll(campaignId, id, roll, true)),
    ]);
    const favorites = (await read()).favoriteRolls;
    expect(favorites).toHaveLength(5);
    expect(new Set(favorites.map((roll) => roll.instinct)).size).toBe(5);
    await setAssimilacaoFavoriteRoll(campaignId, id, rolls[0], false);
    expect(await read()).toMatchObject({
      favoriteRolls: favorites.slice(1),
      notes: "Repouso",
      anatomyBody: "b",
      mutations: [{ appearanceNote, pressures: 9 }],
    });
  } finally {
    await Promise.all([terminate(player), terminate(gm)]);
    await Promise.all(apps.map(deleteApp));
  }
});
