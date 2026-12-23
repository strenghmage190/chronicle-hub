"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { Star } from "lucide-react";

type Destination = { href: string; label: string };
type History = { pins: string[]; recent: string[] };
const empty: History = { pins: [], recent: [] };
export const NightLinks = createContext<{ favorites: Destination[]; recent: Destination[] }>({ favorites: [], recent: [] });

export function useNightLinks(scope: string, path: string, allowed: Destination[]) {
  const [saved, setSaved] = useState({ scope: "", value: empty });
  const current = allowed.find(item => path === item.href || path.startsWith(item.href + "/"));
  const key = "chronicle:night-links:" + scope;
  const href = current?.href;

  useEffect(() => {
    if (!scope) return;
    let history = empty;
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "null");
      if (Array.isArray(raw?.pins) && Array.isArray(raw?.recent)) history = raw;
    } catch { /* Storage may be unavailable. */ }
    setSaved(prev => ({ scope, value: prev.scope === scope ? prev.value : history }));
  }, [key, scope]);

  useEffect(() => {
    if (!scope || !href) return;
    setSaved(prev => prev.scope !== scope || prev.value.recent[0] === href ? prev : {
      scope, value: { ...prev.value, recent: [href, ...prev.value.recent.filter(id => id !== href)].slice(0, 5) },
    });
  }, [scope, href]);

  useEffect(() => {
    if (!scope || saved.scope !== scope) return;
    try { localStorage.setItem(key, JSON.stringify(saved.value)); } catch { /* Keep in memory. */ }
  }, [key, scope, saved]);

  const { pins, recent } = saved.scope === scope ? saved.value : empty;
  const resolve = (ids: string[]) => ids.flatMap(id => allowed.filter(item => item.href === id));
  const links = {
    favorites: resolve(pins),
    recent: resolve(recent.filter(id => id !== href && !pins.includes(id))).slice(0, 3),
  };
  const pinned = !!href && pins.includes(href);
  function toggle() {
    if (!href) return;
    setSaved({ scope, value: { recent, pins: pinned ? pins.filter(id => id !== href) : [...pins, href] } });
  }
  return { links, current, pinned, toggle };
}

export function NightShortcuts() {
  const { favorites, recent } = useContext(NightLinks);
  return <>
    {[favorites, recent].map((items, index) => items.length ? <div className="ns-shortcuts" key={index}>
      <span>{index ? "Recentes" : "Favoritos"}</span>
      {items.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
    </div> : null)}
  </>;
}

export function NightPin({ shortcuts }: { shortcuts: ReturnType<typeof useNightLinks> }) {
  const { current, pinned, toggle, links } = shortcuts;
  return <div className="ns-pin-menu">
    {current && <button type="button" onClick={toggle} aria-pressed={pinned}
      title={(pinned ? "Desafixar " : "Fixar ") + current.label}>
      <Star size={15} fill={pinned ? "currentColor" : "none"}/>
      {pinned ? "Desafixar " : "Fixar "}{current.label}
    </button>}
    {!!(links.favorites.length || links.recent.length) &&
      <details><summary>Atalhos da noite</summary><NightShortcuts/></details>}
  </div>;
}
