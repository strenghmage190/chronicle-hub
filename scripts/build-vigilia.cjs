// Só arquivos públicos e fontes do projeto entram no site. Os recortes da prévia local ficam de fora.
const fs = require("node:fs");
const assemble = require("../docs/superpowers/plans/ordem/vigilia/assemble.cjs");
const icons = require("../docs/superpowers/plans/ordem/vigilia/icons.json");
const font = (name, weight = "wght") => {
  const pkg = weight === "wght" ? "@fontsource-variable" : "@fontsource";
  const file = require.resolve(`${pkg}/${name}/files/${name}-latin-${weight}-normal.woff2`);
  return "data:font/woff2;base64," + fs.readFileSync(file).toString("base64");
};
const art = new Map(
  Object.entries({
    title: font("anton", 400),
    space: font("space-grotesk"),
    hand: font("caveat", 600),
    mono: font("jetbrains-mono"),
    stars: "/assets/ordem-gamma/circulo.webp",
    paper: "/assets/ordem-gamma/carvao.webp",
    abyss: "/assets/ordem-gamma/abismo.webp",
    manila: "/assets/ordem-gamma/manila.webp",
    door: "/images/ordem/papers/lab-porta.webp",
    mata: "/images/ordem/papers/lab-bosque.webp",
    artCI: "/images/ordem/papers/lab-mata.webp",
    quadro: "/images/ordem/papers/lab-quadro.webp",
    relogio: "/images/ordem/papers/lab-relogio.webp",
  }),
);
for (const url of art.values()) if (url.startsWith("/")) fs.accessSync("public" + url);
for (const key of ["CA", "CO", "LU", "LE", "ME", "PO", "RA", "TE", "LB", "LA"]) art.set("art" + key, "");
fs.writeFileSync("public/vigilia-atos.html", assemble(art, icons, true));
