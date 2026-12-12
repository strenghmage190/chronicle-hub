"use client";

import { useCallback, useEffect, useRef, useId, type ReactNode } from "react";
import { ArrowLeft, Feather, SprayCan } from "lucide-react";
import { worlds } from "@/lib/systems/etmos";
import { CurupiraTrail, ForestEyes, RedCap } from "./Cordel";
import "./brasil-verso.css";

export function WallMode({ light, toggle }: { light: boolean; toggle: () => void }) {
  const Icon = light ? Feather : SprayCan;
  return (
    <button
      className="bv-mode"
      type="button"
      aria-pressed={!light}
      aria-label="Muro Vivo / Mesa Leve"
      title={light ? "Ativar Muro Vivo" : "Usar Mesa Leve"}
      onClick={toggle}
    >
      <Icon size={18} aria-hidden /> {light ? "Mesa Leve" : "Muro Vivo"}
    </button>
  );
}

// Three fixed displacement maps, switched every 1/12 s. Never distort the inputs.
function Graffiti({ name }: { name: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="bv-spray" aria-hidden="true">
      <svg width="0" height="0">
        <defs>
          {[1, 2, 3].map((seed) => (
            <filter key={seed} id={id + seed} colorInterpolationFilters="sRGB">
              <feTurbulence
                type="fractalNoise"
                baseFrequency=".07"
                numOctaves="2"
                seed={seed}
                result="grain"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="grain"
                scale="9"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          ))}
        </defs>
      </svg>
      <span
        key={name}
        style={
          {
            "--boil-a": "url(#" + id + "1)",
            "--boil-b": "url(#" + id + "2)",
            "--boil-c": "url(#" + id + "3)",
            fontSize: Math.max(6, Math.min(17, 158 / (name.length || 8))) + "cqi",
          } as React.CSSProperties
        }
      >
        {name || "Brasilis"}
      </span>
    </div>
  );
}

function Street() {
  return (
    <svg className="bv-street" viewBox="0 0 900 420" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="currentColor"
        d="M0 170l60-26v40h34v66h39v-20h36v42h34v49h69v-43l34 12v61h76v-19h45v52h123v-76h60v-18l57-25v64h40v-97h63v37h41V163h42v-30h47v287H0Z"
      />
      <path stroke="currentColor" strokeWidth="10" d="M80 315 99 17m-33 25 72 5M780 330 762 99m-21 15 50-5" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        d="M-10 2Q210 115 600-12M-10 8Q140 154 550-12M97 26Q421 136 764 109L910 38M764 111Q828 115 920 55"
      />
      <path
        fill="none"
        stroke="var(--bv-key)"
        strokeWidth="4"
        strokeDasharray="6 9 3 5 8 21"
        d="M0 208h79M10 222h41M765 299h120m-60-99h69m-55 17h54M136 300h32"
      />
    </svg>
  );
}

export function Alley({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="bv-alley bv-dots">
      <Street />
      <RedCap />
      <Graffiti name={name.trim()} />
      <div className="bv-paste">
        <h3 className="font-display">Quem vai pras ruas hoje?</h3>
        {children}
      </div>
    </div>
  );
}

export function Crossroads({ choose }: { choose: (world: string) => void }) {
  return (
    <div className="bv-fork" role="group" aria-label="Mundo de origem">
      {worlds.map((world, i) => (
        <button key={world} type="button" className="bv-dots" onClick={() => choose(world)}>
          {i ? <ForestEyes /> : <Street />}
          <strong className="font-display">{world}</strong>
          <span>{i ? "O folclore te chama pelo nome." : "Pés no asfalto. Olhos na rua."}</span>
        </button>
      ))}
    </div>
  );
}

export function Placard({ back, children }: { back: () => void; children: ReactNode }) {
  return (
    <div className="bv-placard bv-dots">
      <button className="bv-back" type="button" onClick={back}>
        <ArrowLeft size={18} /> Trocar lado do véu
      </button>
      <div className="bv-paste">
        <CurupiraTrail total={3} used={3} />
        {children}
      </div>
    </div>
  );
}

export function Departure({
  name,
  avatar,
  world,
  finish,
}: {
  name: string;
  avatar: string | null;
  world: string;
  finish: () => void;
}) {
  const opened = useRef(false);
  const openSheet = useCallback(() => {
    if (opened.current) return;
    opened.current = true;
    finish();
  }, [finish]);
  useEffect(() => {
    const timer = window.setTimeout(openSheet, 1300);
    return () => window.clearTimeout(timer);
  }, [openSheet]);
  return (
    <div
      className="ritual-studio"
      data-edition="etmos"
      role="dialog"
      aria-modal="true"
      aria-label="Orador criado"
    >
      <button
        type="button"
        className="bv-departure bv-stage"
        data-world={world}
        autoFocus
        onClick={openSheet}
        onKeyDown={(e) => {
          if (e.key === "Escape") openSheet();
        }}
      >
        <span className="bv-cut-in bv-dots">
          <img alt="" src={avatar || "/images/etmos/tucano.svg"} />
          <span>{name}</span>
        </span>
        <strong className="font-display">Pronto para a rua!</strong>
        <span>Abrir ficha agora</span>
      </button>
    </div>
  );
}
