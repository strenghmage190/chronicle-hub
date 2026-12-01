"use client";

import {
  AtSign,
  Heading2,
  Heading3,
  ImagePlus,
  List,
  Loader2,
  Quote,
  Sparkles,
} from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/upload/cloudinary";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";

interface RichWikiEditorProps {
  value: string;
  onChange: (next: string) => void;
  targets: WikiMentionTarget[];
  rows?: number;
  maxLength?: number;
  placeholder?: string;
  disabled?: boolean;
}

export function RichWikiEditor({
  value,
  onChange,
  targets,
  rows = 6,
  maxLength = 25000,
  placeholder,
  disabled = false,
}: RichWikiEditorProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const { pushToast } = useToast();

  const appendBlock = (snippet: string) => {
    const needsLeadingNewline = value.length > 0 && !value.endsWith("\n");
    const next = `${value}${needsLeadingNewline ? "\n" : ""}${snippet}`;
    onChange(next.slice(0, maxLength));
  };

  const handleImageFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || disabled) return;

    if (!isCloudinaryConfigured()) {
      pushToast({
        title: "Upload de imagem não configurado",
        description: "Configure o Cloudinary ou cole ![legenda](url) diretamente.",
        variant: "error",
      });
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      const cleanName = file.name.replace(/\.[^.]+$/, "").slice(0, 60) || "Cena";
      appendBlock(`\n![${cleanName}](${url})\n`);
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
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("## Título\n")}
          title="Título H2"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <Heading2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Título</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("### Subtítulo\n")}
          title="Subtítulo H3"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <Heading3 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("> Citação para ler em voz alta\n")}
          title="Citação"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <Quote className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Citação</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("- Item da lista\n")}
          title="Lista"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <List className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => appendBlock("!> Rumor ou ponto de destaque\n")}
          title="Caixa de Destaque / Rumor"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span className="hidden sm:inline">Destaque</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(`${value}${value.endsWith(" ") || !value ? "" : " "}@`)}
          title="Mencionar entidade (@)"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <AtSign className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Mencionar</span>
        </button>

        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => fileRef.current?.click()}
          title="Inserir imagem no texto"
          className="ml-auto inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-50"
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

      <MentionTextarea
        value={value}
        onChange={onChange}
        targets={targets}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        disabled={disabled}
      />
    </div>
  );
}
