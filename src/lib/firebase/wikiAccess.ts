import {
  doc,
  onSnapshot,
  Timestamp,
  type DocumentReference,
  type Transaction,
  type Firestore,
} from "firebase/firestore";
import type { Kind } from "@/components/wiki/studio/worldData";
type Grant = { recipients?: string[]; expiresAt?: string };

export function grantedTo<T extends Grant>(
  rows: T[],
  uid: string,
  now = Date.now(),
) {
  return rows.filter(
    (row) =>
      row.recipients?.includes(uid) &&
      (!row.expiresAt || Date.parse(row.expiresAt) > now),
  );
}

// Keep expiring payloads out of the permanent projection. A stale client cannot
// fetch those documents after the deadline even if it retains the path.
export function projectWikiAccess<T extends Grant>(
  tx: Transaction,
  db: Firestore,
  campaign: string,
  kind: Kind,
  id: string,
  type: "images" | "fields",
  before: T[],
  next: T[],
) {
  for (const uid of new Set(
    [...before, ...next].flatMap((item) => item.recipients ?? []),
  )) {
    if (!uid || uid.includes("/")) throw Error("Destinatário inválido.");
    const ref = doc(
      db,
      "campaigns",
      campaign,
      "wikiAccess",
      kind,
      "records",
      id,
      type,
      uid,
    );
    const deadlines = new Set<number>();
    const items: unknown[] = [];
    const temporary = new Map<number, unknown[]>();
    for (const row of before)
      if (row.expiresAt && row.recipients?.includes(uid))
        deadlines.add(Date.parse(row.expiresAt));
    for (const { recipients, expiresAt, ...item } of next) {
      if (!recipients?.includes(uid)) continue;
      if (!expiresAt) {
        items.push(item);
        continue;
      }
      const time = Date.parse(expiresAt);
      if (!Number.isFinite(time)) throw Error("Prazo inválido.");
      deadlines.add(time);
      temporary.set(time, [...(temporary.get(time) ?? []), item]);
    }
    for (const time of deadlines) {
      const target = doc(ref, "temporary", String(time));
      if (temporary.has(time))
        tx.set(target, {
          until: Timestamp.fromMillis(time),
          items: temporary.get(time),
        });
      else tx.delete(target);
    }
    if (items.length || temporary.size)
      tx.set(ref, { items, deadlines: [...temporary.keys()] });
    else tx.delete(ref);
  }
}

export function watchGrants<T>(
  ref: DocumentReference,
  receive: (rows: T[]) => void,
  fail: () => void,
) {
  let cleanup = () => {};
  const stop = onSnapshot(
    ref,
    { includeMetadataChanges: true },
    (snap) => {
      cleanup();
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) {
        receive([]);
        return;
      }
      const data = snap.data();
      const pending = new Map<number, T[]>();
      let active = true;
      const emit = () => {
        if (active)
          receive([...(data?.items ?? []), ...[...pending.values()].flat()]);
      };
      emit();
      const stops = (data?.deadlines ?? []).map((time: number) => {
        if (!Number.isSafeInteger(time) || time <= Date.now()) return () => {};
        let timer: ReturnType<typeof setTimeout>;
        const clear = () => {
          pending.delete(time);
          emit();
        };
        const cancel = onSnapshot(
          doc(ref, "temporary", String(time)),
          { includeMetadataChanges: true },
          (row) => {
            if (
              row.metadata.fromCache ||
              row.metadata.hasPendingWrites ||
              Date.now() >= time
            ) {
              clear();
              return;
            }
            pending.set(time, row.data()?.items ?? []);
            emit();
          },
          clear,
        );
        function expire() {
          const ms = time - Date.now();
          if (ms <= 0) {
            cancel();
            clear();
          } else timer = setTimeout(expire, Math.min(ms, 2147483647));
        }
        expire();
        return () => {
          cancel();
          clearTimeout(timer);
        };
      });
      cleanup = () => {
        active = false;
        stops.forEach((fn: () => void) => fn());
      };
    },
    () => {
      cleanup();
      receive([]);
      fail();
    },
  );
  return () => {
    stop();
    cleanup();
  };
}
