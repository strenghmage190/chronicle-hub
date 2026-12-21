import { useCallback, useLayoutEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { HuntGroup } from "./HuntStageBackdrop";
import type { PlayV5Sfx } from "./V5Poster";

const cues = { Violentos: "hunt-slash", Sociais: "hunt-flash", Discretos: "hunt-shutter" } as const;
const stampAt = { Violentos: 290, Sociais: 320, Discretos: 360 };

export function HuntTransitionOverlay({
  host,
  group,
  full,
  live,
  lastFlash,
  reveal,
  finish,
  playV5Sfx,
}: {
  host: Element;
  lastFlash: { current: number };
  group: HuntGroup;
  full: boolean;
  live: boolean;
  reveal: () => void;
  finish: () => void;
  playV5Sfx: PlayV5Sfx;
}) {
  // Keep one timeline even when the draft or the sidebar re-renders.
  const actions = useRef({ reveal, finish, playV5Sfx });
  useLayoutEffect(() => {
    actions.current = { reveal, finish, playV5Sfx };
  });
  const flash = useRef<HTMLElement>(null);
  const revealed = useRef(false);
  const done = useRef(false);
  const show = useCallback(() => {
    if (revealed.current) return;
    revealed.current = true;
    actions.current.reveal();
  }, []);
  const skip = useCallback(() => {
    if (done.current) return;
    done.current = true;
    show();
    actions.current.finish();
  }, [show]);
  useLayoutEffect(() => {
    if (!live) {
      skip();
      return;
    }
    const keydown = (event: KeyboardEvent) => {
      if (["Enter", " ", "Escape"].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) skip();
      }
    };
    window.addEventListener("keydown", keydown, true);
    const now = performance.now();
    if (flash.current && !flash.current.dataset.checked) {
      flash.current.dataset.checked = "true";
      if (now - lastFlash.current < 400) flash.current.style.display = "none";
      else lastFlash.current = now;
    }
    const cue = window.setTimeout(() => actions.current.playV5Sfx(cues[group]), group === "Sociais" ? 180 : 0);
    const change = window.setTimeout(show, group === "Discretos" ? 180 : 0);
    const stamp = full
      ? window.setTimeout(() => actions.current.playV5Sfx("hunt-stamp"), stampAt[group])
      : undefined;
    const end = window.setTimeout(skip, full ? 760 : 380);
    return () => {
      window.removeEventListener("keydown", keydown, true);
      for (const timer of [cue, change, stamp, end]) window.clearTimeout(timer);
    };
  }, [live, group, full, lastFlash, show, skip]);
  if (!live) return null;
  return createPortal(
    <button
      className="hunt-cut"
      type="button"
      data-scene={group}
      data-full={full}
      aria-label="Pular cena da caçada"
      onClick={skip}
    >
      {group === "Violentos" && (
        <>
          <b ref={flash} />
          <i />
          <i />
          <i />
        </>
      )}
      {group === "Sociais" && (
        <>
          <i />
          <i />
          <b ref={flash} />
          <em />
        </>
      )}
      {group === "Discretos" &&
        Array.from({ length: 5 }, (_, index) => <i key={index} style={{ "--slat": index } as CSSProperties} />)}
      {full && <span className="v5-cut" />}
    </button>,
    host,
  );
}
