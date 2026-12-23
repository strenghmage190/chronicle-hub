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
import { useRef, useState, type ChangeEvent } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { SlashCommandMenu, type SlashCommandItem } from "./SlashCommandMenu";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/upload/cloudinary";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";

interface RichWikiEditorProps {
  createNpc?: (name:string)=>Promise<string|null>;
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
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState("");
  const { pushToast } = useToast();

  const appendBlock = (snippet: string) => {
    const needsLeadingNewline = value.length > 0 && !value.endsWith("\n");
    const next = `${value}${needsLeadingNewline ? "\n" : ""}${snippet}`;
    onChange(next.slice(0, maxLength));
  };

  const handleTextChange = (next: string) => {
    onChange(next);
    const lines = next.split("\n");
    const lastLine = lines[lines.length - 1] ?? "";
    const slashMatch = lastLine.match(/^\/([a-zA-Z0-9_-]{0,20})$/);
    if (slashMatch) {
      setSlashOpen(true);
      setSlashQuery(`/${slashMatch[1]}`);
    } else if (slashQuery) {
      setSlashOpen(false);
      setSlashQuery("");
    }
  };

  const handleSelectSlash = (item: SlashCommandItem, snippet: string) => {
    let base = value;
    if (slashQuery) {
      const lines = base.split("\n");
      const lastLine = lines[lines.length - 1] ?? "";
      if (lastLine.startsWith("/")) {
        lines[lines.length - 1] = "";
        base = lines.join("\n").replace(/\n+$/, "");
      }
    }
    const needsLeadingNewline = base.length > 0 && !base.endsWith("\n");
    const next = `${base}${needsLeadingNewline ? "\n" : ""}${snippet}`;
    onChange(next.slice(0, maxLength));
    setSlashOpen(false);
    setSlashQuery("");
    if (item.id === "spoiler") {
      pushToast({
        title: "Spoiler por sessão inserido",
        description: "Para segredos estritos do Mestre, use o Cofre de Segredos abaixo.",
        variant: "info",
      });
    }
  };

  const handleImageFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || disabled) return;

    if (!isCloudinaryConfigured) {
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
          disabled={disabled}
          onClick={() => {
            setSlashQuery("");
            setSlashOpen((prev) => !prev);
          }}
          aria-pressed={slashOpen}
          title="Inserir widgets e blocos (/)"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 text-xs font-semibold text-[var(--accent-muted)] hover:border-[var(--accent)]"
        >
          <Slash className="h-3.5 w-3.5" />
          <span>Blocos</span>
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

      <SlashCommandMenu
        open={slashOpen && !disabled}
        query={slashQuery}
        system={system}
        onSelect={handleSelectSlash}
        onClose={() => {
          setSlashOpen(false);
          setSlashQuery("");
        }}
      />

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
    </div>
  );
}
