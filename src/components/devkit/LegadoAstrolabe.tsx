// A mesma escala acompanha a rotação de cada dado e enquadra o total.
export function LegadoAstrolabe({ turn = 0 }: { turn?: number }) {
  return <g className="rlp-astrolabe" stroke="currentColor" strokeWidth=".8" fill="none">
    <circle r="74" />
    <circle r="70" strokeWidth="5" pathLength="120" strokeDasharray=".2 .8" />
    <circle r="66" />
    <g transform={`rotate(${turn})`}>
      {Array.from({length: 12}, (_, i) => (
        <g key={i} transform={`rotate(${i * 30})`}>
          <path d="M0 -67V-74M-4 -75 0 -81 4 -75" />
          <path d="M0 -86 2 -78 0 -72 -2 -78Z" fill="currentColor" />
          <path d="M-17 -64Q0 -36 17 -64M-12 -65 0 -52 12 -65" opacity=".8" />
          <circle cy="-61" r="1.6" fill="currentColor" />
        </g>
      ))}
    </g>
    <g transform={`rotate(${-turn})`} opacity=".72">
      {[0,60,120].map(angle => <ellipse key={angle} transform={`rotate(${angle})`} ry="71" rx="46" />)}
    </g>
    <circle r="49" strokeWidth="1.4" />
    <circle r="45" strokeDasharray=".9 2.24" strokeWidth="2" />
  </g>;
}
