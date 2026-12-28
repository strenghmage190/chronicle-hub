import { createContext, useContext } from "react";
export type Annotation = {
  id: string;
  field: string;
  text: string;
  author: string;
  title: string;
};
export const Annotations = createContext<{
  notes: Annotation[];
  changed: string[];
}>({ notes: [], changed: [] });
export function FieldAnnotations({ field }: { field: string }) {
  const { notes, changed } = useContext(Annotations);
  const rows = notes.filter((row) => row.field === field);
  return (
    <>
      {changed.includes(field) && (
        <small className="wiki-field-changed">Em edição</small>
      )}
      {rows.length > 0 && (
        <aside className="wiki-margin-notes">
          <strong>Só Mestres</strong>
          {rows.map((row) => (
            <details key={row.id}>
              <summary>
                {row.title} · {row.author}
              </summary>
              <p className="whitespace-pre-wrap">{row.text}</p>
            </details>
          ))}
        </aside>
      )}
    </>
  );
}
