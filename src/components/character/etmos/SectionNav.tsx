import { sectionLabels } from "./sections";

export function SectionNav<T extends keyof typeof sectionLabels>({ sections, current, select, label }: {
  sections: readonly T[];
  current: T;
  select: (section: T) => void;
  label: string;
}) {
  return (
    <nav className="ec-nav" aria-label={label}>
      {sections.map(section => (
        <button type="button" key={section} aria-current={current === section ? "page" : undefined}
          onClick={() => select(section)}>
          {sectionLabels[section]}
        </button>
      ))}
    </nav>
  );
}
