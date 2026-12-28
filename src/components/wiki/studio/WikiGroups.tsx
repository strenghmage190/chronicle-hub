import { useState, useEffect } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { loadWikiSetting, saveWikiSetting } from "@/lib/firebase/wikiStudio";
import { formatFirebaseError } from "@/lib/firebase/auth";
type Player = { uid: string; displayName?: string | null };
type Group = { name: string; uids: string[] };
export function WikiGroupAccess({
  players,
  onSelect,
}: {
  players: readonly Player[];
  onSelect: (uids: string[], name: string) => void;
}) {
  const { campaign } = useCampaign();
  const [groups, set] = useState<Group[]>(),
    [open, expand] = useState(false),
    [name, rename] = useState(""),
    [ids, choose] = useState<string[]>([]),
    [error, fail] = useState(""),
    [busy, lock] = useState(false);
  useEffect(() => {
    if (!open) return;
    let live = true;
    set(undefined);
    fail("");
    loadWikiSetting<Group[]>(campaign.id, "audiences").then(
      (g) => {
        if (live) set(g ?? []);
      },
      (e) => {
        if (live) fail(formatFirebaseError(e));
      },
    );
    return () => {
      live = false;
    };
  }, [open, campaign.id]);
  async function save(next: Group[]) {
    lock(true);
    fail("");
    try {
      await saveWikiSetting(campaign.id, "audiences", next, groups);
      set(next);
      rename("");
      choose([]);
    } catch (e) {
      fail(formatFirebaseError(e));
    } finally {
      lock(false);
    }
  }
  return (
    <details onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>Grupos de jogadores</summary>
      <fieldset disabled={!groups || busy} className="grid min-w-0 gap-2 py-2">
        <small>
          Aplicar copia os membros atuais. Alterar um grupo mantém os acessos já
          concedidos.
        </small>
        {groups?.map((g) => {
          const valid = g.uids.filter((uid) =>
            players.some((p) => p.uid === uid),
          );
          return (
            <div key={g.name} className="flex flex-wrap gap-1">
              <button
                type="button"
                className="world-shortcut"
                disabled={!valid.length}
                onClick={() => onSelect(valid, g.name)}
              >
                Aplicar {g.name} ({valid.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  rename(g.name);
                  choose(valid);
                }}
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() =>
                  confirm("Excluir grupo " + g.name + "?") &&
                  save(groups.filter((x) => x !== g))
                }
              >
                Excluir
              </button>
            </div>
          );
        })}
        <label>
          Nome do grupo
          <input
            maxLength={48}
            value={name}
            onChange={(e) => rename(e.target.value)}
          />
        </label>
        {players.map((p) => (
          <label key={p.uid} className="flex gap-2 items-center min-h-11">
            <input
              type="checkbox"
              checked={ids.includes(p.uid)}
              onChange={(e) =>
                choose(
                  e.target.checked
                    ? [...ids, p.uid]
                    : ids.filter((id) => id !== p.uid),
                )
              }
            />
            {p.displayName || p.uid}
          </label>
        ))}
        <button
          type="button"
          className="world-shortcut"
          disabled={!ids.length || !name.trim()}
          onClick={() => {
            if (!groups) return;
            const others = groups.filter((g) => g.name !== name.trim());
            if (
              others.length === groups.length ||
              confirm("Atualizar membros de " + name.trim() + "?")
            )
              void save([...others, { name: name.trim(), uids: ids }]);
          }}
        >
          Salvar grupo
        </button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
