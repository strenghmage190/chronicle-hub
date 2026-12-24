"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface VvdStageFrameProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  defaultFullscreen?: boolean;
  className?: string;
  children:
    | ReactNode
    | ((ctx: { isFullscreen: boolean; toggleFullscreen: () => void }) => ReactNode);
}

export function VvdStageFrame({
  title,
  subtitle,
  icon,
  actions,
  defaultFullscreen = false,
  className,
  children,
}: VvdStageFrameProps) {
  const [isFullscreen, setIsFullscreen] = useState(defaultFullscreen);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      // Do not close if a modal dialog is open on top
      if (document.querySelector('[role="dialog"]')) return;
      setIsFullscreen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  return (
    <div
      data-fullscreen={isFullscreen ? "true" : undefined}
      className={cn(
        "vvd-stage-frame",
        isFullscreen && "vvd-stage-fullscreen",
        className
      )}
    >
      <div className="vvd-stage-bar">
        <div className="flex min-w-0 items-center gap-2">
          {icon ? <span className="shrink-0 text-[var(--vvd-accent)]">{icon}</span> : null}
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[var(--text-primary)]">{title}</p>
            {subtitle ? (
              <p className="truncate text-[11px] text-[var(--text-muted)]">{subtitle}</p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            className={cn(
              "btn-ghost-glass inline-flex min-h-11 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold",
              isFullscreen && "border-[var(--vvd-accent)] text-[var(--text-primary)]"
            )}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
                Sair da Tela Cheia
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
                Tela Cheia
              </>
            )}
          </button>
        </div>
      </div>

      <div className="vvd-stage-body chronicle-scroll">
        {typeof children === "function"
          ? children({ isFullscreen, toggleFullscreen })
          : children}
      </div>
    </div>
  );
}
