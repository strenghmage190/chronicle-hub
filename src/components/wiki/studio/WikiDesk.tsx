import type { Annotation } from "./WikiAnnotations";
import { useEffect, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  listWikiDrafts,
  loadWikiSetting,
  saveWikiSetting,
  recordReveal,
} from "@/lib/firebase/wikiStudio";
import { safeUuid } from "@/lib/utils";
import { sectionNames, sectionKeys } from "@/lib/wiki/wikiStyle";
import { WikiPins } from "./WikiPins";
import { names, type Kind, type WorldData, type Article } from "./worldData";
import type { CampaignMember } from "@/lib/v5/types";
const labels = {
  scene: "Cena",
  acting: "Interpretação",
  memory: "Memória por personagem",
  rumor: "Rumor",
  clock: "Relógio de ameaça ou evento",
  result: "Consequência",
  visual: "Evolução visual",
  agenda: "Agenda e deslocamento",
  secret: "Segredo compartilhado",
  note: "Nota lateral",
  comment: "Comentário",
  suggest: "Sugestão de edição",
  block: "Bloco revelável",
  document: "Documento ou pista",
  event: "Evento da linha do tempo",
};
type Card = {
  id: string;
  type: keyof typeof labels;
  links: string[];
  title: string;
  text: string;
  field: string;
  truth: string;
  date: string;
  ticks: number;
  max: number;
  image: string;
  author: string;
  url?: string;
};
export default function WikiDesk({
  a,
  kind,
  world,
  open,
  change,
  players,
  onDirty,
  onAnnotations,
}: {
  a: Article;
  kind: Kind;
  world: WorldData;
  open: (k: Kind, id: string) => void;
  change: (patch: Partial<Article>) => void;
  players: CampaignMember[];
  onAnnotations: (notes: Annotation[]) => void;
  onDirty: (v: boolean) => void;
}) {
  const { campaign, member } = useCampaign(),
    c = campaign.id,
    key = kind + ":" + a.id;
  const [cards, set] = useState<Card[]>(),
    [editing, edit] = useState<Card>(),
    [status, report] = useState(""),
    [busy, lock] = useState(false),
    [session, focus] = useState(false),
    [drafts, index] = useState<string[]>([]),
    [target, sendTo] = useState(""),
    [retry, reload] = useState(0);
  const fields = { name: "Nome", ...sectionNames };
  const available = ["name", ...sectionKeys[kind]] as (keyof typeof fields)[];
  const records = (Object.keys(names) as Kind[]).flatMap((k) =>
    world.articles[k].map((r) => ({
      key: k + ":" + r.id,
      title: names[k] + " · " + r.name,
      k,
      id: r.id,
    })),
  );
  const base = "/c/" + c + "/";
  const map = (m: string | undefined, type: string, id: string) =>
    base +
    "map?map=" +
    encodeURIComponent(m ?? "main") +
    "&" +
    type +
    "=" +
    encodeURIComponent(id);
  const extras = [
    ...world.docs.map((d) => ({
      key: "doc:" + d.id,
      title: "Pista · " + d.title,
      url: base + "documents?selected=" + encodeURIComponent(d.id),
    })),
    ...world.pins.map((p) => ({
      key: "pin:" + p.id,
      title: "Mapa · " + p.label,
      url: map(p.mapId, "pin", p.id),
    })),
    ...world.zones.map((z) => ({
      key: "zone:" + z.id,
      title: "Território · " + z.name,
      url: map(z.mapId, "zone", z.id),
    })),
  ];
  const links = [...records, ...extras];
  useEffect(() => {
    onDirty(!!editing || busy);
    return () => onDirty(false);
  }, [editing, busy, onDirty]);
  useEffect(() => {
    let active = true;
    const fail = (e: unknown) => {
      if (active) report(formatFirebaseError(e));
    };
    loadWikiSetting<Card[]>(c, "desk").then((rows) => {
      if (active) set(rows ?? []);
    }, fail);
    listWikiDrafts(c, member.uid).then((rows) => {
      if (active) index(rows.map((r) => r.kind + ":" + r.id));
    }, fail);
    return () => {
      active = false;
    };
  }, [c, member.uid, retry]);
  useEffect(() => {
    if (cards)
      onAnnotations(
        cards.filter(
          (r) => r.links.includes(key) && ["note", "comment"].includes(r.type),
        ),
      );
  }, [cards, key, onAnnotations]);
  const outstanding = records.filter((r) => {
    if (drafts.includes(r.key)) return true;
    try {
      const k =
        JSON.stringify([
          "wiki-edit",
          c,
          member.uid,
          campaign.system,
          r.k,
          r.id,
        ]) + ":draft";
      return !!(localStorage.getItem(k) || sessionStorage.getItem(k));
    } catch {
      return false;
    }
  });
  function start(type: Card["type"]) {
    edit({
      type,
      id: safeUuid(),
      title: "",
      text: "",
      links: [key],
      truth: "Parcial",
      field: type === "note" ? sectionKeys[kind][0] : "name",
      image: "",
      date: "",
      ticks: 0,
      max: 6,
      author: member.displayName || "Mestre",
    });
  }
  function patch(p: Partial<Card>) {
    if (editing) edit({ ...editing, ...p });
  }
  async function run(action: () => Promise<void>) {
    if (busy) return;
    lock(true);
    report("");
    try {
      await action();
    } catch (e) {
      report(formatFirebaseError(e));
    } finally {
      lock(false);
    }
  }
  async function store(next: Card[]) {
    if (next.length > 100) throw Error("Limite de 100 anotações por campanha.");
    await saveWikiSetting(c, "desk", next, cards);
    set(next);
    edit(undefined);
    report("Mesa salva.");
  }
  function save(row: Card) {
    return run(async () => {
      if (
        !cards ||
        (cards.length >= 100 && !cards.some((x) => x.id === row.id))
      )
        throw Error("Limite de anotações atingido.");
      let next = { ...row, title: row.title.trim() };
      if (!row.url && row.type === "document") {
        const { createCampaignDocument } =
          await import("@/lib/firebase/documents");
        const id = await createCampaignDocument(c, {
          title: next.title,
          description: row.text,
          tags: [key],
          source: "hub",
          submittedBy: member.uid,
          submittedByName: member.displayName || "Mestre",
          imageUrl: null,
          isVisible: false,
        });
        next.url = base + "documents?selected=" + encodeURIComponent(id);
        edit(next);
      }
      if (!row.url && row.type === "event") {
        const { createTimelineEvent } = await import("@/lib/firebase/timeline");
        const ids = (k: Kind) =>
          records
            .filter((r) => r.k === k && row.links.includes(r.key))
            .map((r) => r.id);
        const id = await createTimelineEvent(c, {
          title: next.title,
          summary: row.text,
          era: "Era Atual",
          orderIndex: Math.max(0, ...world.events.map((e) => e.orderIndex)) + 1,
          inGameDate: row.date || "Sem data",
          eventType: "lore",
          isVisible: false,
          linkedNpcIds: ids("npc"),
          linkedLocationIds: ids("location"),
          linkedFactionIds: ids("faction"),
        });
        next.url = base + "timeline?selected=" + encodeURIComponent(id);
        edit(next);
      }
      await store([next, ...cards.filter((x) => x.id !== row.id)]);
    });
  }
  const own = cards?.filter((x) => x.links.includes(key)) ?? [];
  const e = editing;
  return (
    <fieldset disabled={busy} className="wiki-desk min-w-0 grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="world-shortcut"
          aria-pressed={session}
          disabled={!!e}
          onClick={() => focus(!session)}
        >
          {session ? "Voltar à preparação" : "Modo sessão"}
        </button>
        <WikiPins item={{ kind, id: a.id, name: a.name }} />
        {kind === "npc" && (
          <button
            type="button"
            className="world-shortcut"
            onClick={() =>
              run(async () => {
                const { sendEnemyToInitiative } =
                  await import("@/lib/firebase/npcStatblocks");
                await sendEnemyToInitiative(c, a.id);
                report("Ameaça adicionada à iniciativa.");
              })
            }
          >
            Adicionar à iniciativa
          </button>
        )}
      </div>
      {status && <p role="status">{status}</p>}
      {!session && (
        <>
          <details>
            <summary>Rascunhos pendentes ({outstanding.length})</summary>
            {outstanding.map((r) => (
              <button
                type="button"
                key={r.key}
                disabled={r.key === key || !!e}
                onClick={() => open(r.k, r.id)}
              >
                {r.title}
              </button>
            ))}
            <button
              type="button"
              disabled={!!e}
              onClick={() => reload(retry + 1)}
            >
              Atualizar
            </button>
          </details>
          <details open>
            <summary>Mapa, relações e sessões</summary>
            {world.pins
              .filter((p) =>
                kind === "npc"
                  ? p.npcId === a.id ||
                    (!!a.locationId && p.locationId === a.locationId)
                  : kind === "location"
                    ? p.locationId === a.id
                    : p.factionId === a.id,
              )
              .map((p) => (
                <a
                  key={p.id}
                  href={map(p.mapId, "pin", p.id)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Abrir no mapa · {p.label}
                </a>
              ))}
            {world.sessions
              .filter((s) =>
                kind === "npc"
                  ? s.linkedNpcIds?.includes(a.id)
                  : kind === "location" && s.linkedLocationIds?.includes(a.id),
              )
              .map((s) => (
                <a
                  key={s.id}
                  href={base + "diary?selected=" + encodeURIComponent(s.id)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Sessão {s.sessionNumber} · {s.title}
                </a>
              ))}
            {world.trees.map((t) => {
              const person = t.members.find(
                (m) => m.linkedType === kind && m.linkedId === a.id,
              );
              if (!person) return null;
              return (
                <figure key={t.id}>
                  <figcaption>{t.name}</figcaption>
                  {
                    t.members.find((m) => m.id === person.parentMemberId)?.name
                  }{" "}
                  → <strong>{person.name}</strong> →{" "}
                  {t.members
                    .filter((m) => m.parentMemberId === person.id)
                    .map((m) => m.name)
                    .join(", ") || "—"}
                </figure>
              );
            })}
            <small>
              Para associar pontos, territórios, pistas e outros verbetes, use
              os vínculos de uma cena.
            </small>
          </details>
          {!e && cards && (
            <div className="flex flex-wrap gap-2">
              {(Object.keys(labels) as Card["type"][]).map((t) => (
                <button
                  type="button"
                  key={t}
                  className="world-shortcut"
                  onClick={() => start(t)}
                >
                  + {labels[t]}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {e && (
        <section className="grid gap-3">
          <h3 className="studio-heading">{labels[e.type]} · Só Mestres</h3>
          <label>
            {e.type === "memory"
              ? "Personagem"
              : e.type === "agenda"
                ? "Rotina ou compromisso"
                : "Título"}
            <input
              maxLength={140}
              value={e.title}
              onChange={(ev) => patch({ title: ev.target.value })}
            />
          </label>
          {["note", "comment", "suggest"].includes(e.type) && (
            <label>
              Campo
              <select
                value={e.field}
                onChange={(ev) => patch({ field: ev.target.value })}
              >
                {available.map((k) => (
                  <option value={k} key={k}>
                    {fields[k]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {e.type === "rumor" && (
            <label>
              Veracidade
              <select
                value={e.truth}
                onChange={(ev) => patch({ truth: ev.target.value })}
              >
                {["Verdadeiro", "Falso", "Parcial"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          )}
          {e.type === "clock" && (
            <label>
              Etapas
              <input
                type="number"
                min={1}
                max={24}
                value={e.max}
                onChange={(ev) =>
                  patch({
                    max: Math.max(
                      1,
                      Math.min(24, Math.trunc(+ev.target.value)),
                    ),
                  })
                }
              />
            </label>
          )}
          {e.type === "visual" && (
            <label>
              Retrato
              <select
                value={e.image}
                onChange={(ev) => patch({ image: ev.target.value })}
              >
                <option value="">Sem imagem</option>
                {[
                  a.avatarUrl,
                  a.crestUrl,
                  a.imageUrl,
                  ...(a.gallery ?? []).map((i) => i.url),
                ].map(
                  (url, i) =>
                    url && (
                      <option key={i} value={url}>
                        Imagem {i + 1}
                      </option>
                    ),
                )}
              </select>
            </label>
          )}
          <label>
            Data no jogo
            <input
              value={e.date}
              maxLength={100}
              onChange={(ev) => patch({ date: ev.target.value })}
            />
          </label>
          <label>
            {e.type === "acting"
              ? "Voz, gestos, frases e comportamento"
              : e.type === "suggest"
                ? "Texto proposto"
                : "Conteúdo"}
            <textarea
              rows={4}
              maxLength={
                e.type === "suggest" && e.field === "name" ? 100 : 4000
              }
              value={e.text}
              onChange={(ev) => patch({ text: ev.target.value })}
            />
          </label>
          <details>
            <summary>Vínculos ({e.links.length})</summary>
            <div className="max-h-52 overflow-auto">
              {links
                .filter((r) => r.key !== key)
                .map((r) => (
                  <label
                    key={r.key}
                    className="flex items-center gap-2 min-h-11"
                  >
                    <input
                      type="checkbox"
                      checked={e.links.includes(r.key)}
                      onChange={(ev) =>
                        patch({
                          links: ev.target.checked
                            ? [...e.links, r.key]
                            : e.links.filter((l) => l !== r.key),
                        })
                      }
                    />
                    {r.title}
                  </label>
                ))}
            </div>
          </details>
          <div>
            <button
              className="world-shortcut"
              type="button"
              disabled={!e.title.trim() || !e.text.trim() || e.ticks > e.max}
              onClick={() => save(e)}
            >
              {["event", "document"].includes(e.type)
                ? "Criar e vincular em privado"
                : "Salvar na Mesa"}
            </button>{" "}
            <button type="button" onClick={() => edit(undefined)}>
              Descartar edição
            </button>
          </div>
        </section>
      )}
      {!e && !own.length && cards && (
        <p>
          Sem anotações.{" "}
          {session
            ? "Volte à preparação para criar uma cena."
            : "Escolha uma opção acima para começar."}
        </p>
      )}
      {!e &&
        own
          .filter(
            (r) => !session || !["comment", "suggest", "note"].includes(r.type),
          )
          .map((r) => (
            <article
              key={r.id}
              className="grid gap-2 min-w-0 border-l-2 border-[var(--accent)] pl-3"
            >
              <small>
                {labels[r.type]} · {r.author} {r.date}{" "}
                {r.type === "rumor" && r.truth}{" "}
                {["comment", "note", "suggest"].includes(r.type) &&
                  fields[r.field as keyof typeof fields]}
              </small>
              <strong>{r.title}</strong>
              <p className="whitespace-pre-wrap">{r.text}</p>
              {r.image && /^https:\/\//.test(r.image) && (
                <img src={r.image} className="max-h-40" alt={r.title} />
              )}
              {r.url?.startsWith(base) && (
                <a href={r.url} target="_blank" rel="noreferrer">
                  Abrir {labels[r.type]}
                </a>
              )}
              {r.links
                .filter((l) => l !== key)
                .map((l) => {
                  const rec = records.find((t) => t.key === l),
                    extra = extras.find((t) => t.key === l);
                  return rec ? (
                    <button
                      key={l}
                      type="button"
                      onClick={() => open(rec.k, rec.id)}
                    >
                      {rec.title}
                    </button>
                  ) : extra ? (
                    <a
                      key={l}
                      href={extra.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {extra.title}
                    </a>
                  ) : (
                    <small key={l}>Referência indisponível</small>
                  );
                })}
              {r.type === "clock" && (
                <div className="flex items-center gap-2">
                  <div
                    className="chronicle-progress w-1/3"
                    aria-label={r.title}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuenow={r.ticks}
                    aria-valuemax={r.max}
                  >
                    <div
                      className="chronicle-progress-fill"
                      style={{ width: (r.ticks * 100) / r.max + "%" }}
                    />
                  </div>
                  {r.ticks}/{r.max}
                  {[-1, 1].map((n) => (
                    <button
                      className="world-shortcut"
                      type="button"
                      key={n}
                      disabled={r.ticks + n < 0 || r.ticks + n > r.max}
                      onClick={() => save({ ...r, ticks: r.ticks + n })}
                    >
                      {n > 0 ? "+" : "−"}
                    </button>
                  ))}
                </div>
              )}
              {r.type === "suggest" && available.some((k) => k === r.field) && (
                <button
                  className="world-shortcut"
                  type="button"
                  onClick={() => {
                    if (
                      confirm("Aplicar ao rascunho? Revise antes de publicar.")
                    )
                      change({ [r.field]: r.text });
                  }}
                >
                  Aprovar no rascunho
                </button>
              )}
              {r.type === "block" && (
                <details>
                  <summary>Simular revelação</summary>
                  <label>
                    Destino
                    <select
                      value={target}
                      onChange={(ev) => sendTo(ev.target.value)}
                    >
                      <option value="">Toda a mesa</option>
                      {players.map((p) => (
                        <option key={p.uid} value={p.uid}>
                          {p.displayName}
                        </option>
                      ))}
                    </select>
                  </label>
                  <strong>{r.title}</strong>
                  <p>{r.text}</p>
                  <button
                    type="button"
                    className="world-shortcut"
                    onClick={() =>
                      run(async () => {
                        const who = target
                          ? players.find((p) => p.uid === target)?.displayName
                          : "Toda a mesa";
                        if (!who || !confirm("Projetar para " + who + "?"))
                          return;
                        const { publishSpotlight } =
                          await import("@/lib/firebase/live");
                        await publishSpotlight(c, {
                          kind,
                          title: r.title,
                          body: r.text,
                          imageUrl: null,
                          targetUid: target || null,
                          triggeredBy: member.uid,
                        });
                        report("Bloco projetado.");
                        await recordReveal(
                          c,
                          kind,
                          a.id,
                          member.uid,
                          who + " · " + r.title,
                        );
                      })
                    }
                  >
                    Projetar bloco
                  </button>
                </details>
              )}
              {!session && (
                <div className="flex gap-3">
                  {!r.url && (
                    <button type="button" onClick={() => edit(r)}>
                      Editar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      confirm(
                        "Remover a anotação de todos os registros vinculados?",
                      ) && run(() => store(cards!.filter((x) => x.id !== r.id)))
                    }
                  >
                    Remover da Mesa
                  </button>
                </div>
              )}
            </article>
          ))}
    </fieldset>
  );
}
