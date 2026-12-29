import { expect, it } from "vitest";
import type { CampaignMember, CampaignPlayerWhisper } from "@/lib/v5/types";
import type { GmLetter } from "@/lib/firebase/live";
import { thread } from "../devkit/ordemLetters";
import { mailbox } from "./ordemMailbox";

const members = ["a", "b"].map(uid => ({ uid, displayName: "Ana", role: "player" } as CampaignMember));
const older = { id: "old", senderUid: "a", message: "Ponte", characterName: "Lia", readByGm: false } as CampaignPlayerWhisper;
const sent = { id: "letter", recipientUid: "a", root: "player:old", message: "Onde?" } as GmLetter;
const answer = { ...older, id: "new", replyTo: "letter", message: "No rio" };

it("preserva a conversa antiga e separa homônimos mesmo após reordenar a equipe", () => {
  for (const roster of [members, [...members].reverse(), members]) {
    const { ids, box } = mailbox(roster, [answer, { ...answer, senderUid: "b" }, older], [sent]);
    const first = box.find(m => m.live?.key === "old")!;
    expect(ids[first.agent]).toBe("a");
    expect(thread(box, first).map(m => m.body).sort()).toEqual(["No rio", "Onde?", "Ponte"]);
    expect(first.read).toBe(false);
  }
});

it("mantém a leitura de bilhetes de ex-integrantes sem redirecionar a resposta", () => {
  const { box } = mailbox(members.slice(1), [older], []);
  expect(box[0]).toMatchObject({ agent: -1, live: { uid: "a", name: "Lia" } });
});
