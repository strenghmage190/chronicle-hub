import { havenId, havenLevels, havenOptions } from "@/lib/v5/domainPurchases";
import type { Advantage } from "@/lib/v5/types";
import {
  BookOpen, Ghost, TriangleAlert, Gem, Eye, BrickWall, Building2, Castle, Church, Diamond, DoorOpen,
  Link2Off, MapPin, Sword, FlaskConical, Flame, House, KeyRound, Landmark, LockKeyhole, ShieldCheck,
  Stethoscope, Tent, Warehouse,
} from "lucide-react";

const sects = [
  { name: "Camarilla", icon: Landmark, title:"A Torre de Marfim", dogma:"Preserve a Máscara e respeite as Tradições.", leverage:"Uma apresentação no Elísio abre portas na corte.", risk:"Favores criam dívidas. A corte cobra discrição." },
  { name: "Anarquistas", icon: Flame, title:"Movimento Anarquista", dogma:"O domínio se conquista entre os seus.", leverage:"Uma aliança local pode garantir abrigo ou passagem.", risk:"Cada baronia tem suas próprias disputas." },
  { name: "Autarkis", icon: Link2Off, title:"Sem senhores", dogma:"Conserve a independência diante das seitas.", leverage:"Você pode negociar com lados rivais.", risk:"Nenhuma corte tem obrigação de protegê-lo." },
  { name: "Sabá", icon: Sword, title:"A Espada de Caim", dogma:"O bando combate os Antediluvianos na Guerra da Gehenna.", leverage:"Os ritos e juramentos unem os integrantes do bando.", risk:"A guerra exige lealdade e atrai caçadores. Combine a participação com o Narrador." },
];
const factions = [
  { name:"Igreja de Caim", detail:"A congregação vê Caim como figura sagrada. Seus sacerdotes oferecem comunhão e esperam devoção dos fiéis." },
  { name:"Culto de Mithras", detail:"Os iniciados reverenciam Mithras. Segredos e favores circulam conforme o grau de iniciação." },
  { name:"Bahari", detail:"Os seguidores de Lilith buscam revelação na dor e no cultivo de seus jardins. A relação com os devotos de Caim pode ser hostil." },
  { name:"Ministério de Set", detail:"Os devotos de Set prometem libertação dos tabus. Um favor do templo pode se transformar numa dívida de fé." },
  { name:"Arcontes", detail:"Os arcontes agem a serviço de um Justicar da Camarilla. O cargo depende de nomeação na crônica." },
];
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
  sect: string; setSect: (name: string) => void;
  faction: string; setFaction: (name: string) => void;
  status: number; setStatus: (level: number) => void;
  haven: number; setHaven: (level: number) => void;
  purchases: Advantage[]; setModule: (name: string, dots: number) => void;
}

export function DomainPanel({ sect, setSect, faction, setFaction, status, setStatus, haven, setHaven, purchases, setModule }: Props) {
  const political = sects.find(s=>s.name===sect);
  const installations = purchases.filter(a => a.id.startsWith("haven:"));
  const extras = installations.filter(a=>a.type!=="flaw").reduce((sum,a)=>sum+a.dots,0);
  const flaws = installations.filter(a=>a.type==="flaw").reduce((sum,a)=>sum+a.dots,0);
  return <div className="v5-domain domain-register">
    <fieldset><legend><Building2 /> Política do domínio</legend>
      <div className="domain-seals">
        {sects.map(({name,icon:Icon})=><button type="button" key={name} aria-pressed={sect===name} onClick={()=>setSect(name)}>
          <span className="domain-seal"><svg aria-hidden="true" viewBox="0 0 80 80"><path d="M40 2 51 5 61 9 69 17 74 27 78 39 75 50 71 61 62 69 51 75 39 78 28 74 17 70 9 62 5 51 2 40 5 28 10 17 19 9 29 5Z"/><circle cx="40" cy="40" r="30"/><circle cx="40" cy="40" r="26"/></svg><Icon aria-hidden="true"/></span>
          <strong>{name}</strong></button>)}
      </div>
      {political && <article className="vitae-politics"><political.icon aria-hidden="true"/><h3>{political.title}</h3>
        <p>{political.dogma}</p><dl><dt>Influência</dt><dd>{political.leverage}</dd><dt>Risco</dt><dd>{political.risk}</dd></dl></article>}
      <div className="v5-domain-status" role="group" aria-label="Status na cidade">
        <span>Status na cidade</span>
        {[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={"Status "+n} aria-pressed={status===n} onClick={()=>setStatus(status===n?0:n)}>
          <Diamond fill={status>=n?"currentColor":"none"}/></button>)}
        <output>{status} em Antecedentes</output>
      </div>
      <h4><Church/> Facção ou culto</h4>
      <div className="ritual-picks">{factions.map(f=><button type="button" key={f.name} aria-pressed={faction===f.name}
        onClick={()=>setFaction(faction===f.name?"":f.name)}>{f.name}</button>)}</div>
      {faction && <p className="domain-faction-note">{factions.find(f=>f.name===faction)?.detail}</p>}
    </fieldset>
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
