import { useState, useEffect } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { accessRecords, type AccessRecord } from "@/lib/firebase/wikiWorkspace";
import { savePrivateFields } from "@/lib/firebase/wikiStudio";
import { savePrivateGallery } from "@/lib/firebase/wiki";
import { normalizeWikiFields } from "@/lib/wiki/wikiStyle";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { CampaignMember } from "@/lib/v5/types";
import type { WorldData } from "./worldData";
import { WikiGroupAccess } from "./WikiGroups";
function countdown(until: string | undefined, now: number) {
  if (!until) return "Permanente";
  const seconds = Math.ceil((Date.parse(until) - now) / 1000);
  if (!(seconds > 0)) return "Expirado";
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}
export function WikiAccessCenter({
  world,
  players,
  refresh,
  blocked,
}: {
  world: WorldData;
  players: CampaignMember[];
  refresh: () => void;
  blocked: boolean;
}) {
  const { campaign } = useCampaign(),
    c = campaign.id;
  const [open, setOpen] = useState(false),
    [rows, set] = useState<AccessRecord[]>(),
    [ids, choose] = useState<string[]>([]),
    [selected, select] = useState<string[]>([]),
    [busy, lock] = useState(false),
    [message, report] = useState(""),
    [attempt, retry] = useState(0),
    [now, tick] = useState(Date.now);
  useEffect(() => {
    if (!open) return;
    let live = true;
    set(undefined);
    select([]);
    accessRecords(c).then(
      (list) => {
        if (live) set(list);
      },
      (e) => {
        if (live) report(formatFirebaseError(e));
      },
    );
    return () => {
      live = false;
    };
  }, [c, open, attempt]);
  useEffect(() => {
    if (!open || !rows?.some((r) => r.items.some((i) => i.expiresAt))) return;
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, [open, rows]);
  const label = (id: string) =>
    players.find((p) => p.uid === id)?.displayName || id;
  const grants =
    rows?.flatMap((r, index) =>
      r.items.flatMap((item, i) =>
        (item.recipients ?? [])
          .filter((uid) => !ids.length || ids.includes(uid))
          .map((uid) => ({
            index,
            i,
            uid,
            key: JSON.stringify([index, i, uid]),
            name:
              world.articles[r.kind].find((a) => a.id === r.id)?.name ?? r.id,
            label:
              "label" in item
                ? item.label
                : item.caption || "Imagem " + (i + 1),
            until: item.expiresAt,
          })),
      ),
    ) ?? [];
  async function revoke() {
    if (
      !rows ||
      !selected.length ||
      !confirm("Revogar " + selected.length + " acesso(s) selecionado(s)?")
    )
      return;
    lock(true);
    let count = 0;
    try {
      for (const [index, r] of rows.entries()) {
        const subset = grants.filter(
          (g) => g.index === index && selected.includes(g.key),
        );
        if (!subset.length) continue;
        function remove<
          T extends { recipients?: string[]; expiresAt?: string },
        >(item: T, i: number) {
          const recipients = item.recipients?.filter(
            (uid) => !subset.some((x) => x.i === i && x.uid === uid),
          );
          if (recipients?.length === item.recipients?.length) return item;
          return {
            ...item,
            recipients,
            expiresAt: recipients?.length ? item.expiresAt : undefined,
          };
        }
        if (r.type === "fields") {
          const before = normalizeWikiFields(r.items, true);
          await savePrivateFields(c, r.kind, r.id, before.map(remove), before);
        } else
          await savePrivateGallery(
            c,
            r.kind,
            r.id,
            r.items,
            r.items.map(remove),
          );
        count += subset.length;
      }
      report(count + " acesso(s) revogado(s).");
    } catch (e) {
      report(count + " revogado(s). " + formatFirebaseError(e));
    } finally {
      lock(false);
      retry((n) => n + 1);
      if (count) refresh();
    }
  }
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Central de acessos da campanha</summary>
      <fieldset disabled={busy} className="min-w-0 grid gap-2">
        <p>
          Campos e imagens com acesso individual salvo. A revogação mantém as
          projeções avulsas.
        </p>
        <WikiGroupAccess
          players={players}
          onSelect={(uids) => {
            choose(uids);
            select([]);
          }}
        />
        <label>
          Filtrar por jogador
          <select
            value={ids.length === 1 ? ids[0] : ""}
            onChange={(e) => {
              choose(e.target.value ? [e.target.value] : []);
              select([]);
            }}
          >
            <option value="">Todos os jogadores</option>
            {players.map((p) => (
              <option key={p.uid} value={p.uid}>
                {label(p.uid)}
              </option>
            ))}
          </select>
        </label>
        {ids.length > 0 && (
          <button
            type="button"
            onClick={() => {
              choose([]);
              select([]);
            }}
          >
            {ids.map(label).join(", ")} · Limpar filtro
          </button>
        )}
        {!rows && !message && <p role="status">Conferindo permissões…</p>}
        {rows && !grants.length && <p>Sem concessões neste filtro.</p>}
        {!!grants.length && (
          <>
            <button
              type="button"
              onClick={() =>
                select(
                  selected.length === grants.length
                    ? []
                    : grants.map((g) => g.key),
                )
              }
            >
              {selected.length === grants.length
                ? "Desmarcar"
                : "Selecionar todos"}
            </button>
            <div className="max-h-64 overflow-y-auto">
              {grants.map((g) => (
                <label key={g.key} className="flex items-center gap-2 min-h-11">
                  <input
                    type="checkbox"
                    checked={selected.includes(g.key)}
                    onChange={(e) =>
                      select(
                        e.target.checked
                          ? [...selected, g.key]
                          : selected.filter((k) => k !== g.key),
                      )
                    }
                  />
                  <span>
                    {g.name} · {g.label}
                    <br />
                    {label(g.uid)} · {countdown(g.until, now)}
                  </span>
                </label>
              ))}
            </div>
            <button
              className="world-shortcut"
              disabled={blocked || !selected.length}
              type="button"
              onClick={revoke}
            >
              Revogar selecionados ({selected.length})
            </button>
            {blocked && <p>Resolva alterações privadas antes de revogar.</p>}
          </>
        )}
        <button
          type="button"
          onClick={() => {
            report("");
            retry((n) => n + 1);
          }}
        >
          Atualizar acessos
        </button>
        <p role="status">{message}</p>
      </fieldset>
    </details>
  );
}
