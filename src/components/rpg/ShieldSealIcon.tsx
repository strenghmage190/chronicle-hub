import {
  Eye,
  FlaskConical,
  GalleryVerticalEnd,
  LampWallDown,
  Swords,
  UserPlus,
} from "lucide-react";

const seals = {
  points: FlaskConical,
  whisper: Eye,
  tarot: GalleryVerticalEnd,
  scene: LampWallDown,
  threat: Swords,
  sheet: UserPlus,
};

export function ShieldSealIcon({ kind }: { kind: keyof typeof seals }) {
  const Motif = seals[kind];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      className="shield-seal-icon size-8 shrink-0 text-[var(--accent-muted)]"
      fill="none"
      stroke="currentColor"
    >
      <path d="M20 1 37 11v18L20 39 3 29V11Z" opacity=".55" />
      <circle
        className="shield-seal-ring"
        cx="20"
        cy="20"
        r="14.5"
        strokeDasharray="22 3 2 3"
        opacity=".72"
      />
      <Motif x="9" y="9" width="22" height="22" strokeWidth="1.4" />
    </svg>
  );
}
