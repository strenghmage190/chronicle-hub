"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/upload/cloudinary";

interface ImageUploadProps {
  value: string | null;
  onChange: (nextUrl: string | null) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
}

export function ImageUpload({
  value,
  onChange,
  disabled = false,
  label = "Imagem / Retrato",
  placeholder = "Cole uma URL (https://...) ou envie um arquivo",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const { pushToast } = useToast();

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || disabled) return;

    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      onChange(url);
      pushToast({
        title: "Imagem enviada!",
        description: "Hospedada no Cloudinary em WebP/otimizada.",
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
    }
  };

  return (
    <div className="space-y-2">
      {label ? (
        <label className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
          {label}
        </label>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="url"
          disabled={disabled || uploading}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value.trim() || null)}
          placeholder={placeholder}
          className="min-w-[180px] flex-1 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-60"
        />

        {!disabled ? (
          <>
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
                  ? "Enviar arquivo via Cloudinary"
                  : "Configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME e NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET para upload direto"
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a2a2e] bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              {uploading ? "Enviando..." : "Upload"}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="inline-flex items-center justify-center rounded-xl border border-[#2a2a2e] bg-zinc-900 p-2 text-zinc-400 hover:border-red-800 hover:text-red-300"
                title="Remover imagem"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </>
        ) : null}
      </div>

      {!disabled && !isCloudinaryConfigured ? (
        <p className="text-[10px] text-zinc-500">
          Upload direto desativado (cole qualquer URL de imagem ou ative Cloudinary grátis em{" "}
          <code>.env.local</code>).
        </p>
      ) : null}
    </div>
  );
}
