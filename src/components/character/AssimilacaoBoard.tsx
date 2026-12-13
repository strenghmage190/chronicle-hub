import { useState, useRef, useEffect, type ReactNode } from "react";
import { ArrowUp, ArrowDown, Minus, Plus, GripVertical } from "lucide-react";
import "./assim-board.css";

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
  const [active, setActive] = useState<Panel>("identity");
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
    requestAnimationFrame(() =>
      grid.current
        ?.querySelector<HTMLElement>('[data-panel="' + panel + '"]')
        ?.scrollIntoView({ block: "start", behavior: layout.effects && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" }),
    );
  }
  return { layout, update, active, focus, grid };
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
  const { grid, layout, active, focus, update } = view;
  const drag = useRef<Panel | null>(null);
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
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= order.length || from === to) return;
    const next = layout.order.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    update({ order: next });
  }
  return (
    <div className={pocket ? "af-board hidden lg:block" : "af-board"} data-tabs={layout.tabs}>
      <nav className="af-nav no-print" aria-label="Navegar na ficha">
        <div className="af-modes">
          {["Mural", "Abas"].map((title, i) => (
            <button key={title} aria-pressed={layout.tabs === Boolean(i)} onClick={() => update({ tabs: !!i })}>
              {title}
            </button>
          ))}
        </div>
        {layout.order.map((k) => (
            <button key={k} aria-pressed={active === k} onClick={() => focus(k)}>
              {panels[k][1]}
            </button>
          ))}
      </nav>
      <div className="af-grid" data-default={layout.order.join() === order.join()} ref={grid}>
        {layout.order.map((key, i) => {
          const [title, , art] = panels[key],
            folded = !layout.tabs && layout.folded.includes(key);
          return (
            <article
              key={key}
              data-panel={key}
              data-current={active === key}
              data-inactive={layout.tabs && active !== key}
              onDragOver={(e) => {
                if (drag.current) e.preventDefault();
              }}
              onDrop={(e) => {
                if (drag.current) {
                  e.preventDefault();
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
                      draggable
                      className="af-grip no-print"
                      title="Arrastar bloco"
                      onDragStart={(e) => {
                        drag.current = key;
                        e.dataTransfer.setData("text/plain", title);
                      }}
                      onDragEnd={() => (drag.current = null)}
                    >
                      <GripVertical size={17} />
                    </span>
                  )}
                  <h2>{title}</h2>
                  {!layout.tabs && (
                    <div className="no-print">
                      <button aria-label={"Subir " + title} disabled={!i} onClick={() => move(i, i - 1)}>
                        <ArrowUp size={16} />
                      </button>
                      <button
                        aria-label={"Descer " + title}
                        disabled={i === order.length - 1}
                        onClick={() => move(i, i + 1)}
                      >
                        <ArrowDown size={16} />
                      </button>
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
