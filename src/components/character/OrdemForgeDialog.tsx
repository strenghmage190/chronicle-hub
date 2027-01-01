import "@/styles/compendium-arsenal.css";
import { useState } from "react";
import { WeaponEditor } from "@/components/compendium/WeaponEditor";
import { forgeItem } from "@/lib/compendium/arsenal";
import type { RecordEntry } from "./ordemAcervo";
import { forgeRecord } from "./ordemForge";

export default function OrdemForge({ save, blocked, close }: {
  save: (entry: RecordEntry) => void;
  blocked: (entry: RecordEntry) => string;
  close: () => void;
}) {
  const [draft] = useState(() => {
    const item = forgeItem("ordem_paranormal", "Item");
    item.livro_fonte = "Forja da ficha";
    return item;
  });
  return <WeaponEditor sheet="local" isNew storyteller={false} initial={draft} onClose={close}
    onSave={async item => {
      const entry = forgeRecord(item);
      const error = blocked(entry);
      if (error) throw new Error(error);
      save(entry);
    }} />;
}
