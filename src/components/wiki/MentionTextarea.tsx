"use client";

import { Building2, MapPin, Users } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  mentionDraft,
  stabilizeMentions,
  mentionToken,
  mentionHints,
  mentionSearch,
  wikiSearchKey,
  type WikiMentionTarget,
} from "@/lib/wiki/mentions";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<
  WikiMentionTarget["type"],
  { label: string; Icon: typeof Users }
> = {
  npc: { label: "NPC", Icon: Users },
  faction: { label: "Grupo", Icon: Building2 },
  location: { label: "Local", Icon: MapPin },
};

export function MentionTextarea({
  value: raw,
  createNpc,
  onChange,
  onBlur,
  targets,
  rows = 4,
  placeholder,
  disabled,
  maxLength,
  className,
}: {
  value: string;
  createNpc?: (name: string) => Promise<string | null>;
  onChange: (next: string) => void;
  onBlur?: () => void;
  targets: WikiMentionTarget[];
  rows?: number;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const [cursorPos, setCursorPos] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);

  const [creating, setCreating] = useState(false);
  const [full, setFull] = useState(false);
  const draft = useMemo(() => mentionDraft(raw, targets), [raw, targets]);
  const value = draft.text;
  const persistent = !!createNpc;
  const stabilized = useMemo(
    () => (persistent ? stabilizeMentions(raw, targets) : raw),
    [persistent, raw, targets],
  );
  const before = value.slice(Math.max(0, cursorPos - 122), cursorPos);
  const query = before.match(
    !persistent
      ? /(?:^|\s)@([^\s@]{0,120})$/
      : /(?:^|[\s(])@([\p{L}\p{N}'’.-]*(?: [\p{L}\p{N}'’-]+)*)$/u,
  )?.[1];
  const start = cursorPos - before.length + before.lastIndexOf("@");
  const active =
    query !== undefined &&
    !draft.spans.some((s) => start >= s.start && start < s.end);
  const matches = active ? mentionSearch(targets, query) : [];
  const suggestions = matches.slice(0, 7);
  const canCreate =
    createNpc &&
    active &&
    query &&
    query.length <= 120 &&
    /[\p{L}\p{N}]/u.test(query) &&
    !matches.some((t) =>
      [t.name, ...(t.aliases ?? [])].some(
        (name) => wikiSearchKey(name) === wikiSearchKey(query),
      ),
    );
  const hints = useMemo(
    () => (persistent ? mentionHints(value, targets) : []),
    [persistent, value, targets],
  );
  function commit(next: string) {
    const tooLong = !!maxLength && next.length > maxLength;
    setFull(tooLong);
    if (!tooLong) onChange(next);
    return !tooLong;
  }
  function link(
    target: Pick<WikiMentionTarget, "id" | "type" | "name">,
    from = start,
    to = cursorPos,
    space = true,
  ) {
    const suffix = space && !/^[\s.,!?;:]/.test(value.slice(to)) ? " " : "";
    const token = createNpc ? mentionToken(target) : "@" + target.name;
    if (!commit(draft.replace(from, to, token + suffix))) return;
    const caret = from + 1 + target.name.length + suffix.length;
    setCursorPos(0);
    setActiveIdx(0);
    requestAnimationFrame(() => {
      if (
        document.activeElement !== document.body &&
        document.activeElement !== ref.current &&
        !ref.current?.parentElement?.contains(document.activeElement)
      )
        return;
      ref.current?.focus();
      ref.current?.setSelectionRange(caret, caret);
    });
  }
  async function create() {
    if (!createNpc || !query || creating) return;
    setCreating(true);
    try {
      const id = await createNpc(query);
      if (id && ref.current) link({ id, type: "npc", name: query });
    } finally {
      setCreating(false);
    }
  }
  return (
    <div className="relative">
      <textarea
        ref={ref}
        rows={rows}
        disabled={disabled}
        readOnly={creating}
        maxLength={maxLength}
        value={value}
        placeholder={
          placeholder ??
          "Escreva aqui... Use @ para mencionar NPCs, grupos ou locais."
        }
        onChange={(e) => {
          commit(draft.update(e.target.value));
          setCursorPos(e.target.selectionStart ?? e.target.value.length);
          setActiveIdx(0);
        }}
        onClick={(e) => setCursorPos(e.currentTarget.selectionStart ?? 0)}
        onBlur={onBlur}
        onKeyUp={(e) => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
            setCursorPos(e.currentTarget.selectionStart);
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || creating) return;
          if (e.key === "Escape" && active) {
            e.preventDefault();
            e.stopPropagation();
            setCursorPos(0);
            return;
          }
          if (suggestions.length === 0) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIdx((i) => (i + 1) % suggestions.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIdx(
              (i) => (i - 1 + suggestions.length) % suggestions.length,
            );
          } else if (e.key === "Enter" || (!persistent && e.key === "Tab")) {
            e.preventDefault();
            link(suggestions[activeIdx] ?? suggestions[0]);
          }
        }}
        className={cn(
          "w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none",
          className,
        )}
      />

      {stabilized !== raw && !disabled && !active && (
        <button
          type="button"
          disabled={creating}
          onClick={() => commit(stabilized)}
          className="min-h-11 text-left text-xs text-[var(--text-secondary)] underline underline-offset-4"
        >
          Manter menções reconhecidas após renomear
        </button>
      )}
      {full && <p role="alert">Sem espaço para o vínculo. Encurte o texto.</p>}
      {(suggestions.length > 0 || canCreate) && !disabled ? (
        <div className="mt-1 max-h-56 overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-1 shadow-2xl">
          <p className="px-2 py-1 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
            Mencionar Entidade (@)
          </p>
          {suggestions.map((item, idx) => {
            const meta = TYPE_LABEL[item.type];
            const Icon = meta.Icon;
            return (
              <button
                key={`${item.type}-${item.id}`}
                type="button"
                disabled={creating}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => link(item)}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition",
                  idx === activeIdx
                    ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]",
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" />
                  <span className="truncate font-medium">
                    {item.name}
                    {item.subtitle && (
                      <small className="block truncate">{item.subtitle}</small>
                    )}
                  </span>
                </span>
                <span className="shrink-0 rounded bg-[var(--bg-base)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                  {meta.label}
                </span>
              </button>
            );
          })}
          {canCreate && (
            <button
              type="button"
              disabled={creating}
              onClick={create}
              className="min-h-11 w-full [overflow-wrap:anywhere] border-t border-[var(--border)] px-2 text-left text-sm text-[var(--text-primary)] hover:underline"
            >
              {creating ? "Criando…" : "Criar NPC oculto “" + query + "”"}
            </button>
          )}
        </div>
      ) : null}
      {!disabled && !active && hints.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 text-xs text-[var(--text-secondary)]">
          <span>Vincular</span>
          {hints.map((h) => (
            <button
              key={h.start}
              type="button"
              disabled={creating}
              onClick={() => link(h.target, h.start, h.end, false)}
              className="min-h-11 max-w-full [overflow-wrap:anywhere] underline underline-offset-4 hover:text-[var(--text-primary)]"
            >
              {h.label}
              {h.label !== h.target.name && " → " + h.target.name}
            </button>
          ))}
        </div>
      )}
      {!disabled ? (
        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
          Dica: use <code className="text-[var(--text-secondary)]">@nome</code>{" "}
          para links,{" "}
          <code className="text-[var(--text-secondary)]">&gt; texto</code> para
          ler em voz alta,{" "}
          <code className="text-[var(--text-secondary)]">## título</code>,{" "}
          <code className="text-[var(--text-secondary)]">- item</code> e{" "}
          <code className="text-[var(--text-secondary)]">**negrito**</code>.
        </p>
      ) : null}
    </div>
  );
}
