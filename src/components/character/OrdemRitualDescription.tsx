import { renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";

const versionHeading = /^[ \t]*(?:\*\*)?(Discente|Verdadeir[oa])((?:[ \t]+(?:\([^\n)]*\)|·[^\n:]*))?)[ \t]*(?:\*\*)?:[ \t]*(?:\*\*)?/gim;

export function OrdemRitualDescription({ text }: { text: string }) {
  const headings = Array.from(text.matchAll(versionHeading));
  const base = text.slice(0, headings[0]?.index ?? text.length).trim();
  return (
    <div className="space-y-2">
      {base && <p className="whitespace-pre-wrap">{renderCompendiumRuleText(base)}</p>}
      {headings.map((heading, index) => {
        const start = heading.index + heading[0].length;
        const effect = text.slice(start, headings[index + 1]?.index ?? text.length).trim();
        return (
          <section key={heading.index} className="rounded-[var(--radius-control)] border border-[var(--border)] px-2 py-1.5">
            <h4 className="text-sm font-semibold">{renderCompendiumRuleText(heading[1] + heading[2])}</h4>
            {effect && <p className="whitespace-pre-wrap">{renderCompendiumRuleText(effect)}</p>}
          </section>
        );
      })}
    </div>
  );
}
