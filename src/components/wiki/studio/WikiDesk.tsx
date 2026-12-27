import WikiConnections from "./WikiConnections";
import { loadDesk, writeCards } from "@/lib/firebase/wikiWorkspace";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import type { Annotation } from "./WikiAnnotations";
import { useEffect, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { listWikiDrafts, recordReveal } from "@/lib/firebase/wikiStudio";
import { safeUuid } from "@/lib/utils";
import { sectionNames, sectionKeys } from "@/lib/wiki/wikiStyle";
import { WikiPins } from "./WikiPins";
import { names, type Kind, type WorldData, type Article } from "./worldData";
import type { CampaignMember } from "@/lib/v5/types";
const labels = {
  scene: "Cena",
  checklist: "Checklist de preparação",
  timer: "Temporizador",
  immediate: "Objetivo imediato",
  long: "Objetivo de longo prazo",
  promise: "Promessa",
  debt: "Dívida",
  favor: "Favor",
  alliance: "Aliança",
  relation: "Relação dirigida",
  occupation: "Ocupação de território",
  rank: "Hierarquia",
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
export type Card = {
  revision?: number;
  deleted?: boolean;
  updated?: number;
  position?: number;
  done?: boolean;
  due?: string;
  duration?: number;
  ends?: number;
  decision?: string;
  influence?: number;
  reputation?: number;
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
  const [filter, filterBy] = useState(""),
    [search, query] = useState(""),
    [linked, link] = useState(""),
    [board, show] = useState("record"),
    [now, tick] = useState(Date.now);
  const ticking = cards?.some(
    (r) => !r.deleted && !r.done && (r.ends || r.due),
  );
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [ticking]);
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
    loadDesk<Card>(c).then((rows) => {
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
          (r) =>
            !r.deleted &&
            r.links.includes(key) &&
            ["note", "comment"].includes(r.type),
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
      duration: 5,
      position:
        (cards ?? []).reduce((n, r) => Math.max(n, r.position ?? 0), 0) + 1,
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
  async function store(rows: Card[]) {
    if (!cards) return;
    const changed = rows.map((r) => ({
      ...r,
      updated: Date.now(),
      revision: (r.revision ?? 0) + 1,
    }));
    await writeCards(c, cards, changed);
    set([
      ...changed,
      ...cards.filter((r) => !changed.some((x) => x.id === r.id)),
    ]);
    edit(undefined);
    report("Mesa salva.");
  }
  function save(row: Card) {
    return run(async () => {
      if (!cards) return;
      const next = { ...row, title: row.title.trim() };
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
      await store([next]);
    });
  }
  const own = (cards ?? []).filter((x) =>
    board === "trash"
      ? x.deleted
      : !x.deleted && (board === "all" || x.links.includes(key)),
  );
  const visible = own
    .filter(
      (r) =>
        (!session || !["comment", "suggest", "note"].includes(r.type)) &&
        (!filter || r.type === filter) &&
        (!linked || r.links.includes(linked)) &&
        wikiSearchKey(
          [
            r.title,
            r.text,
            r.date,
            r.author,
            ...r.links.map((k) => links.find((l) => l.key === k)?.title),
          ].join(" "),
        ).includes(wikiSearchKey(search)),
    )
    .sort((x, y) =>
      x.type === "scene" && y.type === "scene"
        ? (x.position ?? 0) - (y.position ?? 0)
        : x.type === "scene"
          ? -1
          : y.type === "scene"
            ? 1
            : (y.updated ?? 0) - (x.updated ?? 0),
    );
  const scenes = visible.filter((r) => r.type === "scene");
  const due = own.filter(
    (r) =>
      !r.done &&
      !r.deleted &&
      ((r.ends && r.ends <= now) || (r.due && Date.parse(r.due) <= now)),
  );
  function move(r: Card, dir: number) {
    const i = scenes.indexOf(r),
      other = scenes[i + dir];
    if (!other) return;
    const sorted = [...scenes];
    sorted.splice(i, 1);
    sorted.splice(i + dir, 0, r);
    return run(() =>
      store(
        sorted
          .map((x, j) => ({ ...x, position: j + 1 }))
          .filter(
            (x) => x.position !== cards?.find((y) => y.id === x.id)?.position,
          ),
      ),
    );
  }
  const e = editing;
  return (
    <fieldset disabled={busy} className="wiki-desk min-w-0 grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="world-shortcut"
          aria-pressed={session}
          disabled={!!e}
          onClick={() => {
            focus(!session);
            show("record");
            filterBy("");
            query("");
            link("");
          }}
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
      {!e && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <label>
              Preparação
              <select value={board} onChange={(ev) => show(ev.target.value)}>
                <option value="record">Deste registro</option>
                <option value="all">Próxima sessão · toda a campanha</option>
                {!session && <option value="trash">Lixeira da Mesa</option>}
              </select>
            </label>
            <label>
              Filtrar anotações
              <input
                type="search"
                placeholder="Cena, pessoa, lugar, texto…"
                value={search}
                onChange={(ev) => query(ev.target.value)}
              />
            </label>
            <label>
              Tipo de anotação
              <select
                value={filter}
                onChange={(ev) => filterBy(ev.target.value)}
              >
                <option value="">Todos</option>
                {Object.entries(labels).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Filtrar por vínculo
              <select value={linked} onChange={(ev) => link(ev.target.value)}>
                <option value="">Todos</option>
                {links.map((l) => (
                  <option key={l.key} value={l.key}>
                    {l.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!!due.length && (
            <p role="status">
              Prazo atingido · {due.map((r) => r.title).join(", ")}
            </p>
          )}
          {!cards && !status && <p aria-busy="true">Carregando anotações…</p>}
        </>
      )}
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
          {cards && !e && (
            <WikiConnections
              a={a}
              kind={kind}
              world={world}
              change={change}
              open={open}
              cards={cards.filter((x) => !x.deleted)}
            />
          )}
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
          {!e && cards && board !== "trash" && (
            <details open={!own.length}>
              <summary>Adicionar anotação</summary>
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
            </details>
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
          {e.type === "timer" ? (
            <label>
              Duração em minutos
              <input
                type="number"
                min={1}
                max={1440}
                value={e.duration ?? 5}
                onChange={(ev) =>
                  patch({
                    duration: Math.max(1, Math.min(+ev.target.value, 1440)),
                    ends: 0,
                  })
                }
              />
            </label>
          ) : (
            <label>
              Lembrete local
              <input
                type="datetime-local"
                value={e.due ?? ""}
                onChange={(ev) => patch({ due: ev.target.value })}
              />
            </label>
          )}
          {["relation", "rank", "alliance"].includes(e.type) && (
            <>
              {(["influence", "reputation"] as const).map((k) => (
                <label key={k}>
                  {k === "influence" ? "Influência" : "Reputação"} · {e[k] ?? 0}
                  <input
                    type="number"
                    min={-5}
                    max={5}
                    value={e[k] ?? 0}
                    onChange={(ev) =>
                      patch({
                        [k]: Math.max(
                          -5,
                          Math.min(5, Math.trunc(+ev.target.value)),
                        ),
                      })
                    }
                  />
                </label>
              ))}
              <small>
                Direção do primeiro registro para os vínculos selecionados.
              </small>
            </>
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
            <p>
              Origem ·{" "}
              {links.find((r) => r.key === e.links[0])?.title ??
                "Registro indisponível"}
            </p>
            <div className="max-h-52 overflow-auto">
              {links
                .filter((r) => r.key !== e.links[0])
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
      {!e && !visible.length && cards && (
        <p>
          {session
            ? "Nenhuma anotação de sessão para estes filtros. Volte à preparação para ver as notas privadas."
            : board === "trash"
              ? "Nenhuma anotação removida."
              : "Nenhuma anotação para estes filtros. Escolha um tipo para começar."}
        </p>
      )}
      {!e &&
        visible.map((r) =>
          r.deleted ? (
            <article key={r.id}>
              <strong>{r.title}</strong> · {r.text}{" "}
              <button
                type="button"
                className="world-shortcut"
                onClick={() => run(() => store([{ ...r, deleted: false }]))}
              >
                Restaurar anotação
              </button>
            </article>
          ) : (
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
              {!!r.due && (
                <small>Prazo · {new Date(r.due).toLocaleString("pt-BR")}</small>
              )}
              {r.type === "scene" && !session && (
                <div>
                  {[-1, 1].map((dir) => (
                    <button
                      type="button"
                      className="world-shortcut"
                      key={dir}
                      disabled={!scenes[scenes.indexOf(r) + dir]}
                      onClick={() => move(r, dir)}
                    >
                      {dir < 0 ? "Subir cena" : "Descer cena"}
                    </button>
                  ))}
                </div>
              )}
              {r.type === "timer" && (
                <div>
                  {!!r.ends && (
                    <output>
                      {Math.max(0, Math.ceil((r.ends - now) / 1000))} s
                    </output>
                  )}{" "}
                  <button
                    type="button"
                    className="world-shortcut"
                    onClick={() =>
                      save({
                        ...r,
                        done: false,
                        ends: Date.now() + 60000 * (r.duration ?? 5),
                      })
                    }
                  >
                    {r.ends ? "Reiniciar" : "Iniciar"} · {r.duration ?? 5} min
                  </button>
                </div>
              )}
              {["relation", "rank", "alliance"].includes(r.type) && (
                <small>
                  Influência {r.influence ?? 0} · Reputação {r.reputation ?? 0}
                </small>
              )}
              {r.decision && <p>{r.decision}</p>}
              {(r.due ||
                [
                  "timer",
                  "result",
                  "scene",
                  "checklist",
                  "promise",
                  "debt",
                  "favor",
                  "immediate",
                  "long",
                ].includes(r.type)) && (
                <label>
                  <input
                    type="checkbox"
                    checked={!!r.done}
                    onChange={(ev) => save({ ...r, done: ev.target.checked })}
                  />{" "}
                  Concluído
                </label>
              )}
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
              {r.type === "suggest" &&
                !r.decision &&
                r.links[0] === key &&
                available.some((k) => k === r.field) && (
                  <div className="flex flex-wrap gap-2">
                    {[true, false].map((ok) => (
                      <button
                        type="button"
                        className="world-shortcut"
                        key={String(ok)}
                        onClick={() => {
                          const reason = prompt("Justificativa da decisão");
                          if (!reason?.trim()) return;
                          void run(async () => {
                            await store([
                              {
                                ...r,
                                decision:
                                  (ok
                                    ? "Aprovada para o rascunho"
                                    : "Rejeitada") +
                                  " · " +
                                  (member.displayName || member.uid) +
                                  " · " +
                                  reason.slice(0, 500),
                              },
                            ]);
                            if (ok) change({ [r.field]: r.text });
                          });
                        }}
                      >
                        {ok ? "Aprovar no rascunho" : "Rejeitar"}
                      </button>
                    ))}
                  </div>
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
                  {!r.url && !r.decision && (
                    <button type="button" onClick={() => edit(r)}>
                      Editar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      confirm(
                        "Remover a anotação de todos os registros vinculados?",
                      ) && run(() => store([{ ...r, deleted: true }]))
                    }
                  >
                    Remover da Mesa
                  </button>
                </div>
              )}
            </article>
          ),
        )}
    </fieldset>
  );
}
