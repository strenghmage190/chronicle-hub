import { useEffect, useRef, useState } from "react";
import { WikiGroupAccess } from "./WikiGroups";
import { WikiExpiry } from "./WikiExpiry";
import { EntityGallery } from "./EntityGallery";
import { loadPrivateGallery, savePrivateGallery } from "@/lib/firebase/wiki";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { EntityGalleryImage, CampaignMember } from "@/lib/v5/types";
import type { Kind } from "./worldData";

export function WikiPrivateGallery(
  props: Parameters<typeof PrivateGallery>[0],
) {
  return (
    <PrivateGallery
      key={JSON.stringify([props.campaign, props.kind, props.id])}
      {...props}
    />
  );
}

function PrivateGallery({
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
  const panel = useRef<HTMLFieldSetElement>(null);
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
  function edit(next: EntityGalleryImage[]) {
    setImages(next);
    setDirty(true);
    setMessage("");
  }
  async function save() {
    if (!saved || busy) return;
    setBusy(true);
    try {
      await savePrivateGallery(campaign, kind, id, saved, images);
      if (!panel.current) return;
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
    <fieldset ref={panel} className="mt-5 min-w-0 space-y-3" disabled={busy}>
      <legend className="studio-heading">Imagens reservadas</legend>
      <p className="text-sm">
        Por padrão, apenas o Mestre vê as imagens. Mover uma imagem não revoga
        links já compartilhados nem altera a capa ou o retrato. O prazo e a
        revogação valem para o acesso pela Wiki após salvar.
      </p>
      {saved ? (
        <>
          <EntityGallery
            images={images}
            editMode
            onChange={edit}
            onPublish={(image) => {
              if (dirty) setMessage("Salve a galeria antes de mover imagens.");
              else publish(image);
            }}
            permissions={(item, i, batch) => {
              const selected = item.recipients ?? [];
              const unknown = selected.filter(
                (uid) => !players.some((p) => p.uid === uid),
              );
              const expired =
                !!item.expiresAt && Date.parse(item.expiresAt) <= Date.now();
              const names = players
                .filter((p) => selected.includes(p.uid))
                .map((p) => p.displayName);
              function update(
                recipients: string[],
                expiresAt = item.expiresAt,
              ) {
                if (batch)
                  return batch({
                    recipients,
                    expiresAt: recipients.length ? expiresAt || "" : "",
                  });
                edit(
                  images.map((img) =>
                    img.id === item.id
                      ? {
                          ...img,
                          recipients,
                          expiresAt: recipients.length ? expiresAt || "" : "",
                        }
                      : img,
                  ),
                );
              }
              const heading = (
                <>
                  Acesso à imagem {i + 1} ·{" "}
                  {expired
                    ? "Prazo encerrado"
                    : selected.length
                      ? "Mestre e " + selected.length + " jogador(es)"
                      : "Só Mestre"}
                </>
              );
              const controls = (
                <>
                  <p className="text-sm">
                    Escolha quem também verá a imagem após salvar a galeria. O
                    registro precisa estar acessível.
                  </p>
                  {names.length > 0 && !expired && (
                    <p className="py-2">Mestre e {names.join(", ")}</p>
                  )}
                  <WikiGroupAccess
                    players={players}
                    onSelect={(uids) => {
                      const merged = [...new Set([...selected, ...uids])];
                      if (merged.length > 30)
                        setMessage("Selecione até 30 jogadores por imagem.");
                      else update(merged);
                    }}
                  />
                  {players.map((player) => (
                    <label
                      key={player.uid}
                      className="flex gap-2 items-center min-h-11"
                    >
                      <input
                        type="checkbox"
                        disabled={
                          selected.length >= 30 &&
                          !selected.includes(player.uid)
                        }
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
                    <>
                      <WikiExpiry
                        value={item.expiresAt}
                        onChange={(iso) => update(selected, iso ?? "")}
                      />
                      <button
                        className="world-shortcut min-h-11"
                        type="button"
                        onClick={() => update([])}
                      >
                        {batch
                          ? "Limpar destinatários"
                          : "Revogar acesso dos jogadores"}
                      </button>
                    </>
                  )}
                </>
              );
              return batch ? (
                controls
              ) : (
                <details key={item.id}>
                  <summary className="min-h-11 cursor-pointer py-2">
                    {heading}
                  </summary>
                  {controls}
                </details>
              );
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
