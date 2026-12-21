import { useEffect, useRef } from "react";
import { huntMedia } from "./V5Poster";

export type HuntGroup = keyof typeof huntMedia;
export type Atmosphere = HuntGroup | "Todos";

export function HuntStageBackdrop({ group, live }: { group: Atmosphere; live: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const media = group === "Todos" ? null : huntMedia[group];
  useEffect(() => {
    const node = stage.current;
    const canvas = dust.current;
    const archive = node?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!live || !canvas || !ctx || !node || !archive || (group !== "Sociais" && group !== "Discretos")) return;
    const social = group === "Sociais";
    const fine = matchMedia("(pointer: fine) and (min-width:768px)");
    const palette = getComputedStyle(node);
    const colors = ["--v5-wine-bright","--v5-brass-soft","--v5-paper"].map(key => palette.getPropertyValue(key).trim());
    const points = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.016 + 0.003 * (i % 6),
      size: social ? 8 + Math.random() * 20 : 1 + Math.random() * 1.6,
      color: social ? colors[i % 3] : colors[2],
    }));
    const observer = new ResizeObserver(() => {
      canvas.width = node.clientWidth;
      canvas.height = Math.min(node.clientHeight, 2048);
    });
    observer.observe(node);
    let frame = 0,
      last = 0,
      pointer: PointerEvent | undefined;
    function move(event: PointerEvent) {
      if (fine.matches && event.pointerType === "mouse") pointer = event;
    }
    function reset() {
      pointer = undefined;
      node?.style.removeProperty("--hunt-mx");
      node?.style.removeProperty("--hunt-my");
    }
    const render = (time: number) => {
      if (document.hidden) return;
      frame = requestAnimationFrame(render);
      if (pointer) {
        const rect = node.getBoundingClientRect();
        node.style.setProperty("--hunt-mx", pointer.clientX - rect.left + "px");
        node.style.setProperty("--hunt-my", pointer.clientY - rect.top + "px");
        pointer = undefined;
      }
      if (time - last < 40) return;
      last = time;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const count = canvas.width < 680 ? 9 : 14;
      for (let i = 0; i < count; i++) {
        const p = points[i];
        const y = (p.y + (time * p.speed) / 1000) % 1;
        const x = p.x * canvas.width + Math.sin(time / 1800 + p.y * 6) * 19;
        const top = (1 - y) * canvas.height;
        ctx.globalAlpha = Math.sin(y * Math.PI) * (social ? 0.35 : 0.55);
        if (social) {
          const glow = ctx.createRadialGradient(x, top, 0, x, top, p.size);
          glow.addColorStop(0, p.color);
          glow.addColorStop(1, p.color + "00");
          ctx.fillStyle = glow;
        } else ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, top, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    if (!social) {
      archive.addEventListener("pointermove", move);
      archive.addEventListener("pointerleave", reset);
      fine.addEventListener("change", reset);
    }
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      archive.removeEventListener("pointermove", move);
      archive.removeEventListener("pointerleave", reset);
      fine.removeEventListener("change", reset);
      reset();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [group, live]);
  const clip = media?.clip;
  return (
    <div className="hunt-stage" aria-hidden="true" ref={stage}>
      <div className="hunt-alley">
        <i />
        <i />
        <b />
      </div>
      <div className="hunt-dance">
        <i />
        <i />
      </div>
      <div className="hunt-blinds">
        <i />
        <i />
        <i />
        <i />
        <i />
        <b />
      </div>
      {media?.image && <div className="hunt-print" style={{ backgroundImage: 'url("' + media.image + '")' }} />}
      {clip && live && (
        <video
          key={clip.webm}
          autoPlay
          muted
          playsInline
          loop
          preload="metadata"
          poster={clip.poster}
          className="pointer-events-none"
        >
          <source src={clip.webm} type="video/webm" />
          <source src={clip.mp4} type="video/mp4" />
        </video>
      )}
      {live && (group === "Sociais" || group === "Discretos") && <canvas ref={dust} />}
    </div>
  );
}
