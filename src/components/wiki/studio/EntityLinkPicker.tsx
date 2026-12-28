"use client";

import { Plus, Search, X } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { filteredLinks, stepOption } from "./wikiEditor";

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
    [options],
  );

  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(-1);
  const { results, canCreate } = useMemo(
    () => filteredLinks(options, selectedIds, query),
    [options, selectedIds, query],
  );
  const showCreate = canCreate && !!onQuickCreate;
  const count = results.length + Number(showCreate);
  const activeId =
    open && active >= 0 && active < count ? listId + "-" + active : undefined;

  const handleSelect = (id: string) => {
    if (multiple) {
      onChange([...selectedIds, id]);
    } else {
      onChange([id]);
      setOpen(false);
    }
    setActive(-1);
    setQuery("");
  };

  const handleQuickCreate = async () => {
    if (!onQuickCreate || !query.trim() || creating) return;
    setCreating(true);
    try {
      const newId = await onQuickCreate(query.trim());
      if (newId && input.current) {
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
                className="inline-flex max-w-full items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] pl-2.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {opt?.label ?? "Vínculo indisponível"}
                </span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange(selectedIds.filter((x) => x !== id))
                    }
                    aria-label={`Remover ${opt?.label ?? "vínculo"}`}
                    disabled={creating}
                    className="grid size-11 shrink-0 place-items-center text-[var(--text-secondary)]"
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
        <div
          className="relative"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setOpen(false);
              setActive(-1);
            }
          }}
        >
          <Search className="pointer-events-none absolute top-3.5 right-3 size-4 text-[var(--text-secondary)]" />
          <input
            ref={input}
            aria-label={label}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={activeId}
            readOnly={creating}
            value={query}
            maxLength={120}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || creating) return;
              if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                setActive(-1);
              } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setOpen(true);
                const next = stepOption(
                  active,
                  e.key === "ArrowDown" ? 1 : -1,
                  count,
                );
                setActive(next);
                requestAnimationFrame(() =>
                  document
                    .getElementById(listId + "-" + next)
                    ?.scrollIntoView({ block: "nearest" }),
                );
              } else if (open && e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                if (e.ctrlKey || e.metaKey) return;
                const opt = results[active < 0 ? 0 : active];
                if (opt) handleSelect(opt.id);
                else if (showCreate && active === results.length)
                  void handleQuickCreate();
              }
            }}
            placeholder={placeholder}
            className="input-dark min-h-11 w-full text-sm"
            style={{ paddingRight: "2.25rem" }}
          />
          {open && (
            <div
              id={listId}
              role="listbox"
              aria-label={label}
              className="chronicle-scroll absolute inset-x-0 z-[var(--z-popover)] mt-1 max-h-52 overflow-y-auto rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-1 shadow-xl"
            >
              {!count && (
                <p className="p-2 text-sm" role="status">
                  Nenhum vínculo disponível.
                </p>
              )}
              {[...results, ...(showCreate ? [null] : [])].map((opt, i) => (
                <button
                  key={opt?.id ?? "create"}
                  type="button"
                  id={listId + "-" + i}
                  role="option"
                  tabIndex={-1}
                  disabled={creating}
                  aria-selected={i === active}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    opt ? handleSelect(opt.id) : void handleQuickCreate()
                  }
                  className="flex min-h-11 w-full items-center gap-2 border-l-2 border-transparent px-2 text-left text-sm [overflow-wrap:anywhere] hover:bg-[var(--bg-surface)] aria-selected:border-[var(--accent)] aria-selected:bg-[var(--accent-soft)] aria-selected:font-semibold"
                >
                  {opt ? (
                    <>
                      <span>{opt.label}</span>
                      {opt.subtitle && (
                        <small className="ml-auto">{opt.subtitle}</small>
                      )}
                    </>
                  ) : (
                    <>
                      <Plus className="size-4 shrink-0" />
                      {creating ? "Criando…" : `Criar “${query.trim()}”`}
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
