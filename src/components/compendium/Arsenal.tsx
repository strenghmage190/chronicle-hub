"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Swords } from "lucide-react";

const ArsenalDialog = dynamic(() => import("./ArsenalDialog"));

export function Arsenal({
  characterId,
  canEdit = true,
  label,
  initiallyOpen = false,
}: {
  characterId?: string;
  canEdit?: boolean;
  label?: string;
  initiallyOpen?: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <>
      <button
        className="codex-filter min-h-11"
        type="button"
        onClick={() => setOpen(true)}
      >
        <Swords aria-hidden size={16} />
        {label ?? (characterId ? "Armas" : "Arsenal e forja")}
      </button>
      {open && (
        <ArsenalDialog
          characterId={characterId}
          canEdit={canEdit}
          initialTab="compendio"
          close={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function InventoryArsenal({
  characterId,
  canEdit = true,
}: {
  characterId: string;
  canEdit?: boolean;
}) {
  return <ArsenalDialog characterId={characterId} canEdit={canEdit} />;
}
