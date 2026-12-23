import { useEffect, useRef } from "react";

export function GrayFogParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 640px)");
    let animId = 0;
    let last = 0;
    const particles: {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      alpha: number;
      alphaDir: number;
    }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.15,
        vy: -Math.random() * 0.2 - 0.05,
        alpha: Math.random() * 0.3,
        alphaDir: (Math.random() - 0.5) * 0.003,
      });
    }

    const draw = (now: number) => {
      animId = requestAnimationFrame(draw);
      const elapsed = now - last;
      if (elapsed < 1000 / 24) return;
      last = now;
      const step = Math.min(elapsed, 80) / (1000 / 60);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const count = small.matches ? 16 : particles.length;
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.alpha += p.alphaDir * step;

        if (p.alpha <= 0.02 || p.alpha >= 0.35) p.alphaDir *= -1;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 170, 160, ${p.alpha})`;
        ctx.fill();

        // Subtle glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 170, 160, ${p.alpha * 0.15})`;
        ctx.fill();
      }
    };

    const sync = () => {
      cancelAnimationFrame(animId);
      if (document.hidden || reduced.matches || canvas.closest('[data-fx="off"]')) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      last = performance.now();
      animId = requestAnimationFrame(draw);
    };
    const observer = new MutationObserver(sync);
    for (let el = canvas.parentElement; el; el = el.parentElement) {
      observer.observe(el, { attributeFilter: ["data-fx"] });
    }
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    sync();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      aria-hidden="true"
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
        opacity: 0.6,
      }}
    />
  );
}
