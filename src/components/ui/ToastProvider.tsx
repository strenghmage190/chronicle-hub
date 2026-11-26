"use client";

import { AlertTriangle, CheckCircle2, Droplet, Sparkles, X } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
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

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-full max-w-sm flex-col gap-2 md:bottom-5"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#161618]/95 px-4 py-3 shadow-2xl backdrop-blur-md transition-all",
              toast.variant === "blood" && "border-red-700/70 shadow-red-950/60",
              toast.variant === "xp" && "border-amber-500/60 shadow-amber-950/50",
              toast.variant === "success" && "border-emerald-700/60",
              toast.variant === "error" && "border-red-600/80 bg-red-950/80",
              toast.variant === "info" && "border-[#2a2a2e]"
            )}
          >
            <div className="mt-0.5 shrink-0">
              {toast.variant === "blood" && <Droplet className="h-4 w-4 text-red-500" />}
              {toast.variant === "xp" && <Sparkles className="h-4 w-4 text-amber-400" />}
              {toast.variant === "success" && (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              )}
              {toast.variant === "error" && <AlertTriangle className="h-4 w-4 text-red-400" />}
              {toast.variant === "info" && <Sparkles className="h-4 w-4 text-violet-400" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-zinc-100">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs text-zinc-400">{toast.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
              aria-label="Fechar notificação"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
