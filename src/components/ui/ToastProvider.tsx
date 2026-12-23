"use client";

import { AlertTriangle, CheckCircle2, Droplet, Sparkles, X } from "lucide-react";
import {
  createContext,
  memo,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type ToastVariant = "info" | "success" | "blood" | "xp" | "error";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue>({
  pushToast: () => {},
});

const EMPTY_TOASTS: ToastItem[] = [];
let toastStore: ToastItem[] = EMPTY_TOASTS;
const toastListeners = new Set<() => void>();
const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

function emitToasts() {
  for (const listener of toastListeners) {
    listener();
  }
}

function subscribeToasts(listener: () => void) {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

function getToastsSnapshot() {
  return toastStore;
}

function dismissToast(id: string) {
  const timer = toastTimers.get(id);
  if (timer !== undefined) {
    clearTimeout(timer);
    toastTimers.delete(id);
  }
  toastStore = toastStore.filter((item) => item.id !== id);
  emitToasts();
}

function pushToastItem(toast: Omit<ToastItem, "id">) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const next = [...toastStore, { ...toast, id }];
  if (next.length > 4) {
    const dropped = next.slice(0, next.length - 4);
    for (const d of dropped) {
      const timer = toastTimers.get(d.id);
      if (timer !== undefined) {
        clearTimeout(timer);
        toastTimers.delete(d.id);
      }
    }
  }
  toastStore = next.slice(-4);
  emitToasts();

  const timer = setTimeout(() => {
    dismissToast(id);
  }, 4200);
  toastTimers.set(id, timer);
}

const ToastViewport = memo(function ToastViewport() {
  const toasts = useSyncExternalStore(
    subscribeToasts,
    getToastsSnapshot,
    () => EMPTY_TOASTS
  );

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-4 right-4 z-[var(--z-toast)] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          data-notice={toast.variant}
          className={cn(
            "surface-glass pointer-events-auto flex items-start gap-3 rounded-[var(--radius-card)] px-4 py-3 backdrop-blur-md transition-all",
            toast.variant === "blood" && "border-rose-500/50",
            toast.variant === "xp" && "border-amber-500/50",
            toast.variant === "success" && "border-emerald-500/50",
            toast.variant === "error" && "border-rose-500/70 bg-rose-950/85",
            toast.variant === "info" && "border-white/[0.14]"
          )}
        >
          <div className="mt-0.5 shrink-0">
            {toast.variant === "blood" && <Droplet className="h-4 w-4 text-rose-400" />}
            {toast.variant === "xp" && <Sparkles className="h-4 w-4 text-amber-400" />}
            {toast.variant === "success" && (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            )}
            {toast.variant === "error" && <AlertTriangle className="h-4 w-4 text-rose-400" />}
            {toast.variant === "info" && (
              <Sparkles className="h-4 w-4 text-[var(--accent-muted)]" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--text-primary)]">{toast.title}</p>
            {toast.description ? (
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{toast.description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="rounded-[var(--radius-control)] p-1 text-[var(--text-muted)] transition hover:bg-white/[0.08] hover:text-[var(--text-primary)]"
            aria-label="Fechar notificação"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const value = useMemo<ToastContextValue>(() => ({ pushToast: pushToastItem }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
