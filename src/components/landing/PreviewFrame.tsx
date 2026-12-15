"use client";

import type { PointerEvent, ReactNode } from "react";
import styles from "./preview.module.css";

function followPointer({ currentTarget, clientX, clientY, pointerType }: PointerEvent<HTMLDivElement>) {
  if (pointerType !== "mouse") return;
  const box = currentTarget.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
  const y = Math.max(0, Math.min(1, (clientY - box.top) / box.height));
  const { style } = currentTarget;
  style.setProperty("--tilt-x", `${(0.5 - y) * 7}deg`);
  style.setProperty("--tilt-y", `${(x - 0.5) * 9}deg`);
  style.setProperty("--light-x", `${x * 100}%`);
  style.setProperty("--light-y", `${y * 100}%`);
}

export function PreviewFrame({ children, className }: { children: ReactNode; className: string }) {
  return (
    <div className={`${styles.stage} ${className}`} onPointerMove={followPointer}>
      <svg className={styles.orbit} viewBox="0 0 600 600" fill="none" aria-hidden>
        <circle cx="300" cy="300" r="282" stroke="currentColor" strokeOpacity=".4" />
        <circle cx="300" cy="300" r="274" stroke="currentColor" strokeDasharray="1 10" strokeWidth="5" />
        <path stroke="currentColor" d="M300 18 582 300 300 582 18 300Z" strokeOpacity=".38" />
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 300 300)`}>
            <path fill="currentColor" d="M300 3Q301 17 310 18Q301 19 300 33Q299 19 290 18Q299 17 300 3" />
          </g>
        ))}
      </svg>
      <div className={styles.frame}>{children}</div>
    </div>
  );
}

export function TraceArrow() {
  return (
    <svg className={styles.arrow} width="36" height="18" viewBox="0 0 36 18" fill="none" aria-hidden>
      <path d="M2 9H31M25 3L31 9L25 15" pathLength="1" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 3L10 9L7 15L4 9Z" fill="currentColor" />
    </svg>
  );
}
