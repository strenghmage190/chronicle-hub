import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { test, expect } from "vitest";
import { GalleryViewer } from "./GalleryViewer";

const images = [
  { id: "a", caption: "Primeira", url: "/one.webp" },
  { id: "b", caption: "Segunda", url: "/two.webp" },
];
function view(id: string, editing: boolean) {
  return renderToStaticMarkup(
    createElement(GalleryViewer, {
      id,
      images,
      select: () => {},
      close: () => {},
      onSetAvatar: editing ? () => {} : undefined,
      onSetCover: editing ? () => {} : undefined,
    }),
  );
}
test("galeria segue o id atual e deixa de mostrar a imagem revogada", () => {
  expect(view("b", false)).toContain("Galeria · 2 de 2");
  expect(view("a", false)).toContain("Próxima imagem");
  expect(view("removed", false)).toBe("");
});
test("controles de edição não aparecem em leitura", () => {
  expect(view("a", false)).not.toContain("Usar como capa");
  expect(view("a", true)).toContain("Usar como retrato");
  expect(view("a", true)).not.toContain("Projetar na mesa");
});

test("oferece apresentação e compara com o retrato sem revelar a legenda reservada", () => {
  const html = renderToStaticMarkup(
    createElement(GalleryViewer, {
      images: images.map((i) => ({ ...i, privateCaption: "Segredo" })),
      id: "a",
      select: () => {},
      close: () => {},
      portraitUrl: "/images/old.webp",
    }),
  );
  expect(html).toContain("Iniciar apresentação");
  expect(html).toContain("Comparar com retrato");
  expect(html).not.toContain("Segredo");
});

import { GalleryComparison } from "./GalleryViewer";
import { GalleryPhoto } from "./GalleryPhoto";

test("divisor começa no centro e expõe os dois textos alternativos", () => {
  const result = renderToStaticMarkup(
    createElement(GalleryComparison, {
      image: { ...images[0], alt: "Vila à noite" },
      reference: { ...images[1], alt: "Vila de dia" },
    }),
  );
  expect(result).toContain('aria-label="Divisor da comparação"');
  expect(result).toContain('value="50"');
  expect(result).toContain('alt="Vila à noite"');
  expect(result).toContain('alt="Vila de dia"');
});

test("miniaturas mantêm focos distintos e indicam endereço inválido", () => {
  const render = (url: string) =>
    renderToStaticMarkup(
      createElement(GalleryPhoto, {
        image: {
          ...images[0],
          url,
          desktop: { x: 0, y: 15, zoom: 120 },
          mobile: { x: 97, y: 0, zoom: 100 },
        },
      }),
    );
  expect(render("/images/a.webp")).toContain("--small-focus:97% 0%");
  expect(render("/images/a.webp")).toContain("--large-focus:0% 15%");
  expect(render("inválido")).toContain("Imagem indisponível");
});
