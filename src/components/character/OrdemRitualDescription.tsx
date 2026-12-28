import { renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";

import { splitOrdemRitualDescription } from "@/lib/systems/ordemRitualParser";

export function OrdemRitualDescription({ text }: { text: string }) {
  const { base, versions } = splitOrdemRitualDescription(text);
  return (
    <div className="space-y-2">
      {base && <p className="whitespace-pre-wrap">{renderCompendiumRuleText(base)}</p>}
      {versions.map((version, index) => (
        <section key={index} className="rounded-[var(--radius-control)] border border-[var(--border)] px-2 py-1.5">
          <h4 className="text-sm font-semibold">{renderCompendiumRuleText(version.label + version.suffix)}</h4>
          {version.text && <p className="whitespace-pre-wrap">{renderCompendiumRuleText(version.text)}</p>}
        </section>
      ))}
    </div>
  );
}
