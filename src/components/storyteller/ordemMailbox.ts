import type { CampaignMember, CampaignPlayerWhisper } from "@/lib/v5/types";
import type { GmLetter } from "@/lib/firebase/live";
import type { Letter } from "../devkit/ordemLetters";

export function mailbox(members: CampaignMember[], incoming: CampaignPlayerWhisper[], sent: GmLetter[]) {
  const recipients = members.filter(m => m.role === "player");
  const ids = recipients.map(m => m.uid);
  const labels = recipients.map(m => m.displayName.trim() || "Jogador");
  const names = labels.map((name, i) => labels.indexOf(name) === labels.lastIndexOf(name)
    ? name : name + " · " + ids[i].slice(-6));
  const roots = new Map(sent.map(m => [m.id, m]));
  const items = [
    ...incoming.map(m => {
      const parent = m.replyTo && roots.get(m.replyTo);
      return { uid: m.senderUid, key: m.id, body: m.message, outgoing: false, read: m.readByGm,
        root: parent && parent.recipientUid === m.senderUid ? parent.root : "player:" + m.id,
        name: m.characterName || m.senderName, time: m.createdAt };
    }),
    ...sent.map(m => ({ uid: m.recipientUid, key: m.id, body: m.message, outgoing: true, read: true,
      root: m.root, name: "", time: m.createdAt })),
  ];
  const millis = (time: unknown) => (time as { toMillis?: () => number })?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
  items.sort((a,b) => millis(b.time) - millis(a.time));
  const box: Letter[] = items.map((item, index) => ({
    id: items.length - index, agent: ids.indexOf(item.uid), body: item.body,
    read: item.read, outgoing: item.outgoing, root: item.root,
    live: { uid: item.uid, key: item.key, name: item.name },
  }));
  return { ids, names, box };
}
