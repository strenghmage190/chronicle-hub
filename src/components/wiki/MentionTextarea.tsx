"use client";

import { Building2, MapPin, Users } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<WikiMentionTarget["type"], { label: string; Icon: typeof Users }> = {
  npc: { label: "NPC", Icon: Users },
  faction: { label: "Grupo", Icon: Building2 },
  location: { label: "Local", Icon: MapPin },
};

export function MentionTextarea({
  value,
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

  const activeQuery = useMemo(() => {
    const before = value.slice(0, cursorPos);
    const match = before.match(/(?:^|\s)@([^\s@\n]{0,40})$/);
    if (!match) return null;
    const query = match[1] ?? "";
    const atIndex = before.lastIndexOf("@");
    return { query: query.toLowerCase(), atIndex };
  }, [value, cursorPos]);

  const suggestions = useMemo(() => {
    if (!activeQuery) return [];
    const list = activeQuery.query
      ? targets.filter((t) => t.name.toLowerCase().includes(activeQuery.query))
      : targets;
    return list.slice(0, 7);
  }, [activeQuery, targets]);

  const insertTarget = (target: WikiMentionTarget) => {
    if (!activeQuery) return;
    const prefix = value.slice(0, activeQuery.atIndex);
    const suffix = value.slice(cursorPos);
    const inserted = `@${target.name} `;
    const nextValue = `${prefix}${inserted}${suffix}`;
    onChange(nextValue);

    const nextCaret = prefix.length + inserted.length;
    setCursorPos(nextCaret);
    setActiveIdx(0);
    requestAnimationFrame(() => {
      if (ref.current) {
        ref.current.focus();
        ref.current.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  return (
    <div className="relative">
      <textarea
        ref={ref}
        rows={rows}
        disabled={disabled}
        maxLength={maxLength}
        value={value}
        placeholder={placeholder ?? "Escreva aqui... Use @ para mencionar NPCs, grupos ou locais."}
        onChange={(e) => {
          onChange(e.target.value);
          setCursorPos(e.target.selectionStart ?? e.target.value.length);
          setActiveIdx(0);
        }}
        onClick={(e) => setCursorPos(e.currentTarget.selectionStart ?? 0)}
        onBlur={onBlur}
        onKeyUp={(e) => setCursorPos(e.currentTarget.selectionStart ?? 0)}
        onKeyDown={(e) => {
          if (suggestions.length === 0) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIdx((i) => (i + 1) % suggestions.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIdx((i) => (i - 1 + suggestions.length) % suggestions.length);
          } else if (e.key === "Enter" || e.key === "Tab") {
            e.preventDefault();
            insertTarget(suggestions[activeIdx] ?? suggestions[0]);
          }
        }}
        className={cn(
          "w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none",
          className
        )}
      />

      {suggestions.length > 0 && !disabled ? (
        <div className="absolute right-0 left-0 z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-1 shadow-2xl">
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
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertTarget(item);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition",
                  idx === activeIdx
                    ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-muted)]" />
                  <span className="truncate font-medium">{item.name}</span>
                </span>
                <span className="shrink-0 rounded bg-[var(--bg-base)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
      {!disabled ? (
        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
          Dica: use <code className="text-[var(--text-secondary)]">@nome</code> para links,{" "}
          <code className="text-[var(--text-secondary)]">&gt; texto</code> para ler em voz alta,{" "}
          <code className="text-[var(--text-secondary)]">## título</code>,{" "}
          <code className="text-[var(--text-secondary)]">- item</code> e{" "}
          <code className="text-[var(--text-secondary)]">**negrito**</code>.
        </p>
      ) : null}
    </div>
  );
}
