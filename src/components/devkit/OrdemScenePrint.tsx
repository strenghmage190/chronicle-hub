import "./ordem-scene-print.css";

export function ScenePrint({ scene }: { scene: { art: string; mood: string } }) {
  return <div className="osc-print" data-art={scene.art} style={{ backgroundImage: `url("/images/ordem/papers/lab-${scene.art}.webp")` }}>
    <svg aria-hidden viewBox="0 0 320 120" fill="none" stroke="currentColor" preserveAspectRatio="xMidYMid slice">
      <path d="M10 28V10H30M290 10H310V28M10 92V110H30M290 110H310V92" strokeWidth="2"/>
      <g transform="translate(253 60)">
        <circle r="46" strokeDasharray="1 5" strokeWidth="3"/>
        <circle r="40"/><path d="M-52 0H52M0-52V52" opacity=".55"/>
        {scene.art === "relogio" && <path d="M0-32V0L23 14M-34 0H-28M34 0H28M0 34V28" strokeWidth="3"/>}
        {scene.art === "bosque" && <path d="M-28 20 0-30 28 20ZM0-18-16 12H16ZM0 11V33M-12 27H12"/>}
        {scene.art === "porta" && <path d="M-22 26V-24H20V26M-14 26V-18L9-12V32L-14 26ZM1 8H5"/>}
        {scene.art === "xerox" && <path d="M-20-27H11L21-16V26H-20ZM11-27V-16H21M-12-8H13M-12 0H6M-12 8H13M-12 16H1"/>}
      </g>
    </svg>
    {scene.mood && <span>{scene.mood}</span>}
  </div>;
}
