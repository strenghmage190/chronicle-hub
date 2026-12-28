import { NpcFocusContext } from "./WikiFieldSearch";
import { noteCategory } from "./wikiEditTools";
import { useContext, useRef, useEffect, useState } from "react";
import { ShieldSeal } from "@/components/devkit/OrdemShieldSeal";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  categories,
  loadBook,
  updateBook,
  type Note,
  type Book,
} from "@/lib/firebase/wikiSession";
import { safeUuid } from "@/lib/utils";
import type { CampaignMember } from "@/lib/v5/types";
import type { Article, WorldData } from "./worldData";
import { chronology, relationParents, generateNpc } from "./npcBook";
import "./wikiBook.css";

export default function WikiNpcBook({
  a,
  world,
  change,
  onDirty,
}: {
  a: Article;
  world: WorldData;
  change: (p: Partial<Article>) => void;
  onDirty: (b: boolean) => void;
}) {
  const { campaign, member } = useCampaign();
  const [book, setBook] = useState<Book>();
  const [note, setNote] = useState<Note>();
  const [players, setPlayers] = useState<CampaignMember[]>([]);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [generated, setGenerated] = useState<ReturnType<typeof generateNpc>>();
  const [filter, setFilter] = useState("");
  const id = a.id,
    c = campaign.id;
  const request = useContext(NpcFocusContext);
  const handled = useRef<typeof request>(null);
  const form = useRef<HTMLFieldSetElement>(null);
  const [modified, setModified] = useState(false);
  const dirty = (!!note && modified) || busy;
  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);
  useEffect(() => {
    let active = true;
    const fail = (e: unknown) => {
      if (active) setError(formatFirebaseError(e));
    };
    loadBook(c, id).then((b) => {
      if (active) setBook(b);
    }, fail);
    const stop = subscribeCampaignMembers(
      c,
      (rows) => {
        if (active) setPlayers(rows.filter((p) => p.role === "player"));
      },
      fail,
    );
    return () => {
      active = false;
      stop();
    };
  }, [c, id, retry]);
  const entries = book?.entries ?? [];
  const ordered = chronology(entries);
  const places = world.locations;
  const npcs = world.npcs.filter((n) => n.id !== id);
  const label = (n: Note) =>
    n.category === "location"
      ? places.find((p) => p.id === n.target)?.name
      : npcs.find((p) => p.id === n.target)?.name;
  const where = places.find((p) => p.id === a.locationId);
  const last = ordered.find((n) => n.category === "location");
  const current = last ? label(last) : where?.name;
  const pending = ordered.filter(
    (n) =>
      ["goal", "secret", "motive"].includes(n.category) && (n.score ?? 0) < 100,
  );
  function start(category: Note["category"]) {
    setModified(false);
    const now = new Date();
    setNote({
      category,
      text: "",
      id: safeUuid(),
      session: world.sessions[0]?.sessionNumber ?? 0,
      date: new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10),
      score: category === "item" || category === "equipment" ? 1 : 0,
    });
  }
  useEffect(() => {
    if (!book || !request || request === handled.current || busy) return;
    const category = noteCategory(request.label);
    if (!category) return;
    const target = Array.from(
      form.current?.querySelectorAll<HTMLElement>("[data-field-label]") ?? [],
    ).find((el) => el.dataset.fieldLabel === request.label);
    if (!target && (!note || (!modified && note.category !== category))) {
      start(category);
      return;
    }
    handled.current = request;
    const control =
      target ?? form.current?.querySelector<HTMLElement>("textarea");
    control?.focus({ preventScroll: true });
    control?.scrollIntoView({ block: "center" });
  }, [book, request, note, busy, modified]);
  async function save(next: Note[]) {
    if (!book || busy) return;
    if (next.length > 300) {
      setError("Limite de 300 registros no caderno.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await updateBook(c, id, member.uid, book.revision, next);
      setBook({ entries: next, revision: book.revision + 1 });
      setNote(undefined);
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }
  const relations = entries.filter((n) => n.category === "relation");
  function tree(parent?: string): React.ReactNode {
    const children = relations.filter((n) => n.parent === parent);
    return children.length ? (
      <ul>
        {children.map((n) => (
          <li key={n.id}>
            <strong>{label(n) ?? "NPC indisponível"}</strong> · {n.text}{" "}
            <small>
              Intensidade {n.score ?? 0} · Confiança {n.trust ?? 0} ·
              Hostilidade {n.hostility ?? 0}
            </small>
            {tree(n.id)}
          </li>
        ))}
      </ul>
    ) : null;
  }
  const kind = note?.category;
  const records = Object.entries(world.articles).flatMap(([k, list]) =>
    list.map((r) => ({
      key: k + ":" + r.id,
      name: r.name,
      url: "/c/" + c + "/" + k + "s?selected=" + encodeURIComponent(r.id),
    })),
  );
  const inventory = kind === "item" || kind === "equipment";
  const link = kind === "relation" || kind === "location";
  function update(data: Partial<Note>) {
    setModified(true);
    setNote((prev) => prev && { ...prev, ...data });
  }
  const valid =
    note?.text.trim() &&
    note.date &&
    (!link || note.target) &&
    Number.isInteger(note.session) &&
    note.session >= 0 &&
    note.session <= 9999 &&
    (!inventory ||
      (Number.isInteger(note.score) &&
        (note.score ?? 0) >= 0 &&
        (note.score ?? 0) <= 9999));
  return (
    <fieldset ref={form} className="wiki-book" disabled={busy}>
      <legend className="studio-heading">
        {campaign.system === "ordem_paranormal" && <ShieldSeal name="notas" />} Caderno de direção · somente Mestres
      </legend>
      <p>As anotações são salvas separadamente do verbete.</p>
      {error && (
        <div role="alert">
          {error}{" "}
          <button
            type="button"
            onClick={() => {
              setError("");
              setRetry((n) => n + 1);
            }}
          >
            Recarregar caderno
          </button>
        </div>
      )}
      {book ? (
        <>
          <section className="wiki-cue">
            <h3 className="font-display text-xl">
              {a.name} · {a.roleTitle || "NPC"}
            </h3>
            <p>
              {current ?? "Local desconhecido"} ·{" "}
              {a.quote || a.personality || a.appearance}
            </p>
            {last && last.target !== a.locationId && current && (
              <button
                type="button"
                onClick={() => {
                  if (
                    confirm(
                      "Aplicar o local ao verbete? A informação ficará disponível conforme a visibilidade após salvar.",
                    )
                  )
                    change({ locationId: last.target });
                }}
              >
                Aplicar local ao verbete
              </button>
            )}
            {pending.slice(0, 3).map((n) => (
              <p key={n.id}>
                {categories[n.category]} · {n.text} ({n.score ?? 0}%)
              </p>
            ))}
            {ordered
              .filter((n) => n.category === "equipment")
              .map((n) => (
                <span key={n.id}>
                  {n.text} × {n.score}{" "}
                  {records
                    .filter((r) => r.key === n.target)
                    .map((r) => (
                      <a
                        key={r.key}
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {r.name}
                      </a>
                    ))}
                </span>
              ))}
          </section>
          <details>
            <summary>Gerar nome e características</summary>
            <button
              type="button"
              onClick={() =>
                setGenerated(generateNpc(campaign.system ?? "vtm_v5"))
              }
            >
              Gerar sugestão
            </button>
            {generated && (
              <>
                <p>{Object.values(generated).join(" · ")}</p>
                <button
                  type="button"
                  onClick={() => change({ name: generated.name })}
                >
                  Usar nome
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      confirm(
                        "Substituir nome, cargo, aparência, personalidade e motivações na edição pública?",
                      )
                    )
                      change(generated);
                  }}
                >
                  Aplicar à edição
                </button>
              </>
            )}
          </details>
          {!!relations.length && (
            <details open>
              <summary>Árvore de relações</summary>
              <div className="overflow-auto">
                {a.name}
                {tree()}
              </div>
            </details>
          )}
          {!note ? (
            <div className="flex flex-wrap gap-2">
              {(Object.keys(categories) as Note["category"][]).map((k) => (
                <button type="button" key={k} onClick={() => start(k)}>
                  + {categories[k]}
                </button>
              ))}
            </div>
          ) : (
            <section className="wiki-cue">
              <h4>{categories[note.category]}</h4>
              <div className="grid gap-2 sm:grid-cols-2">
                <label>
                  Data
                  <input
                    type="date"
                    data-field-label="Data"
                    value={note.date}
                    onChange={(e) => update({ date: e.target.value })}
                  />
                </label>
                <label>
                  Sessão (0 para prólogo)
                  <input
                    type="number"
                    min={0}
                    data-field-label="Sessão"
                    max={9999}
                    value={note.session}
                    onChange={(e) => update({ session: +e.target.value })}
                  />
                </label>
                {link && (
                  <label>
                    {kind === "location" ? "Local" : "NPC relacionado"}
                    <select
                      value={note.target ?? ""}
                      onChange={(e) => update({ target: e.target.value })}
                    >
                      <option value="">Selecionar</option>
                      {(kind === "location" ? places : npcs).map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {kind === "relation" && (
                  <label>
                    Ramo
                    <select
                      data-field-label="Ramo"
                      value={note.parent ?? ""}
                      onChange={(e) =>
                        update({ parent: e.target.value || undefined })
                      }
                    >
                      <option value="">Direto</option>
                      {relationParents(entries, note.id).map((n) => (
                        <option key={n.id} value={n.id}>
                          {label(n)} · {n.text}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              {kind === "encounter" && (
                <div className="flex flex-wrap gap-2">
                  {players.map((p) => (
                    <label key={p.uid}>
                      <input
                        type="checkbox"
                        checked={note.players?.includes(p.uid) ?? false}
                        onChange={(e) =>
                          update({
                            players: e.target.checked
                              ? [...(note.players ?? []), p.uid]
                              : note.players?.filter((v) => v !== p.uid),
                          })
                        }
                      />
                      {p.displayName}
                    </label>
                  ))}
                </div>
              )}
              {inventory && (
                <label>
                  Verbete do objeto
                  <select
                    value={note.target ?? ""}
                    onChange={(ev) => update({ target: ev.target.value })}
                  >
                    <option value="">Sem vínculo</option>
                    {records.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {inventory && (
                <label>
                  Quantidade
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    data-field-label="Quantidade"
                    value={note.score}
                    onChange={(e) => update({ score: +e.target.value })}
                  />
                </label>
              )}
              {["goal", "secret", "motive", "relation"].includes(
                note.category,
              ) &&
                (["score", "trust", "hostility"] as const)
                  .filter((k) => kind === "relation" || k === "score")
                  .map((k) => (
                    <label key={k}>
                      {k === "trust"
                        ? "Confiança"
                        : k === "hostility"
                          ? "Hostilidade"
                          : kind === "relation"
                            ? "Intensidade"
                            : "Progresso"}{" "}
                      · {note[k] ?? 0}%
                      <input
                        className="input-dark"
                        type="number"
                        min={0}
                        max={100}
                        data-field-label={
                          k === "trust"
                            ? "Confiança"
                            : k === "hostility"
                              ? "Hostilidade"
                              : kind === "relation"
                                ? "Intensidade"
                                : "Progresso"
                        }
                        value={note[k] ?? 0}
                        onChange={(e) =>
                          update({
                            [k]: Math.max(
                              0,
                              Math.min(100, Math.round(+e.target.value)),
                            ),
                          })
                        }
                      />
                    </label>
                  ))}
              <label>
                Descrição
                <textarea
                  rows={3}
                  maxLength={1200}
                  data-field-label="Descrição"
                  value={note.text}
                  onChange={(e) => update({ text: e.target.value })}
                />
              </label>
              <button
                type="button"
                disabled={!valid}
                onClick={() =>
                  save([...entries.filter((n) => n.id !== note.id), note])
                }
              >
                Salvar no caderno
              </button>
              <button type="button" onClick={() => setNote(undefined)}>
                Descartar anotação
              </button>
            </section>
          )}
          <label>
            Histórico de {a.name}
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Todas as categorias</option>
              {Object.entries(categories).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          {ordered
            .filter((n) => !filter || n.category === filter)
            .map((n) => (
              <article key={n.id}>
                <small>
                  {n.date.split("-").reverse().join("/")} · Sessão {n.session} ·{" "}
                  {categories[n.category]} {label(n)}{" "}
                  {n.players
                    ?.map(
                      (uid) =>
                        players.find((p) => p.uid === uid)?.displayName ??
                        "Ex-jogador",
                    )
                    .join(", ")}
                </small>
                <p className="whitespace-pre-wrap">
                  {n.text}
                  {["item", "equipment"].includes(n.category)
                    ? " × " + n.score
                    : ["motive", "goal", "secret"].includes(n.category)
                      ? " · " + n.score + "%"
                      : ""}
                </p>
                <button
                  type="button"
                  disabled={!!note}
                  onClick={() => {
                    setModified(false);
                    setNote(n);
                  }}
                >
                  Editar anotação
                </button>
                <button
                  type="button"
                  disabled={!!note}
                  onClick={() => {
                    if (confirm("Excluir a anotação?"))
                      void save(
                        entries
                          .filter((row) => row.id !== n.id)
                          .map((row) =>
                            row.parent === n.id
                              ? { ...row, parent: undefined }
                              : row,
                          ),
                      );
                  }}
                >
                  Excluir
                </button>
              </article>
            ))}
        </>
      ) : (
        !error && <p role="status">Abrindo caderno…</p>
      )}
    </fieldset>
  );
}
