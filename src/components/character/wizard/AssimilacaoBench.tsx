import { Camera, Check, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ASSIMILACAO_GENERATIONS } from "@/lib/systems/assimilacao";

import { RoadSign } from "./AssimilacaoScenes";

const memories = [
  ["Pré-Colapso", "Lembra da civilização e da eletricidade.", "fita"],
  ["Geração-Colapso", "Viveu o pânico e o Colapso na infância.", "caderno"],
  ["Pós-Colapso", "Cresceu no mundo novo. As mutações são sua casa.", "fotos"],
];

function Spores() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const particles = Array.from({length: 85}, () => ({
      x: Math.random(), y: Math.random(), r: .45 + Math.random() * 1.5, dx: 0, dy: 0,
    }));
    let frame = 0, last = 0, mx = -200, my = -200;
    const move = (event: PointerEvent) => {
      mx = event.clientX;
      my = event.clientY;
    };
    function draw(now: number) {
      if (!canvas || !ctx) return;
      const dt = Math.min(40, now - last) / 1000;
      last = now;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const lamp = ctx.createRadialGradient(mx, my, 0, mx, my, 300);
      lamp.addColorStop(0, "rgba(255,212,136,.17)");
      lamp.addColorStop(1, "transparent");
      ctx.fillStyle = lamp;
      ctx.fillRect(mx - 300, my - 300, 600, 600);
      particles.forEach((p, i) => {
        p.y = (1 + p.y - dt * .012 * p.r) % 1;
        const x = p.x*w + Math.sin(now*.0005 + i)*13, y = p.y*h;
        const force = Math.max(0, 1 - Math.hypot(x-mx, y-my)/145);
        p.dx += ((x-mx)*force - p.dx)*dt*5;
        p.dy += ((y-my)*force - p.dy)*dt*5;
        ctx.fillStyle = i%3 ? "#ffce84" : "#8adee3";
        ctx.globalAlpha = .5 + .28*Math.sin(i + now*.001);
        ctx.beginPath();
        ctx.arc(x+p.dx, y+p.dy, p.r, 0, 2*Math.PI);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    }
    function sync() {
      if (!canvas) return;
      cancelAnimationFrame(frame);
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      if (!reduced.matches && !canvas.closest('[data-fx="off"]') && !document.hidden) frame = requestAnimationFrame(draw);
    }
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {attributes:true, attributeFilter:["data-fx"], subtree:true});
    reduced.addEventListener("change", sync);
    window.addEventListener("resize", sync);
    window.addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return <canvas className="ab-air" ref={ref} aria-hidden />;
}

function Roots() {
  return (
    <svg className="ab-roots" viewBox="0 0 300 210" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden>
      {["", "translate(300 0) scale(-1 1)"].map(transform => (
        <g key={transform} transform={transform}>
          <path pathLength="1" strokeWidth="1.6" d="M149 203Q134 194 107 200T57 194Q7 191 17 151T14 98Q29 66 47 58T85 22" />
          <path pathLength="1" d="M139 202Q115 189 84 204L53 199L21 182L13 161L17 148L7 128L11 108L4 78M15 149L24 133L23 111L44 69L41 54L73 14M15 96L12 65L19 53M45 59L61 53L81 37L100 33M30 75L36 37L50 26M63 195L39 204L9 188" />
          <path pathLength="1" fill="currentColor" d="M35 52Q22 51 26 28Q36 34 35 52M51 56Q60 38 73 40Q66 54 51 56M19 122Q35 115 30 99Q20 106 19 122" />
        </g>
      ))}
    </svg>
  );
}

type Field = [string, (value: string) => void];
interface BenchProps {
  name: Field;
  age: Field;
  player: Field;
  refuge: Field;
  generation: Field;
  crossing: boolean;
  photo: string | null;
  children: ReactNode;
}

export function AssimilacaoBench({name, age, player, refuge, generation, crossing, photo, children}: BenchProps) {
  const [sound, setSound] = useState(false);
  const [gallery, setGallery] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const picker = useRef<HTMLDivElement>(null);
  useEffect(() => () => { void audio.current?.close(); }, []);
  useEffect(() => {
    if (gallery) picker.current?.scrollIntoView({block:"nearest"});
  }, [gallery]);

  function play(kind: string, enabling = false) {
    const context = audio.current;
    if (!context || (!sound && !enabling)) return;
    const duration = kind === "key" ? .06 : .34;
    const gain = context.createGain();
    gain.connect(context.destination);
    const time = context.currentTime;
    gain.gain.setValueAtTime(.045, time);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    if (kind === "fita" || kind === "key") {
      const noise = context.createBuffer(1, Math.ceil(context.sampleRate*duration), context.sampleRate);
      const channel = noise.getChannelData(0);
      for (let i=0; i<channel.length; i++) channel[i] = Math.random()*2-1;
      const source = context.createBufferSource();
      source.buffer = noise;
      source.connect(gain);
      source.start();
    }
    const tone = context.createOscillator();
    tone.type = kind === "wire" ? "triangle" : "sine";
    const hz = kind === "wire" ? 1360 : kind === "caderno" ? 380 : kind === "fotos" ? 685 : 155;
    tone.frequency.setValueAtTime(hz, time);
    tone.frequency.linearRampToValueAtTime(kind === "caderno" ? 590 : hz*.65, time+duration);
    tone.connect(gain);
    tone.start();
    tone.stop(time+duration);
  }

  return (
    <section className="ab-bench" data-generation={generation[0]}>
      <Spores />
      {!crossing && <RoadSign name={name[0]} />}
      <header>
        <h3 className="font-display" key={generation[0]}>{crossing ? "Quando o Colapso te alcançou?" : "Quem você quer viver?"}</h3>
        {typeof AudioContext !== "undefined" && (
          <button type="button" className="ab-sound" aria-label="Efeitos sonoros" aria-pressed={sound}
            onClick={() => {
              if (!sound) {
                audio.current ??= new AudioContext();
                void audio.current.resume();
                play("wire", true);
              }
              setSound(!sound);
            }}>
            {sound ? <Volume2 size={19}/> : <VolumeX size={19}/>}
          </button>
        )}
      </header>
      {!crossing ? <>
      <div className="ab-board">
        <div className="ab-paper">
          <span className="ab-clip" aria-hidden />
          <p>Registro biológico <span> / Concepção</span></p>
          <label className="ab-identity">Nome do Infectado
            <input className="input-dark aj-name" required placeholder="Seu nome" value={name[0]}
              onChange={event => {
                play("key");
                const field = event.currentTarget;
                if (!field.closest('[data-fx="off"]') && !matchMedia("(prefers-reduced-motion: reduce)").matches)
                  field.animate([{transform:"translateY(1px)"},{transform:"none"}], {duration:85});
                name[1](field.value);
              }} />
          </label>
          <div className="ab-fields">
            <label>Idade<input className="input-dark" inputMode="numeric" placeholder="Anos" value={age[0]} onChange={e=>age[1](e.target.value.replace(/[^0-9]/g,""))}/></label>
            <label>Refúgio<input className="input-dark" placeholder="Comunidade" value={refuge[0]} onChange={e=>refuge[1](e.target.value)}/></label>
            <label>Jogador<input className="input-dark" value={player[0]} onChange={e=>player[1](e.target.value)}/></label>
          </div>
          <button type="button" className="ab-photo" aria-expanded={gallery} aria-label="Escolher retrato" onClick={()=>setGallery(!gallery)}>
            <span>{photo ? <img key={photo} src={photo} alt="" onLoad={e=>e.currentTarget.classList.add("ab-developed")}/> : <Camera />}</span>
            <small>{gallery ? "Fechar galeria" : "Trocar retrato"}</small>
          </button>
        </div>
      </div>
      {gallery && <div className="ab-gallery" ref={picker}>{children}</div>}
      </> : <fieldset className="ac-crossing">
        <legend>Escolha a sua geração</legend>
        <div className="aj-generations">
          {ASSIMILACAO_GENERATIONS.map((value,i) => {
            const [title, memory, asset] = memories[i];
            const selected = generation[0] === value;
            return (
              <button type="button" key={value} style={{backgroundImage:`url(/images/assimilacao/artes/arte-${["15","06","25"][i]}.webp)`}} aria-pressed={selected} onPointerEnter={e=>{if(e.pointerType==="mouse") play(asset);}}
                onClick={()=>{generation[1](value); play("wire");}}>
                {asset === "fotos" ? (
                  <span className="ab-relic ab-prints" aria-hidden><i/><i/></span>
                ) : (
                  <span className="ab-relic" style={{backgroundImage:`url(/images/assimilacao/reliquias/${asset}.svg)`}}/>
                )}
                {selected && <Roots />}
                <span className="ab-story">
                  <strong className="font-display">{selected && <Check size={18} aria-hidden/>}{title}</strong>
                  {memory}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>}
    </section>
  );
}

export function BenchTension({determinationLevel, assimilationLevel}: {determinationLevel:number; assimilationLevel:number}) {
  return (
    <div className="ab-tension font-mono-num">
      <span>Determinação <b>{determinationLevel}</b></span>
      <div aria-hidden style={{background:`linear-gradient(90deg,#ae473a ${determinationLevel*10}%, #4dabb3 0) center / 100% 3px no-repeat`}}>
        <svg viewBox="0 0 600 42" preserveAspectRatio="none" fill="none" strokeWidth="1.5">
          {[0,1].map(side => <g key={side} transform={side ? "translate(600 0) scale(-1 1)" : ""} stroke={side ? "#6dbdc2" : "#d77260"}>
            <path d="M0 21Q25 12 50 21T100 21T150 21T200 21T250 21T300 21M0 21Q25 30 50 21T100 21T150 21T200 21T250 21T300 21"/>
            {[40,105,170,235].map(x => <path key={x} transform={`translate(${x} 21)`} d="M-11-9L-2 1L-5 6L3-5L1 1L13 9M-12 6L-1 0L7-10"/>)}
          </g>)}
        </svg>
        <i style={{animationDuration:`${3.2-assimilationLevel*.2}s`, opacity:.74+assimilationLevel*.026}} />
      </div>
      <span><b>{assimilationLevel}</b> Assimilação</span>
    </div>
  );
}
