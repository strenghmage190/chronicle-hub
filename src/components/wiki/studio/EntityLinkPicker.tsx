"use client";

import { Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

export interface LinkPickerOption {
  id: string;
  label: string;
  subtitle?: string;
}

interface EntityLinkPickerProps {
  label: string;
  options: LinkPickerOption[];
  selectedIds: string[];
  multiple?: boolean;
  placeholder?: string;
  onChange: (nextIds: string[]) => void;
  onQuickCreate?: (name: string) => Promise<string | null>;
  disabled?: boolean;
}

export function EntityLinkPicker({
  label,
  options,
  selectedIds,
  multiple = false,
  placeholder = "Buscar ou digitar para criar...",
  onChange,
  onQuickCreate,
  disabled = false,
}: EntityLinkPickerProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const optionById = useMemo(
    () => new Map(options.map((o) => [o.id, o])),
    [options]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = options.filter((o) => !selectedIds.includes(o.id));
    if (!q) return list.slice(0, 8);
    return list
      .filter(
        (o) =>
          o.label.toLowerCase().includes(q) ||
          (o.subtitle && o.subtitle.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [options, selectedIds, query]);

  const exactMatch = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return options.some((o) => o.label.trim().toLowerCase() === q);
  }, [options, query]);

  const handleSelect = (id: string) => {
    if (multiple) {
      onChange([...selectedIds, id]);
    } else {
      onChange([id]);
      setOpen(false);
    }
    setQuery("");
  };

  const handleQuickCreate = async () => {
    if (!onQuickCreate || !query.trim() || creating) return;
    setCreating(true);
    try {
      const newId = await onQuickCreate(query.trim());
      if (newId) {
        handleSelect(newId);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="entity-picker space-y-1.5">
      <span className="block text-xs font-medium text-[var(--text-secondary)]">
        {label}
      </span>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedIds.map((id) => {
            const opt = optionById.get(id);
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
              >
                <span>{opt?.label ?? id}</span>
                {!disabled && (
                  <button
                    type="button"
                    aria-label={`Remover ${opt?.label ?? id}`}
                    onClick={() => onChange(selectedIds.filter((x) => x !== id))}
                    className="grid shrink-0 place-items-center text-[var(--text-secondary)] hover:text-red-400 max-md:size-11"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}

      {!disabled && (
        <div className="relative" onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }} onKeyDown={event => {
          if (event.key === "Escape" && open) {
            event.stopPropagation();
            event.currentTarget.querySelector("input")?.focus();
            setOpen(false);
          }
        }}>
          <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2">
            <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onFocus={() => setOpen(true)}
              aria-label={label}
              onClick={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              placeholder={placeholder}
              className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
            />
          </div>

          {open && (filtered.length > 0 || (!exactMatch && onQuickCreate)) && (
            <div className="absolute right-0 left-0 z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-1 shadow-xl">
              {filtered.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onMouseDown={event => event.preventDefault()}
                  onClick={() => handleSelect(opt.id)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                >
                  <span className="truncate font-medium">{opt.label}</span>
                  {opt.subtitle && (
                    <span className="ml-2 truncate text-[10px] text-[var(--text-muted)]">
                      {opt.subtitle}
                    </span>
                  )}
                </button>
              ))}

              {!exactMatch && onQuickCreate && query.trim() && (
                <button
                  type="button"
                  disabled={creating}
                  onMouseDown={event => event.preventDefault()}
                  onClick={() => handleQuickCreate()}
                  className="mt-1 flex w-full items-center gap-1.5 rounded-lg border border-dashed border-[var(--accent)]/50 bg-[var(--accent)]/10 px-2.5 py-2 text-left text-xs font-semibold text-[var(--accent-muted)] hover:bg-[var(--accent)]/20"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {creating ? "Criando..." : `Criar "${query.trim()}"`}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
