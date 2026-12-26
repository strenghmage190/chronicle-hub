import { useEffect, useState } from "react";
import { EntityGallery } from "./EntityGallery";
import { loadPrivateGallery, savePrivateGallery } from "@/lib/firebase/wiki";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { EntityGalleryImage, CampaignMember } from "@/lib/v5/types";
import type { Kind } from "./worldData";

export function WikiPrivateGallery({
  campaign,
  kind,
  id,
  publish,
  dirty,
  setDirty,
  players,
}: {
  campaign: string;
  kind: Kind;
  id: string;
  publish: (image: EntityGalleryImage) => void;
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
  players: CampaignMember[];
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
        Por padrão, apenas o Mestre vê as imagens. Mover uma imagem não revoga
        links já compartilhados nem altera a capa ou o retrato.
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
          {images.map((item, i) => {
            const selected = item.recipients ?? [];
            const unknown = selected.filter(
              (uid) => !players.some((p) => p.uid === uid),
            );
            function update(recipients: string[]) {
              setImages(
                images.map((img) =>
                  img.id === item.id ? { ...img, recipients } : img,
                ),
              );
              setDirty(true);
              setMessage("");
            }
            return (
              <details key={item.id}>
                <summary className="min-h-11 cursor-pointer py-2">
                  Imagem {i + 1} · {item.caption || "Sem legenda"} ·{" "}
                  {selected.length
                    ? "Compartilhada com " + selected.length
                    : "Só Mestre"}
                </summary>
                <p className="text-sm">
                  Escolha quem também verá a imagem após salvar a galeria. O
                  registro precisa estar acessível.
                </p>
                {players.map((player) => (
                  <label
                    key={player.uid}
                    className="flex gap-2 items-center min-h-11"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(player.uid)}
                      onChange={(e) =>
                        update(
                          e.target.checked
                            ? [...selected, player.uid]
                            : selected.filter((uid) => uid !== player.uid),
                        )
                      }
                    />
                    {player.displayName}
                  </label>
                ))}
                {unknown.length > 0 && (
                  <p>{unknown.length} destinatário(s) indisponível(is).</p>
                )}
                {selected.length > 0 && (
                  <button
                    className="world-shortcut"
                    type="button"
                    onClick={() => update([])}
                  >
                    Restringir ao Mestre
                  </button>
                )}
              </details>
            );
          })}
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
