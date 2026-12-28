import { mentionDraft, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { readGrid, writeGrid } from "@/lib/wiki/narrative";

const control = "min-h-11 px-2 font-sans text-xs hover:underline";

export function NarrativeFields({
  text,
  targets,
  change,
}: {
  text: string;
  targets: WikiMentionTarget[];
  change: (text: string) => void;
}) {
  const lines = text.split("\n");
  const fields = [];
  for (let i = 0; i < lines.length; i++) {
    const start = i;
    const task = lines[i].match(/^(\s*[-*]\s+\[)([ xX])\]\s+(.*)/);
    if (task) {
      fields.push(
        <label
          key={i}
          className="flex min-h-11 cursor-pointer items-center gap-3 text-sm [overflow-wrap:anywhere]"
        >
          <input
            type="checkbox"
            checked={task[2] !== " "}
            onChange={(e) => {
              const next = lines.slice();
              const pos = task[1].length;
              next[start] =
                next[start].slice(0, pos) +
                (e.target.checked ? "x" : " ") +
                next[start].slice(pos + 1);
              change(next.join("\n"));
            }}
          />
          {mentionDraft(task[3], targets).text}
        </label>,
      );
      continue;
    }
    const grid = readGrid(lines, i);
    if (!grid) continue;
    const { rows, end } = grid;
    const save = (updated: string[][]) =>
      change(
        [
          ...lines.slice(0, start),
          writeGrid(updated),
          ...lines.slice(end),
        ].join("\n"),
      );
    fields.push(
      <details key={start} open className="min-w-0">
        <summary className="min-h-11 cursor-pointer py-3 font-sans text-xs">
          Editar tabela · linha {start + 1}
        </summary>
        <div className="chronicle-scroll overflow-auto">
          <table>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => {
                    const draft = mentionDraft(cell, targets);
                    return (
                      <td key={c}>
                        <input
                          aria-label={`Linha ${r + 1}, coluna ${c + 1}`}
                          className="input-dark min-h-11 w-36 px-2 text-sm"
                          value={draft.text}
                          onChange={(e) =>
                            save(
                              rows.map((line, y) =>
                                y === r
                                  ? line.map((v, x) =>
                                      x === c
                                        ? draft.update(e.target.value)
                                        : v,
                                    )
                                  : line,
                              ),
                            )
                          }
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className={control}
          onClick={() => save([...rows, rows[0].map(() => "")])}
        >
          + Linha
        </button>
        <button
          type="button"
          className={control}
          onClick={() => save(rows.map((row) => [...row, ""]))}
        >
          + Coluna
        </button>
        <button
          type="button"
          className={control}
          disabled={rows.length < 2}
          onClick={() => save(rows.slice(0, -1))}
        >
          Remover última linha
        </button>
        <button
          type="button"
          className={control}
          disabled={rows[0].length < 2}
          onClick={() => save(rows.map((row) => row.slice(0, -1)))}
        >
          Remover última coluna
        </button>
      </details>,
    );
    i = end - 1;
  }
  return fields;
}
