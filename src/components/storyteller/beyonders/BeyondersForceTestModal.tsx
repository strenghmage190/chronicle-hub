"use client";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { beyondersSheetOptions } from "@/lib/dice/sheetOptions";
import { createPendingChallenge } from "@/lib/firebase/beyondersCombat";
import { subscribeBeyondersResources } from "@/lib/firebase/beyondersResources";
import type { CharacterData } from "@/lib/v5/types";

export function BeyondersForceTestModal({
  character,
  uid,
  onClose,
}: {
  character: CharacterData;
  uid: string;
  onClose: () => void;
}) {
  const [options, setOptions] =
    useState<ReturnType<typeof beyondersSheetOptions>>();
  const [busy, setBusy] = useState(false);
  const { pushToast } = useToast();
  useEffect(
    () =>
      subscribeBeyondersResources(
        character.campaignId,
        character.id,
        (_, agent) =>
          setOptions(agent ? beyondersSheetOptions(agent) : undefined),
      ),
    [character.campaignId, character.id],
  );
  return (
    <Modal
      open
      maxWidthClass="max-w-lg shield-dialog"
      title="Forçar teste · Selo do Destino"
      subtitle={character.name}
      onClose={onClose}
    >
      <form
        className="grid gap-3 sm:grid-cols-2 [&>label]:min-w-0 [&>label:first-child]:col-span-full [&>label:last-of-type]:col-span-full [&>button]:col-span-full"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || !options) return;
          const f = new FormData(e.currentTarget);
          setBusy(true);
          try {
            await createPendingChallenge({
              campaignId: character.campaignId,
              targetUid: character.userId,
              characterId: character.id,
              characterName: character.name,
              createdBy: uid,
              label: String(f.get("label")).trim(),
              attributeKey: String(f.get("attribute")),
              skillKey: String(f.get("skill")),
              difficulty: Number(f.get("difficulty")),
              modifier: Number(f.get("modifier")),
              narrative: String(f.get("narrative")),
            });
            pushToast({ title: "Decreto enviado", variant: "success" });
            onClose();
          } catch (err) {
            pushToast({ title: String(err), variant: "error" });
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Nome do teste
          <input
            className="input-dark w-full"
            required
            name="label"
            maxLength={160}
          />
        </label>
        <label>
          Atributo
          <select className="input-dark w-full" required name="attribute">
            {options?.attrs.map((a) => (
              <option key={a.key} value={a.key}>
                {a.label} · {a.value}
              </option>
            ))}
          </select>
        </label>
        <label>
          Perícia
          <select className="input-dark w-full" name="skill">
            <option value="">Sem perícia</option>
            {options?.skills.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label} · {s.value}
              </option>
            ))}
          </select>
        </label>
        <label>
          Modificador
          <input
            className="input-dark w-full"
            type="number"
            name="modifier"
            required
            min={-30}
            max={30}
            defaultValue={0}
          />
        </label>
        <label>
          Dificuldade em sucessos
          <input
            className="input-dark w-full"
            type="number"
            name="difficulty"
            required
            min={1}
            max={100}
            defaultValue={1}
          />
        </label>
        <label>
          Narrativa
          <textarea
            className="input-dark w-full"
            name="narrative"
            maxLength={2000}
          />
        </label>
        <button className="btn-accent" disabled={busy || !options}>
          {options ? "Enviar decreto" : "Aguardando ficha"}
        </button>
      </form>
    </Modal>
  );
}
