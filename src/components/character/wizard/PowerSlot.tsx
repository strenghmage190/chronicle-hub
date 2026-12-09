import { useRef, useState } from "react";
import { Eye, Flame, Ghost, HeartPulse, Moon, PawPrint, Shield, Sparkles, Swords, Wand, Wine, Zap } from "lucide-react";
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
export function PowerSlot({ label, options, value, onChange, disabled, modalTitle }: {
  label: string; options: SlotPower[]; value?: SlotPower;
  onChange: (power?: SlotPower) => void; disabled?: boolean; modalTitle?: string;
}) {
  const [open,setOpen]=useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const choices = <div className="power-candidates">{options.map(p=><button type="button" key={p.id}
      aria-pressed={value?.name===p.name} onClick={()=>{onChange(p);dialog.current?.close();setOpen(false);}}>
      <strong>{p.name}</strong><small>Nível {p.level} · {p.cost || "Custo não informado"} · {p.dicePool || "Sem parada indicada"}</small>
      <span>{p.description}</span></button>)}
      {!options.length && <p>Nenhum poder elegível no catálogo para este espaço.</p>}
    </div>;
  return <div className="vitae-slot">
    <button type="button" className="power-socket" disabled={disabled} aria-expanded={open && !disabled} aria-haspopup={modalTitle ? "dialog" : undefined} onClick={()=>{if(modalTitle)dialog.current?.showModal();setOpen(!open);}}>
      <Sparkles aria-hidden="true"/><span><small>{label}</small><strong>{value?.name ?? "Escolher poder"}</strong></span>
    </button>
    {value && <p>{value.cost || "Custo não informado"} · {value.dicePool || "Sem parada indicada"}</p>}
    {modalTitle ? <dialog ref={dialog} className="cathedral-power-dialog" aria-label={modalTitle} onClose={()=>setOpen(false)}>
      <header><h4>{modalTitle}</h4><button type="button" onClick={()=>dialog.current?.close()}>Fechar</button></header>
      {open && choices}
    </dialog> : open && !disabled && choices}
  </div>;
}
