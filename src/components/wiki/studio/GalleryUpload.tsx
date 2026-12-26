import { useRef, useState } from "react";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/upload/cloudinary";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { safeUuid } from "@/lib/utils";
import type { EntityGalleryImage } from "@/lib/v5/types";
import { uniqueUploads } from "./wikiMedia";

export function GalleryUpload({
  images,
  change,
}: {
  images: EntityGalleryImage[];
  change: (next: EntityGalleryImage[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const drop = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [uploaded, setUploaded] = useState<string[]>([]);
  async function upload(files: FileList) {
    if (
      busy ||
      !files.length ||
      !drop.current ||
      drop.current.matches(":disabled")
    )
      return;
    const batch = Array.from(files);
    setBusy(true);
    const urls: string[] = [];
    try {
      const picked = await uniqueUploads(batch, 12 - images.length);
      for (const [i, file] of picked.entries()) {
        if (!drop.current) return;
        setMessage(`Enviando ${i + 1} de ${picked.length}…`);
        try {
          const url = sanitizeImageUrl(await uploadImageToCloudinary(file));
          if (url && !urls.includes(url)) urls.push(url);
        } catch {
          // Continue the batch so a failed upload does not discard earlier images.
        }
      }
      setUploaded(urls);
      setMessage(
        [
          batch.length > picked.length &&
            "Arquivos repetidos, inválidos ou acima do limite foram ignorados.",
          urls.length < picked.length &&
            "Algumas imagens não foram enviadas. Confira o formato e tente novamente.",
        ]
          .filter(Boolean)
          .join(" "),
      );
    } catch {
      setMessage("Não foi possível ler os arquivos. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  const fresh = uploaded.filter((url) => !images.some((i) => i.url === url));
  return (
    <div className="space-y-2 text-sm">
      <input
        type="file"
        multiple
        hidden
        ref={input}
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={(e) => {
          if (e.target.files) void upload(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        ref={drop}
        className="w-full rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-3 hover:bg-[var(--accent-soft)] focus-visible:outline-2"
        disabled={busy || uploaded.length > 0 || !isCloudinaryConfigured}
        onClick={() => input.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void upload(e.dataTransfer.files);
        }}
        onPaste={(e) => {
          if (e.clipboardData.files.length) {
            e.preventDefault();
            void upload(e.clipboardData.files);
          }
        }}
      >
        {isCloudinaryConfigured
          ? "Selecionar várias imagens ou arrastar aqui. Com o botão em foco, cole com Ctrl+V. Até 4 MB por arquivo."
          : "Envio indisponível. Use o endereço da imagem."}
      </button>
      <p role="status">{message}</p>
      {uploaded.length > 0 && (
        <>
          <div className="flex flex-wrap gap-2">
            {fresh.map((url) => (
              <img
                key={url}
                src={url}
                alt="Imagem enviada"
                className="size-16 object-cover"
              />
            ))}
          </div>
          {fresh.length < uploaded.length && (
            <p>Imagens já presentes na galeria foram ignoradas.</p>
          )}
          {fresh.length > 12 - images.length && (
            <p>Libere espaço para adicionar as imagens.</p>
          )}
          <button
            type="button"
            className="world-shortcut min-h-11"
            disabled={!fresh.length || fresh.length > 12 - images.length}
            onClick={() => {
              change([
                ...images,
                ...fresh.map((url) => ({
                  id: safeUuid("img"),
                  url,
                  caption: "",
                })),
              ]);
              setUploaded([]);
              setMessage("");
            }}
          >
            Adicionar à galeria ({fresh.length})
          </button>
          <button
            type="button"
            className="min-h-11 px-3 underline"
            onClick={() => {
              setUploaded([]);
              setMessage("");
            }}
          >
            Cancelar
          </button>
        </>
      )}
    </div>
  );
}
