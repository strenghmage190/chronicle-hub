import { Heart, Flame } from "lucide-react";
export function GammaInline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(d(?:20|12|10|8|6|4)\b|\bPV\b|\bPD\b)/gi).map((s, i) => {
        if (i % 2 === 0) return s;
        const Icon = s.toUpperCase() === "PV" ? Heart : Flame;
        return /^d/i.test(s) ? (
          <b key={i} className="gx-inline" aria-label={s} data-step={s.slice(1)}>
            {s.slice(1)}
          </b>
        ) : (
          <span key={i} className="gx-unit">
            <Icon size={13} aria-hidden />
            {s}
          </span>
        );
      })}
    </>
  );
}
