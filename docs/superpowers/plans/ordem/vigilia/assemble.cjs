const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
module.exports = function assemble(art, icons, site = false) {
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
  const js = ["scene.js", "field.js", "art.js", ...(site ? ["site.js"] : []), "runtime.js"]
    .map(read)
    .join("\n");
  const subset = {};
  for (const [, name] of js.matchAll(/"gi:([a-z0-9-]+)"/g)) {
    const icon = icons[name];
    if (!icon) throw Error("Falta a gravura de " + name);
    subset[name] = icon.body || icon;
  }
  return read("atos.tpl")
    .replace("@@styles@@", () => css)
    .replace("@@script@@", () => js)
    .replace('"@@engravings@@"', () => JSON.stringify(subset))
    .replace("@@rules@@", () => rules)
    .replace(/@@(\w+)@@/g, (_, name) => {
      if (!art.has(name)) throw Error("Mídia ausente na prévia local: " + name);
      return art.get(name);
    });
};
