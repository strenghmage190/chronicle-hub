import { useRef, useState } from "react";
import {
  Ambulance,
  Banknote,
  Bike,
  BookOpen,
  Building2,
  Camera,
  Car,
  Church,
  Drama,
  Fingerprint,
  Flame,
  Flower2,
  Guitar,
  Handshake,
  Headphones,
  HeartPulse,
  House,
  KeyRound,
  Landmark,
  Laptop,
  LockKeyhole,
  Megaphone,
  Mic,
  Microscope,
  Package,
  Paintbrush,
  PenTool,
  Pill,
  Radio,
  Scale,
  ScanFace,
  Shield,
  Stethoscope,
  TrainFront,
  Wine,
  Wrench,
} from "lucide-react";

const groups = [
  { title: "Noite e rua", lives: [
    { icon: Headphones, label: "DJ da cena underground" },
    { icon: Shield, label: "Segurança de boate" },
    { icon: Car, label: "Taxista da madrugada" },
    { icon: Wine, label: "Bartender de inferninho" },
    { icon: Bike, label: "Entregador de bicicleta" },
    { icon: KeyRound, label: "Porteira do turno da noite" },
  ] },
  { title: "Saúde e morte", lives: [
    { icon: Ambulance, label: "Socorrista do plantão noturno" },
    { icon: Stethoscope, label: "Médica de emergência" },
    { icon: Microscope, label: "Perito de necrotério" },
    { icon: Pill, label: "Farmacêutica de plantão" },
    { icon: Flower2, label: "Florista de cemitério" },
    { icon: HeartPulse, label: "Enfermeiro de banco de sangue" },
  ] },
  { title: "Poder e influência", lives: [
    { icon: Landmark, label: "Assessor de gabinete" },
    { icon: Scale, label: "Advogada de defesa" },
    { icon: Banknote, label: "Contador de caixa dois" },
    { icon: Megaphone, label: "Líder sindical" },
    { icon: Building2, label: "Síndica de prédio de luxo" },
    { icon: Handshake, label: "Lobista de empreiteira" },
  ] },
  { title: "Crime e investigação", lives: [
    { icon: Camera, label: "Repórter policial" },
    { icon: Fingerprint, label: "Investigadora particular" },
    { icon: LockKeyhole, label: "Arrombador de cofres" },
    { icon: Radio, label: "Informante da polícia" },
    { icon: Package, label: "Contrabandista do porto" },
    { icon: ScanFace, label: "Falsificadora de identidades" },
  ] },
  { title: "Arte e memória", lives: [
    { icon: PenTool, label: "Tatuadora de bairro" },
    { icon: Guitar, label: "Guitarrista de banda punk" },
    { icon: BookOpen, label: "Arquivista de jornal" },
    { icon: Drama, label: "Atriz de teatro" },
    { icon: Paintbrush, label: "Restaurador de arte sacra" },
    { icon: Mic, label: "Locutora de rádio pirata" },
  ] },
  { title: "Ofício e comunidade", lives: [
    { icon: Wrench, label: "Mecânica de oficina" },
    { icon: Flame, label: "Bombeiro de quartel" },
    { icon: House, label: "Coordenadora de abrigo" },
    { icon: TrainFront, label: "Maquinista de metrô" },
    { icon: Church, label: "Pároco de periferia" },
    { icon: Laptop, label: "Técnica de rede municipal" },
  ] },
];

export function MortalConceptPicker({ value, onChange, onInspiration }: {
  value: string;
  onChange: (value: string) => void;
  onInspiration?: () => void;
}) {
  const [category,setCategory] = useState(0);
  const [open,setOpen]=useState(false);
  const input = useRef<HTMLInputElement>(null);
  return <fieldset className="mortal-picker mortal-concept"><legend>Quem você era antes do Abraço?</legend><div className="mortal-lineage-input">
    <label><span className="sr-only">Conceito mortal</span><input ref={input} className="input-dark" value={value} onChange={e=>onChange(e.target.value)} placeholder="Conceito mortal"/></label>
    <button className="ritual-disclose" type="button" aria-expanded={open} onClick={()=>setOpen(!open)}><BookOpen size={15} aria-hidden="true"/>Buscar inspiração</button></div>
    {open && <>
    <div className="vitae-categories" role="tablist" aria-label="Categorias de conceitos">
      {groups.map((g,i)=>{const Icon=g.lives[0].icon;return <button key={g.title} type="button" role="tab" aria-selected={category===i} tabIndex={category===i?0:-1} id={"concept-tab-"+i} aria-controls="concept-panel" onKeyDown={e=>{
        const j=e.key==="ArrowRight"?(i+1)%groups.length:e.key==="ArrowLeft"?(i+groups.length-1)%groups.length:e.key==="Home"?0:e.key==="End"?groups.length-1:null;
        if(j!==null){e.preventDefault();setCategory(j);document.getElementById("concept-tab-"+j)?.focus();}
      }} onClick={()=>setCategory(i)}><Icon size={18}/>{g.title}</button>})}
    </div><div className="mortal-lives" role="tabpanel" id="concept-panel" aria-labelledby={"concept-tab-"+category}>{groups[category].lives.map(({label,icon:Icon})=>
      <button key={label} type="button" aria-pressed={value===label} onClick={()=>{
        onChange(label); onInspiration?.(); setOpen(false); input.current?.focus();
      }}><Icon aria-hidden="true" size={21}/>{label}</button>)}</div></>}</fieldset>;
}
