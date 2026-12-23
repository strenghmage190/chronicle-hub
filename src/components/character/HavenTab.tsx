import { createPortal } from "react-dom";
import { useLayoutEffect, useRef, useState } from "react";
import { Castle, DraftingCompass, Eye, Plus, Shield, Users, X, DoorOpen, Check } from "lucide-react";
import type { Advantage, CharacterData } from "@/lib/v5/types";
import { havenId, havenLevels, havenOptions, setHavenPurchase } from "@/lib/v5/domainPurchases";
import {
  havenBenefits,
  havenPeople,
  havenResidentPlaces,
  havenSpaceId,
  readHavenNotes,
  readResidents,
} from "@/lib/v5/havenLedger";
import { havenPlans, havenTotals, resolveHavenPlan } from "@/lib/v5/havenPlans";
import { annexTitles, havenLayouts, placementTarget, setHavenPlacement, type Space } from "@/lib/v5/havenRooms";
import { HavenDrawing } from "./wizard/HavenBlueprint";
import css from "./HavenTab.module.css";

interface Props {
  character: CharacterData;
  canEdit: boolean;
  onSave: (rows: Advantage[], fields: Record<string, unknown>) => void;
}

function snapshot(character: CharacterData) {
  const data = character.systemData ?? {};
  return {
    rows: character.advantages,
    name: typeof data.havenName === "string" ? data.havenName : "",
    site: typeof data.havenSite === "string" ? data.havenSite : "",
    residents: readResidents(data.havenResidents),
    notes: readHavenNotes(data.havenNotes),
  };
}

function Benefits({ rows, base }: { rows: Advantage[]; base: number }) {
  return (
    <dl className={css.benefits}>
      {havenBenefits(base, rows)
        .filter(([, v]) => !v.startsWith("+0 "))
        .map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function HavenTab(props: Props) {
  const { character, canEdit } = props;
  const [open, setOpen] = useState<string>();
  const { rows, name, site, residents, notes } = snapshot(character);
  const base = rows.find((a) => a.name === "Refúgio")?.dots ?? 0;
  const plan = resolveHavenPlan(base, site);
  const occupied = plan
    ? havenPeople(rows).filter((p) => havenResidentPlaces(plan.id, rows).includes(residents[plan.id]?.[p.id]))
        .length
    : 0;
  const security = rows.find((a) => a.id === havenId("Sistema de segurança"))?.dots ?? 0;
  const action = canEdit ? (plan ? "Gerenciar Refúgio" : "Registrar refúgio") : "Ver Refúgio";
  return (
    <section className={css.summary}>
      {plan ? (
        <>
          <HavenDrawing
            fit
            compact
            plan={plan}
            name={name}
            purchases={rows}
            residents={residents}
            labels={notes[plan.id]}
            onSpace={(s) => setOpen(s.name)}
          />
          <div className={css.stats}>
            <span>
              <Castle /> Nível {base}
            </span>
            <span>
              <Shield /> Segurança +{security}
            </span>
            <span>
              <Users /> Postos {occupied}/{havenPeople(rows).length}
            </span>
          </div>
        </>
      ) : (
        <h3>Sem refúgio registrado</h3>
      )}
      {(canEdit || plan) && (
        <button type="button" className={css.primary} onClick={() => setOpen("")}>
          {canEdit ? <DraftingCompass /> : <Eye />}
          {action}
        </button>
      )}
      {plan && <Benefits rows={rows} base={base} />}
      {open !== undefined &&
        createPortal(
          <Studio {...props} key={String(canEdit)} initialRoom={open} close={() => setOpen(undefined)} />,
          document.body,
        )}
    </section>
  );
}

function Studio({
  character,
  canEdit,
  onSave,
  initialRoom,
  close,
}: Props & { initialRoom: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const catalog = useRef<HTMLElement>(null);
  const inspector = useRef<HTMLElement>(null);
  const [original] = useState(() => snapshot(character));
  const [draft, update] = useState(() =>
    original.rows.some((a) => a.name === "Refúgio" && a.dots > 0)
      ? original
      : { ...original, rows: setHavenPurchase(original.rows, "Refúgio", 1) },
  );
  const [selected, select] = useState(initialRoom);
  const [tool, choose] = useState("");
  const [discard, askDiscard] = useState(false);
  const { rows, site, name, notes, residents } = draft;
  const base = rows.find((a) => a.name === "Refúgio")!.dots;
  const plan = resolveHavenPlan(base, site);
  const id = plan.id;
  const { rooms, slots } = havenLayouts[id];
  const spaces = [...rooms, ...slots];
  const space = spaces.find((s) => s.name === selected);
  const roomId = space && havenSpaceId(rows, id, space);
  const note = (roomId && notes[id]?.[roomId]) || { name: "", description: "" };
  const totals = havenTotals(rows);
  const previous = havenTotals(original.rows);
  const dirty = JSON.stringify(draft) !== JSON.stringify(original);
  const stale = JSON.stringify(snapshot(character)) !== JSON.stringify(original);
  const option = havenOptions.find((o) => o.name === tool);
  const owned = rows.find((a) => a.id === havenId(tool));
  const installed = rows.filter((a) => selected && placementTarget(a, id) === selected);
  const targets = havenResidentPlaces(id, rows);
  const change = (values: Partial<typeof draft>) => update({ ...draft, ...values });
  const reset = () => {
    choose("");
    select("");
  };
  function requestClose() {
    if (dirty && canEdit) askDiscard(!discard);
    else close();
  }
  useLayoutEffect(() => {
    const el = dialog.current!;
    const opener = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    if (tool) map.current?.scrollIntoView({ block: "start" });
    if (selected && !tool) {
      inspector.current?.scrollTo(0, 0);
      if (window.matchMedia("(max-width: 900px)").matches) inspector.current?.scrollIntoView({ block: "nearest" });
    }
  }, [tool, selected]);
  function compatible(s: Space, key: string) {
    return (
      Boolean(s.side) === Boolean(annexTitles[key]) &&
      (!s.side || !havenSpaceId(rows, id, s) || havenSpaceId(rows, id, s) === havenId(key))
    );
  }
  function install(target: Space) {
    if (!canEdit || !option || !compatible(target, tool)) return;
    const level = owned?.dots ?? havenLevels(option, base)[0];
    const purchased = owned ? rows : setHavenPurchase(rows, tool, level);
    change({ rows: setHavenPlacement(purchased, id, tool, target.name, !!target.side) });
    select(target.name);
    choose("");
  }
  function remove(key: string) {
    const next = setHavenPurchase(rows, key, 0);
    const remaining = Object.fromEntries(
      Object.entries(residents).map(([planId, posts]) => [
        planId,
        Object.fromEntries(
          Object.entries(posts).filter(([person, place]) => person !== havenId(key) && place !== havenId(key)),
        ),
      ]),
    );
    change({ rows: next, residents: remaining });
    choose("");
  }
  function editNote(patch: Partial<typeof note>) {
    if (roomId) change({ notes: { ...notes, [id]: { ...notes[id], [roomId]: { ...note, ...patch } } } });
  }
  function save() {
    if (!canEdit || stale || !dirty) return;
    onSave(rows, { havenSite: id, havenName: name.trim(), havenNotes: notes, havenResidents: residents });
    close();
  }
  return (
    <dialog
      className={css.studio}
      ref={dialog}
      aria-label="Planta do refúgio"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
    >
      <header>
        <DraftingCompass />
        <h2>{canEdit ? "Gerenciar Refúgio" : "Ver Refúgio"}</h2>
        <button type="button" aria-label="Fechar refúgio" onClick={requestClose}>
          <X />
        </button>
      </header>
      <nav className={css.jumps} aria-label="Seções do refúgio">
        <button type="button" onClick={() => catalog.current?.scrollIntoView()}>
          Catálogo
        </button>
        <button type="button" onClick={() => map.current?.scrollIntoView()}>
          Planta
        </button>
        <button type="button" onClick={() => inspector.current?.scrollIntoView()}>
          Ambientes
        </button>
      </nav>
      <div className={css.workspace} inert={discard}>
        <aside ref={catalog} className={css.catalog}>
          {canEdit && (
            <>
              <label>
                Nome do refúgio
                <input
                  value={name}
                  maxLength={80}
                  placeholder={plan.name}
                  onChange={(e) => change({ name: e.target.value })}
                />
              </label>
              <label>
                Planta · nível {base}
                <select
                  value={id}
                  onChange={(e) => {
                    const next = havenPlans.find((p) => p.id === e.target.value)!;
                    change({
                      site: next.id,
                      rows: next.base === base ? rows : setHavenPurchase(rows, "Refúgio", next.base),
                    });
                    reset();
                  }}
                >
                  {havenPlans
                    .filter((p) => p.base === base || !original.rows.some((a) => a.name === "Refúgio" && a.dots))
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.base} · {p.name}
                      </option>
                    ))}
                </select>
              </label>
              {original.rows.some((a) => a.name === "Sem Refúgio") && (
                <p>Registrar esta base substitui o Defeito Sem Refúgio.</p>
              )}
              {id !== resolveHavenPlan(base, original.site)?.id && (
                <p>Posições e postos são separados por planta. Reposicione as melhorias nesta planta.</p>
              )}
            </>
          )}
          {["Anexos", "Instalações", "Defeitos"].map((group) => {
            const options = havenOptions.filter(
              (o) =>
                (o.flaw ? "Defeitos" : annexTitles[o.name] ? "Anexos" : "Instalações") === group &&
                (canEdit || rows.some((a) => a.id === havenId(o.name))),
            );
            return (
              options.length > 0 && (
                <section key={group}>
                  <h3>{group}</h3>
                  {options.map((o) => {
                    const row = rows.find((a) => a.id === havenId(o.name));
                    const place = row && placementTarget(row, id);
                    const blocked =
                      base < o.minHaven
                        ? "Nível " + o.minHaven
                        : !spaces.some((s) => compatible(s, o.name))
                          ? "Sem espaço"
                          : "";
                    return (
                      <button
                        key={o.name}
                        type="button"
                        disabled={!!blocked || (!canEdit && !place)}
                        aria-pressed={tool === o.name || (!!place && place === selected && !tool)}
                        onClick={() => {
                          if (place) {
                            select(place);
                            choose("");
                          } else choose(tool === o.name ? "" : o.name);
                        }}
                      >
                        {place ? <Check /> : annexTitles[o.name] ? <DoorOpen /> : <Plus />}
                        {o.name}
                        <small>{blocked || (row ? row.dots + " pt" : "")}</small>
                      </button>
                    );
                  })}
                </section>
              )
            );
          })}
        </aside>
        <div ref={map} className={css.map}>
          <HavenDrawing
            fit
            plan={plan}
            purchases={rows}
            name={name}
            labels={notes[id]}
            residents={residents}
            selected={selected}
            highlight={tool ? (s) => compatible(s, tool) : undefined}
            eligible={tool ? (s) => compatible(s, tool) : undefined}
            onSpace={(s) => (tool ? install(s) : select(s.name))}
          />
          <div className={css.hint} role="status">
            {tool ? (
              <>
                {tool} · Selecione {annexTitles[tool] ? "uma expansão" : "um ambiente"} em dourado.
                {space && compatible(space, tool) && (
                  <button type="button" onClick={() => install(space)}>
                    Instalar aqui
                  </button>
                )}
                <button type="button" onClick={() => choose("")}>
                  Cancelar
                </button>
              </>
            ) : selected ? (
              note.name || selected
            ) : (
              "Selecione uma sala ou um espaço marcado com +."
            )}
          </div>
          <Benefits rows={rows} base={base} />
        </div>
        <aside ref={inspector} className={css.inspector}>
          <h3>{selected || "Ambientes"}</h3>
          {!space &&
            spaces.map((s) => (
              <button
                key={s.name}
                type="button"
                disabled={!!tool && !compatible(s, tool)}
                onClick={() => (tool ? install(s) : select(s.name))}
              >
                <DoorOpen />
                {notes[id]?.[havenSpaceId(rows, id, s) ?? ""]?.name || s.name}
              </button>
            ))}
          {space && (
            <>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    catalog.current?.scrollTo(0, 0);
                    catalog.current?.scrollIntoView();
                  }}
                >
                  <Plus />
                  {space.side ? "Ver anexos" : "Ver instalações"}
                </button>
              )}
              {roomId ? (
                <>
                  {canEdit ? (
                    <>
                      <label>
                        Nome do ambiente
                        <input
                          value={note.name}
                          maxLength={48}
                          placeholder={space.name}
                          onChange={(e) => editNote({ name: e.target.value })}
                        />
                      </label>
                      <label>
                        Descrição
                        <textarea
                          rows={3}
                          value={note.description}
                          maxLength={800}
                          onChange={(e) => editNote({ description: e.target.value })}
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <strong>{note.name}</strong>
                      <p>{note.description}</p>
                    </>
                  )}
                </>
              ) : (
                <p>Expansão livre. {canEdit && "Escolha um anexo no catálogo."}</p>
              )}
              {installed.map((row) => {
                const key = row.id.slice(6);
                const item = havenOptions.find((o) => o.name === key);
                return (
                  <section key={row.id}>
                    <h3>
                      {key} · {row.dots} pt
                    </h3>
                    {canEdit && item && (
                      <>
                        <label>
                          Nível
                          <select
                            aria-label={"Nível de " + key}
                            value={row.dots}
                            onChange={(e) => change({ rows: setHavenPurchase(rows, key, Number(e.target.value)) })}
                          >
                            {havenLevels(item, base).map((n) => (
                              <option key={n} value={n}>
                                {n} pt
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className={css.actions}>
                          <button type="button" onClick={() => choose(key)}>
                            Mover
                          </button>
                          <button type="button" onClick={() => remove(key)}>
                            Remover
                          </button>
                        </div>
                      </>
                    )}
                  </section>
                );
              })}
              <button type="button" onClick={reset}>
                Todos os ambientes
              </button>
            </>
          )}
          {havenPeople(rows).length > 0 && (
            <section>
              <h3>Ocupantes</h3>
              {havenPeople(rows).map((person) => (
                <label key={person.id}>
                  {person.name.replace("Refúgio · ", "")}
                  <select
                    disabled={!canEdit}
                    value={residents[id]?.[person.id] ?? ""}
                    onChange={(e) =>
                      change({
                        residents: { ...residents, [id]: { ...residents[id], [person.id]: e.target.value } },
                      })
                    }
                  >
                    <option value="">Sem posto</option>
                    {targets.map((key) => (
                      <option key={key} value={key}>
                        {notes[id]?.[key]?.name || key.replace("haven:", "")}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </section>
          )}
        </aside>
      </div>
      <footer>
        {discard ? (
          <>
            <span role="alert">Descartar as alterações?</span>
            <button type="button" autoFocus onClick={() => askDiscard(false)}>
              Voltar
            </button>
            <button type="button" onClick={close}>
              Descartar
            </button>
          </>
        ) : (
          <>
            <span role="status">
              {stale ? (
                "A ficha mudou. Reabra a planta antes de editar."
              ) : (
                <>
                  Vantagens {previous.cost} → {totals.cost} · Defeitos {previous.flaws} → {totals.flaws}
                  {canEdit && <small>Registro manual · XP inalterado</small>}
                </>
              )}
            </span>
            {canEdit && (
              <button className={css.primary} type="button" disabled={!dirty || stale} onClick={save}>
                Salvar refúgio
              </button>
            )}
          </>
        )}
      </footer>
    </dialog>
  );
}
