import { useSheetTab } from "@/components/character/shared/SheetTabs";
import React, { useEffect, useState, memo } from "react";
import { Eye, Heart, BookOpen, Target, Anchor, StickyNote } from "lucide-react";

interface NotesTabContentProps {
  notes: {
    aparencia: string;
    personalidade: string;
    historico: string;
    objetivo: string;
    ancoras: string;
    anotacoes: string;
  };
  concept?: string;
  onUpdate?: (notes: NotesTabContentProps["notes"]) => void;
}

const sections = [
  { key: "aparencia", label: "Aparência", icon: Eye, color: "text-emerald-400" },
  { key: "personalidade", label: "Personalidade", icon: Heart, color: "text-pink-400" },
  { key: "historico", label: "Histórico", icon: BookOpen, color: "text-amber-400" },
  { key: "objetivo", label: "Objetivo", icon: Target, color: "text-red-400" },
  { key: "ancoras", label: "Âncoras", icon: Anchor, color: "text-blue-400" },
  { key: "anotacoes", label: "Anotações gerais", icon: StickyNote, color: "text-purple-400" },
] as const;

const buildNotesWithConcept = (
  notes: NotesTabContentProps["notes"],
  concept?: string
) => {
  const trimmedConcept = (concept ?? "").trim();
  if (!trimmedConcept) return notes;

  const historico = (notes.historico ?? "").trim();
  const conceptLine = `Conceito: ${trimmedConcept}`;
  if (!historico) return { ...notes, historico: conceptLine };
  if (historico.includes(trimmedConcept)) return notes;

  return { ...notes, historico: `${conceptLine}\n\n${historico}` };
};

export const NotesTabContent = memo(function NotesTabContent({ notes: initialNotes, concept, onUpdate }: NotesTabContentProps) {
  const [notes, setNotes] = useState(() => buildNotesWithConcept(initialNotes, concept));
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    setNotes(buildNotesWithConcept(initialNotes, concept));
  }, [initialNotes, concept]);

  const handleChange = (key: string, value: string) => {
    setNotes((prev) => ({ ...prev, [key]: value }));
  };

  const [expanded, expand] = useSheetTab("notas", "historico", ["", ...sections.map(s => s.key)]);
  return (
    <div className="space-y-1">
      {sections.map(({ key, label, icon: Icon, color }) => (
        <div key={key} className="rounded-xl border border-zinc-800/70 bg-zinc-900/30">
          <button type="button" aria-expanded={expanded === key}
            onClick={() => expand(expanded === key ? "" : key)}
            className="flex w-full items-center gap-2 px-3 text-left min-h-11 text-sm text-zinc-200">
            <Icon className={`size-4 shrink-0 ${color}`} />
            <span>{label}</span>
            {expanded !== key && <span className="min-w-0 flex-1 truncate text-xs text-zinc-400 print:hidden">{notes[key]}</span>}
            <span aria-hidden className="ml-auto text-lg text-amber-200 print:hidden">{expanded === key ? "−" : "+"}</span>
          </button>
          <div className={expanded === key ? "border-t border-zinc-800/60 p-3" : "hidden print:block"}>
            {editing === key ? (
              <textarea value={notes[key]} onChange={e => handleChange(key, e.target.value)}
                onBlur={() => { setEditing(null); onUpdate?.(notes); }}
                autoFocus aria-label={label}
                className="min-h-28 w-full resize-y bg-transparent text-sm text-zinc-200" />
            ) : (
              <button type="button" disabled={!onUpdate} onClick={() => setEditing(key)}
                className="min-h-11 w-full text-left text-sm whitespace-pre-wrap wrap-anywhere text-zinc-300">
                {notes[key] || (onUpdate ? "Clique para escrever…" : "Sem registro")}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
});
