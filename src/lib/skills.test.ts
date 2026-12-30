import { accessSync, constants, existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync(file, "utf8");
const names = (root: string) => readdirSync(root).filter(name => /^(chronicle|rpg)-/.test(name)).sort();
const skills = names(".agents/skills");

it("mantém os lançadores do Impeccable acessíveis aos hooks do Codex", () => {
  const launcher = ".agents/skills/impeccable/scripts/impeccable";
  const { hooks } = JSON.parse(read(".codex/hooks.json"));
  for (const event of ["PostToolUse", "Stop"]) {
    const entries = hooks[event].flatMap((group: { hooks: unknown[] }) => group.hooks);
    expect(entries).toContainEqual(expect.objectContaining({
      command: expect.stringContaining(`"${launcher}" hook`),
      commandWindows: expect.stringContaining(`"${launcher.replaceAll("/", "\\")}.cmd" hook`),
    }));
  }
  expect(existsSync(`${launcher}.cmd`)).toBe(true);
  accessSync(launcher, constants.X_OK);
});

it("mantém o roteador e os dois catálogos de skills alinhados", () => {
  expect(skills.length).toBeGreaterThan(0);
  expect(names(".codex/skills")).toEqual(skills);
  const router = read("AGENTS.md").split("## Roteador de skills")[1].split("\n## ")[0];
  const descriptions = new Set<string>();
  for (const name of skills) {
    const path = `.agents/skills/${name}/SKILL.md`;
    const skill = read(path);
    const alias = read(`.codex/skills/${name}/SKILL.md`);
    expect(router).toContain(`(${path})`);
    expect(alias).toContain(`(../../../${path})`);
    expect(alias.split("---")[1]).toEqual(skill.split("---")[1]);
    expect(skill).toContain(`name: ${name}\n`);
    if (name.startsWith("chronicle-")) expect(skill.trim().split("\n").length, path).toBeLessThanOrEqual(100);
    const description = skill.match(/^description: (.+)$/m)?.[1];
    expect(description, path).toBeTruthy();
    descriptions.add(description!);
  }
  expect(descriptions.size).toBe(skills.length);
});

it("resolve os anexos e caminhos locais a partir do arquivo que os cita", () => {
  for (const name of skills) {
    const dir = `.agents/skills/${name}`;
    for (const entry of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
      if (!entry.endsWith(".md")) continue;
      const file = resolve(dir, entry);
      for (const [, link, anchor] of read(file).matchAll(/\]\(([^)#\s]+)(?:#([^)]+))?\)/g)) {
        if (/^https?:/.test(link)) continue;
        const target = resolve(dirname(file), link);
        expect(existsSync(target), `${file} → ${link}`).toBe(true);
        if (anchor && target.endsWith(".md")) {
          const headings = [...read(target).matchAll(/^#+ (.+)$/gm)].map(([, title]) =>
            title.toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, "").replaceAll(" ", "-"));
          expect(headings, `${file} → ${link}#${anchor}`).toContain(anchor);
        }
      }
    }
  }
});

it("mantém os plugins oficiais e os modos de movimento no roteador", () => {
  const router = read("AGENTS.md");
  for (const id of ["superpowers:using-superpowers", "ponytail:ponytail"]) {
    expect(router).toContain(`\`${id}\``);
  }
  for (const mode of ["review", "audit", "find", "remove", "interrupt", "performance"]) {
    expect(router).toContain(`\`${mode}\``);
    expect(existsSync(`.agents/skills/improve-animations/${mode.toUpperCase()}.md`)).toBe(true);
  }
  for (const name of skills) {
    const text = read(`.agents/skills/${name}/SKILL.md`);
    expect(text, name).not.toMatch(/`(?:animate|animation-performance|interrupt-ui|review-animations|remove-animations)`/);
  }
});
