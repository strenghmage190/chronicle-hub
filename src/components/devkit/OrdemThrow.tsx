import { LegadoAstrolabe } from "./LegadoAstrolabe";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { BonusSource } from "./ordemBonuses";
import { OrdemNumeral } from "./OrdemNumeral";
import { inks, OrdemElementDie } from "./OrdemElementDie";

export const throwSeconds = 1.5;
type Point = [number, number, number];
const tau = 2 * Math.PI;
const { sin, cos } = Math;

// Anéis coaxiais dão a cada sólido a sua própria malha, sem carregar um motor 3D.
function ring(n: number, z: number, offset = 0): Point[] {
  const r = Math.sqrt(1 - z * z);
  return Array.from({ length: n }, (_, i) => [r * cos(tau * (i + offset) / n), r * sin(tau * (i + offset) / n), z]);
}

function mesh(sides: number): Point[][] {
  const top: Point = [0, 0, 1], bottom: Point = [0, 0, -1];
  const n = sides === 4 ? 3 : sides === 6 || sides === 8 ? 4 : 5;
  const h = sides === 4 ? -1 / 3 : sides === 6 ? 1 / Math.sqrt(3) : sides === 8 ? 0 :
    sides === 10 ? .10557 : sides === 12 ? .18759 : 1 / Math.sqrt(5);
  const a = ring(n, h), b = ring(n, -h, sides === 6 ? 0 : .5);
  const c = ring(5, .79465), d = ring(5, -.79465, .5);
  const faces: Point[][] = [];
  if (sides === 4 || sides === 6) faces.push(a);
  if (sides === 6) faces.push(b);
  if (sides === 12) faces.push(c, d);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, k = (i + n - 1) % n;
    switch (sides) {
      case 4: faces.push([top, a[i], a[j]]); break;
      case 6: faces.push([a[i], a[j], b[j], b[i]]); break;
      case 8: faces.push([top, a[i], a[j]], [bottom, a[j], a[i]]); break;
      case 10: faces.push([top, a[i], b[i], a[j]], [bottom, b[k], a[i], b[i]]); break;
      case 12: faces.push([c[i], c[j], a[j], b[i], a[i]], [d[k], d[i], b[i], a[i], b[k]]); break;
      default: faces.push([top, a[i], a[j]], [a[i], b[i], a[j]], [a[j], b[i], b[j]], [bottom, b[j], b[i]]);
    }
  }
  return faces;
}

const dot = (a: Point, b: Point) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const unit = (p: Point) => p.map(v => v / Math.hypot(...p)) as Point;
const cross = ([a,b,c]: Point, [x,y,z]: Point): Point => [b*z-c*y, c*x-a*z, a*y-b*x];
const delta = (a: Point, b: Point): Point => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];

// Cada face define a orientação de repouso do sólido inteiro e da sua inscrição.
function orient(points: Point[]) {
  const [a, b, c] = points;
  const right = unit(delta(b, a));
  const normal = unit(cross(right, delta(c, a)));
  const front = dot(a, normal) > 0 ? normal : delta([0, 0, 0], normal);
  return { points, right, down: cross(front, right), front, depth: dot(front, a) };
}
const solids = new Map([4, 6, 8, 10, 12, 20].map(n => [n, mesh(n).map(orient)]));

function Solid({ element, sides, value, spin, tilt, settle }: {
  element: string; sides: number; value: number; spin: number; tilt: number; settle: number;
}) {
  const faces = solids.get(sides) ?? solids.get(20)!;
  const target = faces[value - 1] ?? faces[0];
  const sx = sin(tilt), cx = cos(tilt), sy = sin(spin), cy = cos(spin);
  function project(p: Point): Point {
    const x = dot(p, target.right), y = dot(p, target.down), z = dot(p, target.front);
    const depth = z * cy - x * sy;
    return [x * cy + z * sy, y * cx - depth * sx, y * sx + depth * cx];
  }
  return <g transform="scale(48)" strokeLinejoin="round">
    {faces.map((face, i) => {
      const [x, y, z] = project(face.front);
      if (z < .00001) return null;
      const [u, v] = project(face.right), [w, h] = project(face.down);
      const light = Math.max(0, .65 * z - .32 * x - .63 * y);
      const selected = face === target ? settle : 0;
      const size = sides === 20 ? .58 : sides === 4 ? .9 : sides === 6 ? 1.06 : sides === 12 ? .7 : .59;
      const shape = face.points.map(project).map(([px, py]) => px + "," + py).join(" ");
      return <g key={i}>
        <polygon points={shape} fill="#090710" />
        <polygon points={shape} stroke="currentColor" strokeWidth=".024" fill="currentColor"
          fillOpacity={.04 + light ** 3 * .28} strokeOpacity={.52 + .48 * light} />
        {z > .12 && <g data-face={i + 1} opacity={1 - settle + selected}
          transform={`matrix(${u} ${v} ${w} ${h} ${x * face.depth} ${y * face.depth}) scale(${size / 120})`}>
          <OrdemNumeral element={element} total={i + 1} miniature />
        </g>}
      </g>;
    })}
  </g>;
}

function Wake({ element, t }: { element: string; t: number }) {
  const turn = 360 * t;
  switch (element) {
    case "Legado":
      return <LegadoAstrolabe turn={turn} />;
    case "Sangue":
      return <g fill="currentColor">
        {Array.from({ length: 19 }, (_, i) => {
          const r = (t * 2 + (i * .37)) % 1;
          return <path key={i} transform={`rotate(${i * 137}) translate(0 ${-30 - r * 47}) scale(${1.3 - r})`}
            d="M0 30 Q-5 1 -2 -2 Q3 -7 3 0Z" opacity={1 - r * r} />;
        })}
      </g>;
    case "Morte":
      return <g transform={`rotate(${-turn * 1.7})`}>
        <circle r="68" strokeWidth="5" strokeDasharray="1 6.12" opacity=".66"/>
        <path strokeWidth="3" d="M-73 8C-74 -89 68 -89 64 0S-58 78 -56 0 49 -64 48 0 -39 53 -38 0"/>
        <path d="M-72 14Q-67 75 -4 72T66 19M-70 -14C-50 -80 57 -79 60 -1S-69 72 -49 -9"/>
      </g>;
    case "Conhecimento":
      return <g>
        {[0, 1].map(i => <rect key={i} x="-48" y="-48" width="96" height="96"
          transform={`rotate(${i ? -turn : turn + 45})`} strokeWidth={i ? 2 : 1}/>)}
        {Array.from({ length: 12 }, (_, i) => <path key={i} strokeWidth="2"
          transform={`rotate(${30 * i - turn / 3}) translate(0 -65)`}
          d={["M-4 4 0 -5 4 4M0 0V8","M0 -6 5 0 0 6 -5 0ZM0 -6V6","M-4 -5H4L-4 5H4"][i % 3]} />)}
      </g>;
    case "Energia":
      return <g transform={`rotate(${Math.floor(t * 15) * 37})`}>
        {[0, 120, 240].map(a => <g key={a} transform={`rotate(${a})`}>
          <path d="M-72 5 -55 -26 -50 -17 -38 -63 -30 -50 2 -73 -8 -56 36 -60" strokeWidth="3" />
          <path d="M-69 16 -53 -15 -46 -9 -38 -48 -24 -41 16 -74M-31 -68H-4M-42 -72H-25" stroke="#65faff" strokeWidth="2"/>
        </g>)}
      </g>;
    default:
      return <g transform={`scale(1 ${.35 + Math.abs(sin(t * Math.PI)) * .65})`}>
        <path d="M-79 0Q0 -101 79 0Q0 101 -79 0ZM-69 -18Q0 -99 69 -18M-63 25Q0 89 63 25" strokeWidth="2"/>
        <circle r="46" strokeDasharray="1 3" strokeWidth="13" strokeDashoffset={turn / 8}/>
        <path d="M0 -54V-74M-22 -51 -29 -65M22 -51 29 -65M0 51V71M-22 49 -29 62M22 49 29 62"/>
      </g>;
  }
}

type ThrowDice = { faces: number[]; rolls: number[] };

export function OrdemThrowFrame({ element, faces, rolls, seconds }: ThrowDice & { element: string; seconds: number }) {
  const t = Math.min(1, seconds / .95);
  const settle = Math.min(1, Math.max(0, (seconds - .84) / .16));
  const imprint = element === "Legado" ? 0 : Math.min(1, Math.max(0, (seconds - 1.14) / .18));
  const beat = Math.sin(Math.PI * t);
  return <div className="op1-toss" data-throw={element} role="status">
    <div className="op1-flight" data-many={faces.length > 2} aria-hidden="true">
      {faces.map((sides, i) => {
        const sign = i % 2 ? 1 : -1;
        const phase = t * tau + i * .83;
        const shock = element === "Energia" ? Math.sin(Math.floor(phase * 3) * 12) : 0;
        const drift = element === "Morte" ? 16 * cos(phase) : element === "Conhecimento" ? 0 : 7 * sin(phase) + 9 * shock;
        const rise = element === "Sangue" ? 32 * Math.abs(sin(phase * 1.6)) :
          element === "Morte" ? 17 * sin(phase) : element === "Medo" ? 19 * sin(phase / 2) : 10 * shock;
        const twist = element === "Conhecimento" ? t - sin(t * tau * 4) / (tau * 4) : 1 - (1 - t) ** 1.5;
        const spin = sign * ((1 - twist) * (tau * 1.7 + i * 1.3) + .32 * shock * beat);
        return <svg key={i} data-toss-die={sides} viewBox="-90 -110 180 210" fill="none" color={inks[element]}>
          <g opacity={1 - imprint}>
            <ellipse cy="62" rx={39 - beat * 9} ry="5" fill="currentColor" opacity={.26 - beat * .17}/>
            <g transform={`translate(${sign * drift * beat} ${-rise * beat})`}>
              <g stroke="currentColor" opacity={.45 + .55 * beat}><Wake element={element} t={t} /></g>
              <Solid element={element} sides={sides} value={rolls[i]} spin={spin} tilt={.48 * (1-t) + spin * .73} settle={settle} />
            </g>
          </g>
          {imprint > 0 && <svg x="-60" y="-60" width="120" height="120" opacity={imprint}>
            <rect width="120" height="120" data-landing={i} />
            <OrdemElementDie element={element} value={rolls[i]} seconds={0} />
          </svg>}
        </svg>;
      })}
    </div>
    <strong>Rolando dados…</strong>
    <small>{faces.every(n => n === faces[0]) ? `${faces.length}d${faces[0]}` : faces.map(n => "d" + n).join(" + ")}</small>
  </div>;
}

function Throw({ element, dice, finish }: { element: string; dice: ThrowDice; finish: (node?: HTMLElement) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(0);
  useLayoutEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || ref.current?.closest('[data-fx="off"]')) return finish();
    const start = performance.now();
    let frame = 0, last = start;
    function draw(now: number) {
      if (reduce.matches) return finish();
      if (now - start >= throwSeconds * 1000) return finish(ref.current ?? undefined);
      if (now - last >= 32) {
        last = now;
        setSeconds((now - start) / 1000);
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [finish]);
  return <div ref={ref}><OrdemThrowFrame element={element} {...dice} seconds={seconds} /></div>;
}

// Só a apresentação espera. O sorteio e o custo continuam na ação original.
export function useOrdemThrow(element?: string, initial?: ThrowDice & { bonus: number; sources: BonusSource[] }) {
  const [dice, setDice] = useState<(ThrowDice & { bonus: number }) | undefined>(initial);
  const [sources, setSources] = useState<BonusSource[]>(initial?.sources ?? []);
  const [adding, setAdding] = useState(false);
  const reveal = useCallback(() => setAdding(false), []);
  const landing = useRef<{ dialog: Element; from: DOMRect[] } | null>(null);
  const finish = useCallback((node?: HTMLElement) => {
    const dialog = node?.closest('.omd-record, [role="dialog"]');
    landing.current = dialog && node ? {
      dialog, from: Array.from(node.querySelectorAll("[data-landing]"), die => die.getBoundingClientRect()),
    } : null;
    setAdding(element !== "Legado" && !!node && !!dice?.bonus);
    setDice(undefined);
  }, [dice, element]);
  useLayoutEffect(() => {
    const snapshot = landing.current;
    if (!snapshot || dice) return;
    landing.current = null;
    // O tamanho do modal muda quando o veredito entra. Compensar também esse deslocamento.
    snapshot.dialog.querySelectorAll<HTMLElement>(".op1-die[data-index]").forEach(die => {
      const from = snapshot.from[Number(die.dataset.index)];
      const token = die.querySelector("svg");
      if (!from || !token) return;
      const to = token.getBoundingClientRect();
      if (!to.width) return;
      const dx = from.x - to.x + (from.width - to.width) / 2;
      const dy = from.y - to.y + (from.height - to.height) / 2;
      token.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` },
        { transform: "none" },
      ], { duration: 480, easing: "cubic-bezier(.3,0,.16,1)" });
    });
  }, [dice]);
  const rolling = !!element && !!dice;
  return {
    start: (faces: number[], rolls: number[], bonus: number, parts: BonusSource[]) => {
      if (!element || !faces.length) return;
      setSources(parts.filter(([, amount]) => amount !== 0));
      setDice({ faces, rolls, bonus });
    },
    sources,
    onTotal: adding ? reveal : undefined,
    finish,
    stage: rolling ? <Throw element={element} dice={dice} finish={finish} /> : null,
    skip: rolling || adding ? <button type="button" className="ol-primary" onClick={() => finish()}>Ver resultado</button> : null,
  };
}
