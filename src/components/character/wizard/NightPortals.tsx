import { Flame, Link2Off, Sword, Paperclip } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "./night-portals.css";

const cults: Record<string, string> = {
  "": "Você responde apenas ao pacto da seita.",
  "Igreja de Caim": "Caça como Caim ensinou. Os fiéis partilham confissões e abrigo.",
  Bahari: "A dor ensina. Os jardins de Lilith acolhem quem atravessa a provação.",
  "Culto de Mithras": "Honra o Sol Invicto. Seus iniciados abrem portas entre patronos antigos.",
  "Ministério de Set": "Rompe os grilhões do desejo. O templo conhece os vícios da cidade.",
  Arcontes: "Serve à justiça da Torre. Seus enviados conhecem os caminhos do poder.",
};

function Ankh() {
  return <svg viewBox="0 0 40 48" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M20 22C2 10 16 0 20 4c8-4 18 8 0 18zm0 0v22M8 25h24"/></svg>;
}

const portals = {
  Camarilla: {
    name: "Camarilla", title: "Convite do Elísio", call: "A corte solicita sua presença.", art: "elisio", stamp: "Elísio", Icon: Ankh,
    laws: ["Preserva a Máscara.", "Respeita o domínio alheio.", "Apresenta-te ao Príncipe."],
    gift: "Hospitalidade no Elísio e audiência na corte.", price: "A corte cobra favores e obediência.",
    ranks: ["Neófito reconhecido", "Membro respeitado", "Harpia / Xerife", "Primógeno", "Príncipe"],
    cults: ["", "Culto de Mithras", "Arcontes"],
  },
  Anarquistas: {
    name: "Movimento Anarquista", title: "Manifesto de Rua", call: "O bairro decide com quem conta.", art: "manifesto", stamp: "Sem senhores", Icon: Flame,
    laws: ["Defende o bairro.", "Mantém os mortais alheios.", "Decide com os teus."],
    gift: "Uma rede de camaradas e passagem pelo Baronato.", price: "Quando a rua chama, esperam tua presença.",
    ranks: ["Sangue-Livre", "Camarada", "Emissário", "Líder de bando", "Barão"],
    cults: ["", "Bahari", "Ministério de Set", "Igreja de Caim"],
  },
  Autarkis: {
    name: "Autarkis", title: "Dossiê Sem Jurisdição", call: "Teu nome circula fora dos registros.", art: "arquivo", stamp: "Fora da corte", Icon: Link2Off,
    laws: ["Guarda teu território.", "Honra a palavra dada.", "Escolhe tuas dívidas."],
    gift: "Liberdade para negociar em teu próprio nome.", price: "Nenhuma corte é obrigada a te proteger.",
    ranks: ["Sobrevivente", "Errante", "Fantasma", "Nome sussurrado", "Lenda urbana"],
    cults: ["", "Bahari", "Culto de Mithras", "Ministério de Set"],
  },
  Sabá: {
    name: "Sabá / Cultos", title: "Pergaminho de Juramento", call: "O bando aguarda tua palavra.", art: "pergaminho", stamp: "Proibido", Icon: Sword,
    laws: ["Honra o bando.", "Atende aos ritos.", "Combate os Antediluvianos."],
    gift: "A proteção do bando e acesso aos ritos.", price: "O juramento exige sangue e lealdade.",
    ranks: ["Recruta", "Membro do bando", "Sacerdote", "Ductus", "Bispo"],
    cults: ["", "Igreja de Caim", "Bahari"],
  },
};

export type Sect = keyof typeof portals;
export type PortalPhase = "closed" | "table" | "open" | "sealed";
const sects = Object.keys(portals) as Sect[];

function Seal({ sect }: { sect: Sect }) {
  const { Icon } = portals[sect];
  return <span className="pact-emblem" aria-hidden="true"><Icon/></span>;
}

type Props = {
  characterName: string; sect: Sect; status: number; faction: string; phase: PortalPhase;
  choose: (sect: Sect) => void; setStatus: (rank: number) => void;
  setFaction: (faction: string) => void; setPhase: (phase: PortalPhase) => void;
};

export function NightPortals({ characterName, sect, status, faction, phase, choose, setStatus, setFaction, setPhase }: Props) {
  const doc = portals[sect];
  const [opening, setOpening] = useState(false);
  const [signing, setSigning] = useState(false);
  const focus = useRef<HTMLButtonElement>(null);
  const previous = useRef(phase);
  useEffect(() => {
    if (opening) return;
    if (phase !== previous.current) focus.current?.focus({preventScroll:true});
    previous.current = phase;
  }, [phase, opening]);
  useEffect(() => {
    if (!opening && !signing) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      if (opening) {
        setOpening(false);
      } else {
        setSigning(false);
        setPhase("sealed");
      }
    }, reduced ? 0 : opening ? 600 : 420);
    return () => window.clearTimeout(timer);
  }, [opening, signing, setPhase]);

  if (phase === "sealed") return <header className="pact-treaty"><Seal sect={sect}/><div><strong>{doc.name}</strong>
    <p>{status}♦ {doc.ranks[status-1]}{faction && " · "+faction}</p></div>
    <button ref={focus} type="button" onClick={() => setPhase("table")}>Ver mesa de convites</button></header>;

  const reading = phase === "open";
  return <section className="pact-stage" aria-label="Mesa de convites">
    <div className="pact-room" data-reading={reading} inert={phase !== "table" || opening}>
      <div className="pact-invitations">{sects.map(key => {
        const paper = portals[key];
        return <button type="button" key={key} ref={key===sect && !reading ? focus : undefined}
          className="pact-paper pact-cover" data-paper={paper.art} data-held={reading && key===sect}
          onClick={() => choose(key)}>
          {paper.art==="arquivo" && <Paperclip className="pact-clip" aria-hidden="true"/>}
          <Seal sect={key}/><small>{paper.name}</small><strong>{paper.title}</strong><i>{paper.call}</i>
          <span className="pact-imprint">{paper.stamp}</span>
        </button>;
      })}</div>
    </div>
    {(phase === "closed" || opening) && <button type="button" className="pact-door" data-opening={opening}
      aria-disabled={opening} onClick={() => {if (!opening) {setOpening(true);setPhase("table");}}}>
      <span className="pact-leaves" aria-hidden="true"><i/><i/></span>
      <span className="pact-threshold"><strong>O Limiar da Corte</strong><i>Quatro pactos aguardam sobre a mesa.</i><b>✦ Abrir a Porta</b></span>
    </button>}
    {reading && <article className="pact-paper pact-letter" data-paper={doc.art}>
      <header><Seal sect={sect}/><div><small>{doc.name}</small><h3>{doc.title}</h3></div>
        <button ref={focus} type="button" disabled={signing} onClick={()=>setPhase("table")}>← Devolver à mesa</button></header>
      <div className="pact-columns">
        <div><h4>Doutrina e leis</h4><ul>{doc.laws.map(law=><li key={law}>{law}</li>)}</ul>
          <p><b>Concede</b> · {doc.gift}</p><p><b>Exige</b> · {doc.price}</p>
          <h4>Culto ou subfacção <small>opcional</small></h4>
          <div className="pact-cults">{doc.cults.map(id=><button key={id} type="button" disabled={signing} aria-pressed={faction===id} onClick={()=>setFaction(id)}>{id || "Nenhum / Ortodoxo"}</button>)}</div>
          <p aria-live="polite">{cults[faction]}</p></div>
        <div><h4>Seu cargo na noite</h4><div className="pact-ranks">{doc.ranks.map((rank,i)=>
          <button key={rank} type="button" disabled={signing} aria-pressed={status===i+1} onClick={()=>setStatus(i+1)}>
            <b>{i+1}♦</b><span>{rank}</span><small>{i ? i+" pt" : "Gratuito"}</small>
          </button>)}</div></div>
      </div>
      <footer><div><small>Assinado por</small><i>{characterName.trim() || "________________"}</i></div>
        <button type="button" disabled={signing} className="pact-sign" onClick={()=>setSigning(true)}>✦ Assinar e Selar Pacto</button>
        {signing && <span className="pact-wax"><Seal sect={sect}/></span>}</footer>
    </article>}
  </section>;
}
