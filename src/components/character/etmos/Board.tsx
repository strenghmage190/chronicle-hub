"use client";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Minus, Plus, Feather, SprayCan } from "lucide-react";

import { boardLayout, keys, titles, type Block } from "./sections";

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
  const [current, select] = useState<Block>("speaker");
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
  return { layout, current, select, update, controls };
}

export function Board({
  view,
  blocks,
}: {
  view: ReturnType<typeof useBoard>;
  blocks: Record<Block, ReactNode>;
}) {
  const {
    layout: { order, folded, tabs },
    current,
    select,
    update,
  } = view;
  const grid = useRef<HTMLDivElement>(null);
  // One stable React tree keeps the workshop draft intact across column and tab changes.
  useEffect(() => {
    if (!grid.current || tabs) return;
    const container = grid.current;
    const observer = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        if (target === container) {
          container.dataset.wide = String(container.clientWidth >= 1070);
          continue;
        }
        const block = target.parentElement;
        if (block)
          block.style.setProperty("--ez-rows", String(Math.ceil(target.getBoundingClientRect().height + 18)));
      }
    });
    observer.observe(container);
    container.querySelectorAll(".ez-panel").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [tabs]);
  function move(index: number, delta: number) {
    const next = [...order];
    const other = index + delta;
    [next[index], next[other]] = [next[other], next[index]];
    update({ order: next });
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
      <div ref={grid} className="ez-grid" data-default={order.join() === keys.join()} data-tabs={tabs}>
        {order.map((k, i) => {
          const closed = !tabs && folded.includes(k);
          return (
            <section key={k} data-block={k} hidden={tabs && current !== k} aria-label={titles[k]}>
              <div className="ez-panel">
                <header>
                  <h2>{titles[k]}</h2>
                  {!tabs && (
                    <div className="no-print">
                      <button
                        aria-label={"Mover " + titles[k] + " antes"}
                        disabled={!i}
                        onClick={() => move(i, -1)}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button
                        aria-label={"Mover " + titles[k] + " depois"}
                        disabled={i === order.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        <ArrowDown size={16} />
                      </button>
                      <button
                        aria-label={(closed ? "Expandir " : "Recolher ") + titles[k]}
                        aria-expanded={!closed}
                        onClick={() =>
                          update({ folded: closed ? folded.filter((b) => b !== k) : [...folded, k] })
                        }
                      >
                        {closed ? <Plus size={18} /> : <Minus size={18} />}
                      </button>
                    </div>
                  )}
                </header>
                <div className="ez-content" hidden={closed}>
                  {blocks[k]}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
