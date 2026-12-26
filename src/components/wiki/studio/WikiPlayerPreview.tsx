import { npcPortrait } from "./wikiMedia";
import { GrantedPreview } from "./WikiCollaboration";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { getLatestPublishedSessionNumber } from "@/lib/wiki/wikiBlocks";
import { stripInternalWikiTags } from "@/lib/wiki/wikiLivingHelpers";
import { wikiStyle } from "@/lib/wiki/wikiStyle";
import { EntityCoverHeader } from "./EntityCoverHeader";
import { WikiFields } from "./WikiAppearance";
import {
  WorldContext,
  type Article,
  type Kind,
  type WorldData,
} from "./worldData";
import { WorldNarrative } from "./WorldNarrative";
import { relations } from "./WorldIndex";

export type PreviewProps = {
  reader?: string;
  a: Article;
  world: WorldData;
  kind: Kind;
  statusLabels: Record<string, string>;
};
export function WikiPlayerPreview({
  reader,
  a,
  world,
  kind,
  statusLabels,
}: PreviewProps) {
  const { campaign } = useCampaign();
  const system = campaign.system ?? "vtm_v5";
  const fog =
    kind === "npc" ? a.visibilityState : a.isVisible ? "revealed" : "hidden";
  const targets = world.targets.filter((t) => t.published);
  const design = wikiStyle(a.wikiStyle);
  return (
    <section
      className="wiki-player-preview min-w-0 space-y-4"
      aria-label="Visão do jogador"
    >
      <h3 className="studio-heading">Visão do jogador após salvar</h3>
      {fog === "partial" ? (
        <>
          {a.avatarUrl && (
            <img
              className="size-20 object-cover"
              src={a.avatarUrl}
              alt="Retrato"
            />
          )}
          <h4 className="font-display text-xl">{a.name}</h4>
          <p>
            {statusLabels[a.status!]} · {relations[a.relationship!]}
          </p>
          <p>Informação restrita · Em investigação</p>
        </>
      ) : fog !== "revealed" ? (
        <p>Oculto. O registro não aparece na Wiki dos jogadores.</p>
      ) : (
        <>
          <EntityCoverHeader
            kind={kind}
            design={design}
            compact={kind === "npc"}
            coverSeed={system === "beyonders" ? a.id : undefined}
            title={a.name}
            avatarUrl={
              kind === "npc"
                ? (npcPortrait(a)?.url ?? a.avatarUrl)
                : kind === "location"
                  ? a.imageUrl
                  : a.crestUrl
            }
            avatarFallback={a.name}
            coverUrl={a.coverUrl}
            subtitle={
              kind === "npc"
                ? a.quote
                : kind === "location"
                  ? a.district
                  : a.motto
            }
            tags={stripInternalWikiTags(a.tags)}
            dead={a.status === "dead"}
            canEdit={false}
            editMode={false}
            onToggleEditMode={() => {}}
          />
          <WorldContext.Provider value={null}>
            <WikiFields
              article={a}
              kind={kind}
              value={design}
              targets={targets}
              preview
            />
          </WorldContext.Provider>
          {reader && (
            <GrantedPreview
              key={reader}
              reader={reader}
              kind={kind}
              a={a}
              world={world}
            />
          )}
          {kind === "npc" && (
            <p>
              {statusLabels[a.status!]} · {relations[a.relationship!]}
            </p>
          )}
          <p>
            {[a.roleTitle, a.affiliation, a.territories, a.leaderName]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p>
            {publishedLinks(a, world)
              .map((link) => link.name)
              .join(" · ")}
          </p>
          <WorldNarrative
            article={a}
            kind={kind}
            system={system}
            edit={false}
            gm={false}
            change={() => {}}
            targets={targets}
            sectionOrder={design.order}
            hideEmpty={design.hideEmpty}
            latestPublishedSession={getLatestPublishedSessionNumber(
              world.sessions,
            )}
          />
        </>
      )}
    </section>
  );
}
export function publishedLinks(a: Article, world: WorldData) {
  const linked = {
    npc: [a.leaderNpcId, a.controllerNpcId],
    faction: [
      a.factionId,
      ...(a.secondaryFactionIds ?? []),
      ...(a.alliedFactionIds ?? []),
      ...(a.rivalFactionIds ?? []),
    ],
    location: [
      a.parentLocationId,
      a.locationId,
      a.headquartersLocationId,
      ...(a.frequentLocationIds ?? []),
      ...(a.territoryLocationIds ?? []),
    ],
  };
  return world.targets.filter(
    (t) => t.published && linked[t.type].includes(t.id),
  );
}
