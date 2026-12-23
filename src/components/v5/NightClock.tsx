export function NightClock({ time }: { time?: string }) {
  const [hours, minutes] = (time || "00:00").split(":").map(Number);
  return <svg className="ns-dial" width="38" height="38" viewBox="-24 -24 48 48" aria-hidden="true"
    fill="none" stroke="currentColor" strokeLinecap="round">
    <circle r="22" fill="#130d0f"/>
    <circle r="20" strokeOpacity=".45"/>
    {Array.from({ length: 12 }, (_, n) =>
      <path key={n} transform={`rotate(${n * 30})`} d={n % 3 ? "M0 -18v2" : "M0 -18v4"} strokeWidth="1.6"/>)}
    {time && <>
      <path transform={`rotate(${hours * 30 + minutes / 2})`} strokeWidth="2.6" d="M0 2V-10" />
      <path transform={`rotate(${minutes * 6})`} strokeWidth="1.5" d="M0 4V-15" stroke="#f9dfaf"/>
      <circle r="2.5" fill="#a71828"/>
    </>}
  </svg>;
}
