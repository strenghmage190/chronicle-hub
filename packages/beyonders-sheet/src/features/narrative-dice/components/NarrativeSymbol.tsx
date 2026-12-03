import { useId } from "react";
import type { Resultado } from "../../../../utils/narrativeDice";

export function NarrativeSymbol({simbolo, size = 24}: {simbolo: Resultado; size?: number}) {
  const uid = useId();
  if (simbolo === 'S') {
    return (
      <svg width={size} height={size} aria-hidden="true" data-symbol={simbolo} viewBox="0 0 28 28" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
        <defs>
          <linearGradient id={uid + "-astralGold"} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF8E1" />
            <stop offset="30%" stopColor="#FFE082" />
            <stop offset="70%" stopColor="#FFB300" />
            <stop offset="100%" stopColor="#FF6F00" />
          </linearGradient>
          <radialGradient id={uid + "-astralGlow"} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#1A237E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="14" cy="14" r="12" fill={`url(#${uid}-astralGlow)`} />
        <circle cx="14" cy="14" r="10" stroke={`url(#${uid}-astralGold)`} strokeWidth="0.75" strokeDasharray="4 3" opacity="0.5" />
        <circle cx="14" cy="14" r="6" stroke={`url(#${uid}-astralGold)`} strokeWidth="0.5" opacity="0.3" />
        <path d="M14 2L16.2 11.8L26 14L16.2 16.2L14 26L11.8 16.2L2 14L11.8 11.8Z" fill={`url(#${uid}-astralGold)`} />
        <path d="M14 6L15.6 12.4L22 14L15.6 15.6L14 22L12.4 15.6L6 14L12.4 12.4Z" fill={`url(#${uid}-astralGold)`} opacity="0.75" />
        <circle cx="6" cy="6" r="0.75" fill="#FFE082" />
        <circle cx="22" cy="6" r="0.75" fill="#FFE082" />
        <circle cx="6" cy="22" r="0.75" fill="#FFE082" />
        <circle cx="22" cy="22" r="0.75" fill="#FFE082" />
        <circle cx="14" cy="14" r="1.5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (simbolo === 'C') {
    return (
      <svg width={size} height={size} aria-hidden="true" data-symbol={simbolo} viewBox="0 0 28 28" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
        <defs>
          <linearGradient id={uid + "-abyssCrimson"} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF1744" />
            <stop offset="50%" stopColor="#880E4F" />
            <stop offset="100%" stopColor="#311B92" />
          </linearGradient>
          <filter id={uid + "-corruptFilter"}>
            <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#FF1744" floodOpacity="0.8" />
          </filter>
        </defs>
        <path d="M14 6 C8 2, 6 12, 11 12 M14 22 C20 26, 22 16, 17 16" stroke={`url(#${uid}-abyssCrimson)`} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.75" />
        <path d="M4 14 C4 8, 12 6, 11 11 M24 14 C24 20, 16 22, 17 17" stroke={`url(#${uid}-abyssCrimson)`} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.75" />
        <path d="M7 7 C10 4, 12 12, 8 13 M21 21 C18 24, 16 16, 20 15" stroke={`url(#${uid}-abyssCrimson)`} strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.6" />
        <path
          d="M14 2C9 7, 9 21, 14 26C19 21, 19 7, 14 2Z"
          fill="#0A0514"
          stroke={`url(#${uid}-abyssCrimson)`}
          strokeWidth="1.5"
          filter={`url(#${uid}-corruptFilter)`}
        />
        <ellipse cx="14" cy="14" rx="4" ry="5.5" fill={`url(#${uid}-abyssCrimson)`} />
        <path d="M14 9.5C14.8 12.5 14.8 15.5 14 18.5C13.2 15.5 13.2 12.5 14 9.5Z" fill="#000000" />
        <circle cx="15.5" cy="12.5" r="0.75" fill="#FFFFFF" opacity="0.9" />
      </svg>
    );
  }
  if (simbolo === 'A') {
    return (
      <svg width={size} height={size} aria-hidden="true" data-symbol={simbolo} viewBox="0 0 28 28" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
        <defs>
          <linearGradient id={uid + "-maskWhite"} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id={uid + "-maskDark"} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7E22CE" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
          <linearGradient id={uid + "-amonGold"} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE082" />
            <stop offset="100%" stopColor="#D4AF37" />
          </linearGradient>
          <filter id={uid + "-amonGlow"}>
            <feDropShadow dx="0" dy="0" stdDeviation="1" floodColor="#FFE082" floodOpacity="0.7" />
          </filter>
        </defs>
        <path d="M8 2V6M14 1V5M20 2V6" stroke="#8B5CF6" strokeWidth="0.8" opacity="0.5" />
        <path d="M14 4C9 4, 5 7, 5 13C5 19, 8 24, 14 25.5V4Z" fill={`url(#${uid}-maskDark)`} stroke="#8B5CF6" strokeWidth="0.5" />
        <path d="M14 4C19 4, 23 7, 23 13C23 19, 20 24, 14 25.5V4Z" fill={`url(#${uid}-maskWhite)`} stroke="#64748B" strokeWidth="0.5" />
        <path d="M8.5 12.5C9.5 12 10.5 12 11 13C10.5 13.5 9.5 13.5 8.5 12.5Z" fill="#0A0514" />
        <path d="M17 12.5C17.5 12 18.5 12 19.5 12.5C19.5 13.5 18.5 13.5 17.5 13C17.2 12.8 17.1 12.6 17 12.5Z" fill="#0A0514" />
        <circle cx="18.5" cy="12.5" r="3.5" stroke={`url(#${uid}-amonGold)`} strokeWidth="1" fill="rgba(255, 224, 130, 0.15)" filter={`url(#${uid}-amonGlow)`} />
        <path d="M22 12.5 C24 13.5, 23 18, 21.5 20" stroke={`url(#${uid}-amonGold)`} strokeWidth="0.75" strokeLinecap="round" fill="none" />
        <path d="M10 19C12 21.5 16 21.5 18 19" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} aria-hidden="true" data-symbol={simbolo} viewBox="0 0 24 24" fill="none" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
      <defs>
        <linearGradient id={uid + "-greyMist"} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#475569" stopOpacity="0.6" />
          <stop offset="50%" stopColor="#1E293B" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="9" stroke={`url(#${uid}-greyMist)`} strokeWidth="1.5" strokeDasharray="4 2" />
      <circle cx="12" cy="12" r="5" stroke="#334155" strokeWidth="0.75" strokeDasharray="2 2" opacity="0.5" />
      <path d="M6 18L18 6" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
    </svg>
  );
}
