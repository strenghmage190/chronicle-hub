"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export function MoltenInk() {
  const artwork = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const element = artwork.current;
    const hero = element?.closest<HTMLElement>(".molten-hero");
    if (!element || !hero) return;

    const ink = element;
    const surface = hero;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");
    let frame = 0;

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      ink.style.removeProperty("--ink-x");
      ink.style.removeProperty("--ink-y");
    }

    function follow(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== "mouse" || frame) return;
      frame = requestAnimationFrame(() => {
        const { left, top, width, height } = surface.getBoundingClientRect();
        const x = (event.clientX - left) / width - 0.5;
        const y = (event.clientY - top) / height - 0.5;
        ink.style.setProperty("--ink-x", `${x * 50}px`);
        ink.style.setProperty("--ink-y", `${y * 34}px`);
        frame = 0;
      });
    }

    surface.addEventListener("pointermove", follow);
    surface.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      reset();
      motion.removeEventListener("change", reset);
      surface.removeEventListener("pointermove", follow);
      surface.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <Image
      ref={artwork}
      className="molten-ink"
      src="/images/landing/molten-ink.webp"
      alt=""
      width={1050}
      height={1050}
      sizes="(max-width: 560px) 82vw, 67vw"
      priority
    />
  );
}
