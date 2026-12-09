import { havenId, havenLevels, havenOptions } from "@/lib/v5/domainPurchases";
import type { Advantage } from "@/lib/v5/types";
import {
  BookOpen, Ghost, TriangleAlert, Gem, Eye, BrickWall, Building2, Castle, ChevronDown, Church, Diamond, DoorOpen,
  Flag, FlaskConical, Flame, House, KeyRound, Landmark, LockKeyhole, ShieldCheck,
  Stethoscope, Tent, UserRound, Warehouse,
} from "lucide-react";

const sects = [
  { name: "Camarilla", icon: Landmark, title:"A Torre de Marfim", dogma:"Preserve a Máscara e respeite as Tradições.", leverage:"Uma apresentação no Elísio abre portas na corte.", risk:"Favores criam dívidas. A corte cobra discrição." },
  { name: "Anarquistas", icon: Flame, title:"Movimento Anarquista", dogma:"O domínio se conquista entre os seus.", leverage:"Uma aliança local pode garantir abrigo ou passagem.", risk:"Cada baronia tem suas próprias disputas." },
  { name: "Autarkis", icon: UserRound, title:"Sem senhores", dogma:"Conserve a independência diante das seitas.", leverage:"Você pode negociar com lados rivais.", risk:"Nenhuma corte tem obrigação de protegê-lo." },
  { name: "Cultos / Sabá", icon: Flag, title:"Fé e lealdade", dogma:"Escolha a doutrina do grupo com o Narrador.", leverage:"Ritos e contatos dependem do culto escolhido.", risk:"Revelar sua fé pode atrair a atenção de uma seita rival." },
];
const havens = [
  { name: "Sem pontos", icon: Tent }, { name: "Esconderijo", icon: House },
  { name: "Refúgio amplo", icon: Warehouse }, { name: "Fortaleza", icon: Castle },
];
const additions = [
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
  return <div className="v5-domain">
    <fieldset><legend><Building2 /> Afiliação e status</legend>
      <div className="v5-domain-options vitae-invitations">
        {sects.map(({ name, icon: Icon }) => <button type="button" key={name} aria-pressed={sect === name} onClick={() => setSect(name)}>
          <Icon />{name}
        </button>)}
      </div>
      {political && <article className="vitae-politics"><political.icon aria-hidden="true"/><h3>{political.title}</h3>
        <p>{political.dogma}</p><details><summary>Influência e riscos</summary><p>{political.leverage}</p><p>{political.risk}</p></details></article>}
      <div className="v5-domain-status" role="group" aria-label="Status na cidade">
        <span>Status na cidade</span>
        {[1,2,3,4,5].map(n => <button key={n} type="button" title={'Status ' + n} aria-label={'Status ' + n}
          aria-pressed={status === n} onClick={() => setStatus(n)}>
          <Diamond fill={status >= n ? "currentColor" : "none"} />
        </button>)}
        <output>{status}</output>
      </div>
      <label className="v5-domain-faction"><Church /><span>Facção ou culto</span>
        <select value={faction} onChange={e => setFaction(e.target.value)}>
          {["","Igreja de Caim","Culto de Mithras","Bahari","Ministério de Set","Arcontes"].map(name =>
            <option key={name} value={name}>{name || "Nenhum (opcional)"}</option>)}
        </select>
      </label>
    </fieldset>
    <fieldset><legend><KeyRound /> Refúgio</legend>
      <div className="v5-domain-options">
        {havens.map(({ name, icon: Icon }, n) => <button type="button" key={name} aria-pressed={haven === n} onClick={() => setHaven(n)}>
          <Icon /><span>{name}</span><small>{n}</small>
        </button>)}
      </div>
      {haven > 0 && <details><summary><LockKeyhole /> Instalações do refúgio <ChevronDown /></summary>
        <p className="text-xs">Reduzir o refúgio ajusta as instalações ao novo porte e devolve os pontos.</p>
        {havenOptions.map(option => {
          const levels = havenLevels(option, haven);
          const Icon = additions.find(a => a.name === option.name)!.icon;
          return <label key={option.name} className="v5-domain-faction"><Icon /><span>{option.name}</span>
            <select disabled={!levels.length} aria-label={option.name}
              value={purchases.find(a => a.id === havenId(option.name))?.dots ?? 0}
              onChange={e => setModule(option.name, Number(e.target.value))}>
              <option value={0}>{levels.length ? "Não adquirido" : "Requer Refúgio " + option.minHaven}</option>
              {levels.map(n => <option key={n} value={n}>{n} {option.flaw ? "em Defeitos" : "em Vantagens"}</option>)}
            </select>
          </label>;
        })}
      </details>}
    </fieldset>
  </div>;
}
