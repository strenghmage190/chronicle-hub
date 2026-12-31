// Atualiza a cópia local da prévia sem colocar os materiais do acervo no Git.
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const folder = process.argv[2];
if (!folder) throw Error("Informe a pasta da prévia com Atos.html e Ficha.html.");
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const acts = path.resolve(folder, "Atos.html");
const sheet = path.resolve(folder, "Ficha.html");
const art = new Map();
const media = /data:[\w/+.-]+;name=(\w+);base64,[A-Za-z0-9+/=]+/g;
for (const [uri, name] of fs.readFileSync(acts, "utf8").matchAll(media)) art.set(name, uri);

// Os dois módulos só precisam um do outro em execução. Sem rede no arquivo final.
function compile(name) {
  return ts.transpileModule(read("../../../../../src/components/character/" + name + ".ts"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 },
  }).outputText;
}
const rules = `(() => {
  const gamma = {}, creation = {};
  ((exports) => { ${compile("gamma")} })(gamma);
  ((exports, require) => { ${compile("gammaCreation")} })(creation, () => gamma);
  return {...creation, skills: gamma.skills, attributes: gamma.attributes, evaluate: gamma.evaluate, rollFace: gamma.rollFace};
})()`;
const css = ["base.css", "interaction.css", "art.css", "field.css"].map(read).join("\n");
const js = ["scene.js", "field.js", "art.js", "runtime.js"].map(read).join("\n");
// Só as gravuras usadas viajam com a prévia. Nas próximas montagens o próprio HTML é a fonte.
const previous = fs.readFileSync(acts, "utf8").match(/const engravings = (\{[^\n]+\});/);
const icons = process.argv[3]
  ? JSON.parse(fs.readFileSync(process.argv[3], "utf8")).icons
  : JSON.parse(previous?.[1] || "{}");
const subset = {};
for (const [, name] of js.matchAll(/"gi:([a-z0-9-]+)"/g)) {
  const icon = icons[name];
  if (!icon) throw Error("Falta a gravura de " + name);
  subset[name] = icon.body || icon;
}
const html = read("atos.tpl")
  .replace("@@styles@@", () => css)
  .replace("@@script@@", () => js)
  .replace('"@@engravings@@"', () => JSON.stringify(subset))
  .replace("@@rules@@", () => rules)
  .replace(/@@(\w+)@@/g, (_, name) => {
    if (!art.has(name)) throw Error("Mídia ausente na prévia local: " + name);
    return art.get(name);
  });
const original = fs.readFileSync(sheet, "utf8");
if (!original.includes('id="deck"')) throw Error("Prévia de ficha incompatível.");
const updated = original
  .replace(/<style id="vigilia-pavor">[\s\S]*?<\/style>/, "")
  .replace(/(#deck\[data-k="[012]"\] \.cast) b svg>g:first-child/g, "$1 span:not(.dread) b svg>g:first-child")
  .replace("<body", () => '<style id="vigilia-pavor">\n' + read("dread.css") + "</style><body");
if (!updated.includes('id="vigilia-pavor"')) throw Error("Não foi possível incluir o estilo do Pavor.");
fs.writeFileSync(acts, html);
fs.writeFileSync(sheet, updated);
