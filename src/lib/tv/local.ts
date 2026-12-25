import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
  type SnapshotMetadata,
} from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { projectTv } from "./projection";

export function startLocalTv(
  campaignId: string,
  uid: string,
  channel: string,
  onClose?: () => void,
) {
  const bus = new BroadcastChannel(channel);
  const campaign = doc(requireFirebaseDb(), "campaigns", campaignId);
  const sources = new Map<string, DocumentData | undefined>();
  const docs = [
    "liveState/spotlight",
    "liveState/initiative",
    "liveState/soundtrack",
    "members/" + uid,
    "",
  ];
  let stopped = false;
  function send() {
    if (stopped) return;
    const world = sources.get("");
    const allowed =
      world &&
      !world.archived &&
      (world.storytellerId === uid ||
        (Array.isArray(world.memberIds) &&
          world.memberIds.includes(uid) &&
          sources.get(docs[3])?.role === "storyteller"));
    const frame =
      sources.size === docs.length + 1 && allowed && navigator.onLine
        ? projectTv(
            world,
            sources.get(docs[0]),
            sources.get(docs[1]),
            sources.get(docs[2]),
            sources.get("roll"),
          )
        : null;
    bus.postMessage({ frame });
  }
  function receive(key: string, meta?: SnapshotMetadata, data?: DocumentData) {
    if (!meta || meta.fromCache || meta.hasPendingWrites) sources.delete(key);
    else sources.set(key, data);
    send();
  }
  const options = { includeMetadataChanges: true };
  const off = docs.map((path) =>
    onSnapshot(
      path ? doc(campaign, path) : campaign,
      options,
      (snap) => receive(path, snap.metadata, snap.data()),
      () => receive(path),
    ),
  );
  off.push(
    onSnapshot(
      query(
        collection(campaign, "diceLogs"),
        orderBy("createdAt", "desc"),
        limit(1),
      ),
      options,
      (snap) => receive("roll", snap.metadata, snap.docs[0]?.data()),
      () => receive("roll"),
    ),
  );
  const timer = window.setInterval(send, 2000);
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    off.forEach((fn) => fn());
    window.removeEventListener("pagehide", stop);
    window.removeEventListener("offline", send);
    bus.postMessage({ ended: true });
    bus.close();
  };
  bus.onmessage = ({ data }) => {
    if (data === "closed") {
      stop();
      onClose?.();
    } else send();
  };
  window.addEventListener("pagehide", stop);
  window.addEventListener("offline", send);
  return stop;
}
