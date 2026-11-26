import { describe, expect, it } from "vitest";
import {
  exportDocumentToEcdiseCard,
  isValidEcdiseUrl,
  parseEcdiseImportPayload,
} from "./ecdise";

describe("Arquivo-Ecdise Bridge", () => {
  it("strips hidden descriptions, UV images, and lock passwords from single cards", () => {
    const rawCard = {
      id: "card-42",
      title: "Dossiê da Mansão",
      image_url: "https://res.cloudinary.com/demo/image/upload/doc.webp",
      image_uv_url: "https://secret.example/uv.png",
      description_public: "Texto público encontrado na gaveta.",
      description_hidden: "SEGREDO DO MESTRE QUE NÃO DEVE VAZAR",
      lock_password: "1234",
      audio_hidden_url: "https://secret.example/audio.mp3",
      tags: ["documento", "mansão"],
      is_hidden: false,
      is_locked: false,
    };

    const result = parseEcdiseImportPayload(JSON.stringify(rawCard));
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      title: "Dossiê da Mansão",
      description: "Texto público encontrado na gaveta.",
      imageUrl: "https://res.cloudinary.com/demo/image/upload/doc.webp",
      tags: ["documento", "mansão"],
      source: "ecdise",
      sourceCardId: "card-42",
    });
    expect(JSON.stringify(result[0])).not.toContain("SEGREDO");
    expect(JSON.stringify(result[0])).not.toContain("uv.png");
    expect(JSON.stringify(result[0])).not.toContain("1234");
  });

  it("filters hidden/locked cards from CaseBackupPayload unless includeHidden=true", () => {
    const backup = {
      version: 1,
      cards: [
        { id: "c1", title: "Carta Pública", description_public: "Visível", is_hidden: false },
        { id: "c2", title: "Carta Secreta", description_public: "Oculta", is_hidden: true },
        { id: "c3", title: "Cofre Trancado", description_public: "Trancada", is_locked: true },
      ],
    };

    expect(parseEcdiseImportPayload(backup).map((c) => c.title)).toEqual(["Carta Pública"]);
    expect(parseEcdiseImportPayload(backup, { includeHidden: true })).toHaveLength(3);
  });

  it("exports Hub document back to InvestigationCard JSON", () => {
    const exported = exportDocumentToEcdiseCard({
      id: "doc-9",
      campaignId: "camp-1",
      title: "Bilhete Rasgado",
      description: "Encontrado no bolso do suspeito.",
      imageUrl: "https://example.com/note.jpg",
      tags: ["pista"],
      source: "hub",
      sourceCardId: null,
      submittedBy: "u1",
      submittedByName: "Xandy",
      isVisible: true,
    });
    expect(exported.title).toBe("Bilhete Rasgado");
    expect(exported.is_hidden).toBe(false);
    expect(exported.metadata.source).toBe("chronicle-hub");
  });

  it("validates only http/https URLs", () => {
    expect(isValidEcdiseUrl("https://arquivo-ecdise.vercel.app/case/123")).toBe(true);
    expect(isValidEcdiseUrl("javascript:alert(1)")).toBe(false);
    expect(isValidEcdiseUrl("")).toBe(false);
  });
});
