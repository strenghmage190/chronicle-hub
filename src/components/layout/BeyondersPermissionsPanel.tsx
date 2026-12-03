import { useState } from "react";
import { exteriorPaths } from "../../../packages/beyonders-sheet/data/pathwayPermissions";
import { SEFIRAHS } from "../../../packages/beyonders-sheet/data/sefirahs-data";
import { saveBeyondersPermissions } from "@/lib/firebase/campaigns";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { CampaignMember } from "@/lib/v5/types";

interface Props {
  campaignId: string;
  member: CampaignMember;
}

export function BeyondersPermissionsPanel(props: Props) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <section className="w-full border-t border-[var(--border)] pt-2">
      {editing ? (
        <PermissionEditor {...props} onClose={(changed) => { setSaved(changed); setEditing(false); }} />
      ) : (
        <>
          <button type="button" className="btn-ghost-glass rounded-lg px-3 py-2"
            aria-label={`Permissões Beyonders de ${props.member.displayName}`}
            onClick={() => { setSaved(false); setEditing(true); }}>Permissões Beyonders</button>
          <span className="ml-2" role="status">{saved && "Permissões salvas."}</span>
        </>
      )}
    </section>
  );
}

function PermissionEditor({ campaignId, member, onClose }: Props & { onClose(saved: boolean): void }) {
  const initial = member.beyondersPermissions ?? {};
  const [limit, setLimit] = useState(String(initial.max_pathways ?? 1));
  const [paths, setPaths] = useState(initial);
  const [ids, setIds] = useState<string[]>(() => {
    if (!initial.can_use_sefirah) return [];
    return initial.allowed_sefirah_ids?.length ? initial.allowed_sefirah_ids : SEFIRAHS.map(s => s.id);
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    const count = Number(limit);
    if (!Number.isSafeInteger(count) || count < 1) {
      setError("Informe um número inteiro de caminhos, a partir de 1.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await saveBeyondersPermissions(campaignId, member.uid, {
        ...paths,
        max_pathways: count,
        can_create_pathways: count > 1,
        can_use_sefirah: ids.length > 0,
        allowed_sefirah_ids: ids,
      });
      onClose(true);
    } catch (reason) {
      setError(formatFirebaseError(reason));
      setBusy(false);
    }
  }

  return (
    <fieldset disabled={busy} className="space-y-4 py-2 text-sm">
      <legend className="font-semibold">Permissões de {member.displayName}</legend>
      <label className="flex flex-wrap items-center gap-2">Total de caminhos, incluindo o principal
        <input type="number" min="1" step="1" value={limit} className="w-20 rounded border border-[var(--border)] bg-[var(--bg-base)] p-2"
          onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); void save(); } }}
          onChange={event => setLimit(event.target.value)} />
      </label>
      <fieldset>
        <legend className="font-semibold">Sefirah permitidas</legend>
        {SEFIRAHS.map(s => (
          <label key={s.id} className="flex items-center gap-2 py-2">
            <input type="checkbox" checked={ids.includes(s.id)} onChange={event =>
              setIds(event.target.checked ? [...ids, s.id] : ids.filter(id => id !== s.id))} />
            {s.name}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend className="font-semibold">Caminhos exteriores secretos</legend>
        {exteriorPaths.map(path => (
          <label key={path.key} className="flex items-center gap-2 py-2">
            <input type="checkbox" checked={paths[path.key] === true}
              onChange={event => setPaths({ ...paths, [path.key]: event.target.checked })} />
            {path.name}
          </label>
        ))}
      </fieldset>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      <div className="flex gap-2">
        <button type="button" className="btn-ghost-glass rounded-lg px-3 py-2" onClick={() => void save()}>
          {busy ? "Salvando…" : "Salvar permissões"}
        </button>
        <button type="button" className="rounded-lg px-3 py-2" onClick={() => onClose(false)}>Cancelar</button>
      </div>
    </fieldset>
  );
}
