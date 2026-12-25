import { useSheetTab } from "./shared/SheetTabs";
import { useState, useRef, useEffect, useLayoutEffect, type ReactNode } from "react";
import { ArrowUp, ArrowDown, Minus, Plus, GripVertical } from "lucide-react";
import "./assim-board.css";
import { Mycelium } from "./AssimFieldTheme";
import { FieldDialog } from "./AssimFieldDialog";

const panels = {
  identity: ["Prontuário", "Identidade", "34"],
  balance: ["Cabo de guerra", "Cabo", "33"],
  health: ["Escada de saúde", "Saúde", "37"],
  skills: ["Montar teste", "Aptidões", "04"],
  archive: ["Arquivo biológico", "Mutações", "26"],
  pack: ["Mochila e diário", "Mochila", "01"],
};
type Panel = keyof typeof panels;
const order = Object.keys(panels) as Panel[];
type View = {
  order: Panel[];
  folded: Panel[];
  tabs: boolean;
  effects: boolean;
};
function restore(key: string): View {
  const fallback = {
    order,
    folded: [],
    tabs: typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches,
    effects: true,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!Array.isArray(saved?.order)) return fallback;
    return {
      order: Array.from(new Set<Panel>([...saved.order, ...order])).filter((k) => order.includes(k)),
      folded: order.filter((k) => saved.folded?.includes(k)),
      tabs: saved.tabs === true,
      effects: saved.effects !== false,
    };
  } catch {
    return fallback;
  }
}
export function useFieldBoard(key: string) {
  const [layout, setLayout] = useState(() => restore(key));
  const [active, setActive] = useSheetTab<Panel>("painel-campo", "identity", order);
  const grid = useRef<HTMLDivElement>(null);
  function update(patch: Partial<View>) {
    const next = { ...layout, ...patch };
    setLayout(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* navegador sem persistência */
    }
  }
  function focus(panel: Panel) {
    setActive(panel);
    if (layout.folded.includes(panel)) update({ folded: layout.folded.filter((k) => k !== panel) });
    const smooth = layout.effects && !document.documentElement.hasAttribute("data-assim-keyboard")
      && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      grid.current
        ?.querySelector<HTMLElement>('[data-panel="' + panel + '"]')
        ?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "instant" }),
    );
  }
  const positions = useRef(new Map<Element, DOMRect>());
  useLayoutEffect(() => {
    const before = positions.current;
    const moved = Array.from(before, ([node, rect]) => {
      const now = node.getBoundingClientRect();
      return { node, x: rect.left - now.left, y: rect.top - now.top };
    });
    before.clear();
    for (const { node, x, y } of moved) {
      if (x || y) node.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: "none" }],
        { duration: 250, easing: "cubic-bezier(.23,1,.32,1)" });
    }
  }, [layout.order]);

  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= order.length || from === to) return;
    if (layout.effects && !layout.tabs && !document.documentElement.hasAttribute("data-assim-keyboard")
      && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const panel of grid.current?.children ?? []) positions.current.set(panel, panel.getBoundingClientRect());
    }
    const next = layout.order.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    update({ order: next });
  }
  const settings = useRef<HTMLDialogElement>(null);
  return { layout, update, active, focus, grid, move, settings };
}

export function FieldBoard({
  view,
  blocks,
  pocket,
}: {
  view: ReturnType<typeof useFieldBoard>;
  blocks: Record<Panel, ReactNode>;
  pocket: boolean;
}) {
  const { grid, layout, active, focus, update, move, settings } = view;
  const drag = useRef<Panel | null>(null);
  const [over, setOver] = useState<Panel | null>(null);
  const marker = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const line = marker.current;
    const tab = line?.parentElement?.querySelector<HTMLElement>('button[aria-pressed="true"]');
    if (!line || !tab) return;
    const align = () => {
      line.style.transform = `translate(${tab.offsetLeft + 6}px,${tab.offsetTop + tab.offsetHeight - 3}px) scaleX(${tab.offsetWidth - 12})`;
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [active, layout.tabs, layout.order]);
  useEffect(() => {
    if (!grid.current || layout.tabs) return;
    const observer = new ResizeObserver((entries) => {
      for (const { target } of entries)
        target.parentElement?.style.setProperty(
          "--field-height",
          String(Math.ceil(target.getBoundingClientRect().height) + 15),
        );
    });
    grid.current.querySelectorAll(".af-panel").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [layout.tabs, grid]);
  return (
    <div className={pocket ? "af-board hidden lg:block" : "af-board"} data-tabs={layout.tabs}>
      <FieldDialog title="Exibição da ficha" section="Preferências" ref={settings}>
        <div className="af-view-options">
          <div className="af-modes" role="group" aria-label="Modo de exibição">
            <button aria-pressed={!layout.tabs} onClick={() => update({ tabs: false })}>Mural</button>
            <button aria-pressed={layout.tabs} onClick={() => update({ tabs: true })}>Abas</button>
          </div>
          <label>
            <input type="checkbox" checked={layout.effects} onChange={e => update({ effects: e.target.checked })} />
            Esporos e animações
          </label>
          <h4>{layout.tabs ? "Ordem das abas" : "Ordem dos painéis"}</h4>
          <ol>
            {layout.order.map((id, index) => (
              <li key={id}>
                <span>{panels[id][0]}</span>
                <button aria-label={"Subir " + panels[id][0]} disabled={!index} onClick={() => move(index, index - 1)}>
                  <ArrowUp size={16} />
                </button>
                <button aria-label={"Descer " + panels[id][0]} disabled={index === order.length - 1}
                  onClick={() => move(index, index + 1)}>
                  <ArrowDown size={16} />
                </button>
              </li>
            ))}
          </ol>
          <div className="af-decision">
            <button
              type="button"
              className="btn-ghost-glass"
              disabled={layout.order.join() === order.join() && !layout.folded.length}
              onClick={() => update({ order, folded: [] })}
            >
              Restaurar painéis
            </button>
            <button type="button" className="af-primary" onClick={() => settings.current?.close()}>Concluir</button>
          </div>
        </div>
      </FieldDialog>
      {layout.tabs && (
        <nav className="af-nav no-print" aria-label="Navegar na ficha">
          {layout.order.map((k) => (
            <button key={k} aria-pressed={active === k} onClick={() => focus(k)}>
              {panels[k][1]}
            </button>
          ))}
          <span ref={marker} className="af-tab-marker" aria-hidden />
        </nav>
      )}
      <div className="af-grid" data-default={layout.order.join() === order.join()} ref={grid}>
        {layout.order.map((key, i) => {
          const [title, , art] = panels[key],
            folded = !layout.tabs && layout.folded.includes(key);
          return (
            <article
              key={key}
              data-panel={key}
              data-over={over === key || undefined}
              onDragLeave={e => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
              }}
              data-current={layout.tabs && active === key}
              data-inactive={layout.tabs && active !== key}
              onDragOver={(e) => {
                if (!drag.current) return;
                e.preventDefault();
                setOver(drag.current !== key ? key : null);
              }}
              onDrop={(e) => {
                if (drag.current) {
                  e.preventDefault();
                  setOver(null);
                  move(layout.order.indexOf(drag.current), i);
                  drag.current = null;
                }
              }}
            >
              <div className="af-panel">
                <div
                  className="af-cover"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg,#0b1511d9,#10241d40 65%,#07131154),url(/images/assimilacao/artes/arte-" +
                      art +
                      ".webp)",
                  }}
                >
                  {!layout.tabs && (
                    <span
                      title="Arrastar para reordenar"
                      draggable
                      className="af-grip no-print"
                      onDragStart={(e) => {
                        drag.current = key;
                        e.dataTransfer.setData("text/plain", title);
                      }}
                      onDragEnd={() => { drag.current = null; setOver(null); }}
                    >
                      <GripVertical size={17} />
                    </span>
                  )}
                  <Mycelium />
                  <h2>{title}</h2>
                  {!layout.tabs && (
                    <div className="no-print">
                      <button
                        aria-label={(folded ? "Abrir " : "Recolher ") + title}
                        aria-expanded={!folded}
                        onClick={() =>
                          update({
                            folded: folded ? layout.folded.filter((x) => x !== key) : [...layout.folded, key],
                          })
                        }
                      >
                        {folded ? <Plus size={17} /> : <Minus size={17} />}
                      </button>
                    </div>
                  )}
                </div>
                <div className="af-content" data-inactive={folded}>
                  {blocks[key]}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
