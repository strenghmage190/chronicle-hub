"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChapterMark } from "./NightMarks";
import { useSheetTab } from "../character/shared/SheetTabs";

export type NightColumn = {
  mark: "mask" | "blood" | "quill";
  title: string;
  fixed?: ReactNode;
  pages: [string, ReactNode][];
};

function Column({ title, mark, fixed, pages, current }: NightColumn & { current: boolean }) {
  const labels = pages.map(([label]) => label);
  const [active, select] = useSheetTab(title, labels[0], labels);
  // Keep local drafts and scroll positions, but defer unopened panels.
  const [visited, setVisited] = useState(() => new Set([active]));
  return (
    <article className="nv-column nb-body" data-current={current}>
      <h2><ChapterMark name={mark} />{title}</h2>
      {fixed && <div className="nv-fixed chronicle-scroll">{fixed}</div>}
      <nav aria-label={title} className="nv-index">
        {labels.map((label) => (
          <button type="button" key={label} aria-pressed={label === active}
            onClick={() => {
              setVisited((previous) => new Set(previous).add(label));
              select(label);
            }}>
            {label}
          </button>
        ))}
        <i aria-hidden style={{ transform: "translateX(" + labels.indexOf(active) * 100 + "%)" }} />
      </nav>
      {pages.map(([label, content]) => visited.has(label) && (
        <div className="nv-page chronicle-scroll" key={label} hidden={label !== active}>
          {content}
        </div>
      ))}
    </article>
  );
}

export function NightColumns({ columns, editing }: { columns: NightColumn[]; editing: boolean }) {
  const [current, switchColumn] = useState(0);
  useEffect(() => {
    if (editing) switchColumn(0);
  }, [editing]);
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const board = grid.current!.parentElement!;
    const fit = () => {
      board.style.setProperty("--nv-top", Math.max(0, board.getBoundingClientRect().top) + "px");
    };
    fit();
    window.addEventListener("resize", fit);
    const observer = new ResizeObserver(fit);
    const main = board.closest("main");
    observer.observe(board.parentElement!);
    if (main) observer.observe(main);
    return () => {
      window.removeEventListener("resize", fit);
      observer.disconnect();
      board.style.removeProperty("--nv-top");
    };
  }, []);
  return <div ref={grid} className="nv-grid">
    <nav className="nv-chapters" aria-label="Seções da ficha">
      {columns.map(({ title }, index) => (
        <button type="button" key={title} aria-pressed={current === index}
          onClick={() => switchColumn(index)}>
          {["Vampiro", "Sangue", "Habilidades"][index]}
        </button>
      ))}
    </nav>
    {columns.map((column, index) => <Column key={column.title} current={current === index} {...column} />)}
  </div>;
}
