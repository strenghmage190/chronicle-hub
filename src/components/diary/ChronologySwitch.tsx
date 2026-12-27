import { useRef, useEffect } from "react";
import { Ellipsis, Play, Plus, Calendar, ChartNoAxesCombined, Settings2 } from "lucide-react";

type View = "horizontal" | "calendar";

export function ChronologySwitch({
  view,
  change,
  configure,
}: {
  view: View;
  change: (view: View) => void;
  configure?: () => void;
}) {
  return (
    <div className="chrono-switch" role="group" aria-label="Visualização da cronologia">
      {configure && (
        <button type="button" title="Configurar" aria-label="Configurar" onClick={configure}>
          <Settings2 size={17} />
        </button>
      )}
      <button
        type="button"
        title="Linha do tempo"
        aria-label="Linha do tempo"
        aria-pressed={view === "horizontal"}
        onClick={() => change("horizontal")}
      >
        <ChartNoAxesCombined size={17} />
      </button>
      <button
        type="button"
        title="Calendário"
        aria-label="Calendário"
        aria-pressed={view === "calendar"}
        onClick={() => change("calendar")}
      >
        <Calendar size={17} />
      </button>
    </div>
  );
}

export function SessionActions({ recap, create }: { recap?: () => void; create?: () => void }) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const node = menu.current;
    if (!node) return;
    function closeOutside(e: Event) {
      if (node?.open && !node.contains(e.target as Node)) node.open = false;
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);
  return (
    <details
      ref={menu}
      className="chrono-actions"
      onKeyDown={(e) => {
        if (e.key === "Escape" && e.currentTarget.open) {
          e.stopPropagation();
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary title="Ações da sessão" aria-label="Ações da sessão">
        <Ellipsis size={18} />
      </summary>
      <div>
        {recap && (
          <button
            type="button"
            onClick={() => {
              menu.current!.open = false;
              recap();
            }}
          >
            <Play size={15} />
            Último resumo
          </button>
        )}
        {create && (
          <button
            type="button"
            onClick={() => {
              menu.current!.open = false;
              create();
            }}
          >
            <Plus size={16} />
            Nova sessão
          </button>
        )}
      </div>
    </details>
  );
}
