import { it, expect } from "vitest";
import { wikiSounds } from "./wikiSounds";
it("filtra sons sem acesso seguro e mantém o modo de reprodução", () => {
  const sound = { label: "Trovão", url: "/audio/thunder.mp3", loop: false };
  expect(
    wikiSounds([
      null,
      ...[
        "http://example.org",
        "/audio/../private",
        "/audio/%2e%2e/secret",
        "https://user:pass@example.org",
      ].map((url) => ({ ...sound, url })),
      { ...sound, private: true },
    ]),
  ).toEqual([sound]);
  expect(wikiSounds(Array(15).fill({ ...sound, loop: true }))).toHaveLength(12);
  expect(wikiSounds(undefined)).toEqual([]);
});
