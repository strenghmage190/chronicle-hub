import { expect, it } from "vitest";
import {
  campaignImages,
  localExpiry,
  uniqueUploads,
  uploadGalleryBatch,
  wikiCrop,
} from "./wikiMedia";
import { wikiStyle } from "@/lib/wiki/wikiStyle";

it("mantém o recorte antigo do retrato e permite ajustar só a capa", () => {
  const original = wikiStyle({ x: 0, y: 72, zoom: 110 });
  const adjusted = wikiStyle({ ...original, x: 20, zoom: 200 });
  expect(wikiCrop(adjusted, true)).toMatchObject({
    objectPosition: "0% 72%",
    transform: "scale(1.1)",
  });
  expect(wikiCrop(adjusted)).toMatchObject({
    objectPosition: "20% 72%",
    transform: "scale(2)",
  });
  expect(adjusted).toMatchObject({
    portraitX: 0,
    portraitY: 72,
    portraitZoom: 110,
  });
  expect(
    wikiStyle({ portraitX: -1, portraitY: 120, portraitZoom: 999 }),
  ).toMatchObject({ portraitX: 0, portraitY: 100, portraitZoom: 200 });
});

it("mostra só imagens públicas válidas, sem duplicatas ou dados restritos", () => {
  const url = "/images/capa.webp";
  const gallery = [
    { id: "a", caption: "Descrição", url: "/images/a.webp" },
    { id: "b", caption: "Restrita", recipients: [], url: "/images/b.webp" },
    {
      id: "c",
      caption: "Temporária",
      expiresAt: "2029-01-01",
      url: "/images/c.webp",
    },
  ];
  const row = { id: "1", name: "Praça", coverUrl: url, gallery };
  expect(
    campaignImages({
      npc: [
        {
          ...row,
          visibilityState: "partial",
          avatarUrl: "/images/oculto.webp",
        },
      ],
      location: [
        { ...row, isVisible: true, imageUrl: "http://invalida" },
        { ...row, id: "2", isVisible: true, name: "Acervo duplicado" },
        {
          ...row,
          id: "3",
          isVisible: true,
          archived: "trash",
          imageUrl: "/images/apagada.webp",
        },
      ],
      faction: [{ ...row, isVisible: false, crestUrl: "/images/privada.webp" }],
    }),
  ).toEqual([
    { url, name: "Praça" },
    { url: "/images/a.webp", name: "Praça" },
  ]);
});

it("converte prazos UTC para a hora local sem mudar o instante", () => {
  const utc = "2027-02-10T20:20:00.000Z";
  expect(new Date(localExpiry(utc)).toISOString()).toBe(utc);
  expect(localExpiry(undefined)).toBe("");
  expect(localExpiry("inválido")).toBe("");
});

it("elimina arquivos idênticos mesmo se renomeados e limita por vagas", async () => {
  const files = ["abc", "abc", "def", "ghi"].map(
    (data, i) => new File([data], i + ".png", { type: "image/png" }),
  );
  const accepted = await uniqueUploads(files, 2);
  expect(accepted.map((file) => file.name)).toEqual(["0.png", "2.png"]);
});

it("envia três imagens simultâneas, preserva ordem e continua após uma falha", async () => {
  const files = Array.from(
    { length: 7 },
    (_, i) => new File(["img"], String(i)),
  );
  let running = 0,
    peak = 0;
  const urls = await uploadGalleryBatch(
    files,
    async (file) => {
      running++;
      peak = Math.max(peak, running);
      await new Promise((resolve) =>
        setTimeout(resolve, file.name === "0" ? 10 : 1),
      );
      running--;
      if (file.name === "2") throw Error("falha");
      return "/images/" + file.name + ".webp";
    },
    () => true,
  );
  expect(peak).toBe(3);
  expect(urls).toEqual([0, 1, 3, 4, 5, 6].map((i) => "/images/" + i + ".webp"));
});

import { orderAlbums, cropBounds } from "./wikiMedia";
it("ordena álbuns sem trocar a sequência interna nem deslocar imagens avulsas", () => {
  const images = ["A", "", "B", " A ", "B", "C"].map((album, index) => ({
    album,
    index,
  }));
  expect(orderAlbums(images, ["C", "A", "B"]).map((i) => i.index)).toEqual([
    5, 1, 0, 3, 2, 4,
  ]);
  expect(images[0].album).toBe("A");
});
it("recorta na orientação final e respeita limites livres e proporções", () => {
  expect(
    cropBounds(800, 400, {
      turn: 1,
      ratio: 1,
      x: 100,
      y: 100,
      width: 50,
      height: 10,
    }),
  ).toEqual({ x: 200, y: 600, width: 200, height: 200 });
  expect(
    cropBounds(800, 400, {
      turn: 0,
      ratio: 0,
      x: 0,
      y: 50,
      width: 50,
      height: 20,
    }),
  ).toEqual({ x: 0, y: 160, width: 400, height: 80 });
});

import {
  galleryMatches,
  galleryUsage,
  npcPortrait,
  patchGallery,
} from "./wikiMedia";
import { galleryMetadata } from "@/lib/wiki/galleryMetadata";
const reference = {
  id: "r",
  url: "/images/r.webp",
  caption: "Salão",
  album: "Refúgio",
  category: "Prédio",
  alt: "Janela azul",
  bytes: 1024,
  portraitFor: "dead" as const,
};

it("busca legenda, álbum e categoria sem acentos, sem indexar legenda privada", () => {
  for (const query of ["salao", "REFUGIO", "Prédio", "janela"])
    expect(galleryMatches(reference, query)).toBe(true);
  expect(
    galleryMatches({ ...reference, privateCaption: "segredo" }, "segredo"),
  ).toBe(false);
});

it("conta URLs únicas com e sem tamanho conhecido e identifica repetidas", () => {
  expect(
    galleryUsage([
      reference,
      { ...reference, id: "b" },
      { id: "c", url: "/images/c.webp", caption: "" },
    ]),
  ).toEqual({ bytes: 1024, unknown: 1, duplicates: new Set([reference.url]) });
});

it("troca retrato por estado só com imagem pública e mantém a seleção exclusiva", () => {
  const gallery = [
    reference,
    { ...reference, id: "b", portraitFor: "alive" as const },
  ];
  const article = { id: "n", name: "N", gallery, status: "dead" as const };
  expect(npcPortrait(article)).toEqual(reference);
  expect(
    npcPortrait({ ...article, gallery: [{ ...reference, recipients: ["a"] }] }),
  ).toBeUndefined();
  expect(npcPortrait({ ...article, status: undefined })).toBeUndefined();
  expect(
    npcPortrait({
      ...article,
      gallery: patchGallery(gallery, ["b"], { portraitFor: "dead" }),
    })?.id,
  ).toBe("b");
});

it("aplica edição coletiva por id, preservando escopo, legenda privada e originais", () => {
  const list = [
    reference,
    { ...reference, id: "b", privateCaption: "Mestre" },
    { ...reference, id: "c" },
  ];
  const next = patchGallery(list, ["r", "b"], {
    caption: "Nova",
    recipients: ["p"],
    album: "Coleção",
  });
  expect(next[1]).toMatchObject({
    caption: "Nova",
    privateCaption: "Mestre",
    recipients: ["p"],
    album: "Coleção",
  });
  expect(next[2]).toBe(list[2]);
  expect(list[0].caption).toBe("Salão");
});

it("limita metadados públicos, mantém foco zero e omite ausências", () => {
  expect(
    galleryMetadata({ id: "x", url: "/images/a.webp", caption: "" }),
  ).toEqual({});
  expect(
    galleryMetadata({
      ...reference,
      privateCaption: "Mestre",
      desktop: { x: 0, y: 101, zoom: 900 },
      mobile: { x: 32, y: 0, zoom: 130 },
      bytes: -1,
    }),
  ).toEqual({
    alt: reference.alt,
    category: reference.category,
    portraitFor: "dead",
    desktop: { x: 0, y: 100, zoom: 200 },
    mobile: { x: 32, y: 0, zoom: 130 },
  });
});
