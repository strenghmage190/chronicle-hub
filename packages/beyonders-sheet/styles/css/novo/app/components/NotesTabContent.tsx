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
  { key: "aparencia", label: "Aparencia", icon: Eye, color: "text-emerald-400" },
  { key: "personalidade", label: "Personalidade", icon: Heart, color: "text-pink-400" },
  { key: "historico", label: "Historico", icon: BookOpen, color: "text-amber-400" },
  { key: "objetivo", label: "Objetivo", icon: Target, color: "text-red-400" },
  { key: "ancoras", label: "Ancoras", icon: Anchor, color: "text-blue-400" },
  { key: "anotacoes", label: "Anotacoes Gerais", icon: StickyNote, color: "text-purple-400" },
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

  const handleBlur = (key: string) => {
    setEditing(null);
    onUpdate?.(notes);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {sections.map(({ key, label, icon: Icon, color }) => (
        <div
          key={key}
          className={`rounded-xl border bg-zinc-900/30 overflow-hidden transition-all ${
            key === "historico" || key === "anotacoes" ? "md:col-span-2" : ""
          } ${editing === key ? "border-red-800/50" : "border-zinc-800/40"}`}
        >
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800/40 bg-zinc-900/50">
            <Icon className={`w-4 h-4 ${color}`} />
            <span className="text-xs tracking-widest uppercase text-zinc-400" style={{ fontFamily: "'Cinzel', serif" }}>
              {label}
            </span>
          </div>
          {editing === key ? (
            <div className="p-3">
              <textarea
                value={notes[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                onBlur={() => handleBlur(key)}
                autoFocus
                className="w-full min-h-[100px] bg-transparent text-sm text-zinc-300 border-none outline-none resize-y placeholder:text-zinc-700"
                placeholder={`Escreva sobre ${label.toLowerCase()}...`}
              />
            </div>
          ) : (
            <div
              onClick={() => setEditing(key)}
              className="p-4 cursor-text min-h-[80px] hover:bg-zinc-800/20 transition-colors"
            >
              {notes[key] ? (
                <p className="text-sm text-zinc-400 whitespace-pre-wrap">{notes[key]}</p>
              ) : (
                <p className="text-sm text-zinc-700 italic">Clique para escrever...</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
});
