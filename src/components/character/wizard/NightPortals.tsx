import { ChevronDown, Link2Off, Sword, Paperclip } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ClanSigil } from "./BloodRitual";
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

function StreetAnkh() {
  return <svg aria-hidden="true" viewBox="0 0 44 48" fill="none" stroke="currentColor" strokeWidth="3">
    <path d="M20 19C2 4 35-4 24 15l-4 4-9 27m9-27 13 23M5 29l33-8M8 35l29-17"/>
  </svg>;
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
    name: "Movimento Anarquista", title: "Manifesto de Rua", call: "O bairro decide com quem conta.", art: "manifesto", stamp: "Sem senhores", Icon: StreetAnkh,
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
    name: "Sabá / Cultos", title: "Pergaminho de Juramento", call: "O bando aguarda tua palavra.", art: "pergaminho", stamp: "Heresia · Rito proibido", Icon: Sword,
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

function Lineage({ clan, sect }: { clan: string; sect: Sect }) {
  const lineage = clan || "Linhagem Indefinida";
  return <span className="pact-lineage" aria-label={lineage} title={lineage}>
    {sect === "Autarkis" && <Paperclip className="file-clip" aria-hidden="true"/>}
    {sect === "Sabá" && <svg className="ritual-ring" aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="currentColor">
      <circle cx="30" cy="30" r="28"/><circle cx="30" cy="30" r="21"/>
      <path d="m30 3 23 40H7zm0 54L7 17h46z"/>
    </svg>}
    {sect === "Anarquistas" && <StreetAnkh/>}
    <ClanSigil name={clan}/>
    {sect === "Autarkis" && <span><small>Subject clan</small>{lineage}</span>}
  </span>;
}

function PaperArt({ sect }: { sect: Sect }) {
  return <span className="pact-art" aria-hidden="true">
    {sect === "Camarilla" && <><Ankh/>{[0,1,2,3].map(i=><svg className="deco-corner" key={i} viewBox="0 0 50 50" fill="none" stroke="currentColor">
      <path d="M2 48V2h46M9 37V9h28M4 24l20-20M14 14h9l-9 9z"/>
    </svg>)}</>}
    {sect === "Sabá" && <Sword/>}
    {sect === "Anarquistas" && <><i/><i/></>}
  </span>;
}

type Props = {
  clan: string; characterName: string; sect: Sect; status: number; faction: string; phase: PortalPhase;
  canSetStatus?: (rank: number) => boolean;
  choose: (sect: Sect) => void; setStatus: (rank: number) => void;
  setFaction: (faction: string) => void; setPhase: (phase: PortalPhase) => void;
};

export function NightPortals({ clan, characterName, sect, status, faction, phase, choose, canSetStatus, setStatus, setFaction, setPhase }: Props) {
  const doc = portals[sect];
  const [opening, setOpening] = useState(false);
  const [signing, setSigning] = useState(false);
  const [readingLaws, setReadingLaws] = useState(false);
  const lawsId = useId();
  const focus = useRef<HTMLButtonElement>(null);
  const previous = useRef(phase);
  useLayoutEffect(() => {
    if (opening || phase === previous.current) return;
    const target = focus.current;
    target?.closest(".studio-main")?.scrollTo({ top: 0, behavior: "instant" });
    target?.focus({ preventScroll: true });
    previous.current = phase;
  }, [phase, opening]);
  useEffect(() => {
    if (!opening && !signing) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      focus.current?.closest('[data-street="off"],[data-fx="off"]');
    const timer = window.setTimeout(() => {
      if (opening) {
        setOpening(false);
      } else {
        setSigning(false);
        setPhase("sealed");
      }
    }, reduced ? 0 : opening ? 600 : 820);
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
          onClick={() => { setReadingLaws(false); choose(key); }}>
          <PaperArt sect={key}/><Lineage clan={clan} sect={key}/>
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
    {reading && <article className="pact-paper pact-letter" data-signing={signing || undefined} data-paper={doc.art}>
      <PaperArt sect={sect}/>
      {sect==="Autarkis" && <span className="file-index">Arquivo Nº V5-AUT // Sem jurisdição</span>}
      <header>
        {sect==="Camarilla" ? <Ankh/> : <Lineage clan={clan} sect={sect}/>}
        <div><small>{doc.name}</small><h3>{doc.title}</h3></div>
        <button ref={focus} type="button" disabled={signing} onClick={()=>setPhase("table")}>← Devolver à mesa</button></header>
      {sect==="Camarilla" ? <p className="court-salute">Por decreto da Corte, convoca-se {characterName.trim() || "o portador deste convite"} · {clan ? "sangue de "+clan : "Linhagem Indefinida"}.</p>
        : <div className="pact-notations"><span className="pact-imprint">{doc.stamp}</span>{sect==="Autarkis" && <span className="file-redaction">[REDIGIDO]</span>}</div>}
      <div className="pact-columns">
        <div><h4>Seu cargo na noite</h4><div className="pact-ranks">{doc.ranks.map((rank,i)=>
          <button key={rank} type="button" disabled={signing || canSetStatus?.(i+1) === false} aria-pressed={status===i+1} onClick={()=>setStatus(i+1)}>
            <b>{sect==="Autarkis" ? "NÍVEL 0"+(i+1) : (i+1)+"♦"}</b><span>{rank}</span><small>{i ? i+" pt" : "Gratuito"}</small>
          </button>)}</div></div>
        <div className="pact-context">
          <h4>Culto ou subfacção <small>opcional</small></h4>
          <div className="pact-cults">{doc.cults.map(id=><button key={id} type="button" disabled={signing} aria-pressed={faction===id} onClick={()=>setFaction(id)}>{id || "Nenhum / Ortodoxo"}</button>)}</div>
          <p aria-live="polite">{faction && cults[faction]}</p>
          <button className="pact-rules-toggle" type="button" disabled={signing}
            aria-expanded={readingLaws} aria-controls={lawsId} onClick={() => setReadingLaws(!readingLaws)}>
            {readingLaws ? "Recolher doutrina" : "Ler doutrina"} <ChevronDown size={14} aria-hidden="true" />
          </button>
          <div className="pact-laws" id={lawsId} hidden={!readingLaws}>
            <ul>{doc.laws.map(law=><li key={law}>{law}</li>)}</ul>
            <p><b>Concede</b> · {doc.gift}</p>
            <p><b>Exige</b> · {doc.price}</p>
          </div>
        </div>
      </div>
      <footer>{sect==="Camarilla" && <Lineage clan={clan} sect={sect}/>}
        <div><small>{sect==="Sabá" ? "Selado em Vitae por" : "Assinado por"}</small>
          <i>{characterName.trim() || "________________"}{sect==="Sabá" && " · "+(clan ? "Linhagem "+clan : "Linhagem Indefinida")}</i></div>
        <button type="button" disabled={signing} className="pact-sign" onClick={()=>setSigning(true)}>✦ Assinar e Selar Pacto</button>
        {signing && <span className="pact-wax"><Seal sect={sect}/></span>}</footer>
    </article>}
  </section>;
}
