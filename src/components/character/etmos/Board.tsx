"use client";
import { useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Minus,
  Plus,
  Feather,
  SprayCan,
  UserRound,
  BookOpen,
  Dices,
  Backpack,
  Ellipsis,
} from "lucide-react";

import { EtmosModal } from "./EtmosModal";
import { boardLayout, muralPanels, panelOrder, mobilePages, titles, type Block } from "./sections";

type Layout = ReturnType<typeof boardLayout>;
function readLayout(key: string): Layout {
  try {
    return boardLayout(JSON.parse(localStorage.getItem(key) || "null"));
  } catch {
    return boardLayout(null);
  }
}
export function useBoard(key: string) {
  const [layout, set] = useState(() => readLayout(key));
  const [current, setCurrent] = useState<Block>("speaker");
  const [active, setActive] = useState<Partial<Record<Block, Block>>>({});
  function select(page: Block) {
    const panel = muralPanels.find((p) => p.pages.includes(page));
    if (panel) setActive((prev) => ({ ...prev, [panel.id]: page }));
    setCurrent(page);
  }
  function update(patch: Partial<Layout>) {
    const next = { ...layout, ...patch };
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* disponível nesta sessão */
    }
  }
  const controls = (
    <div className="ez-switch" role="group" aria-label="Visualização da ficha">
      <button aria-pressed={!layout.tabs} onClick={() => update({ tabs: false })}>
        Mural
      </button>
      <button aria-pressed={layout.tabs} onClick={() => update({ tabs: true })}>
        Abas
      </button>
      <button aria-pressed={!layout.light} onClick={() => update({ light: !layout.light })}>
        {layout.light ? <Feather size={16} /> : <SprayCan size={16} />}{" "}
        {layout.light ? "Mesa Leve" : "Muro Vivo"}
      </button>
    </div>
  );
  return { layout, current, active, select, update, controls };
}

export function Board({
  view,
  blocks,
  plates,
}: {
  view: ReturnType<typeof useBoard>;
  plates: ReactNode;
  blocks: Record<Block, ReactNode>;
}) {
  const {
    layout: { order, folded, tabs },
    current,
    select,
    update,
  } = view;
  const panels = panelOrder(order);
  const grid = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  function jump(k: Block) {
    setMore(false);
    select(k);
    if (grid.current && grid.current.getBoundingClientRect().top < 0)
      grid.current.scrollIntoView({ block: "start", behavior: "instant" });
  }
  const icons = [UserRound, BookOpen, Dices, Backpack];
  function move(index: number, delta: number) {
    const next = [...panels];
    const other = index + delta;
    [next[index], next[other]] = [next[other], next[index]];
    update({ order: next.flatMap((panel) => panel.pages) });
  }
  return (
    <>
      {tabs && (
        <nav className="ez-tabs no-print" aria-label="Blocos da ficha">
          {order.map((k) => (
            <button key={k} aria-current={current === k ? "page" : undefined} onClick={() => select(k)}>
              {titles[k]}
            </button>
          ))}
        </nav>
      )}
      <div ref={grid} className="ez-grid" data-tabs={tabs}>
        {panels.map(({ id, label, pages }, i) => {
          const page = view.active[id] ?? id;
          const closed = !tabs && folded.includes(id);
          const title = tabs ? titles[page] : label;
          return (
            <section
              key={id}
              data-mobile={pages.includes(current)}
              data-panel={id}
              data-block={page}
              hidden={tabs && !pages.includes(current)}
              aria-label={title}
            >
              <div className="ez-panel">
                <header>
                  <h2>{title}</h2>
                  {!tabs && (
                    <div className="no-print">
                      <button
                        aria-label={"Mover " + title + " antes"}
                        disabled={!i}
                        onClick={() => move(i, -1)}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button
                        aria-label={"Mover " + title + " depois"}
                        disabled={i === panels.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        <ArrowDown size={16} />
                      </button>
                      <button
                        aria-label={(closed ? "Expandir " : "Recolher ") + title}
                        aria-expanded={!closed}
                        onClick={() =>
                          update({ folded: closed ? folded.filter((b) => b !== id) : [...folded, id] })
                        }
                      >
                        {closed ? <Plus size={18} /> : <Minus size={18} />}
                      </button>
                    </div>
                  )}
                </header>
                <div className="ez-content" data-folded={closed}>
                  {id === "attributes" && plates}
                  <nav className="ez-local-tabs no-print" aria-label={label}>
                    {pages.map((k) => (
                      <button
                        type="button"
                        key={k}
                        aria-current={page === k ? "page" : undefined}
                        onClick={() => select(k)}
                      >
                        {titles[k]}
                      </button>
                    ))}
                  </nav>
                  {pages.map((k) => (
                    <div key={k} hidden={page !== k} data-page={k}>
                      <h3 className="hidden print:block">{titles[k]}</h3>
                      {blocks[k]}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <nav className="ez-dock no-print" aria-label="Atalhos da ficha">
        {mobilePages.map((k, i) => {
          const Icon = icons[i];
          return (
            <button
              type="button"
              key={k}
              aria-current={current === k ? "page" : undefined}
              onClick={() => jump(k)}
            >
              <Icon size={19} />
              {titles[k]}
            </button>
          );
        })}
        <button
          type="button"
          aria-current={mobilePages.some((k) => k === current) ? undefined : "page"}
          aria-haspopup="dialog"
          onClick={() => setMore(true)}
        >
          <Ellipsis size={19} />
          Mais
        </button>
      </nav>
      <EtmosModal open={more} title="Mais seções" size="sm" onClose={() => setMore(false)}>
        <div className="et-studio">
          {order
            .filter((k) => !mobilePages.some((item) => item === k))
            .map((k) => (
              <button key={k} type="button" aria-pressed={current === k} onClick={() => jump(k)}>
                {titles[k]}
              </button>
            ))}
        </div>
      </EtmosModal>
    </>
  );
}
