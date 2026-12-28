import { expect, it } from "vitest";
import { letters, markRead, sendLetter, thread } from "./ordemLetters";

it("mantém leitura independente entre agentes e versões", () => {
  const box = letters("arquivo");
  const read = markRead(box, box[0].id, true);
  expect(read[0].read).toBe(true);
  expect(read[1]).toBe(box[1]);
  expect(box[0].read).toBe(false);
  expect(letters("vigilia")[0].body).not.toBe(box[0].body);
  expect(markRead(read, read[0].id, false)).toEqual(box);
});

it("responde ao remetente original sem misturar bilhetes do mesmo agente", () => {
  const box = letters("legado");
  const first = box[0];
  const sent = sendLetter(box, first.agent, " Outra conversa ");
  const next = sendLetter(sent, 1, "  Resposta  ", first.id);
  expect(next[0]).toMatchObject({ body: "Resposta", agent: first.agent, outgoing: true, read: true });
  expect(thread(next, next[0])).toEqual([first, next[0]]);
  expect(thread(next, first)).toEqual([first, next[0]]);
  expect(thread(next, sent[0])).toEqual([sent[0]]);
});

it("não envia texto vazio nem redireciona resposta sem origem", () => {
  expect(sendLetter([], 0, "   ")).toEqual([]);
  expect(sendLetter([], 0, "Oi", 42)).toEqual([]);
  expect(sendLetter([], 0, "Oi")[0].agent).toBe(0);
});
