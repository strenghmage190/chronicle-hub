"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link2, Maximize2, Plus, RotateCcw, X, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import {
  threads,
  newNode,
  radial,
  placeFree,
  type BloodWeb,
  type WebNode,
  type Thread,
} from "@/lib/v5/bloodWeb";
import { safeUuid } from "@/lib/utils";
import { ClanSigil, clanStyle } from "./BloodRitual";
import type { PlayV5Sfx } from "./V5Poster";
import "./blood-web.css";

const types = Object.keys(threads) as Thread[];
const prompts: Record<Thread, [string[], string[]]> = {
  blood: [
    ["Leonor de Sá", "Baltasar Moura", "Amália Vasques"],
    ["Me abandonou após o Abraço", "Me protege em segredo no Elísio", "Exige obediência absoluta"],
  ],
  enemy: [
    ["A Vigia", "Corvo", "Inspetora Vidal"],
    ["Descobriu meu refúgio", "Caça minha linhagem", "Guardou provas da quebra da Máscara"],
  ],
  boon: [
    ["Beatriz Alencar", "Augusto Leme", "Constança Reis"],
    ["Cobrou um favor pela minha caça", "Conhece uma dívida antiga", "Disputa um lugar na corte"],
  ],
  network: [
    ["Cida do Porto", "Marcos Valério", "Nina Reis"],
    ["Vigia meu refúgio de dia", "Controla os túneis do metrô", "Me vende registros da polícia"],
  ],
  secret: [
    ["Irmã Íris", "Dália", "O Arquivista"],
    ["Ocultou um nome no arquivo", "Reconheceu o símbolo do culto", "Guarda uma carta selada"],
  ],
  coterie: [
    ["Helena Prado", "Raul Meireles", "Lia Sales"],
    ["Me conheceu em vida", "Arriscou a vida por mim", "Sabe quem eu costumava ser"],
  ],
};
function secretPrompts(node: WebNode) {
  if (node.sourceLabel.startsWith("Rebanho"))
    return [
      "Confunde a caça com um rito de iniciação",
      "Está viciado no meu Beijo",
      "Quer trazer alguém da família",
    ];
  if (node.sourceLabel.startsWith("Mawla"))
    return ["Me ensina segredos proibidos", "É um ancião disfarçado", "Exige um favor em troca do ensino"];
  if (node.sourceLabel.startsWith("Carniçal"))
    return ["Protege meu refúgio de dia", "Começou a demonstrar ciúmes", "Escondeu a última dose de vitae"];
  return prompts[node.wireType][1];
}
const freeRoles: Record<string, Thread> = {
  Rival: "enemy",
  "Dívida de favor": "boon",
  "Amor perdido": "secret",
  Coterie: "coterie",
};
const crossTypes: Record<string, Thread> = {
  Rivalidade: "enemy",
  Subordinado: "boon",
  "Laço de sangue": "blood",
  "Sabe um segredo": "secret",
  Protegido: "coterie",
};
type Point = { x: number; y: number };
type Spring = Point & { vx: number; vy: number };
const WEB_NODE_STATUSES: { value: WebNode["status"]; label: string }[] = [
  { value: "active", label: "Ativo" },
  { value: "threatened", label: "Ameaçado" },
  { value: "missing", label: "Desaparecido" },
  { value: "dead", label: "Morto" },
  { value: "betrayed", label: "Traído" },
];

interface Props {
  web: BloodWeb;
  change?: (web: BloodWeb) => void;
  name: string;
  clan: string;
  avatar?: string | null;
  initialSelection?: string;
  onChooseBackground?: () => void;
  expandable?: boolean;
  portraits?: Record<string, string>;
  newPillars?: string[];
  playV5Sfx?: PlayV5Sfx;
}
export function BloodWebBoard({ portraits, newPillars, playV5Sfx, web, change, name, clan, avatar, initialSelection = "", onChooseBackground, expandable = false }: Props) {
  const [arrivals, setArrivals] = useState(() => newPillars ?? []);
  const [collapsed, setCollapsed] = useState(!initialSelection);
  const panelId = useId();
  function showNode(id: string) {
    select(id);
    setCollapsed(false);
    if (playV5Sfx && !motionOff()) setArrivals(previous => previous.includes(id) ? previous : [...previous, id]);
  }
  const [legendOpen, setLegendOpen] = useState(false);
  const [expandedModal, setExpandedModal] = useState(false);
  const [active, select] = useState(initialSelection),
    [hover, setHover] = useState(""),
    [pinnedFilter, setFilter] = useState<Thread | null>(null);
  const [previewFilter, preview] = useState<Thread | null>(null);
  const filter = previewFilter ?? pinnedFilter;
  const dossier = useRef<HTMLDivElement>(null);
  useEffect(() => {
    dossier.current?.scrollTo({ top: 0 });
    if (expandable && active) dossier.current?.closest("aside")?.querySelector(".bw-heading")?.scrollIntoView({ block: "nearest" });
  }, [active, expandable]);
  const secretsId = useId();
  const detailsId = useId();
  const [detailsFor, setDetailsFor] = useState("");
  const connectionHeading = useRef<HTMLHeadingElement>(null);
  const connectButton = useRef<HTMLButtonElement>(null);
  const restoreConnectFocus = useRef(false);
  const [suggestionsFor, setSuggestionsFor] = useState("");
  const [newEdge, setNewEdge] = useState("");
  const drawing = web.crossEdges.find(edge => edge.id === newEdge);
  const [link, setLink] = useState(""),
    [relation, setRelation] = useState("Rivalidade"),
    [page, setPage] = useState(() => Math.max(0, Math.floor(web.nodes.findIndex(n => n.id === initialSelection) / 8)));
  const [crossLabel, setCrossLabel] = useState("Rivalidade");
  useLayoutEffect(() => {
    if (link) connectionHeading.current?.focus();
    if (restoreConnectFocus.current) {
      restoreConnectFocus.current = false;
      connectButton.current?.focus();
    }
  }, [link]);
  const [drag, setDrag] = useState<({ id: string } & Point) | null>(null);
  const press = useRef<{
    id: string;
    start: Point;
    origin: Point;
    last: Point;
    moved: boolean;
  } | null>(null);
  const stage = useRef<HTMLDivElement>(null),
    [size, setSize] = useState({ w: 720, h: 430 });
  const springs = useRef(new Map<string, Spring>()),
    frame = useRef(0),
    [, paint] = useState(0);
  useLayoutEffect(() => {
    const element = stage.current!;
    const resize = () => setSize({ w: element.clientWidth, h: element.clientHeight });
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function motionOff() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !!stage.current?.closest('[data-street="off"],[data-fx="off"]');
  }
  useLayoutEffect(() => {
    if (!playV5Sfx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      if (!motionOff()) return;
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      springs.current.clear();
      setArrivals([]);
      setNewEdge("");
    };
    const observer = new MutationObserver(stop);
    for (let el = stage.current?.parentElement; el; el = el.parentElement) {
      observer.observe(el,{attributeFilter:["data-street","data-fx"]});
    }
    reduced.addEventListener("change",stop);
    stop();
    return () => { observer.disconnect(); reduced.removeEventListener("change",stop); };
  },[playV5Sfx]);
  function impulse(id: string, dx: number, dy: number, vy = 0) {
    if (motionOff()) return;
    const pool = springs.current,
      s = pool.get(id) || { x: 0, y: 0, vx: 0, vy: 0 };
    s.x += dx;
    s.y += dy;
    s.vy += vy;
    pool.set(id, s);
    if (frame.current) return;
    function tick() {
      for (const [key, v] of pool) {
        v.vx = (v.vx - v.x * 0.14) * 0.82;
        v.vy = (v.vy - v.y * 0.14) * 0.82;
        v.x += v.vx;
        v.y += v.vy;
        if (Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.vx), Math.abs(v.vy)) < 0.05) pool.delete(key);
      }
      paint((n) => n + 1);
      frame.current = pool.size ? requestAnimationFrame(tick) : 0;
    }
    frame.current = requestAnimationFrame(tick);
  }
  const pageIndex = Math.min(page, Math.max(0, Math.ceil(web.nodes.length / 8) - 1));
  const visible = web.nodes.slice(pageIndex * 8, pageIndex * 8 + 8);
  const node = web.nodes.find((n) => n.id === active),
    focus = hover || active;
  const neighbors = new Set([
    focus,
    ...web.crossEdges
      .filter((e) => e.fromId === focus || e.toId === focus)
      .flatMap((e) => [e.fromId, e.toId]),
  ]);
  const patch = (id: string, fields: Partial<WebNode>) =>
    change?.({
      ...web,
      nodes: web.nodes.map((n) =>
        n.id === id
          ? {
              ...n,
              ...fields,
              isPlaceholderName: !(fields.name ?? n.name).trim(),
            }
          : n,
      ),
    });
  const eligibleTargets = new Set(web.nodes.filter(n => n.id !== node?.id).map(n => n.id));
  for (const edge of web.crossEdges) {
    if (edge.fromId === node?.id) eligibleTargets.delete(edge.toId);
    if (edge.toId === node?.id) eligibleTargets.delete(edge.fromId);
  }

  function pick(id: string) {
    if (link && !eligibleTargets.has(id)) return;
    if (change && link) {
      const edgeId = safeUuid();
      if (!motionOff()) setNewEdge(edgeId);
      change({
        ...web,
        crossEdges: [
          ...web.crossEdges,
          {
            id: edgeId,
            fromId: link,
            toId: id,
            label: crossLabel.trim(),
            wireType: crossTypes[relation],
          },
        ],
      });
    }
    setLink("");
    showNode(id);
    setPage(Math.floor(web.nodes.findIndex((n) => n.id === id) / 8));
  }
  function bounded(x: number, y: number): Point {
    const dx = ((x - 50) * size.w) / 100,
      dy = ((y - 48) * size.h) / 100;
    const radius = Math.min(135, size.w * 0.24, size.h * 0.29),
      distance = Math.hypot(dx, dy);
    if (distance < radius) {
      const angle = distance ? Math.atan2(dy, dx) : 0;
      x = 50 + (100 * radius * Math.cos(angle)) / size.w;
      y = 48 + (100 * radius * Math.sin(angle)) / size.h;
    }
    const inset = Math.max(10, Math.min(24, 7900 / size.w));
    return {
      x: Math.max(inset, Math.min(100 - inset, x)),
      y: Math.max(16, Math.min(84, y)),
    };
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const p = press.current;
    if (!p || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - p.start.x,
      dy = e.clientY - p.start.y;
    if (!p.moved && Math.hypot(dx, dy) <= 5) return;
    p.moved = true;
    impulse(p.id, (p.last.x - e.clientX) * 0.45, (p.last.y - e.clientY) * 0.45);
    p.last = { x: e.clientX, y: e.clientY };
    setDrag({
      id: p.id,
      ...bounded(p.origin.x + (dx * 100) / size.w, p.origin.y + (dy * 100) / size.h),
    });
  }
  const center = { x: size.w * 0.5, y: size.h * 0.48 };
  const pin = (n: WebNode) => {
    const p = drag?.id === n.id ? drag : n;
    return { x: (p.x * size.w) / 100, y: (p.y * size.h) / 100 };
  };
  // Include the pin, the tilted card corners and a little space around each label.
  const cardHalfWidth = Math.min(76, Math.max(50, (size.w / 0.68) * 0.08)) + 8;
  const occupied = visible.map((n) => {
    const { x, y } = pin(n);
    return {
      left: x - cardHalfWidth,
      right: x + cardHalfWidth,
      top: y - 12,
      bottom: y + 64,
    };
  });
  occupied.push({
    left: center.x - 47,
    right: center.x + 47,
    top: center.y - 52,
    bottom: center.y + 47,
  });
  function wire(
    id: string,
    a: Point,
    b: Point,
    type: Thread,
    label: string,
    from: string,
    to: string,
    cross = false,
  ) {
    const spring = springs.current.get(to),
      other = springs.current.get(from);
    const cx = (a.x + b.x) / 2 + (spring?.x || 0) + (other?.x || 0);
    const cy =
      (a.y + b.y) / 2 +
      Math.max(14, 68 - Math.hypot(a.x - b.x, a.y - b.y) * 0.11) * (cross ? 0.75 : 1) +
      (spring?.y || 0) +
      (other?.y || 0);
    const path = "M " + a.x + " " + a.y + " Q " + cx + " " + cy + " " + b.x + " " + b.y;
    const tagWidth = label.length * 5.5 + 10;
    let middle: Point | undefined;
    let anchor: Point | undefined;
    if (label) {
      for (const [dx, dy] of [
        [0, 0],
        [0, -14],
        [0, 14],
        [0, -28],
        [0, 28],
        [-40, 0],
        [40, 0],
        [-70, 0],
        [70, 0],
        [-94, 0],
        [94, 0],
      ]) {
        for (const t of [0.58, 0.48, 0.68, 0.38, 0.78, 0.28, 0.88, 0.18]) {
          const u = 1 - t;
          const x = u * u * a.x + 2 * u * t * cx + t * t * b.x + dx;
          const y = u * u * a.y + 2 * u * t * cy + t * t * b.y + dy;
          const box = {
            left: x - tagWidth / 2 - 2,
            right: x + tagWidth / 2 + 2,
            top: y - 9,
            bottom: y + 9,
          };
          if (box.left < 0 || box.right > size.w || box.top < 0 || box.bottom > size.h) continue;
          if (
            occupied.some(
              (r) => box.left < r.right && box.right > r.left && box.top < r.bottom && box.bottom > r.top,
            )
          )
            continue;
          occupied.push(box);
          middle = { x, y };
          if (dx || dy) anchor = { x: x - dx, y: y - dy };
          break;
        }
        if (middle) break;
      }
    }
    const pillar = !!playV5Sfx && !cross && id.startsWith("source:touchstone:");
    const arriving = !cross && arrivals.includes(id);
    const isNew = arriving || (cross && id === newEdge);
    const lit = !!focus && (focus === to || focus === from);
    return (
      <g
        key={id}
        opacity={(filter && filter !== type) || (focus && !lit) ? (playV5Sfx ? 0.35 : 0.32) : 1}
        data-pillar={pillar || undefined}
        data-picked={playV5Sfx && lit || undefined}
        data-new-thread={isNew || undefined}
        onPointerEnter={() => impulse(to, 0, 0, 2.2)}
      >
        <path d={path} className="bw-shadow" strokeWidth={4} />
        <path
          d={path}
          className="bw-thread-base"
          onAnimationEnd={event=>{
            if (event.animationName==="bw-pluck") setArrivals(old=>old.filter(key=>key!==id));
          }}
          fill="none"
          stroke={threads[type][1]}
          strokeLinecap="round"
          strokeWidth={cross ? 1.6 : 2.5}
          strokeDasharray={type === "enemy" ? "7 4" : type === "secret" ? "1 5" : undefined}
        />
        {isNew && <path d={path} className="bw-thread-draw" pathLength={1} stroke={threads[type][1]}
          onAnimationEnd={() => {
            if (arriving) playV5Sfx?.("thread-pluck");
            else setNewEdge(current => current === id ? "" : current);
          }} />}
        {lit && <path key={expandable && active && (active === to || active === from) ? "selected" : "preview"}
          d={path} className="bw-pulse" />}
        {anchor && middle && (
          <line className="bw-wire-label"
            x1={anchor.x}
            y1={anchor.y}
            x2={middle.x}
            y2={middle.y}
            stroke={threads[type][1]}
            strokeOpacity=".65"
          />
        )}
        {middle && (
          <g className="bw-wire-label" transform={`translate(${middle.x} ${middle.y})`} pointerEvents="none">
            <rect
              x={-tagWidth / 2}
              y={-7}
              width={tagWidth}
              height={14}
              rx={2}
              fill="#0b090d"
              stroke={threads[type][1]}
              strokeOpacity=".55"
            />
            <text y={3} textAnchor="middle">
              {label}
            </text>
          </g>
        )}
      </g>
    );
  }
  const pending = web.nodes.filter((n) => !n.name.trim()).length;
  const roster = (
    <nav className={node && !link ? "bw-list mobile-only" : "bw-list"} aria-label="Lista de vínculos">
      {web.nodes.map((n) => (
        <button key={n.id} type="button" onClick={() => pick(n.id)}
          disabled={!!link && !eligibleTargets.has(n.id)}
          data-target={link && eligibleTargets.has(n.id) ? true : undefined}>
          <i style={{ background: threads[n.wireType][1] }} />
          {n.name || n.wireLabel}
          {link && n.id === link && <small>Origem</small>}
          {link && n.id !== link && !eligibleTargets.has(n.id) && <small>Já ligado</small>}
        </button>
      ))}
    </nav>
  );
  return (
    <section className="bw" data-connecting={!!link || undefined} style={clanStyle(clan)} aria-label="Teia de sangue">
      <header>
        {expandable && <button type="button" aria-expanded={legendOpen} onClick={() => setLegendOpen(!legendOpen)}>
          {pinnedFilter ? threads[pinnedFilter][0] : "Fios"} {legendOpen ? "▴" : "▾"}
        </button>}
        <div className="bw-legend" hidden={expandable && !legendOpen} aria-label="Filtrar fios">
          {types.map((t) => (
            <button
              type="button"
              key={t}
              aria-pressed={pinnedFilter === t}
              onPointerEnter={() => preview(t)}
              onPointerLeave={() => preview(null)}
              onClick={() => {
                setFilter(pinnedFilter === t ? null : t);
                preview(null);
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 22 8">
                <path
                  d="M2 4h18"
                  stroke={threads[t][1]}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={t === "enemy" ? "5 4" : t === "secret" ? "1 5" : undefined}
                />
              </svg>
              {threads[t][0]}
            </button>
          ))}
        </div>
        {(change || expandable) && (
          <div>
            {expandable && (
              <button type="button" onClick={() => setExpandedModal(true)}>
                <Maximize2 /> Ampliar
              </button>
            )}
            {playV5Sfx && change && <button type="button" disabled={!node || !!link || !eligibleTargets.size}
              title={!node ? "Selecione um vínculo na teia" : "Conectar a outro vínculo"}
              onClick={() => { if (node) { setCollapsed(false); setLink(node.id); setHover(""); } }}>
              <Link2/> Criar conexão
            </button>}
            {change && onChooseBackground && <button type="button" className="btn-ghost-glass" onClick={onChooseBackground}><Plus/> Escolher antecedente</button>}
            {change && (
              <>
                <button
                  type="button"
                  disabled={web.nodes.length >= 8}
                  onClick={() => {
                    const n = placeFree(
                      newNode("custom:" + safeUuid(), "Livre", "Rival", "enemy"),
                      web.nodes,
                      web.nodes.length + 1,
                    );
                    change({ ...web, nodes: [...web.nodes, n] });
                    showNode(n.id);
                    setLink("");
                  }}
                >
                  <Plus /> {playV5Sfx ? "Novo vínculo" : "Vínculo livre"} {web.nodes.length >= 8 && <span className="bw-capacity">8/8</span>}
                </button>
                <button
                  type="button"
                  title="Reorganizar teia" aria-label="Reorganizar teia"
                  onClick={() =>
                    change({
                      ...web,
                      nodes: web.nodes.map((n, i) => ({
                        ...n,
                        ...radial(i % 8, Math.min(8, web.nodes.length - 8 * Math.floor(i / 8))),
                      })),
                    })
                  }
                >
                  <RotateCcw /> {!expandable && "Reorganizar teia"}
                </button>
              </>
            )}
          </div>
        )}
      </header>
      <div className="bw-layout">
        <div className="bw-map" ref={stage}
          style={playV5Sfx ? { "--halo": Math.min(48, 12 + 4 * (web.nodes.length + web.crossEdges.length)) + "%" } as CSSProperties : undefined}>
          {["ELÍSIO · CENTRO", "DISTRITO FINANCEIRO", "SUBSOLO & TÚNEIS", "ZONA PORTUÁRIA"].map((d, i) => (
            <small className={"bw-district d" + i} key={d}>
              {d}
            </small>
          ))}
          <svg className="bw-wires" aria-hidden="true">
            {visible.map((n) => wire(n.id, center, pin(n), n.wireType, n.wireLabel, "", n.id))}
            {web.crossEdges.map((e) => {
              const a = visible.find((n) => n.id === e.fromId),
                b = visible.find((n) => n.id === e.toId);
              return a && b && wire(e.id, pin(a), pin(b), e.wireType, e.label, a.id, b.id, true);
            })}
          </svg>
          <div
            className="bw-center"
            role="img"
            aria-label={[name || "Sem nome", clan].filter(Boolean).join(" · ")}
          >
            {avatar ? <img alt="" src={avatar} /> : <ClanSigil name={clan} />}
            <strong>{name || "Sem nome"}</strong>
            <small>{clan}</small>
          </div>
          {visible.map((n) => {
            const p = pin(n);
            return (
              <button
                key={n.id}
                type="button"
                className="bw-card"
                data-arriving={arrivals.includes(n.id) || undefined}
                onAnimationStart={event=>{if(event.animationName==="bw-drop") playV5Sfx?.("pin-drop")}}
                data-link-end={drawing?.fromId === n.id || drawing?.toId === n.id || undefined}
                data-kind={n.kind}
                data-status={n.status}
                data-placeholder={!n.name.trim()}
                data-target={link && eligibleTargets.has(n.id) ? true : undefined}
                data-origin={link === n.id || undefined}
                data-dim={link
                  ? link !== n.id && !eligibleTargets.has(n.id)
                  : !!((focus && !neighbors.has(n.id)) || (filter && filter !== n.wireType))}
                disabled={!!link && !eligibleTargets.has(n.id)}
                aria-pressed={active === n.id}
                aria-label={n.name || n.wireLabel}
                style={
                  {
                    left: p.x,
                    top: p.y,
                    "--pin": playV5Sfx && n.sourceKey.startsWith("source:touchstone:") ? "var(--v5-red)" : threads[n.wireType][1],
                    "--tilt": (n.tilt ?? 0) + "deg",
                  } as CSSProperties
                }
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover("")}
                onPointerEnter={() => {
                  setHover(n.id);
                  impulse(n.id, 0, 0, 2.2);
                }}
                onPointerLeave={() => setHover("")}
                onPointerDown={(e) => {
                  if (
                    !change ||
                    link ||
                    e.button !== 0 ||
                    (stage.current?.parentElement?.clientWidth ?? 0) <= 670 ||
                    window.matchMedia("(max-width:767px)").matches
                  )
                    return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  press.current = {
                    id: n.id,
                    start: { x: e.clientX, y: e.clientY },
                    last: { x: e.clientX, y: e.clientY },
                    origin: n,
                    moved: false,
                  };
                }}
                onPointerMove={move}
                onPointerCancel={() => {
                  press.current = null;
                  setDrag(null);
                }}
                onPointerUp={(e) => {
                  const p = press.current;
                  if (p?.moved) {
                    const pos = bounded(
                      p.origin.x + ((e.clientX - p.start.x) * 100) / size.w,
                      p.origin.y + ((e.clientY - p.start.y) * 100) / size.h,
                    );
                    patch(n.id, pos);
                    impulse(n.id, 0, 0, 4.5);
                  }
                  setDrag(null);
                }}
                onClick={(e) => {
                  if (e.detail === 0 || !press.current?.moved) pick(n.id);
                  press.current = null;
                }}
                onKeyDown={(e) => {
                  const delta: Record<string, Point> = {
                    ArrowLeft: { x: -2, y: 0 },
                    ArrowRight: { x: 2, y: 0 },
                    ArrowUp: { x: 0, y: -2 },
                    ArrowDown: { x: 0, y: 2 },
                  };
                  if (change && !link && delta[e.key]) {
                    e.preventDefault();
                    patch(n.id, bounded(n.x + delta[e.key].x, n.y + delta[e.key].y));
                  }
                }}
              >
                <i />
                {expandable && <span className="nv-pin" aria-hidden="true">
                  {portraits?.[n.id] ? <img src={portraits[n.id]} alt=""/> : n.name.trim().slice(0, 1).toUpperCase() || "?"}
                </span>}
                {portraits?.[n.id] && <img className="bw-print" src={portraits[n.id]} alt="" draggable={false}/>}
                <small>
                  {n.originLabel} · {{ kindred: "Membro", mortal: "Mortal", threat: "Ameaça" }[n.kind]}
                </small>
                <strong>{n.name || (expandable && n.wireLabel) || "Nomear vínculo"}</strong>
                <span>{n.wireLabel}</span>
              </button>
            );
          })}
        </div>
        {(playV5Sfx || (expandable && node)) && <button type="button" className="bw-fold" aria-controls={panelId}
          aria-expanded={!collapsed} onClick={() => setCollapsed(value => !value)}>
          {node ? node.name || "Editar vínculo" : "Vínculos da noite"} {collapsed ? "▸" : "▾"}
        </button>}
        <aside id={panelId} hidden={expandable && !!node && collapsed} data-folded={playV5Sfx && collapsed || undefined} className={node ? "is-editing" : undefined}>
          {web.nodes.length > 8 && (
            <div className="bw-choices">
              {Array.from({ length: Math.ceil(web.nodes.length / 8) }, (_, i) => (
                <button type="button" key={i} aria-pressed={pageIndex === i} onClick={() => setPage(i)}>
                  Mapa {i + 1}
                </button>
              ))}
            </div>
          )}
          {node ? (
            <>
              <div className="bw-heading">
                <h3>Mini-dossiê</h3>
                <small>{node.originLabel}</small>
                <button
                  type="button"
                  aria-label="Fechar dossiê"
                  onClick={() => {
                    select("");
                    setLink("");
                  }}
                >
                  <X />
                </button>
              </div>
              <div className="bw-dossier-body" ref={dossier}>
                {link && (
                  <section className="bw-connection">
                    <div className="bw-connection-heading">
                      <h4 ref={connectionHeading} tabIndex={-1}>Criar ligação</h4>
                      <button type="button" onClick={() => {
                        restoreConnectFocus.current = true;
                        setLink("");
                      }}>Cancelar ligação</button>
                    </div>
                    <p>Escolha a relação e um vínculo destacado no mapa ou na lista.</p>
                    <div className="bw-choices">
                      {Object.keys(crossTypes).map((r) => (
                        <button
                          type="button"
                          key={r}
                          aria-pressed={relation === r}
                          onClick={() => {
                            setRelation(r);
                            setCrossLabel(r);
                          }}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                    <label>
                      Etiqueta da ligação
                      <input
                        maxLength={24}
                        value={crossLabel}
                        onChange={(e) => setCrossLabel(e.target.value)}
                      />
                    </label>
                  </section>
                )}
                {!link && node.note && <p>{node.note}</p>}
                <fieldset hidden={!!link} disabled={!change}>
                  <legend className="sr-only">Editar vínculo</legend>
                  <div className="bw-name-row">
                    <label>
                      Nome do vínculo
                      <input
                        maxLength={120}
                        value={node.name}
                        onChange={(e) => patch(node.id, { name: e.target.value })}
                      />
                    </label>
                    {change && (
                      <button
                        type="button"
                        onClick={() => {
                          const options = prompts[node.wireType][0].filter((n) => n !== node.name);
                          patch(node.id, {
                            name: options[Math.floor(Math.random() * options.length)],
                          });
                        }}
                      >
                        <Sparkles /> Sugerir
                      </button>
                    )}
                  </div>
                  {change && <button className="bw-details-toggle btn-ghost-glass" type="button"
                    aria-expanded={detailsFor === node.id} aria-controls={detailsId}
                    onClick={() => setDetailsFor(detailsFor === node.id ? "" : node.id)}>
                    Detalhes do fio <small>{threads[node.wireType][0]}{node.secret.trim() && " · Com segredo"}</small>
                  </button>}
                  <div className="bw-details" id={detailsId} data-expanded={!change || detailsFor === node.id}>
                    {change && node.sourceKey.startsWith("custom:") && (
                      <div className="bw-choices">
                        {Object.entries(freeRoles).map(([role, type]) => (
                          <button
                            key={role}
                            type="button"
                            aria-pressed={node.wireLabel === role}
                            onClick={() =>
                              patch(node.id, {
                                wireLabel: role,
                                wireType: type,
                                kind: type === "boon" ? "kindred" : type === "enemy" ? "threat" : "mortal",
                              })
                            }
                          >
                            {role}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="bw-choices">
                      {types.map((t) => (
                        <button
                          type="button"
                          aria-pressed={node.wireType === t}
                          key={t}
                          onClick={() => patch(node.id, { wireType: t })}
                        >
                          <i style={{ background: threads[t][1] }} />
                          {threads[t][0]}
                        </button>
                      ))}
                    </div>
                    <div className="bw-choices" role="group" aria-label="Estado do vínculo">
                      {WEB_NODE_STATUSES.map((st) => (
                        <button
                          key={st.value}
                          type="button"
                          aria-pressed={node.status === st.value}
                          onClick={() => patch(node.id, { status: st.value })}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                    <label>
                      Etiqueta no fio
                      <input
                        maxLength={24}
                        value={node.wireLabel}
                        onChange={(e) => patch(node.id, { wireLabel: e.target.value })}
                      />
                    </label>
                    <label>
                      Segredo ou gancho
                      <textarea
                        maxLength={1200}
                        value={node.secret}
                        onChange={(e) => patch(node.id, { secret: e.target.value })}
                      />
                    </label>
                    {change && (
                      <>
                        <button className="bw-suggestion-toggle btn-ghost-glass" type="button"
                          aria-expanded={suggestionsFor === node.id} aria-controls={secretsId}
                          onClick={() => setSuggestionsFor(suggestionsFor === node.id ? "" : node.id)}>
                          Sugestões de segredo
                        </button>
                        <div className="bw-prompts" id={secretsId} hidden={suggestionsFor !== node.id}>
                          {secretPrompts(node).map(prompt => (
                            <button key={prompt} type="button" onClick={() => patch(node.id, { secret: prompt })}>
                              {prompt}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </fieldset>
                {!link && web.crossEdges
                  .filter((e) => e.fromId === node.id || e.toId === node.id)
                  .map((e) => {
                    const other = web.nodes.find((n) => n.id === (e.fromId === node.id ? e.toId : e.fromId));
                    return (
                      <p key={e.id}>
                        {e.label} · {other?.name || other?.wireLabel}{" "}
                        {change && (
                          <button
                            type="button"
                            aria-label="Desfazer ligação"
                            onClick={() =>
                              change({
                                ...web,
                                crossEdges: web.crossEdges.filter((edge) => edge.id !== e.id),
                              })
                            }
                          >
                            <X />
                          </button>
                        )}
                      </p>
                    );
                  })}
                {roster}
              </div>
              {change && !link && (
                <div className="bw-dossier-actions">
                  <button
                    type="button"
                    ref={connectButton}
                    disabled={eligibleTargets.size === 0}
                    onClick={() => {
                      setLink(node.id);
                      setHover("");
                    }}
                  >
                    <Link2 /> Conectar a outro vínculo
                  </button>
                  {node.sourceKey.startsWith("custom:") && (
                    <button
                      type="button"
                      onClick={() => {
                        change({
                          nodes: web.nodes.filter((n) => n.id !== node.id),
                          crossEdges: web.crossEdges.filter(
                            (e) => e.fromId !== node.id && e.toId !== node.id,
                          ),
                        });
                        select("");
                        setLink("");
                      }}
                    >
                      Remover vínculo
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <h3>Vínculos da noite</h3>
              <p>
                {pending
                  ? pending + " sem nome · podem ser definidos em jogo."
                  : "Todos os vínculos estão nomeados."}
              </p>
              {roster}
            </>
          )}
        </aside>
      </div>
      {expandable && (
        <Modal
          open={expandedModal}
          onClose={() => setExpandedModal(false)}
          title="Teia de Sangue — Visão Expandida"
          subtitle={name || "Personagem"}
          maxWidthClass="max-w-6xl"
        >
          <BloodWebBoard
            web={web}
            change={change}
            name={name}
            clan={clan}
            avatar={avatar}
            portraits={portraits}
            initialSelection={active}
            onChooseBackground={onChooseBackground}
          />
        </Modal>
      )}
    </section>
  );
}
