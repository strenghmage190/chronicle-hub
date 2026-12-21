import { useRef, useState } from "react";
import { Eye, Flame, Ghost, HeartPulse, Moon, PawPrint, Shield, Sparkles, Swords, Wand, Wine, Zap } from "lucide-react";
import { dismissBackdrop, dismissPoster } from "./V5Poster";
import type { Discipline } from "@/lib/v5/types";

export type SlotPower = Discipline["powers"][number];
const emblems = {
  Animalismo: [PawPrint, "Desperte a Besta dos animais."],
  Auspícios: [Eye, "Perceba o que os sentidos escondem."],
  "Feitiçaria de Sangue": [Flame, "Transforme a vitae em feitiço."],
  Rapidez: [Zap, "Mova-se além dos reflexos mortais."],
  Dominação: [Wand, "Imponha sua vontade a outra mente."],
  Fortitude: [Shield, "Resista além dos limites da carne."],
  Ofuscação: [Moon, "Desapareça da percepção alheia."],
  Oblívio: [Ghost, "Toque a escuridão e os mortos."],
  Potência: [Swords, "Empregue a força sobrenatural do sangue."],
  Presença: [HeartPulse, "Governe as emoções de uma sala."],
  Metamorfose: [PawPrint, "Molde a carne pela vontade da Besta."],
  "Alquimia Sangue-Ralo": [Wine, "Destile os segredos da vitae."],
} as const;
export function DisciplineFace({name, compact=false}: {name:string;compact?:boolean}) {
  const [Icon,phrase]=emblems[name as keyof typeof emblems] ?? [Sparkles,"Disciplina da crônica."];
  return <><Icon aria-hidden="true"/><strong>{name}</strong>{!compact && <small>{phrase}</small>}</>;
}
export function PowerSlot({ label, options, value, onChange, disabled, modalTitle, huntDiscipline, clanPower }: {
  label: string; options: SlotPower[]; value?: SlotPower;
  onChange: (power?: SlotPower) => void; disabled?: boolean; modalTitle?: string; huntDiscipline?:string; clanPower?: boolean;
}) {
  const [open,setOpen]=useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const socket = useRef<HTMLButtonElement>(null);
  const next = clanPower && !value && !disabled;
  function choose(power: SlotPower) {
    onChange(power);
    dialog.current?.close();
    setOpen(false);
    if (clanPower && !socket.current?.closest('[data-street="off"], [data-fx="off"]') && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      socket.current?.animate(
        [{ boxShadow: "0 0 12px var(--clan-accent), inset 0 0 0 2px #f3ce91" }, {}],
        { duration: 260, easing: "ease-out" },
      );
    }
  }
  const choices = <div className="power-candidates">{options.map((p,i)=><button type="button" key={p.id}
      aria-pressed={value?.name===p.name} onClick={()=>choose(p)}>
      {huntDiscipline && <b>{String(i+1).padStart(2,"0")}</b>}
      <strong>{p.name}</strong>
      <small>Nível {p.level} · {huntDiscipline && p.cost ?
        <em data-free={/^gratuito/i.test(p.cost)}>{p.cost.replace(/^1 Checagem de Sangue/i,"🩸 1 Rouse")}</em>
        : p.cost || "Custo não informado"} · {p.dicePool || "Sem parada indicada"}</small>
      <span>{p.description}</span></button>)}
      {!options.length && <p>Nenhum poder elegível no catálogo para este espaço.</p>}
    </div>;
  return <div className="vitae-slot">
    <button type="button" className="power-socket" ref={socket} data-next={next || undefined} disabled={disabled} aria-expanded={open && !disabled} aria-haspopup={modalTitle ? "dialog" : undefined} onClick={()=>{if(modalTitle)dialog.current?.showModal();setOpen(!open);}}>
      <Sparkles aria-hidden="true"/><span><small>{label}</small><strong>{value?.name ?? (next ? "Escolher próximo poder" : "Escolher poder")}</strong></span>
    </button>
    {value && <p>{value.cost || "Custo não informado"} · {value.dicePool || "Sem parada indicada"}</p>}
    {modalTitle ? <dialog ref={dialog} className="cathedral-power-dialog" aria-label={modalTitle}
      onClick={huntDiscipline ? dismissBackdrop : undefined}
      onCancel={huntDiscipline ? event => { event.preventDefault(); dismissPoster(event.currentTarget); } : undefined}
      onClose={()=>setOpen(false)}>
      {huntDiscipline && <div className="power-tag">Disciplina // {huntDiscipline} — Nível {Math.max(1,...options.map(p=>p.level))}</div>}
      <header><h4>{modalTitle}</h4><button type="button" onClick={()=>huntDiscipline ? dismissPoster(dialog.current) : dialog.current?.close()}>Fechar</button></header>
      {open && choices}
    </dialog> : open && !disabled && choices}
  </div>;
}
