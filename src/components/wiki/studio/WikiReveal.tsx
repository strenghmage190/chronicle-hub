import { WikiAccessCenter } from "./WikiAccessCenter";
import { RevokeProjection } from "./WikiCollaboration";
import {
  visibleWikiFields,
  formatWikiField,
  isWikiPicture,
} from "@/lib/wiki/wikiStyle";
import { WikiGroupAccess } from "./WikiGroups";
import {
  scheduleDelivery,
  pendingDeliveries,
  cancelDelivery,
} from "@/lib/firebase/wikiDelivery";
import { wikiPage, recordReveal } from "@/lib/firebase/wikiStudio";
import { WikiPlayerPreview, publishedLinks } from "./WikiPlayerPreview";
import { useEffect, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";

import { publishSpotlight } from "@/lib/firebase/live";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { CampaignMember } from "@/lib/v5/types";
import { mentionDraft, publicLines } from "@/lib/wiki/mentions";
import { sectionNames, wikiStyle } from "@/lib/wiki/wikiStyle";
import type { Article, Kind, WorldData } from "./worldData";
import { fogLabels, relations } from "./WorldIndex";

export function WikiReveal({
  active = true,
  blocked = false,
  onAccessChange,
  a,
  world,
  kind,
  change,
  statusLabels,
  players,
}: {
  active?: boolean;
  blocked?: boolean;
  onAccessChange?: () => void;
  a: Article;
  world: WorldData;
  kind: Kind;
  change: (patch: Partial<Article>) => void;
  statusLabels: Record<string, string>;
  players: CampaignMember[];
}) {
  const { campaign, member } = useCampaign();

  const [groupReader, setGroupReader] = useState("");
  const [previewUid, setPreviewUid] = useState("");
  const [target, setTarget] = useState("");
  const [group, applyGroup] = useState<{ name: string; uids: string[] }>();
  const [start, setStart] = useState(""),
    [end, setEnd] = useState("");
  const [queue, setQueue] = useState<
    Awaited<ReturnType<typeof pendingDeliveries>>
  >([]);
  useEffect(() => {
    if (!queue.length) return;
    const timer = setTimeout(
      () =>
        setQueue((rows) => rows.filter((r) => r.end.toMillis() > Date.now())),
      Math.max(
        1,
        Math.min(
          2147483647,
          queue[0].end.toMillis() - Date.now() + 5,
          ...queue.map((r) => r.end.toMillis() - Date.now() + 5),
        ),
      ),
    );
    return () => clearTimeout(timer);
  }, [queue]);
  const record = kind + ":" + a.id;
  const [cursor, page] =
    useState<Awaited<ReturnType<typeof wikiPage>>["cursor"]>();
  const [fields, setFields] = useState<string[]>([]);
  const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [log, setLog] = useState<string[]>();
  const [logError, setLogError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setLogError("");
    pendingDeliveries(campaign.id, record).then(
      (rows) => {
        if (active) setQueue(rows);
      },
      (e) => {
        if (active) setMessage(formatFirebaseError(e));
      },
    );
    wikiPage(campaign.id, kind, a.id, "wikiReveals").then(
      (rows) => {
        if (active) {
          setLog(
            rows.rows.map(
              (r) =>
                new Date(r.time).toLocaleString("pt-BR") + " · " + r.summary,
            ),
          );
          page(rows.cursor);
        }
      },
      (e) => {
        if (active) setLogError(formatFirebaseError(e));
      },
    );
    return () => {
      active = false;
    };
  }, [campaign.id, kind, a.id, attempt]);
  const visible = world.targets.filter((t) => t.published);
  const clean = (text: string) =>
    mentionDraft(publicLines(text), visible).text.trim();
  const links = publishedLinks(a, world);
  const rows = [
    ...(kind === "npc"
      ? [
          { key: "status", label: "Estado", value: statusLabels[a.status!] },
          {
            key: "relationship",
            label: "Relação",
            value: relations[a.relationship!],
          },
        ]
      : []),
    ...links.map((l) => ({
      key: "link:" + l.type + l.id,
      label: "Vínculo",
      value: l.name,
    })),
    ...Object.entries({
      ...sectionNames,
      roleTitle: "Cargo",
      affiliation: "Afiliação",
      quote: "Frase",
      district: "Distrito",
      motto: "Lema",
      territories: "Territórios",
      leaderName: "Liderança",
    }).map(([key, label]) => ({
      key,
      label,
      value: clean(String(a[key as keyof Article] ?? "")),
    })),
    ...visibleWikiFields(wikiStyle(a.wikiStyle).fields).map((f, i) => ({
      key: "custom" + i + f.label,
      label: clean(f.label),
      value: isWikiPicture(f) ? "" : clean(formatWikiField(f)),
    })),
  ].filter((r) => r.value);
  const avatar = a.avatarUrl ?? a.crestUrl ?? a.imageUrl;
  const images = [
    { url: avatar, caption: "Retrato" },
    { url: a.coverUrl, caption: "Capa" },
    ...(a.gallery ?? []),
  ].filter((i) => i.url);
  const selected = rows.filter((r) => fields.includes(r.key));
  const body = selected.map((r) => r.label + " · " + r.value).join("\n\n");
  const url = images.find((i) => i.url === image)?.url ?? null;
  const title = fields.includes("name") ? clean(a.name) : "Revelação";
  const scheduled = !!(group || start || end);
  const mismatch = !!previewUid && (!!group || target !== previewUid);
  const recipient = group
    ? group.uids.every((id) => players.some((p) => p.uid === id))
      ? group.name +
        " (" +
        group.uids
          .map((id) => players.find((p) => p.uid === id)?.displayName)
          .join(", ") +
        ")"
      : undefined
    : target
      ? players.find((p) => p.uid === target)?.displayName
      : "Toda a mesa";
  const fog = a.visibilityState ?? (a.isVisible ? "revealed" : "hidden");
  async function send() {
    if (
      !recipient ||
      !title ||
      busy ||
      !window.confirm(
        (mismatch ? "A simulação é diferente do destino. " : "") +
          (start
            ? "Agendar para " + new Date(start).toLocaleString("pt-BR")
            : "Enviar agora") +
          " · " +
          recipient +
          (scheduled
            ? " até " +
              (end
                ? new Date(end).toLocaleString("pt-BR")
                : "10 minutos após o início")
            : "") +
          "?",
      )
    )
      return;
    setBusy(true);
    try {
      const when = start ? new Date(start).getTime() : Date.now();
      if (start && when < Date.now() - 60000)
        throw Error("Escolha um horário futuro.");
      if (scheduled)
        await scheduleDelivery(
          campaign.id,
          record,
          group?.uids ?? (target ? [target] : null),
          when,
          end ? new Date(end).getTime() : when + 600000,
          { kind, title, imageUrl: url, body, triggeredBy: member.uid },
        );
      else
        await publishSpotlight(campaign.id, {
          kind,
          title,
          imageUrl: url,
          body,
          triggeredBy: member.uid,
          targetUid: target || null,
        });
      const summary =
        (scheduled
          ? "Programada · " + new Date(when).toLocaleString("pt-BR") + " · "
          : "") +
        recipient +
        " · " +
        [
          fields.includes("name") ? "Nome" : "",
          ...selected.map((r) => r.label),
          url ? "Imagem" : "",
        ]
          .filter(Boolean)
          .join(", ");
      try {
        await recordReveal(campaign.id, kind, a.id, member.uid, summary);
        setAttempt((n) => n + 1);
        setMessage(start ? "Projeção agendada." : "Projeção enviada.");
        setStart("");
        setEnd("");
      } catch (e) {
        setMessage(
          "Projeção registrada, mas o histórico falhou. " +
            formatFirebaseError(e),
        );
      }
      setFields([]);
      setImage("");
    } catch (e) {
      setMessage(formatFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="space-y-3 min-w-0">
        <div
          className="flex flex-wrap gap-1"
          role="group"
          aria-label="Visibilidade do registro"
        >
          {(["hidden", "partial", "revealed"] as const)
            .filter((v) => kind === "npc" || v !== "partial")
            .map((v) => (
              <button
                type="button"
                key={v}
                className="world-shortcut aria-pressed:bg-[var(--accent-soft)]"
                aria-pressed={fog === v}
                onClick={() =>
                  change(
                    kind === "npc"
                      ? { visibilityState: v }
                      : { isVisible: v === "revealed" },
                  )
                }
              >
                {fog === v ? "✓ " : ""}
                {fogLabels[v]}
              </button>
            ))}
        </div>
        <label>
          Simular a visão de
          <select
            value={previewUid}
            onChange={(event) => setPreviewUid(event.target.value)}
          >
            <option value="">Jogador sem acessos extras</option>
            {players.map((p) => (
              <option key={p.uid} value={p.uid}>
                {p.displayName}
              </option>
            ))}
          </select>
        </label>
        <WikiAccessCenter
          blocked={blocked}
          players={players}
          world={world}
          refresh={() => {
            setAttempt((n) => n + 1);
            onAccessChange?.();
          }}
        />
        {group && (
          <details>
            <summary>Conferir visão de cada integrante de {group.name}</summary>
            <p>
              A projeção à direita é igual para todos os integrantes. Abaixo, a
              Wiki com os acessos extras individuais.
            </p>
            <label>
              Integrante
              <select
                className="input-dark"
                value={group.uids.includes(groupReader) ? groupReader : ""}
                onChange={(e) => setGroupReader(e.target.value)}
              >
                <option value="">Escolha um jogador</option>
                {players
                  .filter((p) => group.uids.includes(p.uid))
                  .map((p) => (
                    <option key={p.uid} value={p.uid}>
                      {p.displayName || p.uid}
                    </option>
                  ))}
              </select>
            </label>
            {active &&
              group.uids.includes(groupReader) &&
              players.some((p) => p.uid === groupReader) && (
                <WikiPlayerPreview
                  key={groupReader + ":" + attempt}
                  a={a}
                  kind={kind}
                  world={world}
                  statusLabels={statusLabels}
                  reader={groupReader}
                />
              )}
          </details>
        )}
        <WikiPlayerPreview
          key={attempt}
          reader={
            active ? players.find((p) => p.uid === previewUid)?.uid : undefined
          }
          a={a}
          world={world}
          kind={kind}
          statusLabels={statusLabels}
        />
      </section>
      <fieldset disabled={busy} className="min-w-0 space-y-3">
        <legend className="studio-heading">Revelar uma pista agora</legend>
        <p className="text-sm">
          Projete apenas a seleção, sem alterar a visibilidade da Wiki. A
          projeção instantânea substitui a anterior para esse público.
        </p>
        <label>
          Destinatário
          <select
            value={group ? "__group" : target}
            onChange={(e) => {
              applyGroup(undefined);
              setTarget(e.target.value);
            }}
          >
            {group && (
              <option disabled value="__group">
                {group.name}
              </option>
            )}
            <option value="">Toda a mesa</option>
            {target && !recipient && (
              <option disabled value={target}>
                Destinatário indisponível
              </option>
            )}
            {players.map((p) => (
              <option key={p.uid} value={p.uid}>
                {p.displayName}
              </option>
            ))}
          </select>
        </label>
        <WikiGroupAccess
          players={players}
          onSelect={(uids, name) => {
            applyGroup({ uids, name });
            setTarget("");
          }}
        />
        {mismatch && (
          <div role="alert" className="border-l-2 border-[var(--accent)] pl-2">
            O destino difere da simulação.{" "}
            <button
              type="button"
              className="world-shortcut"
              onClick={() => {
                setTarget(previewUid);
                applyGroup(undefined);
              }}
            >
              Usar jogador simulado
            </button>
          </div>
        )}
        <details>
          <summary>
            {scheduled ? "Projeção temporária" : "Agendar ou limitar duração"}
          </summary>
          <label>
            Início (vazio para agora)
            <input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </label>
          <label>
            Expira em
            <input
              type="datetime-local"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </label>
          <small>
            Horário local. Para grupos e agendamentos sem fim definido, a
            duração é de 10 minutos.
          </small>
        </details>
        {queue.map((item) => (
          <div className="flex flex-wrap gap-2" key={item.id}>
            {item.title} · {item.start.toDate().toLocaleString("pt-BR")} até{" "}
            {item.end.toDate().toLocaleString("pt-BR")}{" "}
            <button
              type="button"
              className="world-shortcut"
              onClick={async () => {
                if (!confirm("Cancelar projeção " + item.title + "?")) return;
                setBusy(true);
                try {
                  await cancelDelivery(campaign.id, item);
                  setAttempt((n) => n + 1);
                } catch (e) {
                  setMessage(formatFirebaseError(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              Cancelar projeção
            </button>
          </div>
        ))}
        <div className="grid grid-cols-2 gap-1">
          {[{ key: "name", label: "Nome" }, ...rows].map((r) => (
            <label key={r.key} className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={fields.includes(r.key)}
                onChange={(e) =>
                  setFields(
                    e.target.checked
                      ? [...fields, r.key]
                      : fields.filter((k) => k !== r.key),
                  )
                }
              />
              {r.label}
            </label>
          ))}
        </div>
        <label>
          Uma imagem
          <select value={image} onChange={(e) => setImage(e.target.value)}>
            <option value="">Sem imagem</option>
            {images.map((im, i) => (
              <option key={i} value={im.url!}>
                {im.caption || "Imagem " + (i + 1)}
              </option>
            ))}
          </select>
        </label>
        <article className="border-l-2 border-[var(--accent)] pl-3">
          <strong>{title}</strong>
          {url && (
            <img className="max-h-48" src={url} alt="Prévia da projeção" />
          )}
          <p className="whitespace-pre-wrap">{body}</p>
        </article>
        {body.length > 5000 && (
          <p role="alert">
            Selecione menos campos. Limite de 5.000 caracteres.
          </p>
        )}
        <button
          type="button"
          className="world-shortcut"
          disabled={
            !recipient ||
            !title ||
            (!url && !body && !fields.includes("name")) ||
            body.length > 5000
          }
          onClick={send}
        >
          {busy
            ? "Enviando…"
            : (start ? "Agendar para " : "Projetar para ") +
              (recipient ?? "destinatário indisponível")}
        </button>
        {active && target && recipient && (
          <RevokeProjection
            key={target + ":" + attempt}
            id={a.id}
            kind={kind}
            recipient={target}
            refresh={() => setAttempt((v) => v + 1)}
          />
        )}
        <p role="status">{message}</p>
        <details>
          <summary>Histórico de projeções ({log?.length ?? 0})</summary>
          {logError ? (
            <p role="alert">
              {logError}{" "}
              <button type="button" onClick={() => setAttempt((n) => n + 1)}>
                Tentar novamente
              </button>
            </p>
          ) : !log ? (
            <p>Carregando projeções…</p>
          ) : !log.length ? (
            <p>Nenhuma projeção registrada.</p>
          ) : (
            log.map((item, i) => (
              <p key={i} className="py-1 text-sm">
                {item}
              </p>
            ))
          )}
          {cursor && (
            <button
              type="button"
              className="world-shortcut"
              onClick={async () => {
                setBusy(true);
                try {
                  const more = await wikiPage(
                    campaign.id,
                    kind,
                    a.id,
                    "wikiReveals",
                    cursor,
                  );
                  setLog([
                    ...(log ?? []),
                    ...more.rows.map(
                      (r) =>
                        new Date(r.time).toLocaleString("pt-BR") +
                        " · " +
                        r.summary,
                    ),
                  ]);
                  page(more.cursor);
                } catch (e) {
                  setMessage(formatFirebaseError(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              Carregar anteriores
            </button>
          )}
        </details>
      </fieldset>
    </div>
  );
}
