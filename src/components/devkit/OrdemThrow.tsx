import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { OrdemNumeral } from "./OrdemNumeral";
import { inks } from "./OrdemElementDie";

export const throwSeconds = 1.1;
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

const solids = new Map([4, 6, 8, 10, 12, 20].map(n => [n, mesh(n)]));

function Solid({ element, sides, spin, tilt }: { element: string; sides: number; spin: number; tilt: number }) {
  const faces = solids.get(sides) ?? solids.get(20)!;
  const sx = sin(tilt), cx = cos(tilt), sy = sin(spin), cy = cos(spin);
  function project([x, y, z]: Point): Point {
    const depth = z * cy - x * sy;
    return [x * cy + z * sy, y * cx - depth * sx, y * sx + depth * cx];
  }
  return <g transform="scale(48)" strokeLinejoin="round">
    {faces.map((face, i) => {
      const points = face.map(project);
      const [x, y, z] = points.reduce<Point>((sum, p) =>
        [sum[0] + p[0], sum[1] + p[1], sum[2] + p[2]], [0, 0, 0]).map(v => v / points.length);
      if (z <= 0) return null;
      const [a, b] = points;
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const edge = Math.hypot(dx, dy, dz), radius = Math.hypot(x, y, z);
      const light = Math.max(0, (.65 * z - .32 * x - .63 * y) / radius);
      const u = dx / edge, v = dy / edge;
      const w = (y * dz - z * dy) / (radius * edge), h = (z * dx - x * dz) / (radius * edge);
      const size = sides === 20 ? .58 : sides === 4 ? .9 : sides === 6 ? 1.06 : sides === 12 ? .7 : .59;
      const shape = points.map(([px, py]) => px + "," + py).join(" ");
      return <g key={i}>
        <polygon points={shape} fill="#090710" />
        <polygon points={shape} stroke="currentColor" strokeWidth=".024" fill="currentColor"
          fillOpacity={.04 + light ** 3 * .28} strokeOpacity={.52 + .48 * light} />
        {z > .12 && <g transform={`matrix(${u} ${v} ${w} ${h} ${x} ${y}) scale(${size / 120})`}>
          <OrdemNumeral element={element} total={i + 1} miniature />
        </g>}
      </g>;
    })}
  </g>;
}

function Wake({ element, t }: { element: string; t: number }) {
  const turn = 360 * t;
  switch (element) {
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

export function OrdemThrowFrame({ element, faces, seconds }: { element: string; faces: number[]; seconds: number }) {
  const t = Math.min(1, seconds / throwSeconds);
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
        const spin = sign * (twist * tau * 1.7 + i * 1.3 + .32 * shock);
        return <svg key={i} data-toss-die={sides} viewBox="-90 -110 180 210" fill="none" color={inks[element]}>
          <ellipse cy="62" rx={39 - beat * 9} ry="5" fill="currentColor" opacity={.26 - beat * .17}/>
          <g transform={`translate(${sign * drift * beat} ${-rise * beat}) scale(${.68 + .32 * beat})`}>
            <g stroke="currentColor" opacity={.45 + .55 * beat}><Wake element={element} t={t} /></g>
            <Solid element={element} sides={sides} spin={spin} tilt={.48 + spin * .73} />
          </g>
        </svg>;
      })}
    </div>
    <strong>Rolando dados…</strong>
    <small>{faces.every(n => n === faces[0]) ? `${faces.length}d${faces[0]}` : faces.map(n => "d" + n).join(" + ")}</small>
  </div>;
}

function Throw({ element, faces, finish }: { element: string; faces: number[]; finish: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(0);
  useLayoutEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || ref.current?.closest('[data-fx="off"]')) return finish();
    const start = performance.now();
    let frame = 0, last = start;
    function draw(now: number) {
      if (reduce.matches || now - start >= throwSeconds * 1000) return finish();
      if (now - last >= 32) {
        last = now;
        setSeconds((now - start) / 1000);
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [finish]);
  return <div ref={ref}><OrdemThrowFrame element={element} faces={faces} seconds={seconds} /></div>;
}

// Só a apresentação espera. O sorteio e o custo continuam na ação original.
export function useOrdemThrow(element?: string) {
  const [faces, setFaces] = useState<number[]>([]);
  const finish = useCallback(() => setFaces([]), []);
  const rolling = !!element && faces.length > 0;
  return {
    start: (dice: number[]) => { if (element && dice.length) setFaces(dice); },
    finish,
    stage: rolling ? <Throw element={element} faces={faces} finish={finish} /> : null,
    skip: rolling ? <button type="button" className="ol-primary" onClick={finish}>Ver resultado</button> : null,
  };
}
