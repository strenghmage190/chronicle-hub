"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Swords } from "lucide-react";

export const ArsenalDialog = dynamic(() => import("./ArsenalDialog"));

export function Arsenal({
  characterId,
  canEdit = true,
  label,
  compact = false,
  initiallyOpen = false,
  className = "codex-filter min-h-11",
}: {
  characterId?: string;
  canEdit?: boolean;
  label?: string;
  compact?: boolean;
  initiallyOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const caption = label ?? (characterId ? "Armas" : "Arsenal e forja");
  return (
    <>
      <button
        className={compact ? "sheet-tool" : className}
        aria-label={compact ? caption : undefined}
        title={compact ? caption : undefined}
        type="button"
        onClick={() => setOpen(true)}
      >
        <Swords aria-hidden size={compact ? 19 : 16} />
        {!compact && caption}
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
