import { X } from "lucide-react";
import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type CSSProperties, type ReactNode } from "react";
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

export const V5_OPTIONAL_LOOPS = {
  huntViolentLoop: loop("hunt-violent"),
  huntSocialLoop: loop("hunt-social"),
  huntDiscreetLoop: loop("hunt-discreet"),
};

function huntArt(name: string) {
  return { image: asset(name+".webp", name+".png"), rive: asset(name+".riv") };
}
export const huntMedia = {
  Violentos: { ...huntArt("hunt-violent"), clip: V5_OPTIONAL_LOOPS.huntViolentLoop },
  Sociais: { ...huntArt("hunt-social"), clip: V5_OPTIONAL_LOOPS.huntSocialLoop },
  Discretos: { ...huntArt("hunt-discreet"), clip: V5_OPTIONAL_LOOPS.huntDiscreetLoop },
};

// Registration alone never starts a download, video or sound.
export const posterMedia = {
  loops: { actIV: loop("ato-iv"), actV: loop("ato-v") },
  hand: asset("gravura-mao.webp", "gravura-mao.png"),
  raven: asset("gravura-corvo.webp", "gravura-corvo.png"),
  brick: asset("tijolo-noite.webp"),
  desk: asset("mesa-zine.webp"),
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
  "--v5-moth": layer(posterMedia.moth),
  "--v5-station": layer(posterMedia.poster),
} as CSSProperties;

export function PosterArt({
  avatar,
  xerox,
  moth = false,
  name = "",
}: {
  avatar: string | null;
  xerox: boolean;
  moth?: boolean;
  name?: string;
}) {
  const [failed, setFailed] = useState("");
  const words = name.trim().split(/\s+/);
  const initials = [words[0], ...(words.length > 1 ? words.slice(-1) : [])]
    .map(word => Array.from(word)[0]).join("").toLocaleUpperCase("pt-BR");
  const ready = avatar && avatar !== failed && /^(https?:\/\/[^/\s]+|\/[^/])/i.test(avatar);
  return (
    <div className="poster-art" data-xerox={xerox}>
      {ready ? (
        <div key={avatar} className="negative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatar} alt="Retrato do vampiro" onLoad={event => event.currentTarget.parentElement?.setAttribute("data-loaded", "true")} onError={() => setFailed(avatar)} />
        </div>
      ) : moth ? (
        <div className="radio-moon" data-moth aria-hidden="true">
          {!posterMedia.moth && (
            <svg viewBox="0 0 300 140" fill="currentColor">
              <circle cx="150" cy="70" r="63" fill="var(--v5-blood)" />
              <path d="M150 19 161 58 207 31 180 70 209 105 161 84 150 125 139 84 91 105 120 70 93 31 139 58Z" />
            </svg>
          )}
        </div>
      ) : (
        <div className="ticket-eclipse" aria-hidden="true">{initials}</div>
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
  subtitle,
  eyebrow,
  footer,
  children,
  close,
  variant = "dossie",
  size,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  footer?: ReactNode;
  children: ReactNode;
  close: () => void;
  variant?: "dossie" | "schrecknet" | "sangue";
  size?: "sm" | "md" | "lg";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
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
      <header className="v5-modal-head">
        <div className="min-w-0 flex-1">
          {eyebrow ? <p className="v5-modal-eyebrow">{eyebrow}</p> : null}
          <strong className="v5-modal-title">{title}</strong>
          {subtitle ? <p className="v5-modal-subtitle">{subtitle}</p> : null}
        </div>
        <button
          type="button"
          className="v5-modal-close"
          aria-label="Fechar"
          onClick={() => dismissPoster(ref.current)}
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </header>
      <div className="chronicle-scroll v5-modal-body">{children}</div>
      {footer ? <footer className="v5-modal-footer">{footer}</footer> : null}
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
  "hunt-hover": asset("hunt-hover.mp3"),
  "hunt-slash": asset("hunt-slash.mp3"),
  "hunt-flash": asset("hunt-flash.mp3"),
  "hunt-shutter": asset("hunt-shutter.mp3"),
  "hunt-stamp": asset("hunt-stamp.mp3"),
  "attr-burst": asset("attr-burst.mp3"),
  "attr-wave": asset("attr-wave.mp3"),
  "patch-sew": asset("patch-sew.mp3"),
  "tape-slap": asset("tape-slap.mp3"),
  "pin-drop": asset("pin-drop.mp3"),
  "thread-pluck": asset("thread-pluck.mp3"),
  stamp: posterMedia.stamp, patch: asset("patch.mp3"), tape: asset("fita.mp3"),
  error: asset("erro.mp3"), wipe: asset("wipe.mp3"),
};
export type PlayV5Sfx = (name: keyof typeof sounds) => void;

export function usePosterSound() {
  const [muted, setMuted] = useState(true);
  const player = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => player.current?.pause(), [muted]);
  const playV5Sfx = useCallback<PlayV5Sfx>(name => {
    const src = sounds[name] ?? (name === "patch-sew" ? sounds.patch : name === "tape-slap" ? sounds.tape : undefined);
    if (muted || !src || typeof Audio === "undefined") return;
    player.current?.pause();
    player.current = new Audio(src);
    void player.current.play().catch(() => {});
  }, [muted]);
  const muteButton = Object.values(sounds).some(Boolean) &&
    <button type="button" className="street-toggle v5-mute" aria-pressed={muted} onClick={() => setMuted(!muted)}>Mute</button>;
  return { playV5Sfx, muteButton };
}

export function usePosterMotion(host: RefObject<HTMLElement | null>) {
  const [playing, setPlaying] = useState(false);
  useLayoutEffect(() => {
    const node = host.current;
    if (!node) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!document.hidden && !reduced.matches && !node.closest('[data-street="off"],[data-fx="off"]'));
    const observer = new MutationObserver(sync);
    for (let el = node.parentElement; el; el = el.parentElement) {
      observer.observe(el, { attributeFilter: ["data-street","data-fx"] });
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); reduced.removeEventListener("change", sync); };
  }, [host]);
  return playing;
}

export function AllocationLoop({ skill, live }: { skill: boolean; live: boolean }) {
  const clip = skill ? posterMedia.loops.actV : posterMedia.loops.actIV;
  if (!clip) return null;
  return <div aria-hidden="true" className="press-loop pointer-events-none" style={{backgroundImage:layer(clip.poster)}}>
    {live && <video autoPlay loop muted playsInline preload="metadata" poster={clip.poster} className="pointer-events-none">
      <source src={clip.webm} type="video/webm"/><source src={clip.mp4} type="video/mp4"/>
    </video>}
  </div>;
}
