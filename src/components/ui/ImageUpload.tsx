"use client";

import { isPortraitSrc } from "@/lib/systems/beyondersAssets";
import { BeyondersGallery } from "@/components/ui/BeyondersGallery";
import { ImagePlus, Images, Loader2, Trash2, X } from "lucide-react";
import dynamic from "next/dynamic";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useOptionalCampaign } from "@/components/providers/CampaignProvider";
import type { CropAspect } from "@/components/ui/ImageCropModal";
import { useToast } from "@/components/ui/ToastProvider";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/upload/cloudinary";
import { cn } from "@/lib/utils";

const ImageCropModal = dynamic(
  () => import("@/components/ui/ImageCropModal").then((m) => m.ImageCropModal),
  { ssr: false }
);

interface ImageUploadProps {
  value: string | null;
  onChange: (nextUrl: string | null) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  showPreview?: boolean;
  squarePreview?: boolean;
  aspect?: CropAspect;
  enableAssimilacaoLibrary?: boolean;
  enableBeyondersLibrary?: boolean;
  initialLibraryOpen?: boolean;
  allowFileUpload?: boolean;
  onCroppedFile?: (file: File) => void;
  onUploadingChange?: (uploading: boolean) => void;
}

export function ImageUpload({
  value,
  onChange,
  disabled = false,
  label = "Imagem / Retrato",
  placeholder = "Cole uma URL (https://...) ou envie um arquivo",
  showPreview = false,
  squarePreview = false,
  aspect = "free",
  enableAssimilacaoLibrary,
  enableBeyondersLibrary,
  initialLibraryOpen = false,
  allowFileUpload = true,
  onCroppedFile,
  onUploadingChange,
}: ImageUploadProps) {
  const [draft, setDraft] = useState(value ?? "");
  useEffect(() => setDraft(value ?? ""), [value]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const campaignCtx = useOptionalCampaign();
  const [uploading, setUploading] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(initialLibraryOpen);
  const [libraryTab, setLibraryTab] = useState<"infectados" | "artes">("infectados");
  const { pushToast } = useToast();

  const hasAssimilacaoLibrary =
    enableAssimilacaoLibrary ?? campaignCtx?.campaign.system === "assimilacao";

  const bey = enableBeyondersLibrary ?? (campaignCtx?.campaign.system === "beyonders");
  const libraryItems = ASSIMILACAO_ART_GALLERY.filter(
    (item) => item.category === libraryTab
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || disabled) return;
    setPendingFile(file);
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadImageToCloudinary(file);
      onChange(url);
      pushToast({
        title: "Imagem enviada!",
        description: "Imagem pronta para uso.",
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao enviar imagem",
        description: err instanceof Error ? err.message : "Tente colar uma URL.",
        variant: "error",
      });
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  return (
    <div className="space-y-2">
      {label ? (
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      ) : null}

      <div className={squarePreview ? "flex items-center gap-3" : "space-y-2"}>
        {showPreview && value && sanitizeImageUrl(value) && (!bey || enableBeyondersLibrary || isPortraitSrc(value)) ? (
          <div className={cn("relative overflow-hidden rounded-xl bg-[var(--bg-base)]", squarePreview ? "size-20 shrink-0 outline outline-amber-300/45" : "h-28 w-full border border-[var(--border)]")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Pré-visualização da imagem"
              className="h-full w-full object-cover"
            />
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <input
            type="text"
            inputMode="url"
            aria-label={label || placeholder || "URL da imagem"}
            disabled={disabled || uploading}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              const url = sanitizeImageUrl(e.target.value);
              if (url || !e.target.value.trim()) onChange(url);
            }}
            onBlur={() => {
              if (draft.trim() && !sanitizeImageUrl(draft)) {
                setDraft(value ?? "");
                pushToast({title:"Use uma imagem HTTPS ou da galeria.", variant:"error"});
              }
            }}
            placeholder={placeholder}
            className="min-w-[min(180px,100%)] flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
          />

          {!disabled ? (
            <>
              {allowFileUpload && <>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                disabled={uploading || !isCloudinaryConfigured}
                onClick={() => inputRef.current?.click()}
                title={
                  isCloudinaryConfigured
                    ? "Enviar arquivo de imagem"
                    : "Use o campo de URL para adicionar a imagem"
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                {uploading ? "Enviando..." : "Upload"}
              </button>
              </>}
              {hasAssimilacaoLibrary || bey ? (
                <button
                  type="button"
                  onClick={() => setLibraryOpen((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition",
                    libraryOpen
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      : "border-[var(--border)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  )}
                >
                  <Images className="h-3.5 w-3.5" />
                  {bey ? "Biblioteca de Osot" : "Biblioteca (67 artes)"}
                </button>
              ) : null}
              {value ? (
                <button
                  type="button"
                  onClick={() => onChange(null)}
                  className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface-elevated)] p-2 text-[var(--text-muted)] transition hover:border-rose-600/60 hover:text-rose-300"
                  title="Remover imagem"
                  aria-label="Remover imagem"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {bey && libraryOpen && !disabled && <BeyondersGallery onSelect={src => { onChange(src); setLibraryOpen(false); }} />}
      {!bey && hasAssimilacaoLibrary && libraryOpen && !disabled ? (
        <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setLibraryTab("infectados")}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition",
                  libraryTab === "infectados"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                Infectados (22)
              </button>
              <button
                type="button"
                onClick={() => setLibraryTab("artes")}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition",
                  libraryTab === "artes"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                Cenários & Criaturas (45)
              </button>
            </div>
            <button
              type="button"
              onClick={() => setLibraryOpen(false)}
              className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Fechar biblioteca"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
            {libraryItems.map((asset) => {
              const selected = value === asset.src;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onChange(asset.src);
                    setLibraryOpen(false);
                  }}
                  title={asset.id}
                  className={cn(
                    "group relative aspect-video overflow-hidden rounded-lg border transition",
                    selected
                      ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/60"
                      : "border-[var(--border)] hover:border-[var(--accent)]/70"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.src}
                    alt={asset.id}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {!disabled && !isCloudinaryConfigured && !hasAssimilacaoLibrary && !bey ? (
        <p className="text-[11px] text-[var(--text-muted)]">
          Cole a URL da imagem.
        </p>
      ) : null}

      {pendingFile ? (
        <ImageCropModal
          file={pendingFile}
          aspect={aspect}
          onClose={() => setPendingFile(null)}
          onConfirm={async (croppedFile) => {
            if (onCroppedFile) onCroppedFile(croppedFile);
            else await uploadFile(croppedFile);
            setPendingFile(null);
          }}
        />
      ) : null}
    </div>
  );
}
