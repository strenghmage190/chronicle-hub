"use client";

import {
  AtSign,
  Heading2,
  Heading3,
  ImagePlus,
  List,
  Loader2,
  Quote,
  Slash,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { SlashCommandMenu, type SlashCommandItem } from "./SlashCommandMenu";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/upload/cloudinary";
import { EditorTools } from "./EditorTools";
import { wrapText } from "@/lib/wiki/narrative";
import { mentionDraft, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { slashTrigger, type StoryReference } from "./wikiEditor";

interface RichWikiEditorProps {
  onOpenSecret?: () => void;
  onOpenGallery?: () => void;
  references: StoryReference[];
  createNpc?: (name: string) => Promise<string | null>;
  value: string;
  onChange: (next: string) => void;
  targets: WikiMentionTarget[];
  system?: CampaignSystem;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
  disabled?: boolean;
}

export function RichWikiEditor({
  value,
  onOpenSecret,
  onOpenGallery,
  references,
  createNpc,
  onChange,
  targets,
  system,
  rows = 6,
  maxLength = 25000,
  placeholder,
  disabled = false,
}: RichWikiEditorProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [slashQuery, setSlashQuery] = useState<string | null>(null);
  const slashOpen = slashQuery !== null;
  const [recent, setRecent] = useState<string[]>([]);
  const editor = useRef<HTMLDivElement>(null);
  const { pushToast } = useToast();

  const [selection, setSelection] = useState<[number, number] | null>(null);
  function apply(next: string) {
    if (disabled || !editor.current) return false;
    if (next.length > maxLength) {
      pushToast({
        title: "Sem espaço na seção",
        description: "O limite é de " + maxLength + " caracteres.",
        variant: "error",
      });
      return false;
    }
    setSelection(null);
    onChange(next);
    return true;
  }
  function format(mark: string) {
    if (!selection) return;
    const [start, end] = selection;
    const next = wrapText(
      value,
      mentionDraft(value, targets),
      start,
      end,
      mark,
    );
    if (next === null) {
      pushToast({ title: "Selecione a menção inteira", variant: "info" });
      return;
    }
    if (!apply(next)) return;
    requestAnimationFrame(() => {
      const field = editor.current?.querySelector("textarea");
      field?.focus();
      const caret = end + next.length - value.length;
      field?.setSelectionRange(caret, caret);
    });
  }

  function closeMenu() {
    setSlashQuery(null);
    requestAnimationFrame(() =>
      editor.current?.querySelector("textarea")?.focus(),
    );
  }
  function appendBlock(snippet: string) {
    const next = value + (value && !value.endsWith("\n") ? "\n" : "") + snippet;
    return apply(next);
  }
  function handleTextChange(next: string) {
    setSelection(null);
    const trigger = slashTrigger(next);
    if (trigger && trigger.base === value) {
      setSlashQuery(trigger.query);
      return;
    }
    setSlashQuery(null);
    onChange(next);
  }
  function handleSelectSlash(item: SlashCommandItem, snippet: string) {
    if (snippet && !appendBlock(snippet)) return;
    setRecent((previous) =>
      [item.id, ...previous.filter((id) => id !== item.id)].slice(0, 6),
    );
    setSlashQuery(null);
    if (item.id === "segredo") {
      onOpenSecret?.();
      return;
    }
    if (item.id === "galeria") {
      onOpenGallery?.();
      return;
    }
    closeMenu();
    if (item.id === "spoiler" || item.id === "revelacao") {
      pushToast({
        title: "Revelação por sessão inserida",
        description: "O bloco é público. Use o cofre para segredos do Mestre.",
        variant: "info",
      });
    }
  }

  const latestAppend = useRef(appendBlock);
  useEffect(() => {
    latestAppend.current = appendBlock;
  });
  const handleImageFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || disabled) return;

    if (!isCloudinaryConfigured) {
      pushToast({
        title: "Upload de imagem não configurado",
        description:
          "Configure o Cloudinary ou cole ![legenda](url) diretamente.",
        variant: "error",
      });
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      const cleanName =
        file.name.replace(/\.[^.]+$/, "").slice(0, 60) || "Cena";
      if (
        !editor.current ||
        !latestAppend.current(`\n![${cleanName}](${url})\n`)
      )
        return;
      pushToast({ title: "Imagem inserida no texto", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Falha ao enviar imagem",
        description: err instanceof Error ? err.message : "Erro inesperado.",
        variant: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-w-0 space-y-2" ref={editor}>
      <div className="flex flex-wrap items-center gap-1 font-sans rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("## Título\n")}
          title="Título H2"
          className="inline-flex min-h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <Heading2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Título</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("### Subtítulo\n")}
          title="Subtítulo H3"
          className="inline-flex min-h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <Heading3 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("> Citação para ler em voz alta\n")}
          title="Citação"
          className="inline-flex min-h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <Quote className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Citação</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("- Item da lista\n")}
          title="Lista"
          className="inline-flex min-h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <List className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("!> Rumor ou ponto de destaque\n")}
          title="Caixa de Destaque / Rumor"
          className="inline-flex min-h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span className="hidden sm:inline">Destaque</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            apply(`${value}${value.endsWith(" ") || !value ? "" : " "}@`)
          }
          title="Mencionar entidade (@)"
          className="inline-flex min-h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <AtSign className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Mencionar</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setSlashQuery(slashOpen ? null : "");
          }}
          aria-pressed={slashOpen}
          title="Inserir widgets e blocos (/)"
          className="inline-flex min-h-11 min-w-11 justify-center shrink-0 items-center gap-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2 text-xs font-semibold text-[var(--accent-muted)] hover:border-[var(--accent)]"
        >
          <Slash className="h-3.5 w-3.5" />
          <span>Blocos</span>
        </button>

        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => fileRef.current?.click()}
          title="Inserir imagem no texto"
          className="ml-auto inline-flex min-h-11 min-w-11 justify-center shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5 text-[var(--accent)]" />
          )}
          <span>{uploading ? "Enviando..." : "Imagem"}</span>
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleImageFile}
          className="hidden"
        />
      </div>

      {slashQuery !== null && !disabled && (
        <SlashCommandMenu
          query={slashQuery}
          references={references}
          recent={recent}
          canOpenSecret={!!onOpenSecret}
          canOpenGallery={!!onOpenGallery}
          system={system}
          onSelect={handleSelectSlash}
          onClose={closeMenu}
        />
      )}

      <div
        className="relative"
        onSelect={(e) => {
          const field = e.target;
          if (field instanceof HTMLTextAreaElement) {
            setSelection(
              field.selectionStart === field.selectionEnd
                ? null
                : [field.selectionStart, field.selectionEnd],
            );
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setSelection(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setSelection(null);
          if (
            selection &&
            (e.ctrlKey || e.metaKey) &&
            ["i", "b"].includes(e.key.toLowerCase())
          ) {
            e.preventDefault();
            format(e.key.toLowerCase() === "b" ? "**" : "*");
          }
        }}
      >
        <MentionTextarea
          createNpc={createNpc}
          value={value}
          onChange={handleTextChange}
          targets={targets}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          disabled={disabled}
        />
        {!disabled && selection && (
          <div
            role="group"
            aria-label="Formatar seleção"
            className="absolute bottom-full left-2 z-[var(--z-popover)] flex max-w-full items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-1 font-sans text-xs shadow-lg"
          >
            {[
              ["**", "Negrito"],
              ["*", "Itálico"],
              [">", "Citação"],
            ].map(([mark, label]) => (
              <button
                key={mark}
                type="button"
                className="min-h-11 px-2 hover:underline"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => format(mark)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {!disabled && /^\s*Censura:/im.test(value) && (
        <p className="font-sans text-xs text-[var(--text-secondary)]">
          Qualquer leitor pode revelar o trecho censurado. Guarde segredos no
          cofre do Mestre.
        </p>
      )}
      {!disabled && (
        <EditorTools
          editor={editor}
          targets={targets}
          value={value}
          change={apply}
          maxLength={maxLength}
        />
      )}
    </div>
  );
}
