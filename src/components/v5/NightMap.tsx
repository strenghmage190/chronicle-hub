"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { safeUuid } from "@/lib/utils";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { VampModal } from "../character/wizard/V5Poster";
import { threads, positions, threadStyle } from "@/lib/v5/nightScene";
import type { FamilyTreeMember as Member, FamilyTreeUnion as Edge } from "@/lib/v5/types";
import { Portrait } from "./NightArchive";
import "./night-support.css";

export function NightMap({
  members,
  edges,
  hidden,
  privateEdges,
  resolve,
  save,
  edit,
  create,
  inspect,
  children,
}: {
  members: Member[];
  edges: Edge[];
  hidden: Set<string>;
  privateEdges: Set<string>;
  resolve: (m: Member) => { name: string; avatarUrl: string | null };
  save: (edges: Edge[], secret: Set<string>) => Promise<void>;
  edit: boolean;
  create: () => void;
  inspect: (m: Member) => void;
  children: ReactNode;
}) {
  const [highlight, setHighlight] = useState("");
  const [customScale, setScale] = useState<number>();
  const [fit, setFit] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const scale = customScale ?? fit;
  const [tree, legacy] = useState(false);
  const [draft, change] = useState<Edge>();
  const [error, fail] = useState("");
  const [busy, lock] = useState(false);
  const { points, width, height } = positions(members.length);
  useEffect(() => {
    const element = viewport.current;
    if (!element || tree) return;
    const observer = new ResizeObserver(() => {
      setFit(Math.min(1, Math.max(.5, Math.floor(element.clientWidth / width * 4) / 4)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [tree, width, members.length]);
  const find = (id: string) => members.findIndex((m) => m.id === id);
  const title = (id: string) => {
    const m = members[find(id)];
    return m ? resolve(m).name : "";
  };
  const custom = edges.filter((e) => e.id.startsWith("v5-") && e.partnerIds.every((id) => find(id) >= 0));
  const parents = members.flatMap((m) => {
    const source = m.parentMemberId
      ? [m.parentMemberId]
      : (edges.find((e) => e.id === m.parentUnionId)?.partnerIds ?? []);
    return source.map((id) => ({ id: id + m.id, partnerIds: [id, m.id], label: "Linhagem" }));
  });
  const focus = members.some(m => m.id === highlight) ? highlight : "";
  const wires = [...edges, ...parents];
  const nearby = new Set(wires.filter(e => e.partnerIds.includes(focus)).flatMap(e => e.partnerIds));
  async function commit(remove = false) {
    if (!draft || busy) return;
    const secrets = new Set(privateEdges);
    const list = edges.filter((e) => e.id !== draft.id);
    if (!remove) {
      if (!draft.partnerIds.every((id) => find(id) >= 0) || draft.partnerIds[0] === draft.partnerIds[1])
        return;
      if (draft.partnerIds.some((id) => hidden.has(id))) secrets.add(draft.id);
      list.push(draft);
    } else secrets.delete(draft.id);
    if (list.filter((e) => secrets.has(e.id) === secrets.has(draft.id)).length > 50)
      return fail("Limite de 50 conexões atingido.");
    lock(true);
    try {
      await save(list, secrets);
      change(undefined);
    } catch (e) {
      fail(formatFirebaseError(e));
    } finally {
      lock(false);
    }
  }
  return (
    <section className="night-map">
      <div className="nb-tools">
        <button aria-pressed={!tree} onClick={() => legacy(false)}>
          Teia da noite
        </button>
        <button aria-pressed={tree} onClick={() => legacy(true)}>
          Árvore
        </button>
        {edit && !tree && (
          <>
            <button onClick={create}>Adicionar nó</button>
            <button
              disabled={members.length < 2}
              onClick={() => {
                fail("");
                change({
                  id: "v5-" + safeUuid(),
                  partnerIds: [members[0].id, members[1].id],
                  label: threads[0],
                  status: "partners",
                });
              }}
            >
              Criar conexão
            </button>
          </>
        )}
      </div>
      {tree ? (
        children
      ) : !members.length ? (
        <p>Adicione o primeiro nó para iniciar a teia.</p>
      ) : (
        <>
          <div className="ns-map-scale">
            <details><summary>Legenda</summary>
              <div>{["Sangue", "Favor", "Contato", "Pilar"].map(label =>
                <span key={label} data-kind={threadStyle(label)}>{label}</span>)}</div>
            </details>
            <button type="button" disabled={scale <= .5} aria-label="Diminuir teia" onClick={() => setScale(scale - .25)}>−</button>
            <button type="button" aria-label="Restaurar escala" onClick={() => setScale(undefined)}>{scale * 100}%</button>
            <button type="button" disabled={scale >= 1.5} aria-label="Aumentar teia" onClick={() => setScale(scale + .25)}>+</button>
          </div>
          <div ref={viewport} className="ns-scroll" tabIndex={0} onMouseLeave={() => setHighlight("")}>
            <div className="ns-web" style={{ width, height, zoom: scale }}>
              <svg width={width} height={height} aria-hidden>
                <defs>
                  <marker id="ns-arrow" markerWidth="7" markerHeight="7" orient="auto" refX="6" refY="3">
                    <path d="M0 0L6 3L0 6Z" fill="#d4a962" />
                  </marker>
                </defs>
                {wires.map((e) => {
                  const [a, b] = e.partnerIds.map((id) => points[find(id)]);
                  if (!a || !b) return null;
                  const kind = threadStyle(e.label ?? "");
                  const x = (a.x + b.x) / 2,
                    y = (a.y + b.y) / 2;
                  return (
                    <polyline
                      key={e.id}
                      data-kind={kind}
                      data-lit={focus ? e.partnerIds.includes(focus) : undefined}
                      markerMid={kind === "favor" ? "url(#ns-arrow)" : undefined}
                      points={[a.x, a.y, x, y, b.x, b.y].join(" ")}
                    />
                  );
                })}
              </svg>
              {members.map((m, i) => {
                const d = resolve(m);
                const pillar = custom.find(
                  (e) => e.partnerIds[1] === m.id && e.label?.startsWith("Pilar"),
                )?.label;
                const kind = pillar
                  ? "Pilar Mortal"
                  : m.relationTag || m.roleLabel || (m.linkedType === "character" ? "Coterie" : "SPC");
                return (
                  <button
                    key={m.id}
                    className="ns-node"
                    data-kind={kind}
                    data-broken={pillar === "Pilar destruído"}
                    style={{ left: points[i].x, top: points[i].y }}
                    data-dim={!!focus && focus !== m.id && !nearby.has(m.id)}
                    onFocus={() => setHighlight(m.id)} onBlur={() => setHighlight("")}
                    onMouseEnter={() => setHighlight(m.id)}
                    onClick={() => inspect(m)}
                  >
                    <Portrait name={d.name} url={d.avatarUrl} />
                    <b>{d.name}</b>
                    <small>
                      {hidden.has(m.id) ? "🔒 " : ""}
                      {pillar || kind}
                    </small>
                  </button>
                );
              })}
            </div>
          </div>
          {!!custom.length && <details className="ns-connections">
            <summary>Conexões · {custom.length}</summary>
            <div className="ns-edges">
            {custom.map((e) => (
              <button
                key={e.id}
                disabled={!edit}
                data-kind={threadStyle(e.label || "")}
                onClick={() => {
                  fail("");
                  change(e);
                }}
              >
                {privateEdges.has(e.id) ? "🔒 " : ""}
                {title(e.partnerIds[0])} → {title(e.partnerIds[1])} · {e.label}
              </button>
            ))}
            </div>
          </details>}
        </>
      )}
      {draft && (
        <VampModal title="Conexão da teia" close={() => change(undefined)}>
          <div className="nb-ritual">
            {["Origem · quem deve o favor", "Destino"].map((label, i) => (
              <label key={label}>
                {label}
                <select
                  value={draft.partnerIds[i]}
                  onChange={(event) =>
                    change({
                      ...draft,
                      partnerIds: draft.partnerIds.map((id, j) => (j === i ? event.target.value : id)),
                    })
                  }
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {resolve(m).name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <select
              aria-label="Tipo de conexão"
              value={draft.label}
              onChange={(e) => change({ ...draft, label: e.target.value })}
            >
              {threads.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            {(privateEdges.has(draft.id) || draft.partnerIds.some((id) => hidden.has(id))) && (
              <small>🔒 Somente Narrador</small>
            )}
            <button
              disabled={busy || draft.partnerIds[0] === draft.partnerIds[1]}
              onClick={() => void commit()}
            >
              Salvar conexão
            </button>
            {edges.some((e) => e.id === draft.id) && (
              <button disabled={busy} onClick={() => void commit(true)}>
                Excluir conexão
              </button>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
        </VampModal>
      )}
    </section>
  );
}
