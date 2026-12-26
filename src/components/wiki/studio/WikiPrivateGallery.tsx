import { useEffect, useState } from "react";
import { EntityGallery } from "./EntityGallery";
import { loadPrivateGallery, savePrivateGallery } from "@/lib/firebase/wiki";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { EntityGalleryImage } from "@/lib/v5/types";
import type { Kind } from "./worldData";

export function WikiPrivateGallery({
  campaign,
  kind,
  id,
  publish,
  dirty,
  setDirty,
}: {
  campaign: string;
  kind: Kind;
  id: string;
  publish: (image: EntityGalleryImage) => void;
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
}) {
  const [saved, setSaved] = useState<EntityGalleryImage[]>();
  const [images, setImages] = useState<EntityGalleryImage[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    loadPrivateGallery(campaign, kind, id).then(
      (next) => {
        if (active) {
          setSaved(next);
          setImages(next);
        }
      },
      (e) => {
        if (active) setMessage(formatFirebaseError(e));
      },
    );
    return () => {
      active = false;
    };
  }, [campaign, kind, id, retry]);
  async function save() {
    if (!saved || busy) return;
    setBusy(true);
    try {
      await savePrivateGallery(campaign, kind, id, saved, images);
      setSaved(images);
      setDirty(false);
      setMessage("Galeria privada salva.");
    } catch (e) {
      setMessage(formatFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <fieldset className="mt-5 min-w-0 space-y-3" disabled={busy}>
      <legend className="studio-heading">Imagens reservadas</legend>
      <p className="text-sm">
        Apenas o Mestre vê a lista. Mover uma imagem não revoga links já
        compartilhados nem altera a capa ou o retrato.
      </p>
      {saved ? (
        <>
          <EntityGallery
            images={images}
            editMode
            onChange={(next) => {
              setImages(next);
              setDirty(true);
              setMessage("");
            }}
            onPublish={(image) => {
              if (dirty) setMessage("Salve a galeria antes de mover imagens.");
              else publish(image);
            }}
          />
          {dirty && (
            <div className="flex flex-wrap gap-2">
              <button className="world-shortcut" type="button" onClick={save}>
                {busy ? "Salvando…" : "Salvar galeria privada"}
              </button>
              <button
                className="world-shortcut"
                type="button"
                onClick={() => {
                  setImages(saved);
                  setDirty(false);
                  setMessage("");
                }}
              >
                Descartar alterações da galeria
              </button>
            </div>
          )}
        </>
      ) : message ? (
        <button
          className="world-shortcut"
          type="button"
          onClick={() => {
            setMessage("");
            setRetry(retry + 1);
          }}
        >
          Tentar novamente
        </button>
      ) : (
        <p>Carregando galeria…</p>
      )}
      <p role="status">{message}</p>
    </fieldset>
  );
}
