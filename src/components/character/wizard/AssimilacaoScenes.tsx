import { useCallback, useEffect, useRef } from "react";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import type { AssimilacaoInstinctKey } from "@/lib/systems/assimilacao";

export function Stag() {
  return (
    <svg className="ac-stag" viewBox="0 0 300 244" aria-hidden>
      {["", "translate(300 0) scale(-1 1)"].map((transform, i) => (
        <g key={transform} transform={transform} color={i ? "#62b7bd" : "#dfbd83"}>
          <path
            fill="currentColor"
            d="M127 138Q120 99 82 92T29 55Q18 36 19 4Q28 48 48 60Q36 34 49 16Q45 67 76 76Q54 47 71 7Q64 63 95 78Q104 57 88 35Q107 44 109 76Q117 103 134 106Q124 61 142 49Q132 89 144 127Z"
          />
          <path
            fill="#141e1b"
            d="M151 102L137 105L120 117L90 100L62 98L77 126L113 141L115 161L130 187L134 210L151 223Z"
          />
          <path
            fill="currentColor"
            d="M150 111L135 113L118 128L127 149L119 145L137 185L144 196L135 158L144 154L139 137L149 124L144 173L150 184Z M113 131L73 104L87 121L100 129Z M134 199L149 203L150 212Z"
          />
          <path fill="#fcf2b2" d="M118 138L134 146L130 149L122 146Z" />
          <path
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            d="M143 225L126 210L119 187L103 172L102 151L83 146L69 130M123 195L101 186L89 169L74 166M99 181L100 205L115 217L122 239M92 97Q74 81 52 95L26 82L3 89M83 86L59 79L46 61L23 68"
          />
          <path
            fill="currentColor"
            d="M100 187Q80 191 73 174Q88 175 100 187M103 168Q87 164 84 150Q98 151 103 168M65 89Q57 101 41 101Q48 88 65 89"
          />
        </g>
      ))}
      <g fill="#80cfcd" stroke="#287287" strokeWidth="1.5">
        {[
          [223, 66],
          [249, 44],
          [183, 81],
          [272, 71],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${x})`}>
            <path d="M0 2Q-21-5-12-11L-4-6Q-11-25-1-22Q6-22 3-8Q13-19 17-10Q18-5 6-2Q17 7 10 10L0 5Q-7 14-11 8Z" />
            <circle fill="#f1d58f" r="3" />
          </g>
        ))}
      </g>
    </svg>
  );
}

const engravings: Record<AssimilacaoInstinctKey, string> = {
  influencia:
    "M46 25Q23 12 20 36Q17 55 50 78Q84 56 81 35Q76 13 57 25L50 32Z M14 45H34L40 36L47 57L56 32L62 45H86 M36 22L30 11M44 22L42 8M59 23L67 12M71 25L78 17",
  percepcao:
    "M6 45Q47-5 94 45Q51 94 6 45ZM32 45A18 18 0 1 1 68 45A18 18 0 1 1 32 45M50 28Q39 45 50 62Q61 45 50 28M15 30L9 20M31 20L29 10M50 15V5M69 20L71 10M85 30L91 20M19 69L37 76M63 76L81 69",
  potencia:
    "M13 79L25 32L46 9L34 37L30 38ZM38 83L51 26L73 6L60 33L56 34ZM62 80L75 36L94 19L84 42L79 43ZM13 48L18 30L32 17M38 46L44 23L56 12M66 44L70 34L79 22",
  reacao:
    "M17 44L11 9L36 24L50 20L64 24L89 9L83 44L85 54L65 67L57 78H43L35 67L15 54ZM18 21L24 38L29 29ZM82 21L76 38L71 29ZM25 39L43 44L39 48L31 47ZM75 39L57 44L61 48L69 47ZM43 56H57L50 63ZM50 63L43 69L38 65M50 63L57 69L62 65M36 56L4 53M36 61L6 69M64 56L96 53M64 61L94 69M42 25L50 35L58 25",
  resolucao:
    "M28 61L19 54L23 43Q8 10 50 8Q92 10 77 43L81 54L72 61L65 63L62 78L38 78L35 63ZM28 37L44 41L40 51L30 50ZM72 37L56 41L60 51L70 50ZM50 50L45 60H55ZM36 68H64M43 66V77M50 65V77M57 66V77M51 9L44 19L53 23L49 30",
  sagacidade:
    "M21 32L10 10L36 20Q50 14 64 20L90 10L79 32L82 47L73 66L50 82L27 66L18 47ZM22 27L50 42L78 27M27 33Q23 59 45 44M73 33Q77 59 55 44M43 49L50 59L57 49M30 56L42 68M70 56L58 68M37 39V43M63 39V43M42 23L50 29L58 23",
};

export function InstinctArt({ kind }: { kind: AssimilacaoInstinctKey }) {
  return (
    <svg
      viewBox="0 0 100 90"
      className="ac-beast"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <circle cx="50" cy="45" r="42" strokeDasharray="1 4" opacity=".6" />
      <path d={engravings[kind]} strokeWidth="2.65" />
    </svg>
  );
}

export function Symbology() {
  return (
    <div className="ac-symbols">
      {(["sucesso", "adaptacao", "pressao"] as const).map((kind, i) => (
        <span key={kind}>
          <AssimilationGlyph kind={kind} />
          {["Sucesso", "Adaptação", "Pressão"][i]}
        </span>
      ))}
    </div>
  );
}

export function RoadSign({ name }: { name: string }) {
  const letters = Array.from(name.trim().toLocaleUpperCase("pt-BR"));
  return (
    <div className="ac-road" aria-hidden>
      <Stag />
      <div className="ac-sign">
        <small>Zona de quarentena</small>
        <strong
          style={{ fontSize: letters.length ? Math.min(10, 83 / Math.min(28, letters.length)) + "cqi" : "6.4cqi" }}
        >
          {letters.length > 28 ? (
            <em>{letters.slice(0, 27).join("")}…</em>
          ) : (
            letters.map((letter, i) => <span key={i + letter}>{letter === " " ? "\u00a0" : letter}</span>)
          )}
          {!letters.length && <em>Sem registro</em>}
        </strong>
      </div>
    </div>
  );
}

export function FieldBanner({ title, detail, pool }: { title: string; detail: string; pool: string }) {
  return (
    <header className="ac-banner">
      <Stag />
      <div>
        <h3 className="font-display">{title}</h3>
        <Symbology />
        <p aria-live="polite">
          {detail}{" "}
          <b key={pool} className="font-mono-num">
            {pool}
          </b>
        </p>
      </div>
    </header>
  );
}

export function Notes({ lines }: { lines: string[] }) {
  return (
    <div className="ac-notes" aria-hidden>
      {lines
        .filter((line) => line.trim())
        .map((line, i) => (
          <p key={i}>{line}</p>
        ))}
    </div>
  );
}

export function Registered({ name, photo, finish }: { name: string; photo: string | null; finish: () => void }) {
  const done = useRef(false);
  const enter = useCallback(() => {
    if (done.current) return;
    done.current = true;
    finish();
  }, [finish]);
  useEffect(() => {
    const timer = window.setTimeout(enter, 5500);
    return () => window.clearTimeout(timer);
  }, [enter]);
  return (
    <div
      className="ritual-studio ac-finale"
      data-edition="assimilacao"
      role="dialog"
      aria-modal="true"
      aria-label="Sobrevivente registrado"
      onKeyDown={(event) => {
        if (event.key === "Escape") enter();
      }}
    >
      <svg className="ac-veins" aria-hidden viewBox="0 0 1200 760" preserveAspectRatio="none">
        {[0, 1].map((side) => (
          <g
            key={side}
            stroke={side ? "#69c6cc" : "#cb5844"}
            transform={side ? "translate(1200 0) scale(-1 1)" : ""}
          >
            {[0, 1].map((flip) => (
              <g key={flip} transform={flip ? "translate(0 760) scale(1 -1)" : ""}>
                <path pathLength="1" strokeWidth="7" d="M-10 8L116 107L132 157L260 184L316 244L390 268L510 373" />
                <path
                  pathLength="1"
                  strokeWidth="3"
                  d="M125 130L185 139L250 173L263 187L307 177L362 197L405 191M317 241L367 248L405 299L456 307M5 170L106 221L164 218L240 263L287 293L327 302L393 356M276 283L305 326L377 354M336 252L311 138L245 90L207 0M315 142L354 42L388 11M186 139L157 45L113 9"
                />
              </g>
            ))}
          </g>
        ))}
      </svg>
      <div className="ac-stripe">
        <Stag />
        {photo && <img src={photo} alt="" />}
        <strong className="font-display">{name}</strong>
      </div>
      <h2>
        Sobrevivente registrado
        <br />
        <span>Bem-vindo ao Colapso!</span>
      </h2>
      <button type="button" autoFocus onClick={enter}>
        Abrir ficha agora →
      </button>
    </div>
  );
}
