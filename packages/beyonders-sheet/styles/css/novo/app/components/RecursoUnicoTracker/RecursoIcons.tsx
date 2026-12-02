import React from "react";

interface IconProps {
  size?: number;
  className?: string;
}

function IconWrap({ children, size = 14 }: IconProps & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export function BrainIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M12 4a4 4 0 0 1 3.5 2.1 4 4 0 0 1 2.5 3.9 3.5 3.5 0 0 1 0 7 4 4 0 0 1-6 3.5 4 4 0 0 1-6-3.5 3.5 3.5 0 0 1 0-7A4 4 0 0 1 12 4z" />
      <path d="M12 7v10" />
      <path d="M9 10h6" />
      <path d="M9 14h6" />
    </IconWrap>
  );
}

export function SunIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" /><path d="M12 20v2" />
      <path d="M4.93 4.93l1.41 1.41" /><path d="M17.66 17.66l1.41 1.41" />
      <path d="M2 12h2" /><path d="M20 12h2" />
      <path d="M6.34 17.66l-1.41 1.41" /><path d="M19.07 4.93l-1.41 1.41" />
    </IconWrap>
  );
}

export function MoonIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
    </IconWrap>
  );
}

export function CrescentIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M12 3a9 9 0 1 0 9 9c-4 0-7-3-7-7 0-1 .2-2 .7-3z" />
      <path d="M12 3a6 6 0 0 0 9 9" />
    </IconWrap>
  );
}

export function ChainIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M9 12l2 2 4-4" />
      <path d="M10 5H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-4" />
      <path d="M14 5h4a3 3 0 0 1 3 3v4" />
      <path d="M7 7l10 10" />
    </IconWrap>
  );
}

export function LinkIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </IconWrap>
  );
}

export function DropletIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </IconWrap>
  );
}

export function SkullIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="9" cy="12" r="1.5" fill="currentColor" />
      <circle cx="15" cy="12" r="1.5" fill="currentColor" />
      <path d="M12 16c2 0 3-1 3-2H9c0 1 1 2 3 2z" />
      <path d="M8 19c2 1 6 1 8 0" />
    </IconWrap>
  );
}

export function HourglassIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M5 22h14" />
      <path d="M5 2h14" />
      <path d="M6 22l4-10-4-10" />
      <path d="M18 22l-4-10 4-10" />
      <path d="M8 12h8" />
    </IconWrap>
  );
}

export function SwordsIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
      <path d="M13 19l6-6" />
      <path d="M16 16l4 4" />
      <path d="M19 21l2-2" />
      <path d="M14.5 6.5L18 3h3v3l-3.5 3.5" />
      <path d="M5 14l4 4" />
      <path d="M2 20l3-3" />
    </IconWrap>
  );
}

export function ScrollIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M8 3h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M6 7h2" />
      <path d="M6 11h2" />
      <path d="M6 15h2" />
      <path d="M12 7h4" />
      <path d="M12 11h4" />
      <path d="M12 15h2" />
    </IconWrap>
  );
}

export function EarIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6z" />
      <circle cx="12" cy="12" r="3" />
    </IconWrap>
  );
}

export function GearIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </IconWrap>
  );
}

export function HammerIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M15 12l-8.5 8.5a2.12 2.12 0 0 1-3-3L12 9" />
      <path d="M17 7l-3 3" />
      <path d="M20 10l-2-2" />
      <path d="M22 8l-4-4" />
      <path d="M7 14l-4 4" />
    </IconWrap>
  );
}

export function WrenchIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </IconWrap>
  );
}

export function ToolsIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      <path d="M7 14l-4 4" />
    </IconWrap>
  );
}

export function CrossIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M18 6L6 18" />
      <path d="M6 6l12 12" />
    </IconWrap>
  );
}

export function TargetIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </IconWrap>
  );
}

export function LeafIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M11 20A7 7 0 0 1 9.8 6.9C15.5 4.9 17 3.5 19 2c1 2 2 4.5 2 8 0 5.5-4.78 10-10 10z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </IconWrap>
  );
}

export function HeartIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M19 14c1.5-1.5 2.5-3.5 2.5-5.5A4.5 4.5 0 0 0 17 4c-1.5 0-3 .5-5 2-2-1.5-3.5-2-5-2A4.5 4.5 0 0 0 2.5 8.5c0 2 1 4 2.5 5.5L12 22l7-8z" />
    </IconWrap>
  );
}

export function MushroomIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M5.5 10a6.5 6.5 0 0 1 13 0" />
      <path d="M8 10a4 4 0 0 1 8 0" />
      <path d="M11 18h2v-8h-2z" />
      <path d="M8 14a3 3 0 0 0 3 3h2a3 3 0 0 0 3-3" />
    </IconWrap>
  );
}

export function BatIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M12 2C8 2 4 6 4 10c0 2.5 1.5 5 3 6l-1 4c2-1 4-2 6-2s4 1 6 2l-1-4c1.5-1 3-3.5 3-6 0-4-4-8-8-8z" />
      <path d="M9 10a3 3 0 0 1 6 0" />
    </IconWrap>
  );
}

export function FogIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M4 14h16" />
      <path d="M4 18h16" />
      <path d="M6 10h12" />
      <path d="M8 6h8" />
    </IconWrap>
  );
}

export function WarningIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </IconWrap>
  );
}

export function TempleIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18" />
      <path d="M6 12h12" />
      <path d="M6 8h12" />
      <path d="M18 22H6" />
      <path d="M10 22v-6h4v6" />
    </IconWrap>
  );
}

export function SearchIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </IconWrap>
  );
}

export function SparkleIcon({ size }: IconProps) {
  return (
    <IconWrap size={size}>
      <path d="M12 3l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" />
      <path d="M19 10l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" />
      <path d="M5 14l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" />
    </IconWrap>
  );
}
