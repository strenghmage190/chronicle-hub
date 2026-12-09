import { havenId, havenLevels, havenOptions } from "@/lib/v5/domainPurchases";
import type { Advantage } from "@/lib/v5/types";
import {
  BookOpen, Ghost, TriangleAlert, Gem, Eye, BrickWall, Castle, DoorOpen,
  MapPin, FlaskConical, House, KeyRound, LockKeyhole, ShieldCheck,
  Stethoscope, Tent, Warehouse,
} from "lucide-react";

const havens = [
  { name: "Sem pontos", icon: Tent }, { name: "Esconderijo", icon: House },
  { name: "Refúgio amplo", icon: Warehouse }, { name: "Fortaleza", icon: Castle },
];
const additions = [
  { name: "Localização", icon: MapPin }, { name: "Arsenal oculto", icon: LockKeyhole }, { name: "Proteção mística", icon: ShieldCheck },
  { name: "Guardas", icon: ShieldCheck }, { name: "Luxo", icon: Gem },
  { name: "Assombrado", icon: Ghost }, { name: "Comprometido", icon: TriangleAlert }, { name: "Sinistro", icon: Eye },
  { name: "Cela", icon: BrickWall }, { name: "Biblioteca", icon: BookOpen },
  { name: "Sistema de segurança", icon: ShieldCheck }, { name: "Laboratório", icon: FlaskConical },
  { name: "Posto médico", icon: Stethoscope }, { name: "Passagem secreta", icon: DoorOpen },
];

interface Props {
  haven: number; setHaven: (level: number) => void;
  purchases: Advantage[]; setModule: (name: string, dots: number) => void;
}

export function DomainPanel({ haven, setHaven, purchases, setModule }: Props) {
  const installations = purchases.filter(a => a.id.startsWith("haven:"));
  const extras = installations.filter(a=>a.type!=="flaw").reduce((sum,a)=>sum+a.dots,0);
  const flaws = installations.filter(a=>a.type==="flaw").reduce((sum,a)=>sum+a.dots,0);
  return <div className="v5-domain domain-register">
    <fieldset><legend><KeyRound /> Refúgio</legend>
      <div className="v5-domain-options">
        {havens.map(({name,icon:Icon},n)=><button key={name} type="button" aria-pressed={haven===n} onClick={()=>setHaven(n)}>
          <Icon/><span>{name}</span><small>{n} pt</small></button>)}
      </div>
      <p className="domain-cost" aria-live="polite">Base {haven} + instalações {extras} = <b>{haven+extras} em Vantagens</b>. Defeitos do refúgio: {flaws}.</p>
      {haven===0 ? <p>Escolha uma base para adquirir instalações. O defeito Sem Refúgio é uma escolha separada no catálogo.</p> :
        <><p>Ao reduzir a base, instalações incompatíveis devolvem seus pontos.</p>
        {havenOptions.map(option=>{
          const levels=havenLevels(option,haven);
          const Icon=additions.find(a=>a.name===option.name)!.icon;
          const paid=purchases.find(a=>a.id===havenId(option.name))?.dots??0;
          return <div key={option.name} className="haven-module"><div><Icon/><strong>{option.name}</strong>
            <small>{option.flaw?"Defeito":"Instalação"}</small></div>
            {levels.length ? <div role="group" aria-label={option.name} className="module-prices">{[0,...levels].map(n=>
              <button type="button" key={n} aria-label={option.name+" · "+n+" pontos"} aria-pressed={paid===n}
                onClick={()=>setModule(option.name,n)}>{n===0?"Nenhum":n+" pt"}</button>)}</div> :
              <small>Requer base de {option.minHaven} pontos</small>}</div>;
        })}</>}
    </fieldset>
  </div>;
}
