import { useEffect, useRef, useId, type ReactNode } from "react";
import { Check } from "lucide-react";
import type { AssimilacaoDieRoll, AssimilacaoDieType } from "@/lib/dice/engine";
import { AssimilationGlyph } from "../AssimilationGlyph";
import "./assim-die.css";

const casts = {
  d6: {
    rim: "15,7 83,7 94,16 94,82 84,94 16,94 6,84 6,17",
    face: "19,12 81,12 88,19 88,78 81,85 19,85 12,78 12,19",
    cuts: [
      "6,17 15,7 83,7 88,12 12,19",
      "6,17 12,19 12,78 6,84",
      "88,19 94,16 94,82 88,78",
      "12,78 19,85 81,85 88,78 84,94 16,94",
    ],
  },
  d10: {
    rim: "50,2 89,22 98,49 83,78 50,98 17,78 2,49 11,22",
    face: "50,9 92,49 50,89 8,49",
    cuts: [
      "50,2 11,22 8,49 50,9",
      "11,22 2,49 8,49",
      "50,2 89,22 92,49 50,9",
      "89,22 98,49 92,49",
      "2,49 17,78 50,89 8,49",
      "17,78 50,98 50,89",
      "92,49 50,89 83,78 98,49",
      "50,89 50,98 83,78",
    ],
  },
  d12: {
    rim: "50,2 78,11 97,36 97,65 79,89 50,98 21,89 3,65 3,36 22,11",
    face: "50,12 88,40 73,83 27,83 12,40",
    cuts: [
      "50,2 22,11 3,36 12,40 50,12",
      "12,40 3,36 3,65 21,89 27,83",
      "50,2 78,11 97,36 88,40 50,12",
      "88,40 97,36 97,65 79,89 73,83",
      "21,89 27,83 73,83 79,89 50,98",
    ],
  },
};

export function AssimDie({ type, children, index }: { type: AssimilacaoDieType; children: ReactNode; index?: number }) {
  const id = useId();
  const { rim, face, cuts } = casts[type];
  return (
    <span className="ar-cast" data-type={type} style={index === undefined ? undefined : { "--delay": index * 45 + "ms" } as React.CSSProperties} aria-hidden>
      <svg viewBox="0 0 100 100" className="ar-shell" strokeLinejoin="round">
        <defs>
          <linearGradient id={id} x2=".35" y2="1">
            <stop stopColor="var(--mineral)" />
            <stop offset=".5" stopColor="var(--core)" />
            <stop offset="1" stopColor="var(--shade)" />
          </linearGradient>
        </defs>
        <polygon points={rim} fill="var(--shade)" stroke="var(--edge)" strokeWidth="2" />
        {cuts.map((points, i) => (
          <polygon
            key={i}
            points={points}
            fill="var(--edge)"
            fillOpacity={[0.85, 0.45, 0.35, 0.09, 0.21, 0.08, 0.12, 0.25][i]}
            stroke="var(--shade)"
            strokeWidth=".65"
          />
        ))}
        <polygon points={face} fill={`url(#${id})`} stroke="var(--edge)" strokeWidth="1.6" />
        <polygon
          points={face}
          transform="translate(2.5 2.5) scale(.95)"
          fill="none"
          stroke="var(--shade)"
          strokeWidth="1.3"
        />
      </svg>
      {children}
    </span>
  );
}

export function RolledDie({
  die,
  kept,
  disabled,
  index,
  toggle,
}: {
  die: AssimilacaoDieRoll;
  kept: boolean;
  disabled: boolean;
  index: number;
  toggle: () => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const die = button.current;
    const stack = die?.closest<HTMLElement>(".ar-stack");
    if (!kept || !die || !stack || matchMedia("(prefers-reduced-motion: reduce)").matches
      || document.querySelector('[data-fx="off"], [data-assim-keyboard]')) return;
    // Copy only the selected symbols; the original faces and counters remain readable.
    const frame = stack.getBoundingClientRect();
    const moves = Array.from(die.querySelectorAll<SVGElement>(".ar-marks .assim-glyph"), glyph => {
      const target = stack.querySelector(`.ar-totals [data-kind="${glyph.dataset.kind}"] .assim-glyph`);
      if (!target) return;
      const start = glyph.getBoundingClientRect(), end = target.getBoundingClientRect();
      const copy = glyph.cloneNode(true) as SVGElement;
      copy.setAttribute("aria-hidden", "true");
      copy.classList.add("ar-flight");
      copy.style.left = start.left - frame.left + "px";
      copy.style.top = start.top - frame.top + "px";
      copy.style.color = getComputedStyle(glyph).color;
      return { copy, dx: end.left - start.left, dy: end.top - start.top };
    });
    const flights = moves.map(move => {
      if (!move) return;
      const { copy, dx, dy } = move;
      stack.append(copy);
      const flight = copy.animate([
        { transform: "translate(0,0)", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) scale(.75)`, opacity: .25 },
      ], { duration: 250, easing: "cubic-bezier(.23,1,.32,1)" });
      flight.onfinish = () => copy.remove();
      return () => { flight.cancel(); copy.remove(); };
    });
    return () => flights.forEach(cancel => cancel?.());
  }, [kept]);
  const symbols = (["sucesso", "adaptacao", "pressao"] as const).flatMap((kind) =>
    Array.from({ length: die[kind] }, () => kind),
  );
  const face = die.faceIndex + 1;
  const label = `${die.dieType} · face ${face} · Sucesso ${die.sucesso} · Adaptação ${die.adaptacao} · Pressão ${die.pressao}`;
  return (
    <button
      type="button"
      ref={button}
      className="assim-die"
      data-die={die.dieType}
      aria-label={label}
      title={label}
      disabled={disabled}
      aria-pressed={kept}
      style={{ animationDelay: Math.min(index, 5) * 15 + "ms" }}
      onClick={toggle}
    >
      <AssimDie type={die.dieType}>
        <span className="ar-marks" data-count={symbols.length}>
          {symbols.length ? symbols.map((kind, i) => <AssimilationGlyph key={i} kind={kind} />) : "—"}
        </span>
      </AssimDie>
      <span className="ar-caption">
        {die.dieType} · {face}
      </span>
      {kept && <Check aria-hidden className="ar-tick" size={18} strokeWidth={3} />}
    </button>
  );
}
