import { FullscreenButton } from "@/components/shared/StudioFullscreen";
import { mentionDraft, publicLines } from "@/lib/wiki/mentions";
import { useState } from "react";
import Link from "next/link";
import { EyeOff, Users } from "lucide-react";
import type { Article, Kind, WorldData } from "./worldData";

export function FactionRoster({ article, world, base, gm }: {
  article: Article; world: WorldData; base: string; gm: boolean;
}) {
  const visible = world.npcs.filter(n => n.campaignId === article.campaignId && (gm || n.visibilityState === "revealed"));
  const members = visible.filter(n => n.id !== article.leaderNpcId &&
    (n.details?.factionId === article.id || n.details?.secondaryFactionIds?.includes(article.id)));
  const leader = visible.find(n => n.id === article.leaderNpcId);
  const connections = world.factions.filter(f => f.campaignId === article.campaignId && (gm || f.isVisible));
  const person = (n: typeof members[number]) => (
    <Link key={n.id} href={`${base}/npcs?selected=${encodeURIComponent(n.id)}`}>
      {n.avatarUrl ? <img src={n.avatarUrl} alt=""/> : <Users size={20}/>}
      <span>{n.name}<small>{n.details?.roleTitle}</small></span>
      {gm && n.visibilityState !== "revealed" && <EyeOff size={15} aria-label="Acesso restrito"/>}
    </Link>
  );
  return <section className="ns-faction">
    {(leader || (!article.leaderNpcId && article.leaderName)) && <div className="ns-leader">
      <small>Liderança</small>{leader ? person(leader) : <p>{article.leaderName}</p>}
    </div>}
    {!!members.length && <details open={members.length < 5}>
      <summary>Membros · {members.length}</summary>{members.map(person)}
    </details>}
    {(["alliedFactionIds", "rivalFactionIds"] as const).map(field => {
      const rows = connections.filter(f => article[field]?.includes(f.id));
      return rows.length ? <details key={field} data-rivals={field === "rivalFactionIds"} open>
        <summary>{field === "rivalFactionIds" ? "Rivais" : "Aliados"} · {rows.length}</summary>
        {rows.map(f => <Link key={f.id} href={`${base}/factions?selected=${encodeURIComponent(f.id)}`}>
          {f.crestUrl && <img src={f.crestUrl} alt=""/>}{f.name}
          {gm && !f.isVisible && <EyeOff size={15} aria-label="Oculta"/>}
        </Link>)}
      </details> : null;
    })}
  </section>;
}

// Render only the published fields, without the editor, terminal or GM backlinks.
export function PublicDossiers({ kind, world, campaignId, title, close }: {
  kind: Kind; world: WorldData; campaignId: string; title: string; close: () => void;
}) {
  const [query, search] = useState("");
  const targets = world.targets.filter(t=>t.published);
  const rows = world.articles[kind].filter(item => item.campaignId === campaignId &&
    ("visibilityState" in item ? item.visibilityState === "revealed" : item.isVisible) &&
    item.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <section className="ns-catalogue">
    <header><div><small>Visão da mesa</small><h1>{title}</h1></div>
      <FullscreenButton className="world-shortcut" />
      <button type="button" onClick={close}>Voltar ao Mestre</button>
    </header>
    <input type="search" aria-label="Buscar registros revelados" placeholder="Buscar registros revelados"
      value={query} onChange={event => search(event.target.value)}/>
    {!rows.length && <p role="status">Nenhum registro revelado nesta busca.</p>}
    {rows.map((item: Article) => {
      const image = item.avatarUrl || item.crestUrl || item.imageUrl;
      return <details key={item.id}>
        <summary>{image && <img alt="" src={image}/>}{item.name}</summary>
        <p>{mentionDraft(publicLines(item.publicBio || item.philosophy || item.description || ""),targets).text || "Sem descrição publicada."}</p>
      </details>;
    })}
  </section>;
}
