import {
  BookOpen, BrickWall, Building2, Castle, ChevronDown, Church, Diamond, DoorOpen,
  Flag, FlaskConical, Flame, House, KeyRound, Landmark, LockKeyhole, ShieldCheck,
  Stethoscope, Tent, UserRound, Warehouse,
} from "lucide-react";

const sects = [
  { name: "Camarilla", icon: Landmark },
  { name: "Anarquistas", icon: Flame },
  { name: "Autarkis", icon: UserRound },
  { name: "Cultos / Sabá", icon: Flag },
];
const havens = [
  { name: "Sem refúgio", icon: Tent }, { name: "Esconderijo", icon: House },
  { name: "Refúgio amplo", icon: Warehouse }, { name: "Fortaleza", icon: Castle },
];
const additions = [
  { name: "Cela", icon: BrickWall }, { name: "Biblioteca", icon: BookOpen },
  { name: "Sistema de segurança", icon: ShieldCheck }, { name: "Laboratório", icon: FlaskConical },
  { name: "Posto médico", icon: Stethoscope }, { name: "Passagem secreta", icon: DoorOpen },
];

interface Props {
  sect: string; setSect: (name: string) => void;
  faction: string; setFaction: (name: string) => void;
  status: number; setStatus: (level: number) => void;
  haven: number; setHaven: (level: number) => void;
  modules: string[]; toggleModule: (name: string) => void;
}

export function DomainPanel({ sect, setSect, faction, setFaction, status, setStatus, haven, setHaven, modules, toggleModule }: Props) {
  return <div className="v5-domain">
    <fieldset><legend><Building2 /> Afiliação e status</legend>
      <div className="v5-domain-options">
        {sects.map(({ name, icon: Icon }) => <button type="button" key={name} aria-pressed={sect === name} onClick={() => setSect(name)}>
          <Icon />{name}
        </button>)}
      </div>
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
        <div className="v5-domain-options">{additions.map(({name, icon: Icon}) => <button type="button" key={name}
          aria-pressed={modules.includes(name)} onClick={() => toggleModule(name)}><Icon />{name}</button>)}</div>
      </details>}
    </fieldset>
  </div>;
}
