import { useEffect, useRef, useState } from "react";
import { panelWidth, readLayout, type DeskSection } from "./ordemLayout";

export function useOrdemLayout(key: string | null, medo = false) {
  const root = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState(() => readLayout(null,medo));
  const [loaded, setLoaded] = useState<string>();
  const [narrow, setNarrow] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [dragging, setDragging] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!key || !node) return;
    try { setLayout(readLayout(localStorage.getItem(key),medo)); }
    catch { setLayout(readLayout(null,medo)); }
    setLoaded(key);
    const observer = new ResizeObserver(([entry]) => {
      setNarrow(entry.contentRect.width < 980);
      if (entry.contentRect.width >= 980) setDrawer(false);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [key,medo]);

  useEffect(() => {
    if (!key || loaded !== key || dragging) return;
    try { localStorage.setItem(key, JSON.stringify(layout)); } catch { /* Só nesta sessão. */ }
  }, [layout, key, loaded, dragging]);

  function dismiss() {
    setDrawer(false);
    trigger.current?.focus();
  }

  useEffect(() => {
    if (!key) return;
    if (drawer) close.current?.focus();
    function shortcut(e: KeyboardEvent) {
      if (e.defaultPrevented || document.querySelector('[aria-modal=true],dialog[open],:popover-open,.campaign-tour')) return;
      if (drawer && e.key === "Escape") {
        e.preventDefault();
        dismiss();
        return;
      }
      if (!e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.repeat ||
        (e.target instanceof HTMLElement && e.target.closest("input,textarea,select,[contenteditable=true],[role=textbox]"))) return;
      const index = Number(e.key) - 1;
      if (!(index >= 0 && index < 5)) return;
      const tab = root.current?.querySelectorAll<HTMLButtonElement>('[data-shield-tabs][aria-label="Mesa"] button')[index];
      if (!tab) return;
      e.preventDefault();
      setDrawer(false);
      tab.click();
      requestAnimationFrame(() => tab.focus());
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [key, drawer]);

  const toggle = (option: "panel" | "dark" | "focus" | "compact" | "left") =>
    setLayout(prev => ({...prev, [option]: !prev[option]}));
  const resize = (width: number) => setLayout(prev => ({...prev, width: panelWidth(width)}));
  const separator = <div className="ordo-grip" role="separator" tabIndex={0} aria-orientation="vertical"
    aria-label="Largura do painel" aria-valuemin={300} aria-valuemax={480} aria-valuenow={layout.width}
    title="Arraste para ajustar ou atravesse a mesa para mudar de lado. Clique duas vezes para restaurar."
    onDoubleClick={() => resize(340)}
    onKeyDown={event => {
      if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
      event.preventDefault();
      resize(event.key === "Home" ? 300 : event.key === "End" ? 480 :
        layout.width + ((event.key === "ArrowRight") === layout.left ? 16 : -16));
    }}
    onPointerDown={event => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }}
    onLostPointerCapture={() => setDragging(false)}
    onPointerMove={event => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
      const box = event.currentTarget.parentElement!.getBoundingClientRect();
      const x = event.clientX - box.left;
      const left = x < box.width / 2;
      setLayout(prev => ({...prev, left, width:panelWidth(left ? x : box.width - x)}));
    }}/>;
  return {root, layout, toggle, reorder: (order: DeskSection[]) => setLayout(prev => ({...prev, order})), dragging, separator, narrow, drawer, trigger, close, dismiss,
    open: narrow ? drawer : layout.panel,
    togglePanel: () => narrow ? setDrawer(v => !v) : toggle("panel")};
}
