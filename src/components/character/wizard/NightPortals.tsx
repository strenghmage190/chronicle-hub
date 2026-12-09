import { Crown, Flame, Link2Off, Sword } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import "./night-portals.css";

const cults: Record<string, string> = {
  "": "Você responde apenas ao pacto da seita.",
  "Igreja de Caim": "Caça como Caim ensinou. Os fiéis partilham confissões e abrigo.",
  Bahari: "A dor ensina. Os jardins de Lilith acolhem quem atravessa a provação.",
  "Culto de Mithras": "Honra o Sol Invicto. Seus iniciados abrem portas entre patronos antigos.",
  "Ministério de Set": "Rompe os grilhões do desejo. O templo conhece os vícios da cidade.",
  Arcontes: "Serve à justiça da Torre. Seus enviados conhecem os caminhos do poder.",
};

const portals = {
  Camarilla: {
    name: "Camarilla", pact: "a Camarilla", place: "O Elísio · A Torre de Marfim", art: "elisio", color: "#d4af37", Icon: Crown,
    laws: ["Preserva a Máscara.", "Respeita o domínio alheio.", "Apresenta-te ao Príncipe."],
    gift: "Hospitalidade no Elísio e audiência na corte.", price: "A corte cobra favores e obediência.",
    ranks: ["Neófito reconhecido", "Membro respeitado", "Harpia / Xerife", "Primógeno", "Príncipe"],
    cults: ["", "Culto de Mithras", "Arcontes"],
  },
  Anarquistas: {
    name: "Movimento Anarquista", pact: "o Movimento Anarquista", place: "O Estado Livre", art: "estado-livre", color: "#e11d48", Icon: Flame,
    laws: ["Defende o bairro.", "Mantém os mortais alheios.", "Decide com os teus."],
    gift: "Uma rede de camaradas e passagem pelo Baronato.", price: "Quando a rua chama, esperam tua presença.",
    ranks: ["Sangue-Livre", "Camarada", "Emissário", "Líder de bando", "Barão"],
    cults: ["", "Bahari", "Ministério de Set", "Igreja de Caim"],
  },
  Autarkis: {
    name: "Autarkis", pact: "os Autarkis", place: "Os Sem-Mestre", art: "sombras", color: "#94a3b8", Icon: Link2Off,
    laws: ["Guarda teu território.", "Honra a palavra dada.", "Escolhe tuas dívidas."],
    gift: "Liberdade para negociar em teu próprio nome.", price: "Nenhuma corte é obrigada a te proteger.",
    ranks: ["Sobrevivente", "Errante", "Fantasma", "Nome sussurrado", "Lenda urbana"],
    cults: ["", "Bahari", "Culto de Mithras", "Ministério de Set"],
  },
  Sabá: {
    name: "Sabá / Cultos", pact: "o Sabá / Cultos", place: "A Espada de Caim", art: "cripta", color: "#b91c1c", Icon: Sword,
    laws: ["Honra o bando.", "Atende aos ritos.", "Combate os Antediluvianos."],
    gift: "A proteção do bando e acesso aos ritos.", price: "O juramento exige sangue e lealdade.",
    ranks: ["Recruta", "Membro do bando", "Sacerdote", "Ductus", "Bispo"],
    cults: ["", "Igreja de Caim", "Bahari"],
  },
};

export type Sect = keyof typeof portals;
export type PortalPhase = "closed" | "open" | "sealed";
const sects = Object.keys(portals) as Sect[];
function material(sect: Sect) {
  const portal = portals[sect];
  return { "--accent": portal.color, "--door": `url('/images/wod/portais/${portal.art}.svg')` } as CSSProperties;
}

function Leaves() {
  return <span aria-hidden="true" className="portal-leaves"><i/><i/></span>;
}

type Props = {
  sect: Sect; status: number; faction: string; phase: PortalPhase;
  choose: (sect: Sect) => void; setStatus: (rank: number) => void;
  setFaction: (faction: string) => void; setPhase: (phase: PortalPhase) => void;
};

export function NightPortals({ sect, status, faction, phase, choose, setStatus, setFaction, setPhase }: Props) {
  const portal = portals[sect];
  const activeButton = useRef<HTMLButtonElement>(null);
  const previous = useRef(phase);
  useEffect(() => {
    if (previous.current !== phase) activeButton.current?.focus();
    previous.current = phase;
  }, [phase]);

  return <section className="night-portals" aria-label="Os quatro portais da noite" style={material(sect)}>
    {phase === "sealed" ? <div className="portal-treaty">
      <portal.Icon aria-hidden="true"/><div><strong>{portal.name}</strong><p>{status}♦ {portal.ranks[status-1]}{faction && ' · '+faction}</p></div>
      <button type="button" ref={activeButton} onClick={() => setPhase("closed")}>Reabrir Portais</button>
    </div> : <>
      <h3>Os quatro portais da noite</h3>
      {phase === "closed" ? <div className="portal-gallery">{sects.map(key =>
        <button key={key} type="button" data-door={portals[key].art} ref={key === sect ? activeButton : undefined} style={material(key)} onClick={() => choose(key)}>
          <span className="portal-front"><Leaves/></span>
          <strong>{portals[key].name}</strong><small>{portals[key].place}</small>
        </button>)}</div> : <>
        <div className="portal-keys" aria-label="Escolher portal">{sects.map(key => {
          const { Icon, name } = portals[key];
          return <button type="button" key={key} style={material(key)} aria-pressed={sect === key} ref={sect === key ? activeButton : undefined} onClick={() => choose(key)}><Icon aria-hidden="true"/>{name}</button>;
        })}</div>
        <div className="portal-hall" key={sect}>
          <Leaves/>
          <div className="portal-dossiers">
            <article><h4>A doutrina e o preço</h4><ul>{portal.laws.map(law => <li key={law}>{law}</li>)}</ul>
              <h5>O que a seita oferece</h5><p>{portal.gift}</p><h5>O que ela cobra</h5><p>{portal.price}</p>
            </article>
            <article><h4>Seu cargo na noite</h4><div className="portal-ranks">{portal.ranks.map((rank, i) =>
              <button type="button" key={rank} aria-pressed={status === i+1} onClick={() => setStatus(i+1)}><b>{i+1}♦</b>{rank}</button>
            )}</div><p aria-live="polite">{status === 1 ? "Primeiro ponto gratuito." : `Primeiro ponto gratuito · custo de ${status-1}●.`}</p></article>
            <article><h4>Culto ou subfacção</h4><small>Opcional</small><div className="portal-cults">{portal.cults.map(id =>
              <button type="button" key={id} aria-pressed={id === faction} onClick={() => setFaction(id)}>{id || "Nenhum / Ortodoxo"}</button>
            )}</div><p aria-live="polite">{cults[faction]}</p></article>
          </div>
          <button className="portal-confirm" type="button" onClick={() => setPhase("sealed")}>✦ Firmar pacto com {portal.pact}</button>
        </div>
      </>}
    </>}
  </section>;
}
