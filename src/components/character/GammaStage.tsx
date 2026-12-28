import { useEffect, useRef, useState, type ReactNode } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { RollStage } from "../devkit/OrdemRollModal";
import { fearState } from "./gammaFear";
import type { Result } from "./gamma";

const modes = ["Normal", "Cinema", "Rápido"] as const;

function preference(key: string, value?: string) {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    else return localStorage.getItem(key);
  } catch {
    /* A rolagem funciona sem armazenamento local. */
  }
}

// O ruído é determinístico para não consumir a fonte de aleatoriedade do jogo.
function cue(state: string, quick: boolean) {
  if (!window.AudioContext) return;
  const ctx = new AudioContext();
  const start = ctx.currentTime;
  const impact = start + (quick ? 0 : 0.55);
  const glass = state === "won" || state === "gold";
  const frequencies = glass ? [660, 990, 1580, 2310] : [160, 83, 47];
  frequencies.forEach((hz, i) => {
    const voice = ctx.createOscillator(),
      gain = ctx.createGain();
    const t = impact + i * 0.045;
    voice.frequency.setValueAtTime(hz, t);
    voice.frequency.exponentialRampToValueAtTime(hz * (glass ? 1.04 : 0.5), t + 0.35);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(glass ? 0.022 : 0.05, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
    voice.connect(gain).connect(ctx.destination);
    voice.start(t);
    voice.stop(t + 0.55);
  });
  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.55, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  let seed = 71;
  for (let i = 0; i < samples.length; i++) {
    seed = (seed * 16807) % 2147483647;
    samples[i] = (seed / 1073741824 - 1) * 0.07 * (1 - i / samples.length);
  }
  const air = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2800, impact);
  filter.frequency.exponentialRampToValueAtTime(340, impact + 0.48);
  air.buffer = noise;
  air.connect(filter).connect(ctx.destination);
  air.start(impact);
  const stop = () => {
    if (ctx.state !== "closed") void ctx.close();
  };
  const timer = window.setTimeout(stop, 1550);
  return () => {
    clearTimeout(timer);
    stop();
  };
}

export function GammaStage({ result, controls }: { result: Result; controls?: ReactNode }) {
  const [take, replay] = useState(0);
  const [mode, setMode] = useState(() => modes.find((m) => m === preference("gamma-roll-mode")) ?? modes[0]);
  const [sound, setSound] = useState(() => preference("gamma-roll-sound") === "on");
  const { rolls, faces, discard, fear, fearBonus, fearDie, outcome, total, dt } = result;
  const state = fearBonus ? "gold" : fearState(rolls, fear, discard);
  const waiting = faces.length === 4 && discard < 0;
  const critical = outcome === "Sucesso crítico";
  const delta = total - dt;
  const root = useRef<HTMLDivElement>(null);
  const quick = mode === "Rápido";
  useEffect(() => {
    if (!sound || root.current?.parentElement?.closest('[data-fx="off"]')) return;
    try {
      return cue(state, quick);
    } catch {
      /* Áudio opcional neste navegador. */
    }
  }, [sound, take, quick, state]);
  return (
    <div
      ref={root}
      className="gx-show"
      data-mode={mode}
      data-scene={state}
      data-critical={critical && !waiting}
      data-fx={quick ? "off" : undefined}
    >
      <div className="gx-playback">
        {modes.map((m) => (
          <button
            key={m}
            aria-pressed={m === mode}
            onClick={() => {
              preference("gamma-roll-mode", m);
              setMode(m);
            }}
          >
            {m}
          </button>
        ))}
        <button
          aria-label="Som da rolagem"
          aria-pressed={sound}
          onClick={() => {
            preference("gamma-roll-sound", sound ? "off" : "on");
            setSound(!sound);
          }}
        >
          {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <button
          aria-label="Repetir animação"
          title="Repetir animação sem rolar novamente"
          onClick={() => {
            if (quick) setMode("Normal");
            replay((t) => t + 1);
          }}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <div key={take} className="gx-take">
        <RollStage
          edition="vigilia"
          attr={result.attr}
          faceted
          faces={faces}
          rolls={rolls}
          result={{ total, keptIndex: null }}
          gamma={{ fear, die: fearDie, bonus: fearBonus, discard }}
        />
        <div className="gx-verdict" aria-live="polite">
          {waiting ? (
            "Escolha um descarte"
          ) : (
            <>
              <strong>{outcome}</strong>
              <span>
                {total} / DT {dt} · {delta > 0 ? "+" : ""}
                {delta}
              </span>
            </>
          )}
        </div>
      </div>
      {controls}
    </div>
  );
}
