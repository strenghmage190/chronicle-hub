// Coordenadas do selo em uma prancheta de 320 px. O miolo é reservado ao total em HTML.
const { PI, cos, sin } = Math;
const turn = PI * 2;
const noise = (i: number) => {
  const value = sin(27.13 * i + 166.7) * 43758.5453;
  return value - Math.floor(value);
};
const pulse = (t: number, center: number, width: number) => Math.exp(-(((t - center) / width) ** 2));
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const palette: Record<string, string> = {
  Sangue: "#ff4934", Energia: "#ff62ce", Conhecimento: "#ffc841", Morte: "#e0d6bd", Medo: "#f0f4ff",
};

export function paintSeal(c: CanvasRenderingContext2D, element: string, time: number, broken: boolean) {
  const direct = broken ? -1 : 1;
  const hit = pulse(time, .56, .16);
  const fracture = broken ? clamp((time - .3) * 2.4) : 0;
  const wind = direct * (1 - Math.exp(-time * 2.7));
  const ink = palette[element] || palette.Medo;
  const white = "#fff8e8";
  const red = "#ff5741";
  const dark = "#080609";
  c.save();
  const scale = c.canvas.width / 320;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, 320, 320);
  c.translate(160, 160);
  c.beginPath();
  c.arc(0, 0, 159, 0, turn);
  c.moveTo(60, 0);
  c.arc(0, 0, 60, 0, turn);
  c.clip("evenodd");
  c.lineCap = c.lineJoin = "round";
  function stroke(color: string, width: number, alpha = 1) {
    c.globalAlpha = clamp(alpha);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function arc(r: number, a: number, length: number, w: number, color: string, opacity = 1) {
    c.beginPath();
    c.arc(0, 0, r, a, a + length);
    stroke(color, w, opacity);
  }
  function point(r: number, a: number) { c.lineTo(r * cos(a), r * sin(a)); }
  function dot(x: number, y: number, r: number, color: string, alpha = 1) {
    c.globalAlpha = clamp(alpha);
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, turn);
    c.fill();
  }
  const halo = c.createRadialGradient(0, 0, 58, 0, 0, 158);
  halo.addColorStop(0, ink + "00");
  halo.addColorStop(.17, ink);
  halo.addColorStop(.35, ink + "55");
  halo.addColorStop(1, ink + "00");
  c.fillStyle = halo;
  c.globalAlpha = .23 + .32 * hit;
  c.fillRect(-160, -160, 320, 320);

  if (element === "Morte") {
    // Um veio contínuo de lodo. A velocidade varia com o raio, enquanto o relógio recua.
    const spin = direct * time * .83 + wind * 3.9;
    for (let i = 0; i < 60; i++) {
      const a = turn * i / 60 - direct * Math.floor(time * 3) * turn / 60;
      if (broken && i % 7 < 3) continue;
      c.beginPath(); point(i % 5 ? 139 : 133, a); point(144, a);
      stroke(i % 5 ? ink : white, i % 5 ? .9 : 2.7, .68);
    }
    for (let j = 0; j < 18; j++) {
      const offset = noise(j) * 15 - 7;
      c.beginPath();
      for (let i = 0; i <= 380; i++) {
        const u = i / 380;
        const a = spin + u * turn * 2.83 + .17 * sin(time * 2 - u * 8);
        const taper = Math.min(1, (1 - u) * 10, u * 9);
        const r = 66 + 68 * u + offset * taper + 3.6 * sin(3 * a - time) + 2.4 * cos(5 * a + time)
          + fracture * 5 * sin(7 * a + 3 * u)
          + 1.4 * sin(i * .42 + j) + .8 * noise(i + j * 29);
        if (broken && (i + 10 * j) % 78 < 15) c.moveTo(r * cos(a), r * sin(a));
        else point(r, a);
      }
      if (j === 0) { stroke(dark, 11); stroke("#564e46", 7, .62); }
      stroke(j % 4 === 0 ? dark : j % 3 ? ink : white, j === 1 ? 3.8 : .4 + noise(j + 83), j === 1 ? 1 : .47);
    }
    for (let i = 0; i < 62; i++) {
      const a = i * 2.4 - spin * .48;
      const r = 68 + noise(i) * 78;
      arc(r, a, .03 + .35 * noise(i + 9), .4 + noise(i) * 1.6, i % 4 ? dark : white, .74);
    }
  } else if (element === "Sangue") {
    const beat = hit + .82 * pulse(time, .86, .09) + .36 * sin(time * 4) ** 8;
    const grow = .44 + .56 * clamp(time * 2.1);
    for (let i = 0; i < 29; i++) {
      const a = i * turn / 29 + .15 * noise(i);
      const end = (65 + (38 + noise(i + 3) * 39) * grow) + beat * 10;
      const width = 2 + noise(i + 15) * 6 + beat * 2;
      c.save(); c.rotate(a);
      c.beginPath(); c.moveTo(58, -width);
      c.quadraticCurveTo(91, 9 + beat, end, -6);
      c.quadraticCurveTo(86, 14, 58, width);
      c.fillStyle = i % 3 ? "#af0a11" : ink; c.globalAlpha = .92; c.fill();
      stroke("#ff9273", .8, .8);
      for (let branch = 0; branch < 3; branch++) {
        const n = i * 17 + branch;
        c.beginPath(); c.moveTo(68 + branch * 7, 2);
        c.lineTo(end * .8, 12); c.lineTo(end * .86, 10);
        c.lineTo(end + noise(n) * 9, (noise(n + 19) - .4) * 47);
        stroke(ink, 1 + beat, .86);
      }
      dot(end + 6, -8, 1 + noise(i) * 2.8, red);
      c.restore();
    }
    if (broken) for (let i = 0; i < 19; i++) {
      const x = (noise(i) - .5) * 202;
      const y = Math.sqrt(109 ** 2 - x ** 2);
      const tip = y + fracture * (15 + noise(i + 20) * 52);
      c.beginPath(); c.moveTo(x, y - 24); c.lineTo(x + 1, tip);
      stroke("#a50b14", 1 + 4 * noise(i + 10));
      dot(x + 1, tip, 1.4 + 2.7 * noise(i), ink, .83);
    }
    arc(64 + beat * 5, 0, turn, 4, ink);
    arc(66 + beat * 5, 0, turn, 1, white);
  } else if (element === "Conhecimento") {
    const phase = wind * 1.86 + direct * time * .14;
    for (const r of [64, 83, 109, 113, 137, 142]) arc(r, 0, turn, r === 113 ? 2 : .7, ink, .94);
    for (let i = 0; i < 36; i++) {
      const a = i * turn / 36 + phase + fracture * .18 * sin(i * 30);
      c.save(); c.rotate(a);
      c.beginPath();
      c.moveTo(118, -5); c.lineTo(132, 0); c.lineTo(118, 5);
      if (i % 3) { c.moveTo(122, -6); c.lineTo(122, 6); }
      if (i % 2) { c.moveTo(118, 0); c.lineTo(133, 0); }
      else { c.moveTo(127, -5); c.lineTo(132, 0); c.lineTo(127, 5); }
      stroke(i % 6 ? ink : white, 1.6, .75 + .25 * cos(3 * a + time));
      c.restore();
    }
    for (let i = 0; i < 8; i++) {
      const a = i * turn / 8 - phase;
      c.beginPath(); point(65, a); point(92, a - .36); point(111, a); point(92, a + .36); c.closePath();
      stroke(ink, 2.2);
      arc(77, a, .55, 1.1, white);
      dot(94 * cos(a), 94 * sin(a), 3 + 2 * hit, white);
      dot(143 * cos(a), 143 * sin(a), 3.4, ink);
    }
  } else if (element === "Energia") {
    const step = Math.floor(time * 12);
    for (let i = 0; i < 10; i++) {
      const a = (i + .15) * turn / 10 + wind + direct * time * .28;
      const color = i % 2 ? ink : "#67edff";
      c.beginPath(); point(60, a);
      for (let j = 1; j <= 13; j++) {
        const n = i * 137 + j + step * 73;
        point(61 + j * 5.9 + 15 * noise(n), a + .041 * j + (noise(n + 11) - .5) * .31);
      }
      stroke(color, 10, .13); stroke(color, 3.8, .9); stroke(white, 1.1, .92);
      arc(70 + noise(i + step) * 56, a, .35, 1.6, color);
      const y = noise(i + step) * 245 - 122;
      c.beginPath(); c.moveTo(-128 + i * 24, y); c.lineTo(-88 + i * 24, y);
      stroke(color, 2.3, .7);
    }
  } else {
    const open = (1 - .9 * pulse(time, broken ? .9 : .22, .15)) * (1 - .62 * fracture);
    for (let i = 0; i < 150; i++) {
      const a = i * turn / 150 + wind * .54 + time * .05;
      const r = 64 + 26 * noise(i) + 5 * sin(4 * a - time);
      c.beginPath(); point(60, a); point(r, a + .05);
      stroke(ink, .7 + noise(i + 5), .18 + .7 * noise(i + 67));
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const h = side * (96 + i * 3) * open;
        c.beginPath(); c.moveTo(-155, 0); c.bezierCurveTo(-56, h, 52, h, 155, 0);
        stroke(white, i === 0 ? 3 : 1, i === 0 ? 1 : .36);
      }
      for (let i = -7; i <= 7; i++) {
        const x = i * 17, y = (1 - (x / 156) ** 2) * 80 * open;
        c.beginPath(); c.moveTo(x, side * y); c.lineTo(x * 1.18, side * (y + noise(i + 9) * 41));
        stroke(ink, 1.4, .84);
      }
    }
    arc(64, 0, turn, 2, white);
    arc(125, time * .18, 2.6, 1, ink, .5);
    arc(125, time * .18 + PI, 2.6, 1, ink, .5);
  }
  // A dispersão se inverte no desastre. As fendas permanecem depois do impacto.
  for (let i = 0; i < 86; i++) {
    const u = (noise(i) + time * .19) % 1;
    const r = 61 + 97 * (broken ? 1 - u : u);
    const a = i * 2.39 + direct * u * (element === "Morte" ? 3 : .35);
    dot(r * cos(a), r * sin(a), .5 + 1.6 * noise(i + 21), i % 4 ? ink : white, sin(u * PI));
  }
  if (broken) {
    if (element === "Energia") {
      for (let i = 0; i < 17; i++) {
        const y = (noise(i + Math.floor(time * 8)) - .5) * 236;
        const x = i % 2 ? -145 : 22;
        c.globalAlpha = fracture * .93;
        c.fillStyle = dark; c.fillRect(x, y, 120, 9);
        c.fillStyle = i % 2 ? "#62efff" : ink; c.fillRect(x, y, 107, 1.6);
      }
    } else for (let i = 0; i < 6; i++) {
      const a = i * turn / 6 + noise(i) * .46;
      const length = clamp((time - i * .04) * 3);
      c.beginPath(); point(58, a);
      for (let j = 1; j <= 8; j++) point(58 + j * length * 13, a + .18 * noise(j + i * 14));
      stroke(dark, 10 + 8 * hit); stroke(element === "Morte" ? "#867d70" : ink, .85, .88);
    }
  }
  // Dissolve a borda interna dos traços, deixando a textura da ficha entre os algarismos.
  const fade = c.createRadialGradient(0, 0, 60, 0, 0, 73);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "#0000");
  c.globalCompositeOperation = "destination-out";
  c.globalAlpha = 1;
  c.fillStyle = fade;
  c.fillRect(-74, -74, 148, 148);
  c.restore();
}
