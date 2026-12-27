"use client";

import { useEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { Modal } from "@/components/ui/Modal";
import { loadWikiSchedule, saveWikiArticle, scheduleWiki, setWikiArchived } from "@/lib/firebase/wikiStudio";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { getLatestPublishedSessionNumber } from "@/lib/wiki/wikiBlocks";
import { createArticle, names, routes, type Article, type Kind, type WorldData } from "./worldData";
import { auditWiki, batchNames, fog, printSummary, recordFields, tagged, visibility } from "./wikiToolData";
import "./wikiTools.css";

type Props = {
  open: boolean;
  kind: Kind;
  world: WorldData;
  selectedId?: string | null;
  onClose: () => void;
  onSelect: (id: string) => void;
};
type Page = "select" | "create" | "audit" | "archive";
const actions = {
  add: "Adicionar etiqueta",
  remove: "Remover etiqueta",
  hidden: "Ocultar",
  partial: "Revelar parcialmente",
  revealed: "Revelar à mesa",
  schedule: "Agendar revelação",
  cancel: "Cancelar agendamento",
  archive: "Arquivar",
  trash: "Mover para a lixeira",
  convert: "Criar ficha jogável privada",
  restore: "Restaurar como oculto",
};
type Action = keyof typeof actions;

export function WikiTools(props: Props) {
  const { campaign, member, isStoryteller } = useCampaign();
  if (!props.open || !isStoryteller) return null;
  return <Tools key={JSON.stringify([campaign.id, member.uid, props.kind])} {...props} />;
}

function Tools({ kind, world, selectedId, onClose, onSelect }: Props) {
  const { campaign, member } = useCampaign();
  const id = campaign.id;
  const [page, setPage] = useState<Page>("select");
  const [action, setAction] = useState<Action>("add");
  const [selection, setSelection] = useState(selectedId ? [selectedId] : []);
  const [query, search] = useState("");
  const [tag, setTag] = useState("");
  const [input, setInput] = useState("");
  const [session, setSession] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, report] = useState("");
  const [sheet, setSheet] = useState("");
  const [schedule, setSchedule] = useState<Awaited<ReturnType<typeof loadWikiSchedule>>>();
  const [refresh, reload] = useState(0);
  const active = useRef(true);
  const comparison = useRef<HTMLDivElement>(null);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    let ignore = false;
    loadWikiSchedule(id).then(
      (next) => {
        if (!ignore) setSchedule(next);
      },
      () => {
        if (!ignore) report("Não foi possível consultar os agendamentos.");
      },
    );
    return () => {
      ignore = true;
    };
  }, [id, refresh]);
  const records: Article[] = world.articles[kind].filter((a) => a.campaignId === id);
  const archived: Article[] = (world.archived?.[kind] ?? []).filter((a) => a.campaignId === id);
  const rows = page === "archive" ? archived : records;
  const matches = rows.filter((row) => wikiSearchKey(row.name).includes(wikiSearchKey(query.trim())));
  const selected = rows.filter((row) => selection.includes(row.id));
  const single = selected.length === 1 ? selected[0] : null;
  const namesToCreate = batchNames(input, [...records, ...archived]);
  const isTag = action === "add" || action === "remove";
  const latest = getLatestPublishedSessionNumber(world.sessions);
  const nextSession = Number(session);
  const scheduleMap = new Map(schedule?.filter((s) => s.kind === kind).map((s) => [s.id, s.session]));
  const canApply =
    selected.length > 0 &&
    (!isTag || selected.every((row) => tagged(row, tag, action === "add"))) &&
    (action !== "schedule" ||
      (Number.isInteger(nextSession) &&
        nextSession > latest &&
        nextSession <= 9999 &&
        selected.every((row) => visibility(row) !== "revealed"))) &&
    (!["schedule", "cancel"].includes(action) || !!schedule) &&
    (action !== "cancel" || selected.every((row) => scheduleMap.has(row.id))) &&
    (action !== "convert" || !!single);

  function changePage(next: Page) {
    if (next !== page) {
      setSelection([]);
      setPage(next);
      search("");
      report("");
      setAction(next === "archive" ? "restore" : "add");
    }
  }
  function close() {
    if (!busy && (!input.trim() || window.confirm("Descartar a lista de NPCs ainda não criados?"))) onClose();
  }
  function openRecord(row: Article) {
    if (input.trim() && !window.confirm("Descartar a lista de NPCs ainda não criados?")) return;
    onClose();
    onSelect(row.id);
  }
  async function run<T>(items: T[], execute: (item: T) => Promise<unknown>, remaining: (items: T[]) => void) {
    if (busy) return;
    setBusy(true);
    report("");
    setSheet("");
    let count = 0;
    try {
      for (const item of items) {
        if (!active.current) return;
        await execute(item);
        count++;
      }
      report("Concluídos · " + count);
    } catch (e) {
      report("Concluídos · " + count + " de " + items.length + ". " + formatFirebaseError(e));
    } finally {
      remaining(items.slice(count));
      setBusy(false);
      if (["schedule", "cancel", "archive", "trash", "hidden", "partial", "revealed"].includes(action))
        reload((n) => n + 1);
    }
  }
  async function apply(row: Article) {
    if (action === "archive" || action === "trash" || action === "restore")
      return setWikiArchived(id, kind, row.id, action === "restore" ? null : action);
    if (action === "schedule" || action === "cancel")
      return scheduleWiki(id, kind, row.id, action === "schedule" ? nextSession : null);
    if (action === "convert") {
      const { createCharacter } = await import("@/lib/firebase/characters");
      if (!active.current) return;
      const character = await createCharacter({
        campaignId: id,
        userId: member.uid,
        playerName: member.displayName,
        name: row.name,
        concept: row.roleTitle,
        system: campaign.system,
        isPrivate: true,
      });
      setSheet(character);
      return;
    }
    const patch: Partial<Article> = isTag
      ? { tags: tagged(row, tag, action === "add")! }
      : kind === "npc"
        ? { visibilityState: action }
        : { isVisible: action === "revealed" };
    return saveWikiArticle(id, kind, row, patch, member.uid,false,member.displayName);
  }
  const pages: [Page, string][] = [
    ["select", "Acervo"],
    ["audit", "Revisão"],
    ["archive", "Arquivo e lixeira"],
  ];
  if (kind === "npc") pages.splice(1, 0, ["create", "Criar NPCs"]);
  const archive = page === "archive";
  return (
    <Modal
      open
      onClose={close}
      eyebrow={names[kind]}
      title="Ferramentas do Mestre"
      maxWidthClass="max-w-4xl"
      bodyClassName="wiki-tools"
      footer={
        (busy || message || sheet) && (
          <div className="flex items-center justify-between gap-2 text-sm">
            <span role="status">{busy ? "Salvando…" : message}</span>
            {sheet && (
              <a className="btn-accent" href={`/c/${id}/characters/${sheet}`}>
                Abrir ficha
              </a>
            )}
          </div>
        )
      }
    >
      <fieldset disabled={busy}>
        <nav aria-label="Ferramentas">
          {pages.map(([key, label]) => (
            <button type="button" key={key} aria-pressed={page === key} onClick={() => changePage(key)}>
              {label}
            </button>
          ))}
        </nav>
        {page === "create" ? (
          <>
            <label>
              Um nome por linha · até 20 NPCs ocultos
              <textarea
                className="input-dark"
                rows={6}
                value={input}
                placeholder={"Lia\nRafael"}
                onChange={(e) => setInput(e.target.value)}
              />
            </label>
            {input.trim() && !namesToCreate && (
              <p role="alert">
                Use nomes inéditos com até 120 caracteres. Confira repetições, inclusive no arquivo e na
                lixeira.
              </p>
            )}
            <button
              type="button"
              className="btn-accent"
              disabled={!namesToCreate}
              onClick={() =>
                namesToCreate &&
                run(
                  namesToCreate,
                  (name) => createArticle(id, "npc", name),
                  (rest) => setInput(rest.join("\n")),
                )
              }
            >
              Criar NPCs ocultos · {namesToCreate?.length ?? 0}
            </button>
          </>
        ) : page === "audit" ? (
          <Review
            kind={kind}
            records={records}
            world={world}
            open={openRecord}
            save={(row, patch) =>
              run(
                [row],
                (item) => saveWikiArticle(id, kind, item, patch, member.uid,false,member.displayName),
                () => {},
              )
            }
          />
        ) : (
          <>
            <div className="wiki-tools-layout">
              <div>
                <input
                  type="search"
                  className="input-dark"
                  aria-label="Buscar registros"
                  placeholder="Buscar pelo nome"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                <div className="wiki-tools-actions">
                  <button
                    type="button"
                    disabled={!matches.length}
                    onClick={() => setSelection(matches.map((a) => a.id))}
                  >
                    Selecionar resultados
                  </button>
                  <button type="button" disabled={!selected.length} onClick={() => setSelection([])}>
                    Limpar
                  </button>
                </div>
                <div className="wiki-tools-list chronicle-scroll">
                  {!matches.length && <p>Nenhum registro encontrado.</p>}
                  {matches.map((row) => (
                    <label key={row.id}>
                      <input
                        type="checkbox"
                        checked={selection.includes(row.id)}
                        onChange={(e) =>
                          setSelection(
                            e.target.checked ? [...selection, row.id] : selection.filter((x) => x !== row.id),
                          )
                        }
                      />
                      <span>
                        {row.name}
                        <small>
                          {archive
                            ? row.archived === "trash"
                              ? "Lixeira"
                              : "Arquivo"
                            : fog[visibility(row)]}
                          {scheduleMap.has(row.id) && " · Sessão " + scheduleMap.get(row.id)}
                        </small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="wiki-tools-work">
                <h3 className="font-display">Seleção · {selected.length}</h3>
                {selected.length > 0 && <p>{selected.map((a) => a.name).join(" · ")}</p>}
                {!archive && (
                  <>
                    {selected.length === 2 ? (
                      <button type="button" onClick={() => comparison.current?.focus()}>
                        Comparar lado a lado
                      </button>
                    ) : (
                      <p>Selecione dois registros para comparar ou um para abrir em outra janela.</p>
                    )}
                    {single && (
                      <div className="wiki-tools-actions">
                        <button type="button" onClick={() => openRecord(single)}>
                          Abrir
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            window.open(
                              `/c/${encodeURIComponent(id)}/${routes[kind]}?selected=${encodeURIComponent(single.id)}`,
                              "_blank",
                              "popup,width=550,height=740,noopener,noreferrer",
                            )
                          }
                        >
                          Janela flutuante
                        </button>
                      </div>
                    )}
                    {selected.length > 0 && selected.every((a) => visibility(a) === "revealed") ? (
                      <button type="button" onClick={() => printRecords(selected, world)}>
                        Imprimir resumos públicos
                      </button>
                    ) : (
                      <small>Impressão disponível para registros totalmente revelados.</small>
                    )}
                    <label>
                      Ação na seleção
                      <select
                        className="input-dark"
                        value={action}
                        onChange={(e) => setAction(e.target.value as Action)}
                      >
                        {(Object.keys(actions) as Action[])
                          .filter(
                            (key) =>
                              key !== "restore" && (kind === "npc" || !["partial", "convert"].includes(key)),
                          )
                          .map((key) => (
                            <option key={key} value={key}>
                              {actions[key]}
                            </option>
                          ))}
                      </select>
                    </label>
                    {isTag && (
                      <label>
                        Etiqueta
                        <input
                          value={tag}
                          onChange={(e) => setTag(e.target.value)}
                          className="input-dark"
                          maxLength={40}
                        />
                        {tag && !canApply && selected.length > 0 && (
                          <small>Limite de 15 etiquetas por registro. O prefixo rel: é reservado.</small>
                        )}
                      </label>
                    )}
                    {action === "schedule" && (
                      <label>
                        Revelar à mesa na publicação da sessão
                        <input
                          type="number"
                          className="input-dark"
                          min={latest + 1}
                          max={9999}
                          value={session}
                          onChange={(e) => setSession(e.target.value)}
                        />
                        <small>
                          Escolha uma sessão futura e registros ainda não revelados. Substitui o agendamento
                          anterior.
                        </small>
                      </label>
                    )}
                    {action === "cancel" && <p>Selecione apenas registros com sessão agendada.</p>}
                    {["hidden", "partial", "revealed", "archive", "trash"].includes(action) &&
                      selected.some((row) => scheduleMap.has(row.id)) && (
                        <p>Esta ação também cancela a revelação agendada.</p>
                      )}
                    {action === "convert" && (
                      <p>
                        Escolha um NPC. A nova ficha será sua, com nome, função e valores iniciais do sistema.
                        O NPC será preservado.
                      </p>
                    )}
                  </>
                )}
                <button
                  className="btn-accent"
                  type="button"
                  disabled={!canApply}
                  onClick={() => {
                    if (
                      !isTag &&
                      !window.confirm(
                        actions[action] + " · " + selected.map((row) => row.name).join(", ") + "?",
                      )
                    )
                      return;
                    void run(selected, apply, (rest) => setSelection(rest.map((row) => row.id)));
                  }}
                >
                  {actions[action]} · {selected.length}
                </button>
              </div>
            </div>
            {!archive && selected.length === 2 && (
              <div ref={comparison} tabIndex={-1}>
                <Comparison rows={selected} world={world} />
              </div>
            )}
          </>
        )}
      </fieldset>
    </Modal>
  );
}

function Review({
  kind,
  records,
  world,
  open,
  save,
}: {
  kind: Kind;
  records: Article[];
  world: WorldData;
  open: (row: Article) => void;
  save: (row: Article, patch: Partial<Article>) => void;
}) {
  const issues = auditWiki(kind, records, world.targets);
  return (
    <>
      <p>
        Nomes repetidos, menções e vínculos indisponíveis
        {kind === "faction" ? " e relações recíprocas entre facções" : ""}.
      </p>
      {!issues.length && <p>Nada a revisar nesta lista.</p>}
      {issues.map(({ row, issues, suggestions }) => (
        <div key={row.id} className="wiki-tools-review">
          <h3 className="font-display">{row.name}</h3>
          <p>{issues.join(" · ")}</p>
          <div className="wiki-tools-actions">
            <button type="button" onClick={() => open(row)}>
              Abrir {row.name}
            </button>
            {suggestions.map(({ target, label, patch }) => (
              <button
                type="button"
                key={label + target.id}
                onClick={() => {
                  if (window.confirm(`Adicionar ${row.name} a ${label} de ${target.name}?`))
                    save(target, patch);
                }}
              >
                {label} · criar vínculo de volta em {target.name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function Comparison({ rows, world }: { rows: Article[]; world: WorldData }) {
  const fields = rows.map((row) => recordFields(row, world.targets));
  const keys = new Set(fields.flatMap((map) => Array.from(map.keys())));
  const [diff, setDiff] = useState(false);
  return (
    <section className="wiki-tools-compare">
      <button type="button" aria-pressed={diff} onClick={() => setDiff(!diff)}>
        Só diferenças
      </button>
      <div>
        {rows.map((row) => {
          const picture = row.avatarUrl || row.imageUrl || row.crestUrl;
          return (
            <div key={row.id}>
              <h3 className="font-display">{row.name}</h3>
              {picture && (
                <img src={picture} alt="" loading="lazy" className="max-h-40 max-w-full object-contain" />
              )}
            </div>
          );
        })}
      </div>
      {[...keys].map((key) =>
        diff && fields[0].get(key) === fields[1].get(key) ? null : (
          <div key={key}>
            <small>{key}</small>
            {rows.map((row, index) => (
              <p key={row.id}>{fields[index].get(key) || "—"}</p>
            ))}
          </div>
        ),
      )}
    </section>
  );
}

// Keep the GM interface outside the printable document, even without print CSS.
function printRecords(rows: Article[], world: WorldData) {
  const frame = document.createElement("iframe");
  frame.title = "Resumos públicos";
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  document.body.appendChild(frame);
  const view = frame.contentWindow;
  if (!view) {
    frame.remove();
    return;
  }
  const doc = view.document;
  doc.title = "Resumos da wiki";
  doc.body.style.cssText = "font:12pt/1.5 system-ui;overflow-wrap:anywhere;white-space:pre-wrap";
  for (const row of rows) {
    const summary = printSummary(row, world.targets);
    if (!summary) continue;
    const title = doc.createElement("h2");
    title.textContent = summary.name;
    title.style.breakAfter = "avoid";
    doc.body.append(title, summary.text || "Sem descrição publicada.");
  }
  view.onafterprint = () => frame.remove();
  view.print();
}
