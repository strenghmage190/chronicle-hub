import { OrdemNumeral } from "./OrdemNumeral";

export const totalAt = 1.5;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function OrdemBonus({ element, amount, seconds }: { element: string; amount: number; seconds: number }) {
  if (!amount || seconds < .54 || seconds >= totalAt) return null;
  const enter = clamp((seconds - .54) / .23);
  const pull = clamp((seconds - 1.2) / .3) ** 2;
  const t = (seconds - .54) / (totalAt - .54);
  const wave = Math.sin(Math.PI * t);
  const pulse = Math.sin(t * Math.PI * 3) ** 8;
  const jump = Math.sin(Math.floor(15 * t) * 7) * (1 - t);
  let x = 74, y = -9, sx = 1, sy = 1;
  let mark;
  switch (element) {
    case "Morte":
      x += 15 * (1 - enter);
      y -= 22 * Math.sin(pull * Math.PI) + 14 * (1 - enter);
      mark = <g transform={`rotate(${-t * 390})`}>
        <circle r="33" strokeWidth="3" strokeDasharray="1 4.18" />
        <path d="M-37 7C-43 -39 28 -50 30 -3S-33 34 -26 -7" strokeWidth="2.2" />
      </g>;
      break;
    case "Sangue":
      y -= 37 * (1 - enter) ** 2;
      sx = 1 + pulse * .09;
      sy = 1 + pulse * .18;
      mark = <g strokeWidth="2.4">
        <path d="M-34 3 -27 -6 -24 8 -15 -29 -11 -21 1 -38 9 -23 20 -27 28 -7 34 -11 M-23 18 -12 24 -9 17 0 36 9 20 12 26 22 16" />
        {[-1,1].map(i => <path key={i} d="M0 -8Q-6 5 0 6T0 -8" fill="currentColor" transform={`translate(${i*23} ${18 + t*24})`} />)}
      </g>;
      break;
    case "Conhecimento":
      sx = enter;
      mark = <g transform={`rotate(${90 * (enter-1) - pull*90})`}>
        {[0,90,180,270].map(a => <g key={a} transform={`rotate(${a}) translate(0 ${(enter-1)*18})`}>
          <path d="M-20 -19 0 -37 20 -19M-8 -23 0 -30 8 -23" strokeWidth="1.8"/>
          <path d="M-26 -18 -26 -26 -18 -26 M-30 -9 -33 -14 -30 -19 -27 -14Z" />
        </g>)}
      </g>;
      break;
    case "Energia":
      x += 11 * jump;
      y += 6 * jump;
      mark = <g transform={`skewX(${jump * 19})`} strokeWidth="2.4">
        <path d="M-36 11 -23 -9 -32 -4 -10 -30 -13 -19 18 -32M35 -14 21 11 31 5 9 33 11 21 -19 32"/>
        <path d="M-33 -12 -9 -35 -10 -25 11 -34M12 28 29 11M-41 18H-22M24 -17H39" stroke="#70faff" />
      </g>;
      break;
    default:
      sy = enter * (1 - pull);
      mark = <g strokeWidth="2">
        <path d="M-38 0Q0 -50 38 0Q0 50 -38 0ZM-28 -13Q0 -45 28 -13M0 -27V-39M-15 -24 -19 -32M15 -24 19 -32M0 25V37"/>
        <circle r="27" strokeDasharray="1 4" strokeWidth="4" opacity={wave}/>
      </g>;
  }
  return <g data-modifier={amount} opacity={enter * (1 - pull)} transform={`translate(${x*(1-pull)} ${y*(1-pull)}) scale(${sx} ${sy})`}>
    <path d="M-32 -10 -18 -24 9 -26 30 -16 33 11 13 26 -17 24 -34 9Z" fill="#100a10" stroke="none"/>
    {mark}
    <svg x="-31" y="-31" width="62" height="62" style={{ width: "62%" }} stroke="none">
      <OrdemNumeral element={element} total={amount} signed />
    </svg>
  </g>;
}
