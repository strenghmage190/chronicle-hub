import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { EntityGallery } from "./EntityGallery";
import { GalleryBatch } from "./GalleryBatch";

vi.mock("@/components/ui/ImageUpload", () => ({ ImageUpload: () => null }));
vi.mock("./CampaignImages", () => ({ CampaignImages: () => null }));
vi.mock("./GalleryUpload", () => ({ GalleryUpload: () => null }));

const image = {
  id: "a",
  caption: "Noite",
  alt: "Janelas da mansão",
  album: "Domínio",
  category: "Pista",
  privateCaption: "Segredo",
  url: "/images/a.webp",
  bytes: 4096,
};

it("leitura mantém a descrição independente da legenda e oculta os controles e dados do Mestre", () => {
  const html = renderToStaticMarkup(
    createElement(EntityGallery, { images: [image], editMode: false }),
  );
  expect(html).toContain('alt="Janelas da mansão"');
  expect(html).toContain("Noite");
  expect(html).toContain("Domínio · Pista");
  expect(html).not.toMatch(
    /Segredo|Selecionar imagem|Armazenamento estimado|Texto alternativo/,
  );
});

it("edição identifica duplicatas sem contar o arquivo duas vezes e oferece alvos de álbum", () => {
  const html = renderToStaticMarkup(
    createElement(EntityGallery, {
      images: [image, { ...image, id: "b" }],
      editMode: true,
      npc: true,
      onChange: () => {},
    }),
  );
  expect(html).toContain('data-album="Domínio"');
  expect(html).toContain("Imagem repetida");
  expect(html).toContain("4 KB");
  expect(html).toContain("Selecionar imagem 2");
  expect(html).toContain("Usar como retrato quando");
});

it("oferece permissões em lote apenas no editor da galeria reservada", () => {
  const render = (restricted: boolean) =>
    renderToStaticMarkup(
      createElement(GalleryBatch, {
        count: 2,
        clear: () => {},
        apply: () => {},
        access: restricted ? () => "Destinatários" : undefined,
        list: "albums",
      }),
    );
  expect(render(false)).not.toContain("Substituir permissões");
  expect(render(true)).toContain("Destinatários");
  expect(render(true)).toContain("Restringir ao Mestre");
});
