import { cn } from "@/lib/utils";

export type ChronicleCrestVariant = "astrolabe" | "compass" | "codex" | "seal";

interface ChronicleCrestSvgProps {
  variant?: ChronicleCrestVariant;
  size?: number;
  className?: string;
}

export function ChronicleCrestSvg({
  variant = "astrolabe",
  size = 56,
  className,
}: ChronicleCrestSvgProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.45}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-variant={variant}
      className={cn("chronicle-crest shrink-0", className)}
    >
      {variant === "astrolabe" ? (
        <>
          <g className="crest-orbit-slow">
            <circle cx="32" cy="32" r="25" opacity="0.45" />
            <path d="M32 4v5M32 55v5M4 32h5M55 32h5" opacity="0.65" />
            <circle cx="57" cy="32" r="1.5" fill="currentColor" opacity="0.85" />
          </g>
          <g className="crest-orbit-rev">
            <circle
              cx="32"
              cy="32"
              r="18"
              strokeDasharray="6 4 2 4"
              opacity="0.72"
            />
            <circle cx="14" cy="32" r="1.4" fill="currentColor" opacity="0.75" />
            <circle cx="32" cy="14" r="1.4" fill="currentColor" opacity="0.75" />
          </g>
          <path
            className="crest-pulse"
            d="M32 19l3.2 9.8L45 32l-9.8 3.2L32 45l-3.2-9.8L19 32l9.8-3.2Z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <circle cx="32" cy="32" r="2.2" fill="currentColor" />
        </>
      ) : variant === "compass" ? (
        <>
          <circle cx="32" cy="32" r="24" opacity="0.4" />
          <path d="M32 5v4M32 55v4M5 32h4M55 32h4" opacity="0.65" />
          <circle
            className="crest-orbit-slow"
            cx="32"
            cy="32"
            r="17"
            strokeDasharray="4 4"
            opacity="0.62"
          />
          <g className="crest-needle">
            <path
              d="M32 14l4.5 18L32 50l-4.5-18Z"
              fill="currentColor"
              fillOpacity="0.14"
            />
            <path d="M32 14l4.5 18H27.5Z" fill="currentColor" fillOpacity="0.42" />
          </g>
          <circle cx="32" cy="32" r="2.5" fill="currentColor" />
        </>
      ) : variant === "codex" ? (
        <>
          <circle
            className="crest-orbit-slow"
            cx="32"
            cy="32"
            r="24"
            strokeDasharray="10 5 2 5"
            opacity="0.48"
          />
          <path
            d="M14 21c5.5-2.5 12-1.5 18 2 6-3.5 12.5-4.5 18-2v23c-5.5-2.5-12-1.5-18 2-6-3.5-12.5-4.5-18-2Z"
            fill="currentColor"
            fillOpacity="0.1"
          />
          <path d="M32 23v23" opacity="0.75" />
          <path d="M19 28h7M19 34h7M38 28h7M38 34h7" opacity="0.5" />
          <path
            className="crest-pulse"
            d="M32 11l2.2 4.8L39 18l-4.8 2.2L32 25l-2.2-4.8L25 18l4.8-2.2Z"
            fill="currentColor"
            fillOpacity="0.25"
          />
        </>
      ) : (
        <>
          <circle
            className="crest-orbit-slow"
            cx="32"
            cy="32"
            r="24"
            strokeDasharray="8 4 2 4"
            opacity="0.58"
          />
          <path
            d="M32 11l17 10v22L32 53 15 43V21Z"
            fill="currentColor"
            fillOpacity="0.12"
            opacity="0.82"
          />
          <path d="M22 25l9 6-5 8 10 5" opacity="0.5" />
          <path
            className="crest-pulse"
            d="M32 21l5 11-5 11-5-11Z"
            fill="currentColor"
            fillOpacity="0.28"
          />
        </>
      )}
    </svg>
  );
}
