import { dateFromDay, getAbsoluteDay, normalizeWorldCalendar } from "@/lib/diary/worldCalendar";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  getDocFromServer,
  limit,
  orderBy,
  query,
  runTransaction,
  Timestamp,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CampaignInitiativeState,
  CampaignMapCameraSync,
  CampaignMapPing,
  CampaignPlayerWhisper,
  CampaignSoundtrack,
  CampaignSpotlight,
  CampaignWorldClock,
  SpotlightKind,
  WorldClockPeriod,
  WorldClockSeason,
  WorldClockWeather,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { normalizeMapId } from "@/lib/map/refugeMap";

export async function publishSpotlight(
  campaignId: string,
  input: {
    kind: SpotlightKind;
    tarot?: CampaignSpotlight["tarot"];
    title: string;
    subtitle?: string;
    imageUrl?: string | null;
    body?: string;
    triggeredBy: string;
    targetUid?: string | null;
    targetName?: string | null;
  }
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = input.targetUid ? doc(db, "campaigns", campaignId, "whispers", input.targetUid) : doc(db, "campaigns", campaignId, "liveState", "spotlight");
  await setDoc(ref, {
    kind: input.kind,
    ...(input.tarot && { tarot: input.tarot }),
    title: input.title.trim().slice(0, 160),
    subtitle: (input.subtitle ?? "").trim().slice(0, 200),
    imageUrl: input.imageUrl?.trim() ? input.imageUrl.trim().slice(0, 1500) : null,
    body: (input.body ?? "").trim().slice(0, 5000),
    active: true,
    triggeredBy: input.triggeredBy.slice(0, 128),
    updatedAt: serverTimestamp(),
  });
}

export async function clearSpotlight(
  campaignId: string,
  triggeredBy: string
): Promise<void> {
  const db = requireFirebaseDb();
  await setDoc(doc(db, "campaigns", campaignId, "liveState", "spotlight"), {
    kind: "custom",
    title: "",
    subtitle: "",
    imageUrl: null,
    body: "",
    active: false,
    triggeredBy: triggeredBy.slice(0, 128),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeSpotlight(
  campaignId: string,
  onData: (spotlight: CampaignSpotlight | null) => void,
  onError?: (err: Error) => void,
  targetUid?: string
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    targetUid ? doc(db, "campaigns", campaignId, "whispers", targetUid) : doc(db, "campaigns", campaignId, "liveState", "spotlight"),
    { includeMetadataChanges: true },
    (snap) => {
      // A cached scene belongs to a previous authorization state. Wait for
      // confirmation even if the server sends only a metadata change.
      if (!snap.exists() || snap.metadata.fromCache || snap.metadata.hasPendingWrites) {
        onData(null);
        return;
      }
      onData({ ...snap.data(), targetUid: targetUid ?? null } as CampaignSpotlight);
    },
    (err) => {
      onData(null);
      onError?.(err);
    }
  );
}

export const DEFAULT_INITIATIVE_STATE: CampaignInitiativeState = {
  active: false,
  sceneName: "Cena em Andamento",
  round: 1,
  turnIndex: 0,
  entries: [],
};

export function initiativeData(state: Omit<CampaignInitiativeState, "updatedAt">) {
  const safeEntries = state.entries.slice(0, 60).map((e) => ({
    id: e.id.slice(0, 64),
    name: e.name.trim().slice(0, 100) || "Combatente",
    initiative: Number.isFinite(e.initiative) ? Math.trunc(e.initiative) : 0,
    kind: e.kind,
    ...(e.characterId ? { characterId: e.characterId.slice(0, 128) } : {}),
    ...(e.npcId ? { npcId: e.npcId.slice(0, 128) } : {}),
    conditions: Array.isArray(e.conditions) ? e.conditions.slice(0, 12) : [],
    ...(e.sceneResources && {sceneResources:e.sceneResources}),
    ...(e.etmosModel && { etmosModel: e.etmosModel.slice(0, 100) }),
    ...(e.etmosModel && e.etmosStats && {
      etmosStats: { body: e.etmosStats.body, mind: e.etmosStats.mind, soul: e.etmosStats.soul },
    }),
    ...(e.etmosCombatant && { etmosCombatant: e.etmosCombatant }),
    ...(e.deadlines?.length && {deadlines:e.deadlines.filter(d=>e.conditions.includes(d.label)).slice(0,12)}),
    notes: (e.notes ?? "").trim().slice(0, 200),
  }));

  return {
    active: Boolean(state.active),
    sceneName: (state.sceneName ?? "").trim().slice(0, 160) || "Cena",
    round: Math.max(1, Math.min(999, Math.trunc(state.round || 1))),
    turnIndex: Math.max(0, Math.min(100, Math.trunc(state.turnIndex || 0))),
    entries: safeEntries,
  };
}

export async function saveInitiativeState(
  campaignId: string,
  state: Omit<CampaignInitiativeState, "updatedAt">,
  expected?: CampaignInitiativeState,
): Promise<void> {
  const db = requireFirebaseDb();
  const ref = doc(db, "campaigns", campaignId, "liveState", "initiative");
  const payload = { ...initiativeData(state), updatedAt: serverTimestamp() };
  const { advanceInitiativeCharacter, turnCharacter, turnLeaders, turnDice } = await import("./ordemCommands");
  const dice = turnDice();
  const id = turnCharacter(state);
  if (!expected && !id) return setDoc(ref,payload);
  const leaders = id && (!expected || turnCharacter(expected) !== id || expected.round !== state.round)
    ? await turnLeaders(campaignId, id) : [];
  await runTransaction(db,async tx=>{
    const snap=await tx.get(ref);
    const before = snap.data() as CampaignInitiativeState | undefined;
    const current = before?.updatedAt;
    const previous = expected?.updatedAt;
    if (expected && (current instanceof Timestamp ? !(previous instanceof Timestamp && current.isEqual(previous)) : current!==previous)) {
      throw new Error("A iniciativa foi atualizada. Confira a ordem e tente novamente.");
    }
    await advanceInitiativeCharacter(tx, campaignId, before, state, leaders,dice());
    tx.set(ref,payload);
  });
}

export async function readInitiativeState(campaignId:string):Promise<CampaignInitiativeState> {
  const snap=await getDocFromServer(doc(requireFirebaseDb(),"campaigns",campaignId,"liveState","initiative"));
  return (snap.data() as CampaignInitiativeState | undefined) ?? DEFAULT_INITIATIVE_STATE;
}

export function subscribeInitiativeState(
  campaignId: string,
  onData: (state: CampaignInitiativeState) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(DEFAULT_INITIATIVE_STATE);
    return () => {};
  }

  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "initiative"),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_INITIATIVE_STATE);
        return;
      }
      onData(snap.data() as CampaignInitiativeState);
    },
    (err) => onError?.(err)
  );
}

export async function publishMapPing(
  campaignId: string,
  input: Omit<CampaignMapPing, "updatedAt">
): Promise<void> {
  const db = requireFirebaseDb();
  const safeId = (input.id || `ping_${Date.now()}`).trim().slice(0, 64) || "ping";
  await setDoc(doc(db, "campaigns", campaignId, "liveState", "mapPing"), {
    id: safeId,
    mapId: normalizeMapId(input.mapId),
    lat: Number.isFinite(input.lat) ? input.lat : 0,
    lng: Number.isFinite(input.lng) ? input.lng : 0,
    userId: input.userId.slice(0, 128),
    userName: (input.userName ?? "").trim().slice(0, 80) || "Jogador",
    color: (input.color ?? "").trim().slice(0, 32) || "#f59e0b",
    createdAtMs: Number.isFinite(input.createdAtMs) ? Math.trunc(input.createdAtMs) : Date.now(),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeMapPing(
  campaignId: string,
  onData: (ping: CampaignMapPing | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "mapPing"),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as CampaignMapPing);
    },
    (err) => onError?.(err)
  );
}

export async function publishMapCamera(
  campaignId: string,
  input: Omit<CampaignMapCameraSync, "updatedAt">
): Promise<void> {
  const db = requireFirebaseDb();
  await setDoc(doc(db, "campaigns", campaignId, "liveState", "mapCamera"), {
    mapId: normalizeMapId(input.mapId),
    lat: Number.isFinite(input.lat) ? input.lat : 0,
    lng: Number.isFinite(input.lng) ? input.lng : 0,
    zoom: Number.isFinite(input.zoom) ? Math.max(0, Math.min(20, input.zoom)) : 12,
    seq: Number.isFinite(input.seq) ? Math.max(1, Math.trunc(input.seq)) : Math.max(1, Date.now()),
    triggeredBy: input.triggeredBy.slice(0, 128),
    triggeredByName: (input.triggeredByName ?? "").trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeMapCamera(
  campaignId: string,
  onData: (camera: CampaignMapCameraSync | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "mapCamera"),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(snap.data() as CampaignMapCameraSync);
    },
    (err) => onError?.(err)
  );
}

export const DEFAULT_WORLD_CLOCK: CampaignWorldClock = {
  day: 1,
  period: "noite",
  clockText: "21:00",
  season: "outono",
  weather: "nublado",
  dawnCountdown: null,
  notes: "",
};

const VALID_PERIODS = new Set<WorldClockPeriod>(["madrugada", "manha", "tarde", "noite"]);
const VALID_SEASONS = new Set<WorldClockSeason>(["primavera", "verao", "outono", "inverno"]);
const VALID_WEATHERS = new Set<WorldClockWeather>([
  "limpo",
  "nublado",
  "chuva",
  "tempestade",
  "neblina",
  "calor",
  "frio",
]);

export function normalizeWorldClock(data: Partial<CampaignWorldClock> | null | undefined): CampaignWorldClock {
  if (!data) return DEFAULT_WORLD_CLOCK;
  const day = typeof data.day === "number" && Number.isFinite(data.day)
    ? Math.max(1, Math.min(9999, Math.trunc(data.day)))
    : 1;
  const period = VALID_PERIODS.has(data.period as WorldClockPeriod)
    ? (data.period as WorldClockPeriod)
    : "noite";
  const season = VALID_SEASONS.has(data.season as WorldClockSeason)
    ? (data.season as WorldClockSeason)
    : "outono";
  const weather = VALID_WEATHERS.has(data.weather as WorldClockWeather)
    ? (data.weather as WorldClockWeather)
    : "nublado";
  const dawnCountdown =
    typeof data.dawnCountdown === "number" && Number.isFinite(data.dawnCountdown)
      ? Math.max(0, Math.min(999, Math.trunc(data.dawnCountdown)))
      : null;
  return {
    day,
    period,
    clockText: typeof data.clockText === "string" ? data.clockText.trim().slice(0, 24) : "",
    season,
    weather,
    dawnCountdown,
    notes: typeof data.notes === "string" ? data.notes.trim().slice(0, 240) : "",
    updatedAt: data.updatedAt,
  };
}

export async function publishWorldClock(
  campaignId: string,
  input: Partial<CampaignWorldClock>
): Promise<void> {
  const db = requireFirebaseDb();
  const normalized = normalizeWorldClock(input);
  const campaign = doc(db, "campaigns", campaignId);
  const clock = doc(campaign, "liveState", "worldClock");
  const values = {
    day: normalized.day,
    period: normalized.period,
    clockText: normalized.clockText,
    season: normalized.season,
    weather: normalized.weather,
    dawnCountdown: normalized.dawnCountdown,
    notes: normalized.notes,
    updatedAt: serverTimestamp(),
  };
  await runTransaction(db, async tx => {
    const previous = await tx.get(clock);
    const delta = normalized.day - (previous.get("day") ?? 1);
    if (delta) {
      const snapshot = await tx.get(campaign);
      const calendar = normalizeWorldCalendar(snapshot.get("worldCalendar"), snapshot.get("system"));
      const current = getAbsoluteDay(calendar, {
        year: calendar.currentYear, monthIndex: calendar.currentMonth, day: calendar.currentDay,
      });
      const date = dateFromDay(calendar, current + delta);
      if (getAbsoluteDay(calendar, date) !== current + delta) throw new Error("Data fora do calendário.");
      tx.update(campaign, {
        worldCalendar: { ...calendar, currentYear: date.year, currentMonth: date.monthIndex, currentDay: date.day },
        updatedAt: serverTimestamp(),
      });
    }
    tx.set(clock, values);
  });
}

export function subscribeWorldClock(
  campaignId: string,
  onData: (clock: CampaignWorldClock | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "worldClock"),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(normalizeWorldClock(snap.data() as Partial<CampaignWorldClock>));
    },
    (err) => onError?.(err)
  );
}

export function extractYouTubeVideoId(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.split("/").filter(Boolean)[0] ?? "";
      return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
      const v = u.searchParams.get("v") ?? "";
      if (/^[A-Za-z0-9_-]{6,20}$/.test(v)) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      if ((parts[0] === "embed" || parts[0] === "shorts") && /^[A-Za-z0-9_-]{6,20}$/.test(parts[1] ?? "")) {
        return parts[1];
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeSoundtrackUrl(raw: string): string {
  const trimmed = raw.trim().slice(0, 600);
  if (!trimmed) return "";
  if (!/^https:\/\/[^\s]+$/i.test(trimmed)) {
    throw new Error("Informe uma URL HTTPS válida (YouTube ou áudio .mp3/.ogg).");
  }
  return trimmed;
}

export async function publishSoundtrack(
  campaignId: string,
  input: Omit<CampaignSoundtrack, "updatedAt">
): Promise<void> {
  const db = requireFirebaseDb();
  const safeUrl = input.url ? sanitizeSoundtrackUrl(input.url) : "";
  await setDoc(doc(db, "campaigns", campaignId, "liveState", "soundtrack"), {
    title: (input.title || "").trim().slice(0, 120) || "Trilha Sonora",
    url: safeUrl,
    sceneTag: (input.sceneTag || "").trim().slice(0, 60) || "Ambiente",
    playing: Boolean(input.playing && safeUrl),
    updatedAt: serverTimestamp(),
  });
}

export function subscribeSoundtrack(
  campaignId: string,
  onData: (track: CampaignSoundtrack | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, "campaigns", campaignId, "liveState", "soundtrack"),
    { includeMetadataChanges: true },
    (snap) => {
      if (!snap.exists() || snap.metadata.fromCache || snap.metadata.hasPendingWrites) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        title: typeof d.title === "string" ? d.title : "Trilha Sonora",
        url: typeof d.url === "string" ? d.url : "",
        sceneTag: typeof d.sceneTag === "string" ? d.sceneTag : "Ambiente",
        playing: Boolean(d.playing),
        updatedAt: d.updatedAt,
      });
    },
    (err) => {
      onData(null);
      onError?.(err);
    }
  );
}

export async function sendPlayerWhisper(
  campaignId: string,
  input: {
    senderUid: string;
    senderName: string;
    characterName?: string;
    replyTo?: string;
    message: string;
  }
): Promise<string> {
  const db = requireFirebaseDb();
  const cleanMsg = input.message.trim().slice(0, 1200);
  if (!cleanMsg) throw new Error("Escreva uma mensagem para o Mestre.");
  const ref = await addDoc(collection(db, "campaigns", campaignId, "playerWhispers"), {
    campaignId,
    senderUid: input.senderUid.slice(0, 128),
    senderName: (input.senderName || "Jogador").trim().slice(0, 80),
    characterName: (input.characterName || "").trim().slice(0, 80),
    message: cleanMsg,
    ...(input.replyTo && { replyTo: input.replyTo }),
    readByGm: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function markPlayerWhisperRead(
  campaignId: string,
  whisperId: string,
  readByGm = true
): Promise<void> {
  const db = requireFirebaseDb();
  await updateDoc(doc(db, "campaigns", campaignId, "playerWhispers", whisperId), {
    readByGm: Boolean(readByGm),
  });
}

export async function deletePlayerWhisper(
  campaignId: string,
  whisperId: string
): Promise<void> {
  const db = requireFirebaseDb();
  await deleteDoc(doc(db, "campaigns", campaignId, "playerWhispers", whisperId));
}

export function subscribePlayerWhispers(
  campaignId: string,
  isStoryteller: boolean,
  uid: string,
  onData: (whispers: CampaignPlayerWhisper[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onData([]);
    return () => {};
  }
  const col = collection(db, "campaigns", campaignId, "playerWhispers");
  const q = isStoryteller
    ? query(col, orderBy("createdAt", "desc"))
    : query(col, where("senderUid", "==", uid), orderBy("createdAt", "desc"), limit(8));

  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            campaignId: String(data.campaignId ?? campaignId),
            senderUid: String(data.senderUid ?? ""),
            senderName: String(data.senderName ?? "Jogador"),
            characterName: String(data.characterName ?? ""),
            message: String(data.message ?? ""),
            readByGm: Boolean(data.readByGm),
            ...(data.replyTo && { replyTo: String(data.replyTo) }),
            createdAt: data.createdAt,
          };
        })
      );
    },
    (err) => onError?.(err)
  );
}

export type GmLetter = {
  id: string; senderUid: string; recipientUid: string; message: string;
  root: string; read: boolean; createdAt: Timestamp;
};

export async function sendGmLetter(cid: string, senderUid: string, recipientUid: string, text: string, root?: string) {
  const message = text.trim();
  if (!recipientUid || !message || message.length > 1200) throw Error("Confira o destinatário e o texto do bilhete.");
  const ref = doc(collection(requireFirebaseDb(), "campaigns", cid, "gmLetters"));
  await setDoc(ref, { senderUid, recipientUid, message, root: root ?? "gm:" + ref.id, read: false, createdAt: serverTimestamp() });
  return ref.id;
}

export function markGmLetterRead(cid: string, id: string) {
  return updateDoc(doc(requireFirebaseDb(), "campaigns", cid, "gmLetters", id), { read: true });
}

export function subscribeGmLetters(cid: string, recipient: string | null, receive: (rows: GmLetter[]) => void, fail: (err: Error) => void) {
  const letters = collection(requireFirebaseDb(), "campaigns", cid, "gmLetters");
  const recent = query(letters, ...(recipient ? [where("recipientUid", "==", recipient)] : []), orderBy("createdAt", "desc"), limit(100));
  return onSnapshot(recent, { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache) return receive([]);
    receive(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as GmLetter)));
  }, err => { receive([]); fail(err); });
}
