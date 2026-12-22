import { describe, expect, it } from "vitest";
import {
  canViewSpoiler,
  extractVariantsFromText,
  getLatestPublishedSessionNumber,
  normalizeSpotifyEmbedUrl,
  parseDialogueBlock,
  parseMediaEmbedBlock,
  parseRadarBlock,
  parseRollableTableBlock,
  rollOnTable,
  runWikiTerminalCommand,
  type TerminalEntryRef,
} from "./wikiBlocks";

describe("wikiBlocks", () => {
  it("interpreta blocos de radar com valores e máximos", () => {
    const radar = parseRadarBlock("Influência", [
      "Política: 4/5",
      "Submundo: 2/5",
      "Oculto: 5/5",
      "Invalido sem numero",
    ]);
    expect(radar.title).toBe("Influência");
    expect(radar.axes).toEqual([
      { label: "Política", value: 4, max: 5 },
      { label: "Submundo", value: 2, max: 5 },
      { label: "Oculto", value: 5, max: 5 },
    ]);
  });

  it("interpreta diálogos com timestamp opcional", () => {
    const dlg = parseDialogueBlock("Fita #04", [
      "[00:12] Veríssimo: Mantenham a calma.",
      "Agatha: O sinal voltou.",
    ]);
    expect(dlg.title).toBe("Fita #04");
    expect(dlg.lines).toEqual([
      { speaker: "Veríssimo", text: "Mantenham a calma.", timestamp: "00:12" },
      { speaker: "Agatha", text: "O sinal voltou." },
    ]);
  });

  it("interpreta e rola tabelas com RNG determinístico", () => {
    const table = parseRollableTableBlock("d6 Boatos do Porto", [
      "1-2 | Navio fantasma atracado",
      "3-4 | Caça do Xerife",
      "5-6 | Carga selada desaparecida",
    ]);
    expect(table.die).toBe(6);
    expect(rollOnTable(table, () => 3)).toEqual({
      roll: 3,
      row: { min: 3, max: 4, text: "Caça do Xerife" },
    });
  });

  it("valida embeds de Spotify e áudio com segurança", () => {
    expect(normalizeSpotifyEmbedUrl("https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT")).toBe(
      "https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT"
    );
    expect(normalizeSpotifyEmbedUrl("https://evil.example.com/track/1234567890")).toBeNull();
    expect(parseMediaEmbedBlock("audio", "Chuva", ["javascript:alert(1)"])).toBeNull();
    expect(parseMediaEmbedBlock("audio", "Chuva", ["/audio/rain.mp3"])).toEqual({
      kind: "audio",
      label: "Chuva",
      url: "/audio/rain.mp3",
    });
  });

  it("controla spoilers progressivos por sessão publicada e modo tela compartilhada", () => {
    const latest = getLatestPublishedSessionNumber([
      { sessionNumber: 1, isPublished: true },
      { sessionNumber: 3, isPublished: true },
      { sessionNumber: 5, isPublished: false },
    ]);
    expect(latest).toBe(3);
    expect(canViewSpoiler(3, latest, false)).toBe(true);
    expect(canViewSpoiler(4, latest, false)).toBe(false);
    expect(canViewSpoiler(4, latest, true, false)).toBe(true);
    expect(canViewSpoiler(4, latest, true, true)).toBe(false);
  });

  it("separa variantes sem afetar outros blocos diretiva", () => {
    const raw = [
      "Texto base.",
      "",
      ":::radar Perfil",
      "Força: 3/5",
      ":::",
      "",
      ":::variante Pós-Ritual",
      "Agora carrega a marca.",
      ":::",
    ].join("\n");

    const { baseText, variants } = extractVariantsFromText(raw);
    expect(baseText).toContain(":::radar Perfil");
    expect(baseText).not.toContain("Agora carrega a marca.");
    expect(variants).toEqual([
      { id: "var-1", name: "Pós-Ritual", content: "Agora carrega a marca." },
    ]);
  });

  it("executa comandos do terminal respeitando registros restritos", () => {
    const entries: TerminalEntryRef[] = [
      { kind: "npc", id: "1", name: "Helena", subtitle: "Toreador", summary: "Segredo secreto", restricted: true },
      { kind: "location", id: "2", name: "Elísio", subtitle: "Museu", summary: "Território neutro." },
    ];

    const restrictedCat = runWikiTerminalCommand("cat Helena", entries);
    expect(restrictedCat.lines.join("\n")).toContain("ACESSO RESTRITO");
    expect(restrictedCat.lines.join("\n")).not.toContain("Segredo secreto");

    const searchSecret = runWikiTerminalCommand("search secreto", entries);
    expect(searchSecret.lines[0]).toContain("Nenhuma correspondência");

    const openLoc = runWikiTerminalCommand("open Elísio", entries);
    expect(openLoc.openTarget?.id).toBe("2");
  });
});
