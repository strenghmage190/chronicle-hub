import type { User } from "firebase/auth";
import { initializeApp } from "firebase/app";
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getDocsFromServer,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { expect, it, vi } from "vitest";
import { createCampaign, joinCampaignByCode, updateCampaignSettings } from "./campaigns";
import {
  buildMapConfigData,
  buildMapHexCreateData,
  buildMapRouteCreateData,
  createMapLabel,
  createMapPin,
  createMapRoute,
  createMapSketch,
  deleteMapSketch,
  deleteMapHex,
  savePlayerMapAttachment,
  updateMapRoute,
  upsertMapHex,
} from "./map";
import { createGroupSheet, setGroupSheetAllowPlayerEdit } from "./groupSheet";
import { saveRefugeTerrain } from "./refugeMap";

let db: ReturnType<typeof getFirestore>;
vi.mock("./config", () => ({ requireFirebaseDb: () => db, getFirebaseDb: () => db }));
const host = process.env.FIRESTORE_EMULATOR_HOST;

function client(uid: string) {
  const app = initializeApp({ projectId: "demo-vampiras" }, uid);
  const connection = getFirestore(app);
  const url = new URL("http://" + host);
  connectFirestoreEmulator(connection, url.hostname, Number(url.port), {
    mockUserToken: { sub: uid },
  });
  return {
    connection,
    user: { uid, displayName: uid, email: uid + "@example.org" } as User,
  };
}

const SAMPLE_POINTS = [
  { lat: -23.55, lng: -46.63 },
  { lat: -23.56, lng: -46.64 },
];

it.skipIf(!host)(
  "permite certainty em mapRoutes e bloqueia valores inválidos nas regras",
  async () => {
    const owner = client("map-route-owner");
    const member = client("map-route-member");

    db = owner.connection;
    const { id: campaignId, inviteCode } = await createCampaign(owner.user, {
      name: "Mapa Rotas",
      system: "assimilacao",
      theme: "obsidian",
    });

    db = member.connection;
    await joinCampaignByCode(member.user, inviteCode);

    // Storyteller creates and updates a route with certainty
    db = owner.connection;
    const gmRouteId = await createMapRoute(campaignId, {
      name: "Trilha Segura",
      points: SAMPLE_POINTS,
      certainty: "confirmed",
      createdBy: owner.user.uid,
      createdByName: owner.user.displayName ?? "GM",
    });
    const gmSnap = await getDocFromServer(
      doc(db, "campaigns", campaignId, "mapRoutes", gmRouteId)
    );
    expect(gmSnap.get("certainty")).toBe("confirmed");

    await updateMapRoute(campaignId, gmRouteId, { certainty: "rumor" });
    const gmUpdated = await getDocFromServer(
      doc(db, "campaigns", campaignId, "mapRoutes", gmRouteId)
    );
    expect(gmUpdated.get("certainty")).toBe("rumor");

    // Campaign member creates and updates a player_map route with certainty: "rumor"
    db = member.connection;
    const playerRouteId = await createMapRoute(campaignId, {
      mapId: "player_map",
      layer: "player_notes",
      name: "Atalho Suspeito",
      points: SAMPLE_POINTS,
      certainty: "rumor",
      isVisible: true,
      createdBy: member.user.uid,
      createdByName: member.user.displayName ?? "Player",
    });
    await updateMapRoute(campaignId, playerRouteId, { certainty: "confirmed" });

    // Invalid certainty is rejected by Firestore rules
    const invalidPayload = {
      ...buildMapRouteCreateData(campaignId, {
        mapId: "player_map",
        name: "Rota Inválida",
        points: SAMPLE_POINTS,
        createdBy: member.user.uid,
      }),
      certainty: "bogus",
    };
    await expect(
      setDoc(doc(db, "campaigns", campaignId, "mapRoutes", "invalid-route"), invalidPayload)
    ).rejects.toMatchObject({ code: "permission-denied" });
  },
  30000
);

it.skipIf(!host)(
  "permite URL encontrada em playerMaps/player_map para o mestre e bloqueia URL crua em playerMaps/main",
  async () => {
    const owner = client("player-map-owner");
    const member = client("player-map-member");

    db = owner.connection;
    const { id: campaignId, inviteCode } = await createCampaign(owner.user, {
      name: "Mapa Anexos",
      system: "assimilacao",
      theme: "obsidian",
    });

    db = member.connection;
    await joinCampaignByCode(member.user, inviteCode);

    // Campaign member cannot write to playerMaps/player_map
    await expect(
      savePlayerMapAttachment(
        campaignId,
        "https://res.cloudinary.com/demo/image/upload/v1/fragment.webp"
      )
    ).rejects.toMatchObject({ code: "permission-denied" });

    // Storyteller can attach and clear a found-map HTTPS URL on playerMaps/player_map
    db = owner.connection;
    const foundUrl = "https://res.cloudinary.com/demo/image/upload/v1/fragment.webp";
    await savePlayerMapAttachment(campaignId, foundUrl);
    const attached = await getDocFromServer(
      doc(db, "campaigns", campaignId, "playerMaps", "player_map")
    );
    expect(attached.get("imageUrl")).toBe(foundUrl);

    await savePlayerMapAttachment(campaignId, null);
    const cleared = await getDocFromServer(
      doc(db, "campaigns", campaignId, "playerMaps", "player_map")
    );
    expect(cleared.get("imageUrl")).toBeNull();

    // Unmasked HTTPS URL on playerMaps/main is rejected to prevent Fog of War leaks
    const unmaskedMain = buildMapConfigData({
      mode: "image",
      imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/secret-gm-map.webp",
    });
    await expect(
      setDoc(doc(db, "campaigns", campaignId, "playerMaps", "main"), unmaskedMain)
    ).rejects.toMatchObject({ code: "permission-denied" });

    // Masked base64 webp and null imageUrl on playerMaps/main succeed
    const maskedDataUrl =
      "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=";
    await setDoc(doc(db, "campaigns", campaignId, "playerMaps", "main"), {
      ...buildMapConfigData({ mode: "image" }),
      imageUrl: maskedDataUrl,
    });
    const mainMasked = await getDocFromServer(
      doc(db, "campaigns", campaignId, "playerMaps", "main")
    );
    expect(mainMasked.get("imageUrl")).toBe(maskedDataUrl);

    await setDoc(doc(db, "campaigns", campaignId, "playerMaps", "main"), {
      ...buildMapConfigData({ mode: "geo" }),
      imageUrl: null,
    });
    const mainGeo = await getDocFromServer(
      doc(db, "campaigns", campaignId, "playerMaps", "main")
    );
    expect(mainGeo.get("imageUrl")).toBeNull();
  },
  30000
);

it.skipIf(!host)(
  "permite criar/atualizar mapHexes válidos e rejeita recursos ou coordenadas inválidas",
  async () => {
    const owner = client("map-hex-owner");
    const member = client("map-hex-member");

    db = owner.connection;
    const { id: campaignId, inviteCode } = await createCampaign(owner.user, {
      name: "Mapa Hexes",
      system: "assimilacao",
      theme: "obsidian",
    });

    db = member.connection;
    await joinCampaignByCode(member.user, inviteCode);

    // Campaign member creates a hex on player_map
    const hexId = await upsertMapHex(
      campaignId,
      {
        q: 1,
        r: -1,
        name: "Pinhal Norte",
        biome: "forest",
        danger: "caution",
        certainty: "rumor",
        looted: false,
        resources: { wood: "available", water: "scarce" },
        notes: "Trilha estreita",
        createdBy: member.user.uid,
        createdByName: member.user.displayName ?? "Player",
      },
      false
    );
    expect(hexId).toBe("1_-1");

    // Any campaign member or storyteller can update the hex
    db = owner.connection;
    await upsertMapHex(
      campaignId,
      {
        q: 1,
        r: -1,
        name: "Pinhal Norte",
        biome: "forest",
        danger: "dangerous",
        certainty: "confirmed",
        looted: true,
        resources: { wood: "depleted", water: "scarce" },
        notes: "Saqueado na sessão 2",
      },
      true
    );
    const hexSnap = await getDocFromServer(doc(db, "campaigns", campaignId, "mapHexes", "1_-1"));
    expect(hexSnap.get("looted")).toBe(true);
    expect(hexSnap.get("danger")).toBe("dangerous");

    // Invalid resource key or mismatched doc id is rejected
    db = member.connection;
    const badResource = {
      ...buildMapHexCreateData(campaignId, { q: 2, r: 0, createdBy: member.user.uid }),
      resources: { gold: "available" },
    };
    await expect(
      setDoc(doc(db, "campaigns", campaignId, "mapHexes", "2_0"), badResource)
    ).rejects.toMatchObject({ code: "permission-denied" });

    const mismatchedCoord = buildMapHexCreateData(campaignId, {
      q: 3,
      r: 0,
      createdBy: member.user.uid,
    });
    await expect(
      setDoc(doc(db, "campaigns", campaignId, "mapHexes", "9_9"), mismatchedCoord)
    ).rejects.toMatchObject({ code: "permission-denied" });

    await expect(deleteMapHex(campaignId, "1_-1")).resolves.toBeUndefined();
  },
  30000
);

it.skipIf(!host)("isola a planta por ficha e aplica allowPlayerEdit às cinco coleções", async () => {
  const owner = client("gm-refuge-map");
  const member = client("player-refuge-map");
  const outsider = client("outsider-refuge-map");

  db = owner.connection;
  const { id: campaignId, inviteCode } = await createCampaign(owner.user, {
    system: "assimilacao",
    name: "Farol de Pedra",
  });
  const sheet = await createGroupSheet(campaignId, "assimilacao", owner.user.uid, "Torre");
  await setGroupSheetAllowPlayerEdit(campaignId, owner.user.uid, true, "assimilacao", sheet);
  await updateCampaignSettings(campaignId, { playerCartographyMode: true });
  await setGroupSheetAllowPlayerEdit(campaignId, owner.user.uid, false, "assimilacao");

  db = member.connection;
  await joinCampaignByCode(member.user, inviteCode);
  const mapId = `refuge_${sheet}`;
  const author = { mapId, createdBy: member.user.uid };
  const point = SAMPLE_POINTS[0];
  const writes = (id: string) => {
    const entry = { ...author, mapId: id };
    return [
      saveRefugeTerrain(campaignId, id, 1, -1, "fertile"),
      createMapSketch(campaignId, { ...entry, points: SAMPLE_POINTS }),
      createMapPin(campaignId, { ...entry, ...point, label: "Portão" }),
      createMapLabel(campaignId, { ...entry, ...point, text: "Depósito" }),
      createMapRoute(campaignId, { ...entry, points: SAMPLE_POINTS, name: "Córrego" }),
    ] as const;
  };

  const [, sketchId, pinId] = await Promise.all(writes(mapId));
  await Promise.all(writes("refuge_main").map((write) =>
    expect(write).rejects.toMatchObject({ code: "permission-denied" })
  ));

  for (const name of ["mapHexes", "mapSketches", "mapPins", "mapLabels", "mapRoutes"]) {
    const filters = [where("mapId", "==", mapId)];
    if (["mapPins", "mapLabels", "mapRoutes"].includes(name)) filters.push(where("isVisible", "==", true));
    if (name === "mapPins") filters.push(where("isSecret", "==", false));
    const forClient = (connection: typeof db) => query(collection(connection, "campaigns", campaignId, name), ...filters);
    expect((await getDocsFromServer(forClient(member.connection))).size).toBe(1);
    await expect(getDocsFromServer(forClient(outsider.connection))).rejects.toMatchObject({ code: "permission-denied" });
  }

  const pin = doc(db, "campaigns", campaignId, "mapPins", pinId);
  await updateDoc(pin, { label: "Portão Norte", updatedAt: serverTimestamp() });
  await expect(updateDoc(pin, { mapId: "player_map" })).rejects.toMatchObject({ code: "permission-denied" });
  const hex = doc(db, "campaigns", campaignId, "mapHexes", `${mapId}_1_-1`);
  await expect(updateDoc(hex, { refugeTerrain: "unknown", updatedAt: serverTimestamp() }))
    .rejects.toMatchObject({ code: "permission-denied" });

  db = owner.connection;
  await setGroupSheetAllowPlayerEdit(campaignId, owner.user.uid, false, "assimilacao", sheet);
  db = member.connection;
  await expect(deleteMapSketch(campaignId, sketchId)).rejects.toMatchObject({ code: "permission-denied" });
  await expect(saveRefugeTerrain(campaignId, mapId, 1, -1, "stone")).rejects.toMatchObject({ code: "permission-denied" });
  await expect(updateDoc(pin, { label: "Portão Sul", updatedAt: serverTimestamp() }))
    .rejects.toMatchObject({ code: "permission-denied" });

  db = owner.connection;
  await saveRefugeTerrain(campaignId, mapId, 1, -1, "stone");
  expect((await getDocFromServer(doc(db, "campaigns", campaignId, "mapHexes", `${mapId}_1_-1`))).get("refugeTerrain"))
    .toBe("stone");
}, 30000);
