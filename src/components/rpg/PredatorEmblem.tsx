import { cn } from "@/lib/utils";

function normalizePredatorKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function PredatorEmblem({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const key = normalizePredatorKey(name);

  let glyph = (
    // Default heraldic crest
    <g>
      <circle cx="24" cy="24" r="10" stroke="currentColor" strokeWidth="1.6" />
      <path d="M24 11v26M14 24h20" stroke="currentColor" strokeWidth="1.5" />
    </g>
  );

  if (key.includes("beco") || key.includes("alleycat")) {
    // Crossed blades / fangs
    glyph = (
      <g>
        <path d="M14 34L33 15M34 34L15 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M29 14h6v6M13 20v-6h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3" fill="#b91c1c" />
      </g>
    );
  } else if (key.includes("bolsista") || key.includes("bagger")) {
    // Blood bag + cross
    glyph = (
      <g>
        <rect x="16" y="14" width="16" height="20" rx="4" stroke="currentColor" strokeWidth="1.6" />
        <path d="M24 10v4M24 20v8M20 24h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M24 34v3" stroke="#b91c1c" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  } else if (key.includes("sanguessuga") || key.includes("blood leech")) {
    // Twin fangs + crimson drop
    glyph = (
      <g>
        <path d="M16 14l4 14 4-10 4 10 4-14" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M24 28c3 4 4 6 4 8a4 4 0 1 1-8 0c0-2 1-4 4-8z" fill="#b91c1c" stroke="currentColor" strokeWidth="1.2" />
      </g>
    );
  } else if (key.includes("cortador") || key.includes("cleaver")) {
    // Hearth / house + blood drop
    glyph = (
      <g>
        <path d="M13 24l11-10 11 10v11H13V24z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M24 22c2.2 3 3.2 4.6 3.2 6.2a3.2 3.2 0 1 1-6.4 0c0-1.6 1-3.2 3.2-6.2z" fill="#b91c1c" />
      </g>
    );
  } else if (key.includes("consensualista")) {
    // Clasped balance / chalice
    glyph = (
      <g>
        <path d="M16 15h16l-2 9a6 6 0 0 1-12 0l-2-9z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M24 30v7M18 37h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="24" cy="20" r="2.2" fill="#b91c1c" />
      </g>
    );
  } else if (key.includes("fazendeiro") || key.includes("farmer")) {
    // Antler / beast crescent
    glyph = (
      <g>
        <path d="M14 14c0 8 4 13 10 13s10-5 10-13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M17 19l-4-2M31 19l4-2M24 27v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="19" r="2.5" fill="#b91c1c" />
      </g>
    );
  } else if (key.includes("osiris")) {
    // Radiant eye / cult crown
    glyph = (
      <g>
        <path d="M11 24c4-6 9-9 13-9s9 3 13 9c-4 6-9 9-13 9s-9-3-13-9z" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="24" cy="24" r="4" fill="#b91c1c" stroke="currentColor" strokeWidth="1.2" />
      </g>
    );
  } else if (key.includes("sandman")) {
    // Crescent moon + sleep star
    glyph = (
      <g>
        <path d="M28 13a11 11 0 1 0 6 20 9 9 0 1 1-6-20z" stroke="currentColor" strokeWidth="1.6" fill="none" />
        <path d="M30 19l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z" fill="#b91c1c" />
      </g>
    );
  } else if (key.includes("rainha") || key.includes("scene queen")) {
    // Crown + stage diamond
    glyph = (
      <g>
        <path d="M13 31l3-13 8 6 8-6 3 13H13z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M15 35h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="24" cy="15" r="2.2" fill="#b91c1c" />
      </g>
    );
  } else if (key.includes("sereia") || key.includes("siren")) {
    // Alluring rose / heart crest
    glyph = (
      <g>
        <path
          d="M24 35s-10-6.2-10-13.2A5.8 5.8 0 0 1 24 18a5.8 5.8 0 0 1 10 3.8C34 28.8 24 35 24 35z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="#b91c1c"
          fillOpacity="0.35"
        />
        <circle cx="24" cy="22" r="2.2" fill="currentColor" />
      </g>
    );
  }

  return (
    <div
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-gradient-to-br from-red-950/75 via-zinc-950/90 to-amber-950/45 text-amber-300 shadow-inner",
        className
      )}
    >
      <svg viewBox="0 0 48 48" className="h-8 w-8" fill="none" aria-hidden="true">
        <path
          d="M24 4L40 10v13c0 10.5-6.8 18.5-16 21C14.8 41.5 8 33.5 8 23V10L24 4z"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        {glyph}
      </svg>
    </div>
  );
}
