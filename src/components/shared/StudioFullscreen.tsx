"use client";

import { Maximize, Minimize } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

const FullscreenContext = createContext<{ fullscreen: boolean; toggleFullscreen: () => void } | null>(null);

export function StudioFullscreen({ children, ...props }: ComponentPropsWithoutRef<"section">) {
  const studioRef = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === studioRef.current);
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.fullscreenElement && !document.querySelector('[aria-modal="true"]')) {
        setFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("keydown", onEscape);
    };
  }, [fullscreen]);

  const toggleFullscreen = () => {
    const studio = studioRef.current;
    if (!studio) return;
    if (document.fullscreenElement === studio) {
      void document.exitFullscreen();
      return;
    }
    setFullscreen(!fullscreen);
    if (!fullscreen && document.fullscreenEnabled) {
      // Keep the viewport layout if the browser denies native fullscreen.
      void studio.requestFullscreen().catch(() => {});
    }
  };

  return (
    <section {...props} ref={studioRef} data-fullscreen={fullscreen || undefined}>
      <FullscreenContext.Provider value={{ fullscreen, toggleFullscreen }}>
        {children}
      </FullscreenContext.Provider>
    </section>
  );
}

export function FullscreenButton({ className }: { className: string }) {
  const controls = useContext(FullscreenContext);
  if (!controls) return null;
  const { fullscreen, toggleFullscreen } = controls;
  const label = fullscreen ? "Sair da tela cheia" : "Tela cheia";
  const Icon = fullscreen ? Minimize : Maximize;
  return (
    <button type="button" onClick={toggleFullscreen} aria-pressed={fullscreen} title={label} className={className}>
      <Icon size={16} aria-hidden />
      <span className="sr-only xl:not-sr-only">{label}</span>
    </button>
  );
}
