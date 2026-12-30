import type { User } from "firebase/auth";
import { initializeApp } from "firebase/app";
import {
  collection,
  connectFirestoreEmulator,
  deleteField,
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
  subscribeMapPins,
  createMapRoute,
  createMapSketch,
  deleteMapSketch,
  deleteMapHex,
  deleteMapLabel,
  publishMasterMapDrawing,
  saveMapHexBiome,
  savePlayerMapAttachment,
  saveMapHexOverlay,
  saveMapConfig,
  DEFAULT_MAP_CONFIG,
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

    // A stale frontier selection must preserve the original registration.
    await upsertMapHex(campaignId, {
      q: 1, r: -1, name: "Pinhal revisitado", createdBy: owner.user.uid,
    }, false);
    const reopened = await getDocFromServer(hexSnap.ref);
    expect(reopened.get("name")).toBe("Pinhal revisitado");
    expect(reopened.get("createdBy")).toBe(member.user.uid);
    expect(reopened.get("createdAt")).toEqual(hexSnap.get("createdAt"));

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

it.skipIf(!host)("mantém o rascunho do mestre privado e publica apenas o item escolhido", async () => {
  const gm = client("draft-map-owner");
  const player = client("draft-map-player");
  db = gm.connection;
  const { id, inviteCode } = await createCampaign(gm.user, {
    name: "Mapa privado",
    system: "assimilacao",
    theme: "obsidian",
  });

  db = player.connection;
  await joinCampaignByCode(player.user, inviteCode);

  db = gm.connection;
  const author = { createdBy: gm.user.uid, createdByName: "Mestre" };
  const sketchId = await createMapSketch(id, { points: SAMPLE_POINTS, ...author }, "master");
  const labelId = await createMapLabel(id, {
    mapId: "player_map",
    lat: 800,
    lng: 1200,
    text: "Ruína desconhecida",
    ...author,
  }, "master");
  const hexId = await upsertMapHex(id, {
    ...author,
    q: 1,
    r: 0,
    biome: "ruins",
    notes: "Entrada secreta",
  }, false, "master");

  for (const [path, docId] of [
    ["masterMapSketches", sketchId],
    ["masterMapLabels", labelId],
    ["masterMapHexes", hexId],
  ]) {
    await expect(getDocFromServer(doc(gm.connection, "campaigns", id, path, docId))).resolves.toBeDefined();
    await expect(getDocFromServer(doc(player.connection, "campaigns", id, path, docId))).rejects.toMatchObject({ code: "permission-denied" });
    await expect(getDocsFromServer(query(
      collection(player.connection, "campaigns", id, path), where("mapId", "==", "player_map")
    ))).rejects.toMatchObject({ code: "permission-denied" });
  }

  db = player.connection;
  for (const write of [
    () => createMapSketch(id, { points: SAMPLE_POINTS, createdBy: player.user.uid }, "master"),
    () => createMapLabel(id, {
      mapId: "player_map", text: "Teste", lat: 800, lng: 1200, createdBy: player.user.uid,
    }, "master"),
    () => upsertMapHex(id, { q: 0, r: 1, createdBy: player.user.uid }, false, "master"),
    () => deleteMapSketch(id, sketchId, "master"),
    () => deleteMapLabel(id, labelId, "master"),
    () => deleteMapHex(id, hexId, "master"),
  ]) {
    await expect(write()).rejects.toMatchObject({ code: "permission-denied" });
  }

  db = gm.connection;
  await saveMapHexBiome(id, { q: 1, r: 0, biome: "forest" }, "master");
  expect((await getDocFromServer(doc(db, "campaigns", id, "masterMapHexes", hexId))).data()).toMatchObject({
    biome: "forest", notes: "Entrada secreta",
  });

  db = player.connection;
  const sharedHex = doc(player.connection, "campaigns", id, "mapHexes", hexId);
  expect((await getDocFromServer(sharedHex)).exists()).toBe(false);
  await upsertMapHex(id, { q: 1, r: 0, notes: "Nota dos jogadores", looted: true, createdBy: player.user.uid }, false);

  db = gm.connection;
  await saveMapHexBiome(id, { q: 1, r: 0, biome: "ruins" });
  expect((await getDocFromServer(sharedHex)).data()).toMatchObject({
    biome: "ruins",
    notes: "Nota dos jogadores",
    looted: true,
    createdBy: player.user.uid,
  });
  await saveMapHexBiome(id, { q: 2, r: 0, biome: "water" });
  expect((await getDocFromServer(doc(player.connection, "campaigns", id, "mapHexes", "2_0"))).data()).toMatchObject({
    biome: "water", notes: "",
  });

  const sketch = {
    ...author, id: sketchId, campaignId: id, mapId: "player_map",
    points: SAMPLE_POINTS, color: "#d4a359", weight: 3, style: "solid" as const,
  };
  await publishMasterMapDrawing(id, sketch);
  await publishMasterMapDrawing(id, sketch);
  const sharedSketches = await getDocsFromServer(collection(player.connection, "campaigns", id, "mapSketches"));
  expect(sharedSketches.docs.map((entry) => entry.id)).toEqual([`master_${sketchId}`]);
  expect((await getDocsFromServer(query(
    collection(player.connection, "campaigns", id, "mapLabels"), where("mapId", "==", "player_map")
  ))).empty).toBe(true);

  const labelRef = doc(player.connection, "campaigns", id, "mapLabels", `master_${labelId}`);
  const label = {
    ...author,
    id: labelId,
    campaignId: id,
    mapId: "player_map",
    layer: "general" as const,
    text: "Ruína conhecida",
    lat: 800,
    lng: 1200,
    size: "md" as const,
    font: "serif" as const,
    color: "#eee9e2",
    outline: true,
    isVisible: true,
  };
  await publishMasterMapDrawing(id, label);
  const firstCopy = await getDocFromServer(labelRef);
  expect(firstCopy.get("text")).toBe("Ruína conhecida");
  await publishMasterMapDrawing(id, { ...label, text: "Ruína mapeada" });
  const updatedCopy = await getDocFromServer(labelRef);
  expect(updatedCopy.get("text")).toBe("Ruína mapeada");
  expect(updatedCopy.get("createdAt")).toEqual(firstCopy.get("createdAt"));
}, 30_000);

it.skipIf(!host)("publica a grade sem conceder escrita ao jogador nem sobrescrever a vista", async () => {
  const gm = client("overlay-owner");
  const player = client("overlay-player");
  db = gm.connection;
  const { id, inviteCode } = await createCampaign(gm.user, { name: "Cidade", system: "vtm_v5", theme: "obsidian" });
  db = player.connection;
  await joinCampaignByCode(player.user, inviteCode);
  db = gm.connection;
  const grid = { mode: "geo" as const, originLat: 0, originLng: -46, spacingMeters: 250 };
  await saveMapHexOverlay(id, "main", grid);
  const readPublic = () => getDocFromServer(doc(db, "campaigns", id, "playerMaps", "main"));
  const before = (await readPublic()).data();
  expect(before?.hexOverlay).toEqual(grid);
  await saveMapHexOverlay(id, "main", { ...grid, spacingMeters: 500 });
  const after = (await readPublic()).data();
  expect(after?.hexOverlay.spacingMeters).toBe(500);
  for (const key of ["centerLat", "centerLng", "zoom", "imageUrl", "bounds"]) {
    expect(after?.[key]).toEqual(before?.[key]);
  }
  await expect(updateDoc(doc(db, "campaigns", id, "playerMaps", "main"), {
    "hexOverlay.spacingMeters": 0,
  })).rejects.toMatchObject({ code: "permission-denied" });
  await saveMapConfig(id, { ...DEFAULT_MAP_CONFIG, zoom: 14 });
  expect((await readPublic()).get("hexOverlay.spacingMeters")).toBe(500);
  db = player.connection;
  expect((await readPublic()).get("hexOverlay.spacingMeters")).toBe(500);
  await expect(saveMapHexOverlay(id, "main", grid)).rejects.toMatchObject({ code: "permission-denied" });
  await expect(updateDoc(doc(db, "campaigns", id, "playerMaps", "main"), {
    hexOverlay: grid,
  })).rejects.toMatchObject({ code: "permission-denied" });
  db = gm.connection;
  const image = buildMapConfigData({ mode: "image", pixelsPerMeter: 10 });
  const raster = "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=";
  await setDoc(doc(db, "campaigns", id, "mapConfig", "main"), image);
  const shared = doc(db, "campaigns", id, "playerMaps", "main");
  await setDoc(shared, { ...image, imageUrl: raster, pixelsPerMeter: 20 });
  const imageGrid = { mode: "image" as const, originLat: 200, originLng: 350, spacingMeters: 4 };
  await expect(saveMapHexOverlay(id, "main", imageGrid)).rejects.toThrow(/Calibre e publique/);
  await updateDoc(shared, { pixelsPerMeter: 10 });
  await saveMapHexOverlay(id, "main", imageGrid);
  const publicImage = await readPublic();
  expect(publicImage.get("imageUrl")).toBe(raster);
  expect(publicImage.get("pixelsPerMeter")).toBe(10);
  expect(publicImage.get("hexOverlay")).toEqual(imageGrid);
}, 20000);

it.skipIf(!host)("jogador recebe apenas marcadores públicos na abertura do mapa normal", async () => {
  const owner = client("map-pins-owner");
  const player = client("map-pins-player");
  db = owner.connection;
  const { id, inviteCode } = await createCampaign(owner.user, "Mapa da equipe");
  const point = { ...SAMPLE_POINTS[0], createdBy: owner.user.uid };
  const visible = await createMapPin(id, { ...point, label: "Entrada" });
  const legacy = await createMapPin(id, { ...point, label: "Mercado" });
  await updateDoc(doc(db, "campaigns", id, "mapPins", legacy), { isSecret: deleteField() });
  const hidden = await createMapPin(id, { ...point, label: "Segredo", isSecret: true });
  db = player.connection;
  await joinCampaignByCode(player.user, inviteCode);
  const ids = await new Promise<string[]>((resolve, reject) => {
    const stop = subscribeMapPins(id, false, pins => {
      stop();
      resolve(pins.map(pin => pin.id));
    }, reject);
  });
  expect(ids).toEqual([visible, legacy]);
  await expect(getDocFromServer(doc(db, "campaigns", id, "mapPins", hidden)))
    .rejects.toMatchObject({ code: "permission-denied" });
}, 20000);
