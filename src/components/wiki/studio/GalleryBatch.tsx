import { useState, type ReactNode } from "react";
import type { EntityGalleryImage } from "@/lib/v5/types";

export type BatchAccess = (
  draft: EntityGalleryImage,
  update: (patch: Partial<EntityGalleryImage>) => void,
) => ReactNode;

export function GalleryBatch({
  count,
  apply,
  access,
  clear,
  list,
}: {
  count: number;
  apply: (patch: Partial<EntityGalleryImage>) => void;
  access?: BatchAccess;
  clear: () => void;
  list: string;
}) {
  const [caption, setCaption] = useState("");
  const [album, setAlbum] = useState("");
  const [draft, setDraft] = useState<EntityGalleryImage>({
    id: "batch",
    url: "",
    caption: "",
  });
  return (
    <fieldset className="space-y-2 min-w-0 border-l-2 border-[var(--accent)] pl-3 text-sm">
      <legend className="font-medium">{count} imagem(ns) selecionada(s)</legend>
      <div className="flex flex-wrap gap-2">
        <input
          aria-label="Novo álbum da seleção"
          className="input-dark min-h-11 min-w-0 flex-1 basis-40"
          placeholder="Álbum de destino"
          list={list}
          maxLength={60}
          value={album}
          onChange={(e) => setAlbum(e.target.value)}
        />
        <button
          type="button"
          className="world-shortcut min-h-11"
          onClick={() => apply({ album: album.trim() })}
        >
          {album.trim() ? "Mover seleção" : "Retirar do álbum"}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          aria-label="Nova legenda da seleção"
          className="input-dark min-h-11 min-w-0 flex-1 basis-40"
          placeholder="Nova legenda compartilhada"
          maxLength={200}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
        <button
          type="button"
          className="world-shortcut min-h-11"
          onClick={() => apply({ caption: caption.trim() })}
        >
          {caption.trim() ? "Substituir legendas" : "Limpar legendas"}
        </button>
      </div>
      {access && (
        <details>
          <summary className="min-h-11 py-3 cursor-pointer">
            Substituir permissões da seleção
          </summary>
          <p>
            A lista e o prazo abaixo substituirão os atuais em todas as imagens
            selecionadas.
          </p>
          {access(draft, (patch) => setDraft({ ...draft, ...patch }))}
          <button
            type="button"
            className="world-shortcut min-h-11"
            onClick={() =>
              apply({
                recipients: draft.recipients ?? [],
                expiresAt: draft.expiresAt ?? "",
              })
            }
          >
            {draft.recipients?.length
              ? "Aplicar permissões"
              : "Restringir ao Mestre"}
          </button>
        </details>
      )}
      <button type="button" className="min-h-11 underline" onClick={clear}>
        Desmarcar todas
      </button>
    </fieldset>
  );
}
