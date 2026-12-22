import { describe, expect, it } from "vitest";
import {
  buildQuillStats,
  isAllowedModel3DUrl,
  parseQuillDocument,
} from "./quillBlocks";

describe("quillBlocks", () => {
  it("validates 3D model URLs strictly", () => {
    expect(isAllowedModel3DUrl("https://cdn.example.com/relic.glb")).toBe(true);
    expect(isAllowedModel3DUrl("/models/chalice.gltf")).toBe(true);
    expect(isAllowedModel3DUrl("/assets/dice.glb?v=2")).toBe(true);

    expect(isAllowedModel3DUrl("http://insecure.com/a.glb")).toBe(false);
    expect(isAllowedModel3DUrl("javascript:alert(1).glb")).toBe(false);
    expect(isAllowedModel3DUrl("/models/../secret.glb")).toBe(false);
    expect(isAllowedModel3DUrl("https://cdn.example.com/file.exe")).toBe(false);
  });

  it("parses headings, paragraphs, audio/sfx cues, and 3d tags", () => {
    const blocks = parseQuillDocument(`
# Prólogo na Catedral

A chuva batia nos vitrais.

[audio: https://audio.example.com/rain.mp3 | Chuva Noturna]
[sfx: /audio/thunder.mp3 | Trovão]
[3d: https://cdn.example.com/ring.glb | Anel do Príncipe]
[3d: http://bad.example.com/bad.glb | Inválido]
`);

    expect(blocks).toEqual([
      { kind: "heading", level: 1, text: "Prólogo na Catedral" },
      { kind: "paragraph", text: "A chuva batia nos vitrais." },
      { kind: "audio", url: "https://audio.example.com/rain.mp3", label: "Chuva Noturna" },
      { kind: "sfx", url: "/audio/thunder.mp3", label: "Trovão" },
      { kind: "model3d", url: "https://cdn.example.com/ring.glb", label: "Anel do Príncipe" },
      { kind: "paragraph", text: "[3d: http://bad.example.com/bad.glb | Inválido]" },
    ]);
  });

  it("computes reading stats accurately", () => {
    const stats = buildQuillStats(
      "# Capítulo 1\n\nUm dois três quatro cinco.\n\n[audio: /audio/a.mp3 | Som]\n[sfx: /audio/b.mp3 | Sfx]"
    );
    expect(stats.words).toBe(7);
    expect(stats.readingMinutes).toBe(1);
    expect(stats.audioTriggers).toBe(1);
    expect(stats.sfxTriggers).toBe(1);
    expect(stats.models3d).toBe(0);
  });
});
