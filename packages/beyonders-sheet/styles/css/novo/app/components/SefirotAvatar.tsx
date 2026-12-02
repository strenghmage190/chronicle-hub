import { useEffect, useRef } from "react";

interface SefirotAvatarProps {
  src: string;
  name: string;
  sequence: number;
}

// Power tier: lower sequence = stronger
function getTier(sequence: number) {
  if (sequence <= 2) return { primary: "#eab308", secondary: "#facc15", accent: "#fef08a", label: "gold" };
  if (sequence <= 4) return { primary: "#a855f7", secondary: "#c084fc", accent: "#e9d5ff", label: "purple" };
  if (sequence <= 6) return { primary: "#3b82f6", secondary: "#60a5fa", accent: "#bfdbfe", label: "blue" };
  return { primary: "#6b7280", secondary: "#9ca3af", accent: "#d1d5db", label: "steel" };
}

export function SefirotAvatar({ src, name, sequence }: SefirotAvatarProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const rafRef = useRef<number>(0);

  const tier = getTier(sequence);
  const intensity = Math.max(0.4, 1 - (sequence - 1) * 0.07);

  useEffect(() => {
    const ring = ringRef.current;
    const glow = glowRef.current;
    if (!ring || !glow) return;

    const animate = () => {
      angleRef.current += 0.6;
      const a = angleRef.current;

      // Rotating conic gradient ring
      ring.style.background = `conic-gradient(from ${a}deg,
        transparent 0deg,
        ${tier.primary}cc 60deg,
        ${tier.secondary} 120deg,
        ${tier.accent}88 150deg,
        transparent 200deg,
        ${tier.primary}44 280deg,
        transparent 360deg
      )`;

      // Breathing outer glow
      const pulse = 0.3 + Math.sin(a * 0.025) * 0.15;
      glow.style.opacity = String(pulse);

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [tier.primary, tier.secondary, tier.accent]);

  return (
    <div className="relative shrink-0" style={{ width: 72, height: 72 }}>

      {/* ── Outer bloom glow ─────────────────────────────── */}
      <div
        ref={glowRef}
        className="absolute"
        style={{
          inset: "-10px",
          borderRadius: "18px",
          background: `radial-gradient(circle, ${tier.primary}55 0%, transparent 70%)`,
          filter: "blur(8px)",
          pointerEvents: "none",
        }}
      />

      {/* ── Rotating conic ring ──────────────────────────── */}
      <div
        ref={ringRef}
        className="absolute"
        style={{
          inset: "-3px",
          borderRadius: "16px",
          filter: "blur(1.5px)",
          pointerEvents: "none",
        }}
      />

      {/* ── Crisp inner border (static) ─────────────────── */}
      <div
        className="absolute"
        style={{
          inset: "-1px",
          borderRadius: "14px",
          border: `1px solid ${tier.primary}66`,
          pointerEvents: "none",
        }}
      />

      {/* ── Dashed rune ring ─────────────────────────────── */}
      <div
        className="absolute"
        style={{
          inset: "-6px",
          borderRadius: "18px",
          border: `1px dashed ${tier.secondary}44`,
          pointerEvents: "none",
        }}
      />

      {/* ── Avatar image ─────────────────────────────────── */}
      <div
        className="relative overflow-hidden"
        style={{
          width: 72,
          height: 72,
          borderRadius: "13px",
          border: `2px solid ${tier.primary}`,
          boxShadow: `
            0 0 12px ${tier.primary}88,
            0 0 28px ${tier.primary}33,
            inset 0 1px 0 ${tier.accent}22
          `,
        }}
      >
        {src?.trim() && (
          <img
            src={src}
            alt={name}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        )}

        {/* Shimmer sweep overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(
              125deg,
              transparent 20%,
              ${tier.accent}18 45%,
              ${tier.secondary}22 50%,
              transparent 55%
            )`,
            pointerEvents: "none",
          }}
        />

        {/* Bottom vignette */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${tier.primary}22 0%, transparent 50%)`,
            pointerEvents: "none",
          }}
        />
      </div>

      {/* ── Sequence badge ───────────────────────────────── */}
      <div
        className="absolute flex items-center justify-center"
        style={{
          bottom: "-6px",
          right: "-6px",
          width: "22px",
          height: "22px",
          borderRadius: "7px",
          background: `linear-gradient(135deg, ${tier.primary}, ${tier.secondary})`,
          border: `2px solid #0a0a0c`,
          boxShadow: `0 0 10px ${tier.primary}88, 0 2px 4px rgba(0,0,0,0.6)`,
          fontFamily: "'Cinzel', serif",
          fontSize: "0.7rem",
          fontWeight: 700,
          color: sequence <= 2 ? "#1a0a00" : "#fff",
          letterSpacing: "-0.02em",
          zIndex: 10,
        }}
      >
        {sequence}
      </div>
    </div>
  );
}
