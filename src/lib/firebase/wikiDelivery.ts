import {
  collection,
  doc,
  getDocsFromServer,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { requireFirebaseDb } from "./config";
import type { CampaignSpotlight } from "@/lib/v5/types";
type Slot = { start: Timestamp; end: Timestamp };
type Delivery = Slot & { audiences: string[]; record: string; title: string };
const events = (c: string, audience: string) =>
  collection(
    requireFirebaseDb(),
    "campaigns",
    c,
    "wikiDeliveries",
    audience,
    "events",
  );
const queue = (c: string) =>
  collection(requireFirebaseDb(), "campaigns", c, "wikiOutbox");
export async function scheduleDelivery(
  c: string,
  record: string,
  recipients: string[] | null,
  start: number,
  end: number,
  content: Pick<
    CampaignSpotlight,
    "title" | "kind" | "imageUrl" | "body" | "triggeredBy"
  >,
) {
  const audiences =
    recipients === null
      ? ["all"]
      : [...new Set(recipients)].map((uid) => "u_" + uid);
  if (
    !audiences.length ||
    audiences.length > 100 ||
    audiences.some((a) => a === "u_" || a.includes("/"))
  )
    throw Error("Selecione entre 1 e 100 participantes.");
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= Math.max(start, Date.now())
  )
    throw Error("Verifique o início e o fim da projeção.");
  const ref = doc(queue(c)),
    batch = writeBatch(ref.firestore);
  const slot = {
    start: Timestamp.fromMillis(start),
    end: Timestamp.fromMillis(end),
  };
  batch.set(ref, { ...slot, record, audiences, title: content.title });
  for (const audience of audiences) {
    const event = doc(events(c, audience), ref.id);
    batch.set(event, slot);
    batch.set(doc(event, "content", "message"), {
      ...content,
      active: true,
      subtitle: "",
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
  return ref.id;
}
export async function pendingDeliveries(c: string, record: string) {
  const rows = await getDocsFromServer(
    query(queue(c), where("record", "==", record)),
  );
  return rows.docs
    .map((row) => ({ ...(row.data() as Delivery), id: row.id }))
    .filter((r) => r.end.toMillis() > Date.now())
    .sort((a, b) => a.start.toMillis() - b.start.toMillis());
}
export async function cancelDelivery(
  c: string,
  row: Delivery & { id: string },
) {
  const ref = doc(queue(c), row.id),
    batch = writeBatch(ref.firestore);
  for (const audience of row.audiences) {
    const event = doc(events(c, audience), row.id);
    batch.delete(doc(event, "content", "message"));
    batch.delete(event);
  }
  batch.delete(ref);
  await batch.commit();
}
export function watchDelivery(
  c: string,
  uid: string | null,
  receive: (s: CampaignSpotlight | null) => void,
) {
  let timer: ReturnType<typeof setTimeout>,
    stop = () => {},
    current = "";
  const clear = () => {
    clearTimeout(timer);
    stop();
    current = "";
    receive(null);
  };
  const slots = query(
    events(c, uid ? "u_" + uid : "all"),
    where("end", ">", Timestamp.now()),
  );
  const unsubscribe = onSnapshot(
    slots,
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) {
        clear();
        return;
      }
      const rows = snap.docs
        .map((row) => ({ ref: row.ref, ...(row.data() as Slot) }))
        .sort((a, b) => b.start.toMillis() - a.start.toMillis());
      function refresh() {
        clearTimeout(timer);
        const now = Date.now(),
          active = rows.find(
            (r) => r.start.toMillis() <= now && r.end.toMillis() > now,
          );
        if (current !== (active?.ref.id ?? "")) {
          clear();
          if (active) {
            current = active.ref.id;
            stop = onSnapshot(
              doc(active.ref, "content", "message"),
              { includeMetadataChanges: true },
              (msg) => {
                if (
                  !msg.exists() ||
                  msg.metadata.fromCache ||
                  Date.now() >= active.end.toMillis()
                )
                  return receive(null);
                receive({
                  ...(msg.data() as CampaignSpotlight),
                  targetUid: uid,
                  updatedAt: active.start,
                });
              },
              () => {
                current = "";
                receive(null);
                clearTimeout(timer);
                timer = setTimeout(refresh, 5000);
              },
            );
          }
        }
        const next = rows.reduce(
          (time, r) =>
            Math.min(
              time,
              ...[r.start.toMillis(), r.end.toMillis()].filter((t) => t > now),
            ),
          Infinity,
        );
        if (Number.isFinite(next))
          timer = setTimeout(refresh, Math.min(2147483647, next - now + 20));
      }
      refresh();
    },
    clear,
  );
  return () => {
    unsubscribe();
    clearTimeout(timer);
    stop();
  };
}
