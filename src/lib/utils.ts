import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeUuid(prefix = "id"): string {
  if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
    return prefix + "_" + Array.from(bytes, n => n.toString(16).padStart(2, "0")).join("");
  }
  return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2);
}
