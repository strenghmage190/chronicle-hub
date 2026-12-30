import { useEffect, useRef } from "react";
import { paintSeal } from "./ordemSealMotion";

export function OrdemRollSeal({ element, broken }: { element: string; broken: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const context = node?.getContext("2d");
    if (!node || !context) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const skin = node.closest("[data-fx]");
    const start = performance.now();
    let frame = 0, last = -Infinity;
    let visible = false;
    function draw(now: number) {
      const elapsed = Math.max(0, (now - start) / 1000);
      if (now - last >= 1000 / 30 - 1) {
        paintSeal(context!, element, elapsed, broken);
        last = now;
      }
      if (element === "Morte" || elapsed < 3) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (reduce.matches || skin?.getAttribute("data-fx") === "off") paintSeal(context!, element, 2, broken);
      else if (visible) draw(performance.now());
    }
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
    const focus = new MutationObserver(refresh);
    if (skin) focus.observe(skin, { attributeFilter: ["data-fx"] });
    view.observe(node);
    reduce.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(frame);
      view.disconnect();
      focus.disconnect();
      reduce.removeEventListener("change", refresh);
    };
  }, [element, broken]);
  return <canvas ref={canvas} className="op1-apparition" aria-hidden="true" width={480} height={480} />;
}
