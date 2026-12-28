import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X, Maximize, Play, Pause } from "lucide-react";
import type { ChronicleRow } from "@/lib/diary/exportTimeline";

export function TimelinePresentation({ rows, close }: { rows: ChronicleRow[]; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const entered = useRef(false);
  const [playing, play] = useState(false);
  const visible = rows.filter((row) => row.visivel);
  const current = Math.min(index, visible.length - 1);
  const slide = visible[current];
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => {
      node.close();
      if (entered.current && document.fullscreenElement === document.documentElement)
        void document.exitFullscreen();
    };
  }, []);
  useEffect(() => {
    if (!playing || current >= visible.length - 1) return;
    const timer = setTimeout(() => setIndex(current + 1), 8000);
    return () => clearTimeout(timer);
  }, [playing, current, visible.length]);
  const previous = () => setIndex(Math.max(0, current - 1));
  const next = () => setIndex(Math.min(visible.length - 1, current + 1));
  return (
    <dialog
      ref={dialog}
      aria-label="Apresentação para jogadores"
      className="chrono-show"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "ArrowLeft") previous();
        if (e.key === "ArrowRight") next();
      }}
    >
      <header>
        <span>CRONOLOGIA</span>
        <button
          type="button"
          title="Tela cheia"
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else
              void document.documentElement
                .requestFullscreen?.()
                .then(() => {
                  entered.current = true;
                })
                .catch(() => {});
          }}
        >
          <Maximize size={18} />
        </button>
        <button
          type="button"
          title={playing ? "Pausar" : "Avançar a cada 8 segundos"}
          onClick={() => {
            if (!playing && current === visible.length - 1) setIndex(0);
            play(!playing);
          }}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button type="button" onClick={close} title="Sair da apresentação">
          <X size={20} />
        </button>
      </header>
      {slide ? (
        <article key={current} aria-live="polite">
          <p>
            {slide.era} · {slide.data || "#" + slide.ordem}
          </p>
          <h2 className="font-display">{slide.titulo}</h2>
          <div>{slide.resumo}</div>
        </article>
      ) : (
        <p>Nenhum marco público.</p>
      )}
      <footer>
        <button type="button" title="Anterior" disabled={current <= 0} onClick={previous}>
          <ArrowLeft size={20} />
        </button>
        <span>
          {current + 1} / {visible.length}
        </span>
        <button type="button" title="Próximo" disabled={current >= visible.length - 1} onClick={next}>
          <ArrowRight size={20} />
        </button>
      </footer>
    </dialog>
  );
}
