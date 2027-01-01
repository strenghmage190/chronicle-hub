"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity, BatteryCharging, Brain, Check, Dices, Fingerprint,
  Flame, HeartPulse, MoreHorizontal, NotebookPen, Pentagon, ScanSearch, Settings2, SlidersHorizontal,
  Star, Swords, X, Zap, type LucideIcon,
} from "lucide-react";
import { CombatIcon, GrimoireIcon, PowersIcon, InventoryIcon, CaseIcon, SecretIcon } from "./ordemNavIcons";
import { Portrait } from "@/components/devkit/OrdemCredential";
import type { OrdemMetersData } from "./ordemDossierData";

export const centerPages = [
  { id: "combat", label: "Combate", icon: CombatIcon },
  { id: "grimoire", label: "Grimório", icon: GrimoireIcon },
  { id: "powers", label: "Poderes", icon: PowersIcon },
  { id: "inventory", label: "Inventário", icon: InventoryIcon },
  { id: "adjustments", label: "Ajustes", icon: SlidersHorizontal },
  { id: "case", label: "Caso", icon: CaseIcon },
  { id: "secret", label: "Segredos", icon: SecretIcon },
] as const;
export type CenterPage = typeof centerPages[number]["id"];
const pages = [
  { id: "agent", label: "Agente", icon: Fingerprint },
  { id: "attributes", label: "Atributos", icon: Pentagon },
  { id: "skills", label: "Perícias", icon: ScanSearch },
  ...centerPages.slice(0, 4),
  { id: "resources", label: "Recursos", icon: HeartPulse },
  ...centerPages.slice(4),
] as const;
export type MobilePage = typeof pages[number]["id"];
export type Resource = "pv" | "san" | "pe" | "pd";
export const tracks = {
  pv: ["Vida", Activity], san: ["Sanidade", Brain], pe: ["Esforço", BatteryCharging], pd: ["Determinação", Flame],
} as const;
type Panel = "party" | "photo" | "attack" | "favorites" | "nav" | "shortcuts" | "preferences" | "dice" | Resource;
const holds = { shortcuts: "Ações rápidas", dice: "Dados", attack: "Atacar", favorites: "Favoritas", pv: "Vida", notes: "Anotações" };
type Hold = keyof typeof holds;
type Options = {
  visualElement?: string;
  paper: "slate" | "manila";
  focus: boolean;
  favoriteArts: string[];
  left: boolean;
  compact: boolean;
  hideNumbers: boolean;
  vibration: boolean;
  reduced: boolean;
  start: MobilePage | "";
  hold: Hold;
};

export function mobileOptions(raw: string | null, master: boolean, gamma = false): Options {
  let saved: Partial<Options> = {};
  try { saved = JSON.parse(raw ?? "{}") ?? {}; } catch { /* Preferências locais inválidas */ }
  return {
    visualElement: typeof saved.visualElement === "string" ? saved.visualElement : undefined,
    paper: saved.paper === "manila" ? "manila" : "slate",
    focus: saved.focus === true,
    left: saved.left === true,
    compact: saved.compact === true,
    hideNumbers: saved.hideNumbers === true,
    vibration: saved.vibration === true,
    reduced: saved.reduced === true,
    start: pages.find(p => p.id === saved.start && (gamma || (p.id !== "adjustments" && (master || p.id !== "secret"))))?.id ?? "",
    hold: saved.hold && Object.hasOwn(holds, saved.hold) ? saved.hold : "shortcuts",
    favoriteArts: Array.isArray(saved.favoriteArts) ? saved.favoriteArts.filter(name => typeof name === "string") : [],
  };
}

function Drawer({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return <dialog ref={dialog} className="omob-drawer" aria-label={title}
    onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <section>
      <header onPointerDown={event => {
        if ((event.target as Element).closest("button")) return;
        start.current = event.clientY;
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerMove={event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          dialog.current!.style.translate = `0 ${Math.max(0, event.clientY - start.current)}px`;
      }} onPointerUp={event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId) && event.clientY - start.current > 65) close();
      }} onLostPointerCapture={() => { if (dialog.current) dialog.current.style.translate = ""; }}>
        <h2>{title}</h2><button type="button" aria-label="Fechar" onClick={close}><X size={20} /></button>
      </header>
      {children}
    </section>
  </dialog>;
}

type Props = {
  gamma?: boolean;
  page: MobilePage;
  navigate: (id: MobilePage) => void;
  options: Options;
  configure: (options: Options) => void;
  meters: OrdemMetersData;
  limits: Record<Resource, number>;
  adjust: (key: Resource, n: number) => void;
  canEdit: boolean;
  master: boolean;
  campaignId: string;
  party: ReactNode;
  photo?: string;
  tools: boolean;
  toggleTools: () => void;
  attributes: readonly { key: string; label: string; die?: number }[];
  roll: (attribute: string) => void;
  weapons: { key?: string; name: string }[];
  favorites: string[];
  attack: (key: string) => void;
  testSkill: (name: string) => void;
  notes: () => void;
};

export function OrdemMobile({ gamma, page, navigate, options, configure, meters, limits, adjust, canEdit, master, campaignId, party,
  photo, tools, toggleTools, attributes, roll, weapons, favorites, attack, testSkill, notes }: Props) {
  const [recent, setRecent] = useState<MobilePage[]>([]);
  useEffect(() => {
    setRecent(previous => [page, ...previous.filter(id => id !== page)].slice(0, 3));
  }, [page]);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [amount, setAmount] = useState(1);
  const [sign, setSign] = useState(-1);
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 64rem)");
    const dismiss = () => { if (desktop.matches) setPanel(null); };
    desktop.addEventListener("change", dismiss);
    return () => { stop(); desktop.removeEventListener("change", dismiss); };
  }, []);
  const available = pages.filter(p => gamma || (p.id !== "adjustments" && (master || p.id !== "secret")));
  const active = available.find(p => p.id === page) ?? pages[0];
  const visible: Resource[] = meters.determination ? ["pv", "pd"] : ["pv", "san", "pe"];
  const resource = visible.find(id => id === panel);
  const close = () => setPanel(null);
  const go = (id: MobilePage) => { close(); navigate(id); };
  const open = (id: Panel) => {
    if (options.vibration) navigator.vibrate?.(12);
    setPanel(id); setAmount(1); setSign(-1);
  };
  function shortcut(id: Hold) {
    if (!canEdit) { open("shortcuts"); return; }
    if (id === "attack" && !weapons.length) go("combat");
    else if (id === "favorites" && !favorites.length) go("skills");
    else if (id === "notes") { close(); notes(); }
    else open(id);
  }
  const title = resource ? tracks[resource][0] : panel === "preferences" ? "Preferências" :
    panel === "party" ? "Equipe da campanha" : panel === "photo" ? meters.identity.name : panel === "attack" ? "Armas equipadas" : panel === "favorites" ? "Perícias favoritas" :
    panel === "shortcuts" ? "Ações rápidas" : panel === "dice" ? "Teste de atributo" : "Navegar pelo dossiê";
  function choice(label: string, Icon: LucideIcon, action: () => void, selected?: boolean, key = label) {
    return <button key={key} type="button" aria-current={selected ? "page" : undefined} onClick={action}>
      <Icon size={25} strokeWidth={1.6} aria-hidden />{label}
    </button>;
  }
  const next = resource ? Math.max(0, Math.min(limits[resource], meters[resource] + sign * amount)) : 0;
  return <div className="omob no-print">
    <button type="button" className="omob-name" onClick={() => go("agent")} title={meters.identity.name}>
      <Portrait photo={meters.identity.photo} portraitSrc={photo} />
      <span><b>{meters.identity.name || "Agente"}</b><small aria-live="polite">{active.label}</small></span>
    </button>
    <button type="button" aria-label="Ferramentas" aria-expanded={tools} onClick={toggleTools}><MoreHorizontal /></button>
    <div className="omob-values">{visible.map(id => {
      const [label, Icon] = tracks[id];
      return <button type="button" data-track={id} key={id} disabled={!canEdit}
        aria-label={`${label} · ${meters[id]} de ${limits[id]}`} onClick={() => open(id)}>
        <Icon size={17} aria-hidden />{options.hideNumbers ? id.toUpperCase() : <>{meters[id]}<small>/{limits[id]}</small></>}
      </button>;
    })}</div>
    {gamma ? <nav className="omob-recent gx-mobile" aria-label="Acesso rápido">
      {choice("Vital", HeartPulse, () => go("resources"), page === "resources")}
      {choice("Combate", Swords, () => go("combat"), page === "combat")}
      {choice("Perícias", ScanSearch, () => go("skills"), page === "skills")}
      {choice("Caso", NotebookPen, () => go("case"), page === "case")}
    </nav> : <nav className="omob-recent" aria-label="Seções recentes">
      {recent.length < 2 && <button type="button" onClick={() => open("shortcuts")}><Zap size={16} />Ações rápidas</button>}
      {recent.filter(id => id !== page).map(id => {
        const item = available.find(p => p.id === id);
        return item && <button key={id} type="button" aria-label={"Voltar a " + item.label} onClick={() => go(id)}>
          <item.icon size={16} aria-hidden />{item.label}
        </button>;
      })}
    </nav>}
    <button className="omob-fab" type="button" aria-label="Navegar pelo dossiê" aria-haspopup="dialog"
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        held.current = false;
        timer.current = window.setTimeout(() => { held.current = true; shortcut(options.hold); }, 480);
      }} onPointerMove={event => { if (event.buttons && Math.hypot(event.movementX, event.movementY) > 12) stop(); }}
      onPointerLeave={stop} onPointerCancel={stop} onPointerUp={stop}
      onContextMenu={e => e.preventDefault()}
      onClick={e => { if (!held.current || !e.detail) open("nav"); held.current = false; }}>
      {gamma ? <><MoreHorizontal size={18} aria-hidden />Mais</> : <active.icon size={23} aria-hidden />}
    </button>
    {panel && <Drawer title={title} close={close}>
      {panel === "nav" && <>
        {photo && <button type="button" className="omob-portrait" onClick={() => open("photo")}>Ampliar retrato</button>}
        <nav className="omob-grid" aria-label="Seções da ficha">
          {available.map(p => choice(p.label, p.icon, () => go(p.id), page === p.id))}
          {!master && canEdit && choice("Dados", Dices, () => open("dice"))}
        </nav>
        {master && <div className="omob-gm">
          <button type="button" onClick={() => open("party")}>Trocar ficha</button>
          <a href={`/c/${campaignId}/session`}>Escudo do Mestre</a>
        </div>}
        <footer>
          <button onClick={() => open("shortcuts")}><Zap size={16} />Ações rápidas</button>
          <button onClick={() => open("preferences")}><Settings2 size={16} />Preferências</button>
        </footer>
      </>}
      {panel === "party" && master && party}
      {panel === "photo" && photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="omob-zoom" src={photo} alt={meters.identity.name} />
      )}
      {panel === "shortcuts" && <div className="omob-grid">
        {canEdit && choice("Dados", Dices, () => open("dice"))}
        {choice("Atacar", Swords, () => canEdit && weapons.length ? open("attack") : go("combat"))}
        {canEdit && choice("Vida", Activity, () => open("pv"))}
        {choice("Favoritas", Star, () => canEdit && favorites.length ? open("favorites") : go("skills"))}
        {choice("Anotações", NotebookPen, () => { close(); if (canEdit) notes(); else go("case"); })}
        {choice("Navegar", Pentagon, () => open("nav"))}
      </div>}
      {(panel === "attack" || panel === "favorites") && canEdit && <div className="omob-picks">
        {panel === "attack" ? weapons.map(w =>
          choice(w.name, Swords, () => { close(); attack(w.key ?? w.name); }, false, w.key ?? w.name))
          : favorites.map(name => choice(name, Dices, () => { close(); testSkill(name); }))}
      </div>}
      {panel === "dice" && canEdit && <div className="omob-grid">{attributes.map(a =>
        a.die ? <button key={a.key} type="button" aria-label={`Rolar ${a.label} com d${a.die}`}
          onClick={() => { close(); roll(a.key); }}>
          <b className="gx-inline" data-step={a.die}>{a.die}</b>{a.label}
        </button> : choice(a.label, Dices, () => { close(); roll(a.key); }))}</div>}
      {resource && canEdit && <div className="omob-adjust">
        <div>{[-1, 1].map(s => <button key={s} aria-pressed={sign === s} onClick={() => setSign(s)}>
          {s < 0 ? "Diminuir" : "Recuperar"}</button>)}</div>
        <div><button aria-label="Menos" onClick={() => setAmount(Math.max(1, amount - 1))}>−</button>
          <input type="number" inputMode="numeric" min={1} max={999} aria-label="Quantidade" value={amount || ""}
            onChange={e => setAmount(Math.min(999, Math.max(0, Math.trunc(Number(e.target.value) || 0))))} />
          <button aria-label="Mais" onClick={() => setAmount(Math.min(999, amount + 1))}>+</button></div>
        <div>{[1,5,10,20].map(n => <button key={n} aria-pressed={amount === n} onClick={() => setAmount(n)}>{n}</button>)}</div>
        <button disabled={!amount || next === meters[resource]} onClick={() => { adjust(resource, next); close(); }}>
          <Check size={17} />Confirmar · {meters[resource]} → {next} / {limits[resource]}</button>
      </div>}
      {panel === "preferences" && <div className="omob-settings">
        <label>Ao abrir a ficha<select value={options.start} onChange={e => configure({ ...options, start: e.target.value as Options["start"] })}>
          <option value="">Última seção</option>
          {available.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select></label>
        {canEdit && <label>Ao segurar<select value={options.hold} onChange={e => configure({ ...options, hold: e.target.value as Hold })}>
          {Object.entries(holds).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>}
        <label>Fundo<select value={options.paper} onChange={e => configure({ ...options, paper: e.target.value === "manila" ? "manila" : "slate" })}>
          <option value="slate">Preto{gamma ? " (padrão)" : ""}</option><option value="manila">Papel manila</option>
        </select></label>
        {([["focus","Modo foco"],["left","Botão à esquerda"],["compact","Modo compacto"],["hideNumbers","Ocultar valores"],
          ["reduced","Reduzir movimento"],["vibration","Vibração"]] as const).map(([key,label]) =>
          <label key={key}>{label}<input type="checkbox" checked={options[key]} onChange={e => configure({ ...options, [key]: e.target.checked })} /></label>)}
      </div>}
    </Drawer>}
  </div>;
}
