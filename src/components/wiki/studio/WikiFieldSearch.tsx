import { useState, type RefObject } from "react";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { Search } from "lucide-react";

type Result<T> = { label: string; tab: T; target?: HTMLElement };
function fields<T extends string>(
  root: HTMLElement,
  tabs: T[],
  labels: Record<T, string>,
  query: string,
) {
  const matches: Result<T>[] = [];
  for (const tab of tabs) {
    const pane = root.querySelector<HTMLElement>('[data-pane="' + tab + '"]');
    const candidates = pane?.querySelectorAll<HTMLElement>(
      "input:not([type=hidden],[type=file]),textarea,select,button[aria-label],button.studio-add,legend,.studio-heading,summary",
    );
    const seen = new Set<string>();
    for (const el of candidates ?? []) {
      const container = el.closest("label");
      const label =
        el.getAttribute("aria-label") ||
        container?.firstChild?.textContent?.trim() ||
        (el.matches("button,legend,.studio-heading,summary")
          ? el.textContent
          : el.closest("section")?.querySelector(".studio-heading")
              ?.textContent) ||
        el.getAttribute("placeholder");
      if (!label || seen.has(label) || !wikiSearchKey(label).includes(query))
        continue;
      seen.add(label);
      matches.push({ label, tab, target: el });
    }
    if (!seen.size && wikiSearchKey(labels[tab]).includes(query))
      matches.push({ label: labels[tab], tab });
  }
  return matches;
}

export function WikiFieldSearch<T extends string>({
  root,
  tabs,
  labels,
  go,
  prepare,
}: {
  root: RefObject<HTMLFieldSetElement | null>;
  tabs: T[];
  labels: Record<T, string>;
  go: (tab: T) => void;
  prepare: () => void;
}) {
  const [text, setText] = useState("");
  const query = wikiSearchKey(text.trim());
  const results =
    query && root.current ? fields(root.current, tabs, labels, query) : [];
  function pick({ target, tab }: Result<T>) {
    setText("");
    go(tab);
    requestAnimationFrame(() => {
      if (!target?.isConnected) return;
      for (
        let parent = target.parentElement;
        parent;
        parent = parent.parentElement
      ) {
        if (parent instanceof HTMLDetailsElement) parent.open = true;
      }
      const focus = target.matches("legend,.studio-heading")
        ? (target.parentElement?.querySelector<HTMLElement>(
            "textarea,input:not([type=file]),select",
          ) ?? target)
        : target;
      if (focus.tabIndex < 0) focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
      focus.scrollIntoView({ block: "center", inline: "nearest" });
    });
  }
  return (
    <div
      className="wiki-field-search min-w-0 flex-1"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setText("");
      }}
    >
      <label className="relative block">
        <Search aria-hidden size={16} className="absolute top-3.5 left-3" />
        <input
          type="search"
          className="input-dark w-full"
          placeholder="Buscar campo"
          aria-label="Buscar campo"
          value={text}
          onFocus={prepare}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && text) {
              e.preventDefault();
              setText("");
            }
            if (e.key === "Enter" && results[0]) {
              e.preventDefault();
              pick(results[0]);
            }
          }}
        />
      </label>
      {query && (
        <div className="wiki-field-results chronicle-scroll">
          {!results.length ? (
            <p role="status" className="p-2">
              Nenhum campo encontrado.
            </p>
          ) : (
            results.map(({ tab, label, target }) => (
              <button
                key={tab + label}
                type="button"
                onClick={() => pick({ tab, label, target })}
              >
                <span>{label}</span>
                <small>{labels[tab]}</small>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
