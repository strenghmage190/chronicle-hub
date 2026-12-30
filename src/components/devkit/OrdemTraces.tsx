export const vertices: Record<string, [number, number]> = {
  agi: [120, 24], for: [211, 90], int: [176, 198], pre: [64, 198], vig: [29, 90],
  fis: [120, 24], men: [203, 168], emo: [37, 168],
};

const points = ["agi", "for", "int", "pre", "vig"];

// A geometria dos traços muda, mas cada botão continua no vértice da ficha.
export function OrdemTraces({ element, selected }: { element: string; selected?: string }) {
  const current = selected && vertices[selected];
  return <svg viewBox="0 0 240 240" aria-hidden="true" fill="none" stroke="currentColor"
    strokeLinejoin="round" strokeLinecap="round" className="op1-traces">
    {element === "Medo" && <>
      <g strokeWidth=".85">
        <path d="M17 118 Q120 8 223 118 Q120 218 17 118Z" />
        <path d="M20 117 Q120 20 220 117 Q120 209 20 117Z" strokeDasharray="105 6 2 8" />
        <path d="M9 125 Q119 29 231 125 M29 141 Q125 222 211 141" opacity=".54" />
        <path d="M120 37V72 M26 90L53 103 M214 90L187 103 M64 198L97 158 M176 198L143 158" />
      </g>
      <circle cx="120" cy="120" r="47" strokeDasharray="61 5 8 3" />
      <circle cx="120" cy="120" r="40" strokeLinecap="butt" strokeDasharray="1 3" strokeWidth="7" />
      <circle cx="120" cy="120" r="34" fill="var(--stock)" />
      <circle cx="120" cy="120" r="95" strokeDasharray="59 9 1 9 15 12" />
      <circle cx="120" cy="120" r="100" strokeDasharray="1 13" />
    </>}
    {element === "Sangue" && <>
      <path d="M120 24L176 198 29 90H211L64 198Z" strokeWidth="1.6" />
      {points.map((key, i) => <g key={key} transform={'rotate(' + i * 72 + ' 120 120)'}>
        <path d="M120 89L114 78 123 70 116 62 120 24 124 56 129 60 126 71Z" fill="currentColor" />
        <path d="M116 61L102 55 98 47 90 45 84 37 M99 48L94 32 M123 71L135 69 152 50 166 46 M139 66L142 50 149 44 M119 86L101 68 87 64 M110 77L95 75" />
        <path d="M144 23Q182 31 207 70" strokeDasharray="14 5 23 5 4 3" strokeWidth="2" />
        <path d="M128 90Q163 100 152 132Q153 98 128 90Z" fill="currentColor" />
        <circle cx="159" cy="32" r="1.2" /><circle cx="165" cy="38" r="1.6" fill="currentColor" />
      </g>)}
    </>}
    {element === "Morte" && <>
      <circle cx="120" cy="120" r="102" strokeLinecap="butt" strokeDasharray="1 4.34" strokeWidth="5" />
      <circle cx="120" cy="120" r="92" strokeLinecap="butt" strokeDasharray="1 47.17" strokeWidth="12" />
      <g className="op1-spiral">
        <path d="M120 13a102 102 0 0 0 0 204a92 92 0 0 0 0-184a81 81 0 0 0 0 162a69 69 0 0 0 0-138a56 56 0 0 0 0 112a44 44 0 0 0 0-88a34 34 0 0 0 0 68" strokeWidth="2.8" />
        <path d="M120 25a91 91 0 1 0 0 182a79 79 0 0 0 0-158a65 65 0 0 0 0 130a53 53 0 0 0 0-106a42 42 0 0 0 0 84" strokeDasharray="70 4 1 3" opacity=".72" />
      </g>
    </>}
    {element === "Conhecimento" && <>
      <path d="M120 24L211 90 176 198H64L29 90Z M120 24L176 198 29 90H211L64 198Z" />
      <circle cx="120" cy="120" r="105" />
      <circle cx="120" cy="120" r="84" />
      <circle cx="120" cy="120" r="55" strokeLinecap="butt" strokeDasharray="1 4.76" strokeWidth="7" />
      <path d="M120 72L168 120 120 168 72 120Z" fill="var(--stock)" strokeWidth="2" />
      {Array.from({ length: 10 }, (_, i) => <path key={i} transform={'rotate(' + i * 36 + ' 120 120)'}
        d="M98 32L101 23 103 29 95 27 M109 23L112 27 109 31 106 27Z M116 22L116 31 122 26H114 M128 22V31M125 27H131L128 24 M136 23L140 33 143 28 134 27 M147 25L144 36 150 34" />)}
    </>}
    {element === "Energia" && <>
      {points.map((key, i) => <g key={key} transform={'rotate(' + i * 72 + ' 120 120)'}>
        <path d="M120 23L100 57 124 51 110 75 123 69 116 88 148 48 131 53 157 8 137 24" strokeWidth="1.6" />
        <path d="M117 25L93 61 116 55 103 82 117 73 112 86 M118 23L169 42 158 49 190 60 178 67 209 89" stroke="#60faff" />
        <path d="M104 39L86 61H96L74 84 M147 85L159 70 148 74 158 59 M93 34L78 55" opacity=".65" />
        <path d="M118 87L142 95 162 81 149 108" strokeWidth="3" />
      </g>)}
    </>}
    {current && <path key={selected} className="op1-thread" d={'M120 120L' + current.join(' ')} strokeWidth="4" />}
    {current && <circle cx="120" cy="120" r="30" fill="var(--stock)" strokeWidth="2" />}
  </svg>;
}
