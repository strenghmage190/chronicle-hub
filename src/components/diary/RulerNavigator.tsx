import { useEffect, useState, type RefObject } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dateFromDay, formatWorldDate, getAbsoluteDay } from "@/lib/diary/worldCalendar";
import { timeWindow, type TimeScale } from "@/lib/diary/narrative";
import type { WorldCalendarConfig } from "@/lib/v5/types";

export function RulerNavigator({
  scale,
  change,
  calendar,
  center,
  move,
}: {
  scale: "auto" | TimeScale;
  change: (s: "auto" | TimeScale) => void;
  calendar: WorldCalendarConfig;
  center: number;
  move: (day: number) => void;
}) {
  const range = scale === "auto" ? null : timeWindow(calendar, center, scale);
  function step(day: number) {
    const date = dateFromDay(calendar, day);
    if (scale === "century") date.year += 50;
    move(getAbsoluteDay(calendar, { ...date, year: Math.min(100000, date.year) }));
  }
  return (
    <>
      <select
        aria-label="Intervalo da régua"
        className="input-dark min-h-11 text-xs"
        value={scale}
        onChange={(e) => change(e.target.value as typeof scale)}
      >
        <option value="auto">Automático</option>
        <option value="century">Século</option>
        <option value="year">Ano</option>
        <option value="month">Mês</option>
        <option value="day">Horas</option>
      </select>
      {range && (
        <div className="chrono-range">
          <button
            type="button"
            aria-label="Intervalo anterior"
            onClick={() => step(range.minIndex - (scale === "century" ? range.span : 1))}
          >
            <ChevronLeft size={16} />
          </button>
          <span>{formatWorldDate(calendar, dateFromDay(calendar, range.minIndex))}</span>
          <button type="button" aria-label="Próximo intervalo" onClick={() => step(range.maxIndex)}>
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}

export function MiniMap({
  scroller,
  positions,
  width,
  visible,
}: {
  scroller: RefObject<HTMLDivElement | null>;
  positions: string[];
  width: number;
  visible: boolean;
}) {
  const [value, setValue] = useState(0);
  const [size, setSize] = useState(1);
  useEffect(() => {
    const node = scroller.current;
    if (!node || !visible) return;
    function sync() {
      if (!node?.scrollWidth) return;
      setValue(Math.round((1000 * node.scrollLeft) / Math.max(1, node.scrollWidth - node.clientWidth)));
      setSize(node.clientWidth / node.scrollWidth);
    }
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    node.addEventListener("scroll", sync);
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", sync);
    };
  }, [scroller, width, visible]);
  if (size >= 1) return null;
  return (
    <div className="chrono-mini">
      <div style={{ insetInline: 9200 / (width + 184) + "%" }}>
        {positions.map((left, i) => (
          <i key={i} style={{ left }} />
        ))}
      </div>
      <span style={{ width: size * 100 + "%", left: ((1 - size) * value) / 10 + "%" }} />
      <input
        type="range"
        aria-label="Navegar no minimapa"
        min={0}
        max={1000}
        value={value}
        onChange={(e) => {
          const node = scroller.current!;
          node.scrollLeft = ((node.scrollWidth - node.clientWidth) * Number(e.target.value)) / 1000;
        }}
      />
    </div>
  );
}
