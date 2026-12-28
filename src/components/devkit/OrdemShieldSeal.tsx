const marks = {
  vau: "M-14 6Q-10 2-5 6T5 6T14 6M-14 12Q-10 8-5 12T5 12T14 12M-6 2-9-9-4-6 0-15 4-6 9-9 6 2M-3-3 0 0 3-3",
  mata: "M0 15V-15M-12-12-9-4 0 2 9-4 12-12M-14-4-9 3 0 8 9 3 14-4M-10 13 0 8 10 13M-5-10 0-5 5-10",
  pista: "M-12-3A9 9 0 1 0 6-3A9 9 0 1 0-12-3M4 4 13 13M-8-3Q-3-9 2-3Q-3 3-8-3Z",
  ameaca: "M-14-15-4-8H4L14-15 11-4 14 3 6 8 3 15H-3L-6 8-14 3-11-4ZM-9-2-3 1-6 4ZM9-2 3 1 6 4ZM0 6V13",
  npc: "M-6-8A6 6 0 1 0 6-8A6 6 0 1 0-6-8M-14 13Q-14 2 0 2Q14 2 14 13ZM-5 3 0 10 5 3",
  combate: "M-12-14-5-10 10 6 6 10-10-5ZM3 12 12 3M8 8 14 14M3-4 7-10 13-13 10-6 6-2M-3 4-7 8M-12 3-3 12M-14 14-8 8",
  credencial: "M-12-10H12V11H-12ZM-4-10V-14H4V-10M-7 6Q-5 0-2 6M-7-3A2.5 2.5 0 1 0-2-3A2.5 2.5 0 1 0-7-3M2-4H8M2 0H8M2 4H6",
  temporal: "M-10-13H10M-10 13H10M-8-12C-8-3 8 3 8 12M8-12C8-3-8 3-8 12M-4-7H4L0-3ZM-4 9L0 5 4 9Z",
  bilhete: "M-14-9H14V10H-14ZM-14-9-4 0M4 0 14-9M-14 10-5 2M14 10 5 2M0-4 4 0 0 5-4 0Z",
  gerador: "M0-16 14-8V8L0 16-14 8V-8ZM-14-8 0 0 14-8M0 0V16M0-12V-4M-4-8H4M-10 0-6 4M6 5 10 1",
  regras: "M0-8Q-6-13-14-11V9Q-7 7 0 12Q7 7 14 9V-11Q6-13 0-8V12M-10-5-4-3M-10 0-4 2M5-9V2L8-1 11 2V-10",
  segredo: "M-14-4Q0 11 14-4M-10 0-14 5M-5 3-7 9M0 4V11M5 3 7 9M10 0 14 5M-12-9Q0-17 12-9",
  rolagem: "M0-15 13-8 14 7 0 15-14 7-13-8ZM0-10 10 6H-10ZM0-10V-15M0-10-13-8M0-10 13-8M10 6 0 15-10 6",
  membrana: "M-15 0Q0-17 15 0Q0 17-15 0ZM4-16-4-3 2 0-6 15M-7-12-4-3-12 6M2 0 9 10",
  notas: "M-12-11H2M-12-11V12H10V2M-6 5-4-1 9-14 14-9 1 4ZM6-11 11-6",
};

export type SealName = keyof typeof marks;

export function ShieldSeal({ name }: { name: SealName }) {
  return <svg aria-hidden="true" className="osh-seal" viewBox="-26 -26 52 52" stroke="currentColor" fill="none" strokeLinejoin="round">
    <g className="osh-round">
      <circle r="21" strokeDasharray="27 6" strokeWidth="1.4" transform="rotate(8)" />
      <circle r="18.5" strokeDasharray="1 4" />
      <path fill="currentColor" d="M0-25 3-21 0-18-3-21ZM0 25 3 21 0 18-3 21ZM-24 0-21-2-18 0-21 2ZM24 0 21-2 18 0 21 2Z" />
    </g>
    <g className="osh-triangle">
      <circle r="19"/><circle r="21" strokeDasharray="1 3"/>
      <path d="M0-25 22 13H-22ZM0 25-22-13H22Z" opacity=".45"/>
    </g>
    <path className="osh-pentagon" strokeWidth="2" d="M0-24 23-7 14 20H-14L-23-7ZM-17 21-10 12M12-14 21-23M-21 17-15 10M14-19 16-23"/>
    <path d={marks[name]} strokeWidth="2.2" strokeLinecap="round" />
  </svg>;
}
