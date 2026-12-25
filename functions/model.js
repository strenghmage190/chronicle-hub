import { isDeepStrictEqual } from "node:util";
import { Timestamp } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";

export const collections = {
  characters: "Ficha",
  npcs: "NPC",
  npcDetails: "Detalhes do NPC",
  npcStatblocks: "Combate do NPC",
  factions: "Facção",
  locations: "Local",
  relations: "Relação",
  relationNodes: "Nó da teia",
  documents: "Documento",
  sessions: "Diário",
  timelineEvents: "Linha do tempo",
  mapConfig: "Mapa",
  mapFog: "Névoa",
  mapPins: "Marcador",
  mapZones: "Zona",
  mapTerritories: "Território",
  mapRoutes: "Rota",
  mapLabels: "Legenda",
  mapSketches: "Desenho",
  mapHexes: "Hexágono",
  masterMapLabels: "Legenda privada",
  masterMapSketches: "Desenho privado",
  masterMapHexes: "Hexágono privado",
  scenePlans: "Cena",
  sceneDecisions: "Decisão",
  encounterTemplates: "Encontro",
  familyTrees: "Árvore",
  familyTreeSecrets: "Segredo da árvore",
  secrets: "Segredo",
  journalAnnotations: "Anotação",
  canvasBoards: "Quadro",
  beyondersCreatures: "Criatura",
};
export const kinds = {
  ...collections,
  beyonders: "Subficha",
  v5Notes: "Anotações pessoais",
};
export const deny = () => {
  throw new HttpsError("permission-denied", "Acesso indisponível.");
};
export function check(ok) {
  if (!ok)
    throw new HttpsError(
      "failed-precondition",
      "A versão ou seus vínculos mudaram.",
    );
}
export function segment(s) {
  check(typeof s === "string" && /^[\w-]{1,300}$/.test(s));
  return s;
}
export const expires = (at, checkpoint) =>
  Timestamp.fromMillis(at.toMillis() + (checkpoint ? 90 : 30) * 86400000);
export const active = (entry, now = Date.now()) =>
  entry?.expiresAt?.toMillis() > now;
export const iso = (t) =>
  t
    ? t.toDate().toISOString().slice(0, 19) +
      "." +
      String(t.nanoseconds).padStart(9, "0") +
      "Z"
    : null;

export function allowed(actor, entry, current, parent) {
  const { uid, gm, primary, system } = actor;
  const { kind, owner, point } = entry;
  if (point && !primary) return false;
  if (kind === "v5Notes")
    return (
      uid === owner &&
      system === "vtm_v5" &&
      !!parent &&
      (gm || parent.userId === uid || !parent.isPrivate)
    );
  if (kind === "beyonders")
    return primary || (owner === uid && parent?.userId === uid);
  if (gm) return true;
  if (owner !== uid) return false;
  if (kind === "characters") return current?.userId === uid;
  return kind === "documents" && current?.submittedBy === uid;
}

// A revisão guarda conteúdo. Autoria, permissões e controle da sessão vêm da versão ativa.
const locked = new Set([
  "userId",
  "ownerId",
  "ownerUid",
  "authorUid",
  "submittedBy",
  "submittedByName",
  "campaignId",
  "createdAt",
  "createdBy",
  "createdByUid",
  "updatedAt",
  "updatedBy",
  "system",
  "npcId",
  "assimilationMemorialAt",
  "xpCurrent",
  "xpTotal",
  "permissions",
  "grants",
  "isPrivate",
  "isVisible",
  "isSecret",
  "visibilityState",
  "visibilityMode",
  "isPublished",
  "allowPlayerEdit",
  "playerCartographyMode",
  "revision",
  "personalNotes",
  "__proto__",
  "prototype",
  "constructor",
]);
const protectedName =
  /^(?:xp|experience|grants|budget|password|token|inviteCode|access|editors|viewers|memberIds|roles|permissions|sharedWith)/i;
const plain = (obj) => obj && Object.getPrototypeOf(obj) === Object.prototype;
function editable(key, kind) {
  return (
    !locked.has(key) &&
    !protectedName.test(key) &&
    !(
      kind === "scenePlans" &&
      ["dueDay", "dueCalendar", "basis", "startedDay", "status"].includes(key)
    )
  );
}
function hasProtected(value, kind) {
  if (Array.isArray(value)) return value.some((v) => hasProtected(v, kind));
  return (
    plain(value) &&
    Object.entries(value).some(
      ([k, v]) => !editable(k, kind) || hasProtected(v, kind),
    )
  );
}

export function differences(current, saved, kind) {
  const changes = [];
  function visit(a, b, path) {
    if (isDeepStrictEqual(a, b)) return;
    if (plain(a) && plain(b)) {
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
        if (editable(k, kind)) visit(a[k], b[k], [...path, k]);
      }
    } else if (!hasProtected(a, kind) && !hasProtected(b, kind)) {
      changes.push({ path, before: a, after: b });
    }
  }
  if (kind !== "sceneDecisions") visit(current, saved, []);
  return changes;
}

export function apply(current, changes, selection) {
  const next = { ...current };
  for (const i of selection) {
    check(Number.isSafeInteger(i) && changes[i]);
    const { path, after } = changes[i];
    let node = next;
    for (const k of path.slice(0, -1)) node = node[k] = { ...node[k] };
    if (after === undefined) delete node[path.at(-1)];
    else node[path.at(-1)] = after;
  }
  return next;
}

export function recreate(kind, saved, actor) {
  if (!actor.gm) deny();
  check(
    !saved.assimilationMemorialAt &&
      ![
        "sceneDecisions",
        "scenePlans",
        "familyTrees",
        "canvasBoards",
        "mapConfig",
        "mapFog",
      ].includes(kind),
  );
  const next = { ...saved };
  if (kind === "characters") {
    check(
      actor.members.includes(next.userId) &&
        (next.system ?? "vtm_v5") === actor.system,
    );
    next.isPrivate = true;
  }
  if (kind === "documents") check(actor.members.includes(next.submittedBy));
  if (kind === "npcs") next.visibilityState = "hidden";
  for (const k of ["isVisible", "isPublished", "allowPlayerEdit"])
    if (k in next) next[k] = false;
  if ("isSecret" in next) next.isSecret = true;
  if ("visibilityMode" in next) next.visibilityMode = "hidden";
  return next;
}

// Use the caller's ID token for the commit, including all existing Firestore rule checks.
function value(v) {
  if (v === null) return { nullValue: null };
  if (v instanceof Timestamp) return { timestampValue: iso(v) };
  if (typeof v === "string") return { stringValue: v };
  if (typeof v === "boolean") return { booleanValue: v };
  if (Number.isSafeInteger(v)) return { integerValue: String(v) };
  if (Number.isFinite(v)) return { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(value) } };
  check(plain(v));
  return {
    mapValue: {
      fields: Object.fromEntries(
        Object.entries(v).map(([k, x]) => [k, value(x)]),
      ),
    },
  };
}
export function write(name, current, next) {
  const updateTransforms = [];
  if ("updatedAt" in next)
    updateTransforms.push({
      fieldPath: "updatedAt",
      setToServerValue: "REQUEST_TIME",
    });
  return {
    update: { name, ...value(next).mapValue },
    currentDocument: current.exists
      ? { updateTime: iso(current.updateTime) }
      : { exists: false },
    updateTransforms,
  };
}
