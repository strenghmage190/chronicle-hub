export function RefugeBtnCorners({ active = false }: { active?: boolean }) {
  const stroke = active ? "currentColor" : "var(--accent, #d99b26)";
  return (
    <svg
      aria-hidden="true"
      className="refuge-btn-corners"
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      fill="none"
    >
      <path
        d="M1 8V1H9 M91 1H99V8 M1 32V39H9 M91 39H99V32"
        stroke={stroke}
        strokeWidth="1.3"
        strokeOpacity={active ? 0.5 : 0.72}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
