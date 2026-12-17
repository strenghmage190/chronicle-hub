import { AssimDie } from "@/components/dice/assimilacao/AssimDie";
import { ChevronLeft, ChevronRight, Diamond, Eye, Flame } from "lucide-react";
import "./assim-tension.css";
import { Mycelium } from "../AssimFieldTheme";
import { useId, useCallback, useEffect, useRef } from "react";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import type { AssimilacaoInstinctKey } from "@/lib/systems/assimilacao";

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

export function FieldBanner({
  title,
  detail,
  pool,
  level,
}: {
  level: number;
  title: string;
  detail: string;
  pool: { d6: number; d10: number } | { d12: number };
}) {
  const dice =
    "d12" in pool
      ? Array.from({ length: pool.d12 }, () => "d12" as const)
      : [
          ...Array.from({ length: pool.d6 }, () => "d6" as const),
          ...Array.from({ length: pool.d10 }, () => "d10" as const),
        ];
  const formula = "d12" in pool ? pool.d12 + "d12" : pool.d6 + "d6 + " + pool.d10 + "d10";
  return (
    <header className="ac-banner">
      <Mycelium level={level} />
      <div>
        <h3 className="font-display">{title}</h3>
        <Symbology />
        <p aria-live="polite">
          {detail}{" "}
          <b key={formula} className="font-mono-num">
            {formula}
          </b>
        </p>
      </div>
      <div className="ae-dice" aria-hidden>
        {dice.map((type, i) => (
          <AssimDie key={i} type={type} index={i}>
            {type}
          </AssimDie>
        ))}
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
        {photo && <img src={photo} alt="" />}
        <strong className="font-display">{name}</strong>
      </div>
      <h2>
        Sobrevivente registrado
        <br />
        <span>Bem-vindo ao Colapso!</span>
      </h2>
      <button className="ae-impact" type="button" autoFocus onClick={enter}>
        Abrir ficha agora →
      </button>
    </div>
  );
}

export function Heartbeat(){return (
          <svg className="ab-ecg" viewBox="0 0 210 35" aria-hidden>
            <path d="M0 19h17q4-7 8 0h11l4 5 5-22 5 30 4-13h8q8-13 17 0h23l3 3 5-15 4 20 3-8h9q7-9 14 0h12l4 6 5-23 5 30 4-13h9q9-13 17 0h14" />
          </svg>
)}
export function TensionWire({ determinationLevel }: { determinationLevel: number }) {
  const id = useId();
  const split = determinationLevel * 10 + "%";
  return (
    <svg viewBox="0 0 600 42" preserveAspectRatio="none" fill="none" strokeWidth="2" aria-hidden>
      <defs>
        <path id={id} d={Array.from({length:10},(_,i)=>{
          const x=60*i;
          return `M${x} 21q30 -14 60 0M${x} 21q30 14 60 0M${x+18} 6l22 28m-22 -1l21 -26m-15 13l-4 -8 11 4 5 11 5 -2`;
        }).join(" ")} />
      </defs>
      <use href={`#${id}`} stroke="#62c6d0" />
      <use href={`#${id}`} stroke="#e56b70" style={{ clipPath: `inset(0 calc(100% - ${split}) 0 0) view-box` }} />
    </svg>
  );
}

export function TensionScale({ determination: det, enabled, min=0, max=10, change }: {
  determination:number; enabled:boolean; min?:number; max?:number; change:(value:number)=>void;
}) {
  const assim = 10 - det;
  return (
    <>
        <div className="af-poles">
          <span>
            <Flame size={15} />
            Determinação
          </span>
          <span>
            Assimilação
            <Eye size={16} />
          </span>
        </div>
        <div className="af-score" role="group" aria-label="Níveis de Determinação e Assimilação">
          <button
            type="button"
            disabled={!enabled || det <= min}
            aria-label="Diminuir Determinação e aumentar Assimilação"
            onClick={() => change(det - 1)}
          >
            <ChevronLeft size={21} />
          </button>
          <output aria-label="Equilíbrio">
            <b>{det}</b>
            <Diamond size={16} aria-hidden />
            <b>{assim}</b>
          </output>
          <button
            type="button"
            disabled={!enabled || det >= max}
            aria-label="Aumentar Determinação e diminuir Assimilação"
            onClick={() => change(det + 1)}
          >
            <ChevronRight size={21} />
          </button>
        </div>
        <div className="af-wire" aria-hidden="true">
          <TensionWire determinationLevel={det} />
          <span className="af-eye" style={{ transform: `translateX(${det * 10}cqw)` }}>
            <i style={{ animationDuration: 3.2 - assim * 0.2 + "s" }} />
          </span>
        </div>
    </>
  );
}
