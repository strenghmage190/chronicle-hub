import type { ReactNode } from "react";

export function RedCap() {
  return (
    <svg className="bv-saci" viewBox="0 0 120 140" aria-hidden="true">
      <circle cx="59" cy="67" r="44" fill="#ffd166" />
      <path
        fill="#110e19"
        d="M40 44q-5 24 10 23L27 83l16 8-5-8 13-6-6 19 16 4-18 23 29-21-7-13-2-16 16 10 12-21-14 12-13-10 9-7-5-4 4-16Z"
      />
      <path fill="#ee3523" stroke="#110e19" strokeWidth="3" d="M35 49Q34 7 79 16L97 6q1 16-27 23l5 11Z" />
      <path fill="#fff3cd" d="m54 51 11-3-4 6Zm-9-17q6-17 29-14L57 24Z" />
      <g fill="none" stroke="#fff3cd" strokeWidth="3">
        <path d="M66 59l22-7v-5h6l-2 8H82M90 42q-9-9 5-12t3-13" />
        <path
          className="bv-wind"
          d="M19 87Q-8 106 79 95T95 78M82 100Q12 117 25 99m5 13q6 7 54-5l-36 15 21-3-15 13"
        />
      </g>
    </svg>
  );
}

export function FireSerpent() {
  return (
    <svg className="bv-serpent" viewBox="0 0 300 112" aria-hidden="true">
      <path
        fill="var(--bv-key)"
        d="M300 6Q276 49 212 36L193 7l3 22-34-21 12 25Q85 6 42 57l-27 4 31 16 65-10-3 32 42-24 20 26 2-19 48 22-12-27Q266 99 300 6Z"
      />
      <path fill="var(--bv-mark)" d="M41 60Q89 24 126 35L111 9l46 32Q226 68 289 27 253 91 178 68T97 71Z" />
      <path fill="#120e1d" d="m11 61 44-4-12 5 13 6-33-3-20 9 13-12L0 54Zm45-1 52-17-14 14 34 13Z" />
      <path fill="#fff0ca" d="M71 56Q92 28 119 49 94 68 71 56Z" />
      <path fill="#120e1d" d="m91 42 6 9-9 7-3-9Z" />
      <g fill="none" stroke="#120e1d" strokeWidth="3">
        <path d="m129 45 13 12-10 5m18-13 10 13-9 3m18-11 10 12-8 4m18-13 10 10-7 5m16-16 11 10-5 7m14-20 11 9m5-13 9 6" />
        <path stroke="#fff0ca" d="M56 52q42-34 110 0M181 75q53 19 96-21" />
      </g>
    </svg>
  );
}

export function Broadside({ children, order }: { children: ReactNode; order: number }) {
  return (
    <span className="bv-emblem" aria-hidden="true">
      <svg viewBox="0 0 104 60">
        <path
          fill="currentColor"
          d="M9 32 1 24l26 2-15-12 20 6L23 1l23 13 5-14 6 14L77 3l-6 16 24-8-14 15 23-3-15 11 12 7-23-1 12 14-23-7 2 10-17-6-18 8 3-12-25 7 13-14-24 4Z"
        />
        <path
          fill="none"
          stroke="var(--leaf)"
          strokeWidth="2"
          d="m13 30 17 2m45-1 15-3M24 21l14 7m31 13 10 4m-54-1 9-5m33-16 14-5"
        />
      </svg>
      {children}
      {order > 0 && <b>{String(order).padStart(2, "0")}</b>}
    </span>
  );
}

export function Relic({ ready, value, children }: { ready: boolean; value: string; children: ReactNode }) {
  return (
    <div className="bv-relic" data-ready={ready}>
      <label>
        Totem e particularidades
        <span>Que lembrança você leva no bolso?</span>
        {children}
      </label>
      {value.trim() && (
        <p aria-hidden="true" key={value}>
          {value}
        </p>
      )}
    </div>
  );
}

// Pegadas de costas para o caminho. O texto do contador continua sendo a fonte acessível.
export function CurupiraTrail({ total, used }: { total: number; used: number }) {
  return (
    <svg className="bv-trail" aria-hidden="true" viewBox={`0 0 ${total * 22} 36`}>
      {Array.from({ length: total }, (_, i) => (
        <g
          key={i}
          transform={`translate(${i * 22 + 12} ${i % 2 ? 25 : 11}) scale(1 ${i % 2 ? -1 : 1})`}
          fill="currentColor"
          opacity={i < used ? 1 : 0.24}
        >
          <path d="M-6-3Q-2-6 2-3C6-1 9-5 10 0S5 5 2 4Q-9 7-6-3Z" />
          <circle cx="-9" cy="-3" r="2.1" />
          <circle cx="-9" cy="1.5" r="1.5" />
          <circle cx="-7" cy="5" r="1.2" />
        </g>
      ))}
    </svg>
  );
}

export function ForestEyes() {
  return (
    <svg className="bv-eyes" viewBox="0 0 110 52" aria-hidden="true">
      <path
        fill="#100b1c"
        d="m0 52 8-16 11 7-5-26 18 15L25 5l27 16L67 0l-2 20L91 6 79 31l23-13-9 24 17-5v15Z"
      />
      <path fill="#ffda69" d="M32 26q20 2 19 11-13 0-19-11Zm48-1Q60 27 59 37q14-2 21-12Z" />
      <path fill="#100b1c" d="m41 27 5 1-1 9Zm25 0h5l-5 10Z" />
      <path stroke="#80edb7" strokeWidth="1.5" d="m18 44 6 5m2-10 4 7m49 0 8-10m-1 12 10-6" />
    </svg>
  );
}

export function TradePrint({ theory }: { theory: boolean }) {
  return (
    <svg className="bv-trade-print" viewBox="0 0 64 44" aria-hidden="true" fill="currentColor">
      {theory ? (
        <>
          <path d="M1 39 20 22Q25 5 45 6l-5-5 12 5-2 4 14 5-13 2Q46 36 25 31L8 43l6-10Z" />
          <path fill="var(--cut-ink)" d="m12 32 10-10 15-6-5 8Zm7-5 18-7-7 7Z" />
          <circle cx="44" cy="12" r="2.4" fill="var(--cut-ink)" />
          <path
            stroke="currentColor"
            strokeWidth="2"
            d="m31 29 3 7m4-8 2 8M19 39l39-5M8 9l7 5m1-13 4 9M4 17l8 2"
          />
        </>
      ) : (
        <>
          <path d="M3 3Q-2 22 19 20l5 15 8 6 9-6 5-15Q66 22 61 3q-5 13-17 10L32 5l-12 8Q9 17 3 3ZM2 22l15 1 3 9Zm60 0-15 1-3 9Z" />
          <path
            fill="var(--cut-ink)"
            d="m32 10 2 5 6 1-5 3 1 6-4-4-5 4 2-6-5-3 6-1ZM20 22l7 3-3 3Zm24 0-7 3 3 3ZM26 32q6-5 12 0l-6 5Z"
          />
          <path stroke="var(--bv-mark)" strokeWidth="3" d="M9 27v10m6-7v12m40-15v10m-6-7v12" />
        </>
      )}
    </svg>
  );
}
