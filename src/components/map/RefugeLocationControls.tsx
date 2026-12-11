"use client";

import { useState } from "react";
import Link from "next/link";
import { createGroupSheet, saveGroupSheetSection, type RefugeLocation } from "@/lib/firebase/groupSheet";
import { refugeMapId } from "@/lib/map/refugeMap";

interface Props {
  campaignId: string;
  userId?: string;
  isStoryteller: boolean;
  locations: RefugeLocation[];
  q: number;
  r: number;
  onError: (title: string, error: unknown) => void;
}

export function RefugeLocationControls({ campaignId, userId, isStoryteller, locations, q, r, onError }: Props) {
  const [sheetId, setSheetId] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const here = locations.filter(({ position }) => position?.q === q && position.r === r);
  const movable = locations.filter((sheet) => !here.includes(sheet) && (isStoryteller || sheet.allowPlayerEdit));
  const selected = movable.find((sheet) => sheet.id === sheetId) ?? movable[0];

  async function place(create: boolean) {
    if (!userId || busy) return;
    setBusy(true);
    try {
      if (create && isStoryteller) {
        await createGroupSheet(campaignId, "assimilacao", userId, name, { q, r });
        setName("");
      } else if (selected) {
        await saveGroupSheetSection(campaignId, userId, { "assimilacao.mapPosition": { q, r } }, "assimilacao", selected.id);
      }
    } catch (error) {
      onError("Falha ao posicionar o Refúgio", error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-2 text-sm">
      {here.map((sheet) => (
        <Link key={sheet.id} className="btn-accent" href={`/c/${campaignId}/map?map=${refugeMapId(sheet.id)}`}>
          Entrar em {sheet.name}
        </Link>
      ))}
      {userId && (movable.length > 0 || isStoryteller) && (
        <details>
          <summary className="cursor-pointer py-2">Posicionar Refúgio neste setor</summary>
          <div className="grid gap-2">
            {selected && (
              <>
                <select aria-label="Refúgio para mover" className="input-dark w-full px-2 py-1" value={selected.id} onChange={(e) => setSheetId(e.target.value)}>
                  {movable.map((sheet) => <option key={sheet.id} value={sheet.id}>{sheet.name}{sheet.position ? ` (${sheet.position.q}, ${sheet.position.r})` : " · sem posição"}</option>)}
                </select>
                <button type="button" className="btn-ghost-glass" disabled={busy} onClick={() => void place(false)}>Mover para cá</button>
              </>
            )}
            {isStoryteller && (
              <>
                <input aria-label="Nome do novo Refúgio" className="input-dark w-full px-2 py-1" placeholder="Nome do novo Refúgio" maxLength={160} value={name} onChange={(e) => setName(e.target.value)} />
                <button type="button" className="btn-ghost-glass" disabled={busy || !name.trim()} onClick={() => void place(true)}>Criar Refúgio aqui</button>
              </>
            )}
          </div>
        </details>
      )}
    </div>
  );
}
