"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { names, type Article, type Kind, type WorldData } from "./worldData";
import {
  buildConnections,
  referencePatch,
  type ConnectionNode,
} from "./wikiConnectionsData";
import type { Card } from "./WikiDesk";

type Props = {
  a: Article;
  kind: Kind;
  world: WorldData;
  open: (k: Kind, id: string) => void;
  change: (patch: Partial<Article>) => void;
  cards: Card[];
};
const control =
  "min-h-11 px-2 text-left hover:underline [overflow-wrap:anywhere]";
const summary = "min-h-11 py-3 cursor-pointer font-semibold";
const select = "input-dark min-h-11 w-full min-w-0 px-2";

export default function WikiConnections(props: Props) {
  const { campaign, isStoryteller } = useCampaign();
  const [expanded, expand] = useState(false);
  if (!isStoryteller || props.a.campaignId !== campaign.id) return null;
  return (
    <details
      onToggle={(event) => expand(event.currentTarget.open)}
      className="min-w-0 border-y border-[var(--border)] font-sans text-sm"
    >
      <summary className={summary}>Grafo de relações e histórico</summary>
      {expanded && (
        <Connections
          key={campaign.id + ":" + props.kind + ":" + props.a.id}
          {...props}
        />
      )}
    </details>
  );
}

function Connections({ a, kind, world, open, change, cards }: Props) {
  const current = kind + ":" + a.id;
  const [focus, setFocus] = useState(current);
  const [filter, setFilter] = useState("");
  const [source, chooseSource] = useState("");
  const [target, chooseTarget] = useState("");
  const data = useMemo(
    () =>
      buildConnections(
        a.campaignId ?? "",
        {
          ...world.articles,
          [kind]: world.articles[kind].map((row) =>
            row.id === a.id ? a : row,
          ),
        },
        cards,
        world.events,
      ),
    [a, kind, world.articles, world.events, cards],
  );
  const { nodes, edges } = data;
  const center = nodes.get(focus) ?? nodes.get(current);
  if (!center) return <p>Registro indisponível.</p>;
  const all = Array.from(nodes.values());
  const connected = edges.filter(
    (edge) => center.key === edge.from || center.key === edge.to,
  );
  const visible = connected.filter((edge) => !filter || edge.label === filter);
  const history = connected
    .filter((e) => e.card)
    .sort(
      (a, b) =>
        (a.card?.date ?? "").localeCompare(b.card?.date ?? "", "pt-BR", {
          numeric: true,
        }) || (a.card?.updated ?? 0) - (b.card?.updated ?? 0),
    );
  const zones = world.zones.filter((zone) => zone.campaignId === a.campaignId);
  const occupations = cards
    .filter(
      (card) =>
        !card.deleted &&
        card.type === "occupation" &&
        card.links[0] === center.key,
    )
    .flatMap((card) =>
      zones
        .filter((zone) => card.links.includes("zone:" + zone.id))
        .map((zone) => ({ zone, card })),
    )
    .sort((a, b) =>
      (a.card.date ?? "").localeCompare(b.card.date ?? "", "pt-BR", {
        numeric: true,
      }),
    );
  const events = data.history.get(center.key) ?? [];
  const editable = new Set(
    edges.filter((e) => e.from === current && !e.card).map((e) => e.to),
  );
  const old = nodes.get(source),
    next = nodes.get(target);
  const preview = referencePatch(data, current, source, target);
  function inspect(key: string) {
    setFocus(key);
    setFilter("");
  }
  function label(n: ConnectionNode) {
    return (
      names[n.kind] +
      " · " +
      n.row.name +
      (data.duplicates.includes(n) ? " · " + n.row.id : "")
    );
  }
  function list(entries: ConnectionNode[]) {
    return entries.map((n) => (
      <button
        type="button"
        className={control}
        key={n.key}
        onClick={() => inspect(n.key)}
      >
        {label(n)}
      </button>
    ));
  }
  return (
    <div className="grid min-w-0 gap-3 pb-3 [overflow-wrap:anywhere]">
      <label>
        Explorar a partir de
        <select
          className={select}
          value={center.key}
          onChange={(event) => inspect(event.target.value)}
        >
          {all.map((n) => (
            <option key={n.key} value={n.key}>
              {label(n)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tipo de vínculo
        <select
          className={select}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Todos os vínculos</option>
          {Array.from(new Set(connected.map((e) => e.label))).map((text) => (
            <option key={text}>{text}</option>
          ))}
        </select>
      </label>
      {center.key !== current && (
        <div className="flex flex-wrap justify-between">
          <button
            className={control}
            type="button"
            onClick={() => inspect(current)}
          >
            Voltar a {a.name}
          </button>
          <button
            className={control}
            type="button"
            onClick={() => open(center.kind, center.row.id)}
          >
            Abrir {center.row.name}
          </button>
        </div>
      )}
      <div
        className="chronicle-scroll max-h-96 overflow-auto"
        aria-label="Grafo de vínculos dirigidos"
        role="group"
      >
        <div className="grid grid-cols-[32%_1fr] items-center">
          <strong className="sticky top-0 self-start border-r-2 border-[var(--accent)] py-3 pr-2 font-display">
            {center.row.name}
          </strong>
          <div className="min-w-0 border-l border-[var(--border)]">
            {!visible.length && (
              <p className="p-3">Sem vínculos neste recorte.</p>
            )}
            {visible.map(({ from, to, label, card }, i) => {
              const out = from === center.key;
              const other = nodes.get(out ? to : from)!;
              const Arrow = out ? ArrowRight : ArrowLeft;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => inspect(other.key)}
                  className="flex min-h-11 w-full items-center gap-2 py-2 text-left hover:bg-[var(--bg-raised)]"
                >
                  <Arrow
                    aria-hidden
                    className="shrink-0 text-[var(--accent)]"
                    size={22}
                  />
                  <span className="min-w-0">
                    <span className="sr-only">
                      {out ? "Saída para " : "Entrada de "}
                    </span>
                    <strong>{other.row.name}</strong>
                    <span className="block text-xs text-[var(--text-secondary)]">
                      {label}
                      {card && " · " + card.title}
                    </span>
                    {card && card.type !== "occupation" && (
                      <span className="block text-xs">
                        Influência {card.influence ?? 0} · Reputação{" "}
                        {card.reputation ?? 0}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {(center.kind === "location" || center.kind === "faction") && (
        <details>
          <summary className={summary}>
            {center.kind === "location"
              ? "Árvore de locais"
              : "Hierarquia da facção"}
          </summary>
          <Hierarchy data={data} center={center} inspect={inspect} />
        </details>
      )}
      <details>
        <summary className={summary}>
          Linha do tempo · {center.row.name}
        </summary>
        {!events.length && !history.length && !occupations.length && (
          <p>Nenhum marco vinculado.</p>
        )}
        <ol className="border-l border-[var(--border)] pl-3">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                className="inline-flex min-h-11 items-center hover:underline"
                href={`/c/${encodeURIComponent(event.campaignId)}/timeline?selected=${encodeURIComponent(event.id)}`}
              >
                {event.inGameDate} · {event.title}
                {!event.isVisible && " · Oculto"}
              </Link>
            </li>
          ))}
        </ol>
        {occupations.length > 0 && (
          <>
            <h4 className="font-display">Ocupação de territórios no mapa</h4>
            <ol>
              {occupations.map(({ zone, card }) => (
                <li key={card.id + ":" + zone.id}>
                  <Link
                    className="inline-flex min-h-11 items-center hover:underline"
                    href={`/c/${encodeURIComponent(zone.campaignId)}/map?map=${encodeURIComponent(zone.mapId ?? "main")}&zone=${encodeURIComponent(zone.id)}`}
                  >
                    {card.date || "Sem data"} · {zone.name}
                  </Link>
                  <p>
                    {card.title} · {card.text}
                  </p>
                </li>
              ))}
            </ol>
          </>
        )}
        {history.length > 0 && (
          <h4 className="font-display">Histórico de relações e ocupações</h4>
        )}
        <ol className="space-y-3">
          {history.map(({ from, to, card, label }, i) => (
            <li key={i}>
              <small>
                {card?.date || "Sem data"} · {label}
                {card?.done && " · Encerrada"}
              </small>
              <p>
                {nodes.get(from)?.row.name} → {nodes.get(to)?.row.name}
              </p>
              <strong>{card?.title}</strong>
              <p>{card?.text}</p>
            </li>
          ))}
        </ol>
      </details>
      <details>
        <summary className={summary}>
          Sem vínculos ({data.orphans.length}) · Possíveis duplicados (
          {data.duplicates.length})
        </summary>
        <h4>Sem vínculos nos registros e eventos carregados</h4>
        {list(data.orphans)}
        <h4>Mesmo nome e categoria</h4>
        {list(data.duplicates)}
      </details>
      <details>
        <summary className={summary}>Mesclar referências de {a.name}</summary>
        <p>
          Redirecione vínculos e menções identificadas neste rascunho. Os dois
          registros e as anotações do Mestre permanecem intactos.
        </p>
        <label>
          Substituir
          <select
            className={select}
            value={source}
            onChange={(e) => {
              chooseSource(e.target.value);
              chooseTarget("");
            }}
          >
            <option value="">Escolha um vínculo</option>
            {all
              .filter((n) => editable.has(n.key))
              .map((n) => (
                <option value={n.key} key={n.key}>
                  {label(n)}
                </option>
              ))}
          </select>
        </label>
        <label>
          Por
          <select
            className={select}
            value={target}
            disabled={!old}
            onChange={(e) => chooseTarget(e.target.value)}
          >
            <option value="">Escolha o registro mantido</option>
            {all
              .filter(
                (n) =>
                  n.kind === old?.kind && n.key !== current && n.key !== source,
              )
              .map((n) => (
                <option value={n.key} key={n.key}>
                  {label(n)}
                </option>
              ))}
          </select>
        </label>
        {old &&
          next &&
          (preview ? (
            <>
              <p>
                {label(old)} → {label(next)}
              </p>
              <p>Campos afetados · {preview.labels.join(", ")}</p>
              <button
                type="button"
                className={control}
                onClick={() => {
                  if (
                    !window.confirm(
                      "Substituir " +
                        label(old) +
                        " por " +
                        label(next) +
                        " no rascunho de " +
                        a.name +
                        "?",
                    )
                  )
                    return;
                  change(preview.patch);
                  chooseSource("");
                  chooseTarget("");
                }}
              >
                Aplicar ao rascunho
              </button>
            </>
          ) : (
            <p role="alert">
              Combinação indisponível. Confira a visibilidade, os vínculos e o
              limite dos campos.
            </p>
          ))}
      </details>
    </div>
  );
}

function Hierarchy({
  data,
  center,
  inspect,
}: {
  data: ReturnType<typeof buildConnections>;
  center: ConnectionNode;
  inspect: (key: string) => void;
}) {
  const branches = data.edges.filter((e) =>
    center.kind === "location"
      ? e.field === "parentLocationId"
      : e.card?.type === "rank" && !e.card.done,
  );
  const tree = branches.map((e) =>
    center.kind === "location"
      ? { parent: e.to, child: e.from }
      : { parent: e.from, child: e.to },
  );
  const visited = new Set<string>();
  function draw(key: string, depth: number): React.ReactNode {
    const node = data.nodes.get(key);
    if (!node || visited.has(key)) return null;
    visited.add(key);
    const children = tree.filter((e) => e.parent === key);
    return (
      <li key={key}>
        <button type="button" className={control} onClick={() => inspect(key)}>
          {node.row.name}
        </button>
        {children.length > 0 && depth < 6 && (
          <ul className="border-l border-[var(--border)] pl-3">
            {children.map((child) => draw(child.child, depth + 1))}
          </ul>
        )}
      </li>
    );
  }
  const parents = tree.filter((e) => e.child === center.key);
  return (
    <>
      <p>{parents.length ? "Superior imediato" : "Sem superior registrado"}</p>
      {parents.map((e, i) => (
        <button
          type="button"
          key={i}
          className={control}
          onClick={() => inspect(e.parent)}
        >
          {data.nodes.get(e.parent)?.row.name}
        </button>
      ))}
      <ul>{draw(center.key, 0)}</ul>
    </>
  );
}
