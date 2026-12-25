import { expect, it } from "vitest";
import { projectTv } from "./projection";

it("projeta só texto e mídia públicos mesmo com objetos aninhados", () => {
  const hidden = "não projetar";
  const frame = projectTv(
    { inviteCode: hidden },
    {
      active: true,
      title: "Névoa",
      triggeredBy: hidden,
      imageUrl: "javascript:alert(1)",
      tarot: [{ id: "lua", private: hidden }],
    },
    {
      active: true,
      entries: [
        { name: "José", notes: hidden, npcId: hidden },
        { name: { private: hidden } },
      ],
      turnIndex: 0,
    },
    { playing: false, url: "https://example.org/som" },
    { label: "Força", details: { hidden }, rollerUid: hidden },
  );
  expect(JSON.stringify(frame)).not.toContain(hidden);
  expect(frame.turn?.current).toBe(0);
  expect(frame.scene?.imageUrl).toBeNull();
  expect(frame.scene?.title).toBe("Névoa");
  expect(frame.audio).toBeNull();
});

it("não transmite sussurro, rolagem secreta ou cena encerrada", () => {
  const frame = projectTv(
    {},
    { active: true, targetUid: "x" },
    undefined,
    undefined,
    { isSecret: true },
  );
  expect(frame).toMatchObject({
    scene: null,
    roll: null,
    turn: null,
    audio: null,
  });
  expect(projectTv({}, { active: false, title: "oculto" }).scene).toBeNull();
});
