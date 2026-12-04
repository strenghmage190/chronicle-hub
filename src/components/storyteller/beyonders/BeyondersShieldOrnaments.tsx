import React from "react";

export function AbyssEyeSeal() {
  return <svg aria-hidden="true" viewBox="0 0 64 48" fill="none" stroke="currentColor" className="abyss-eye"><path d="M3 24Q32-5 61 24Q32 53 3 24ZM10 24Q32 6 54 24Q32 42 10 24Z"/><circle cx="32" cy="24" r="9"/><path d="m32 15 3 9-3 9-3-9zM32 1v8m0 30v8M15 6l4 6m30-6-4 6"/></svg>;
}

const geometry = {
  d6: "M16 2 29 9v15l-13 7L3 24V9ZM3 9l13 7 13-7M16 16v15",
  d10: "M16 1 30 16 16 31 2 16ZM16 1l6 17-6 13-6-13ZM2 16l8 2 6-4 6 4 8-2",
  d12: "M9 2h14l8 12-5 13-10 4-12-6-3-12ZM16 8l9 6-4 10H11L7 14ZM9 2l7 6 7-6M1 13l6 1m18 0h6M11 24l-7 1m17-1 5 3",
};
export function DieIcon({type}: {type:keyof typeof geometry}) {
  return <svg aria-hidden="true" viewBox="0 0 32 32" className="die-engraving" fill="none" stroke="currentColor"><path d={geometry[type]}/></svg>;
}
export function OrnamentDivider() {
  return <svg className="engraved-divider" aria-hidden="true" viewBox="0 0 400 8" preserveAspectRatio="none"><path fill="currentColor" d="M0 4l190-1v2zm400 0L210 3v2zM195 4l5-4 5 4-5 4z"/></svg>;
}
export function CrystalMeter({value,max,label}: {value:number;max:number;label:string}) {
  const filled = Math.max(0, Math.min(max, value));
  return <span role="progressbar" aria-label={label} aria-valuenow={filled} aria-valuemin={0} aria-valuemax={max} className="crystal-meter">
    {max <= 10 ? Array.from({length:max},(_,i)=><i key={i} data-filled={i<filled}/>) : <i data-filled="true" style={{flex:"none",width:`${100*filled/max}%`}}/>}
  </span>;
}
