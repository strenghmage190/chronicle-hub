// Algarismos em traço único. A área útil é menor que o recorte central do selo.
const curved = [
  "M20 1C-2 0 0 62 19 62C40 62 40 0 20 1Z",
  "M4 17Q15 11 22 1L21 61M6 62Q20 59 35 62",
  "M2 16C5-5 35-4 35 15C35 31 10 40 1 61Q18 57 36 61",
  "M2 10C15-7 38 1 32 18Q29 26 15 30C45 25 40 70 3 59",
  "M27 62L29 1L1 42L37 41",
  "M35 1L6 3L3 29C41 10 47 73 2 59",
  "M31 2C8 8-4 43 9 58C25 73 46 41 30 31Q18 23 4 38",
  "M1 3Q18 0 36 2Q14 36 10 62M11 32L29 29",
  "M18 30C-27 6 30-13 34 13Q36 25 18 30C68 50 2 81 2 47Q2 37 18 30Z",
  "M32 28C20 43-3 29 4 10C8-2 28-4 33 12Q41 42 9 62",
];
const angular = [
  "M18 1L34 12V50L18 62L2 50V12Z",
  "M4 16L22 1V61M7 62H35",
  "M1 13L18 1L34 10V23L2 53V61H36",
  "M1 8L33 1L17 28L34 34V53L19 62L1 55",
  "M27 62V1L1 41H36",
  "M35 1H5L2 29L23 24L34 33V54L18 62L1 54",
  "M30 1L3 27V53L18 62L34 51V35L20 26L4 34",
  "M1 2H35L9 62M9 33L30 29",
  "M18 31L3 20V10L18 1L33 10V20L18 31L2 42V53L18 62L34 53V42Z",
  "M34 27L18 35L2 24V11L18 1L34 11V36L9 62",
];
const marks: Record<string, string[]> = {
  Morte: [
    "M18 1C-5 0-4 64 18 62C42 61 41 1 18 1C6 1 1 26 11 34C20 42 30 31 24 24Q19 19 15 25",
    "M2 16C15 14 18 7 22 1L20 60M4 62Q20 56 36 62",
    "M4 17C-4 1 30-8 34 14C38 34 8 41 1 61C11 52 26 65 36 57",
  ],
  Sangue: ["M17 1L33 8L37 34L29 57L16 62L2 53L0 24L6 7Z", "M1 21L23 1L19 40L22 62", "M0 15L13 2L31 4L36 20L6 50L1 61L37 56"],
  Energia: ["M21 1L34 12L29 32L36 29L27 54L12 62L1 51L7 28L1 31L9 10Z", "M1 16L26 1L14 33L24 29L13 62", "M0 14L14 2L36 5L30 20L12 34L23 32L1 60L36 56"],
};

export function OrdemNumeral({ element, total, miniature, signed }: { element: string; total: number; miniature?: boolean; signed?: boolean }) {
  const value = signed && total > 0 ? "+" + total : String(total);
  const blood = element === "Sangue", energy = element === "Energia", gold = element === "Conhecimento";
  const face = gold || energy ? angular : curved;
  const color = blood ? "#ff7764" : gold ? "#ffda78" : energy ? "#ff8edc" : element === "Morte" ? "#f3e7cc" : "#fffaf1";
  const size = value.length === 1 ? 1.26 : Math.min(1, 2.15 / value.length);
  return <svg className={miniature ? undefined : "op1-numeral"}
    {...(miniature && { x: -60, y: -60, width: 120, height: 120 })} viewBox="-60 -60 120 120" fill="none" stroke={color}
    strokeLinejoin={gold || energy ? "miter" : "round"} strokeLinecap={gold ? "square" : "round"}>
    {!miniature && <title>{value}</title>}
    <g transform={`scale(${size} ${Math.max(.85, size)})`}>
      {Array.from(value, (char, i) => {
        const x = (i - (value.length - 1) / 2) * 48 - 18;
        if (char === "+") return <path key={i} d={`M${x + 2} 0h32M${x + 18} -16v32`} strokeWidth="6" />;
        if (char === "-") return <path key={i} d={`M${x + 5} 0h27`} strokeWidth="6" />;
        const d = marks[element]?.[+char] ?? face[+char];
        return <g key={i} transform={`translate(${x} -31)`}>
          <path d={d} strokeWidth={miniature ? 9 : blood ? 8 : 6} />
          {gold ? <path d="M18 -5L22 1L18 7L14 1ZM18 55L22 61L18 67L14 61Z" fill={color} /> : (!miniature || energy) &&
            <path d={d} transform={energy ? "translate(-4 2)" : "translate(-2 1)"}
              stroke={energy ? "#64f7ff" : "#150e10"} opacity={energy ? .95 : .64}
              strokeWidth={energy ? 2.4 : 1.1} strokeDasharray={energy ? "21 8 4 6" : "13 3 1 2 8 3"} />}
          {blood && <path d="M18 58L21 71L23 58" fill={color} />}
        </g>;
      })}
    </g>
  </svg>;
}
