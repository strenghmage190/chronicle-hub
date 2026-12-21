import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type CSSProperties, type ReactNode } from "react";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/oswald";
import "./v5-poster.css";

const assets = new Set(process.env.NEXT_PUBLIC_V5_POSTERS?.split(","));
function asset(...names: string[]) {
  const file = names.find(name => assets.has(name));
  return file ? "/assets/v5/" + file : undefined;
}

function loop(name: string) {
  const webm = asset(name + ".webm");
  const mp4 = asset(name + ".mp4");
  const poster = asset(name + ".webp");
  return webm && mp4 && poster ? { webm, mp4, poster } : null;
}

// Registration alone never starts a download, video or sound.
export const posterMedia = {
  loops: { actIV: loop("ato-iv"), actV: loop("ato-v") },
  hand: asset("gravura-mao.webp", "gravura-mao.png"),
  raven: asset("gravura-corvo.webp", "gravura-corvo.png"),
  brick: asset("tijolo-noite.webp"),
  desk: asset("mesa-zine.webp"),
  bat: asset("gravura-morcego.webp", "gravura-morcego.png"),
  moth: asset("gravura-mariposa.webp", "gravura-mariposa.png"),
  tape: asset("fita-isolante.webp", "fita-isolante.png"),
  paper: asset("papel-xerox.webp"),
  poster: asset("estacao.webp"),
  loop: asset("estacao.webm"),
  fallback: asset("estacao.mp4"),
  stamp: asset("carimbo.mp3"),
};

function layer(url?: string) {
  return url ? 'url("' + url + '")' : "none";
}
export const posterStyle = {
  "--v5-brick": layer(posterMedia.brick),
  "--v5-desk": layer(posterMedia.desk),
  "--v5-tape": layer(posterMedia.tape),
  "--v5-stock": layer(posterMedia.paper),
  "--v5-bat": layer(posterMedia.bat),
  "--v5-moth": layer(posterMedia.moth),
  "--v5-station": layer(posterMedia.poster),
} as CSSProperties;

export function PosterArt({
  avatar,
  xerox,
  moth = false,
}: {
  avatar: string | null;
  xerox: boolean;
  moth?: boolean;
}) {
  const [failed, setFailed] = useState("");
  const ready = avatar && avatar !== failed && /^(https?:\/\/[^/\s]+|\/[^/])/i.test(avatar);
  return (
    <div className="poster-art" data-xerox={xerox}>
      {ready ? (
        <div key={avatar} className="negative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatar} alt="Retrato do vampiro" onLoad={event => event.currentTarget.parentElement?.setAttribute("data-loaded", "true")} onError={() => setFailed(avatar)} />
        </div>
      ) : (
        <div className="radio-moon" data-moth={moth} aria-hidden="true">
          {!(moth ? posterMedia.moth : posterMedia.bat) && (
            <svg viewBox="0 0 300 140" fill="currentColor">
              <circle cx="150" cy="70" r="63" fill="#E0112B" />
              <g stroke="currentColor" strokeWidth="4" fill="none">
                {[0, 1, 2].map((i) => (
                  <path key={i} d={`M${42 - i * 12} 48 q-16 21 0 43 M${258 + i * 12} 48 q16 21 0 43`} />
                ))}
              </g>
              {moth ? (
                <path d="M150 19 161 58 207 31 180 70 209 105 161 84 150 125 139 84 91 105 120 70 93 31 139 58Z" />
              ) : (
                <path d="M42 18 112 35 105 49 138 66 141 49 151 58 162 49 163 66 195 49 188 35 258 18 214 89 194 79 150 123 106 79 86 89Z" />
              )}
              <path fill="#FFB800" d="M132 72 146 76 145 81ZM168 72 154 76 155 81Z" />
            </svg>
          )}
        </div>
      )}
    </div>
  );
}

export function dismissPoster(dialog: HTMLDialogElement | null) {
  if (!dialog?.open || dialog.hasAttribute("data-closing")) return;
  dialog.setAttribute("data-closing", "");
  const finish = () => {
    dialog.removeAttribute("data-closing");
    dialog.close();
  };
  const exit = dialog.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === "v5-crt");
  if (exit) void exit.finished.then(finish, finish);
  else finish();
}

export function dismissBackdrop(event: MouseEvent<HTMLDialogElement>) {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;
  const {left, right, top, bottom} = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
    dismissPoster(dialog);
}

export function VampModal({
  title,
  children,
  close,
  variant = "dossie",
  size,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  variant?: "dossie" | "schrecknet";
  size?: "lg";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="v5-modal"
      data-variant={variant}
      data-size={size}
      onClick={dismissBackdrop}
      onCancel={event => {event.preventDefault(); dismissPoster(event.currentTarget)}}
      onClose={event => { if (!event.currentTarget.open) close() }}
    >
      <header>
        {title}
        <button type="button" aria-label="Fechar" onClick={()=>dismissPoster(ref.current)}>
          ×
        </button>
      </header>
      <div className="chronicle-scroll">{children}</div>
    </dialog>
  );
}

export function StreetSky({ street, name }: { street: boolean; name?: string }) {
  const sky = useRef<HTMLDivElement>(null);
  const rain = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = sky.current!;
    const stage = node.parentElement!;
    const canvas = rain.current;
    const ctx = canvas?.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    const drops = Array.from({ length: 27 }, () => ({
      x: Math.random(),
      y: Math.random(),
      length: 18 + 37 * Math.random(),
      alpha: 0.08 + 0.2 * Math.random(),
      speed: 0.23 + 0.51 * Math.random(),
    }));
    function draw(time: number) {
      if (!canvas || !ctx) return;
      frame = requestAnimationFrame(draw);
      if (time - last < 40) return;
      const dt = Math.min(80, time - last);
      last = time;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      for (const drop of drops) {
        drop.y += (dt * drop.speed) / 1000;
        if (drop.y > 1.12) {
          drop.y = -0.1;
          drop.x = Math.random();
        }
        const x = drop.x * w - drop.y * h * 0.14,
          y = drop.y * h;
        ctx.strokeStyle = "rgba(199,224,255," + drop.alpha + ")";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - drop.length * 0.14, y + drop.length);
        ctx.stroke();
      }
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || window.matchMedia("(max-width: 767px), (hover: none)").matches) return;
      const rect = stage.getBoundingClientRect();
      stage.style.setProperty("--pan", ((event.clientX - rect.left) / rect.width - 0.5) * 14 + "px");
    }
    function sync() {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", move);
      stage.style.removeProperty("--pan");
      if (!street || reduced.matches || node.closest('[data-fx="off"]') || document.hidden) {
        ctx?.clearRect(0, 0, canvas!.width, canvas!.height);
        return;
      }
      stage.addEventListener("pointermove", move);
      if (canvas) frame = requestAnimationFrame(draw);
    }
    const observer = new MutationObserver(sync);
    for (let el: HTMLElement | null = node; el; el = el.parentElement)
      observer.observe(el, { attributes: true, attributeFilter: ["data-fx"] });
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", move);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [street]);
  return (
    <div ref={sky} className="street-sky" aria-hidden="true">
      <div className="buildings">
        {[58, 36, 68, 46, 30, 53, 74, 41, 63, 48, 81, 57].map((h, i) => (
          <i key={i} style={{ height: h + "%" }} />
        ))}
      </div>
      {name !== undefined && (
        <>
          <div className="ghost-name">
            <span key={name}>{name || "03:14"}</span>
          </div>
          <b>BAR</b>
          <b>24H</b>
          <canvas ref={rain} />
          <i />
          <i />
          <i />
          <i />
        </>
      )}
    </div>
  );
}

const sounds = {
  stamp: posterMedia.stamp, patch: asset("patch.mp3"), tape: asset("fita.mp3"),
  error: asset("erro.mp3"), wipe: asset("wipe.mp3"),
};
export type PlayV5Sfx = (name: keyof typeof sounds) => void;

export function usePosterSound() {
  const [muted, setMuted] = useState(true);
  const player = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => player.current?.pause(), [muted]);
  const playV5Sfx: PlayV5Sfx = name => {
    const src = sounds[name];
    if (muted || !src || typeof Audio === "undefined") return;
    player.current?.pause();
    player.current = new Audio(src);
    void player.current.play().catch(() => {});
  };
  const muteButton = Object.values(sounds).some(Boolean) &&
    <button type="button" className="street-toggle" aria-pressed={muted} onClick={() => setMuted(!muted)}>Mute</button>;
  return { playV5Sfx, muteButton };
}

export function AllocationLoop({ skill }: { skill: boolean }) {
  const clip = skill ? posterMedia.loops.actV : posterMedia.loops.actIV;
  const host = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const node = host.current;
    if (!clip || !node) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!reduced.matches && !node.closest('[data-street="off"],[data-fx="off"]'));
    const observer = new MutationObserver(sync);
    for (let el = node.parentElement; el; el = el.parentElement) {
      observer.observe(el, { attributeFilter: ["data-street","data-fx"] });
    }
    sync();
    reduced.addEventListener("change", sync);
    return () => { observer.disconnect(); reduced.removeEventListener("change", sync); };
  }, [clip]);
  if (!clip) return null;
  return <div ref={host} aria-hidden="true" className="press-loop pointer-events-none" style={{backgroundImage:layer(clip.poster)}}>
    {playing && <video autoPlay loop muted playsInline preload="metadata" poster={clip.poster} className="pointer-events-none">
      <source src={clip.webm} type="video/webm"/><source src={clip.mp4} type="video/mp4"/>
    </video>}
  </div>;
}
