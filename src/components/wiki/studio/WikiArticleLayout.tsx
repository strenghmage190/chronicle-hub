"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Pencil } from "lucide-react";
import { subscribeWikiLayout } from "@/lib/firebase/wikiLayout";
import { defaultArticleLayout, type WikiLayout, type WikiTarget, type wikiSections } from "@/lib/wiki/homeLayout";
import { CustomCard } from "./WikiBentoHome";
import dynamic from "next/dynamic";
const WikiLayoutEditor = dynamic(() => import("./WikiLayoutEditor"));

export function WikiArticleLayout({ campaignId, uid, gm, target, base, edit, shared, archived, revealed, sections, children }: {
  campaignId: string; uid: string; gm: boolean; target: WikiTarget; base: string;
  edit: boolean; shared: boolean; archived?: boolean; revealed: boolean;
  sections: Partial<Record<keyof typeof wikiSections, ReactNode>>;
  children: ReactNode;
}) {
  const { type, id } = target;
  const [saved, setSaved] = useState<WikiLayout | null>(null);
  const [draft, preview] = useState<WikiLayout | null>(null);
  const canCustomize = gm && !shared && !archived && !edit;
  useEffect(() => subscribeWikiLayout(campaignId, uid, gm, setSaved, () => setSaved(defaultArticleLayout), { type, id }),
    [campaignId, uid, gm, type, id]);

  // A edição do conteúdo mantém todos os campos acessíveis, inclusive os ocultos na leitura.
  const layout = edit || (shared && !revealed) ? defaultArticleLayout : (canCustomize && draft) || saved || defaultArticleLayout;
  if (canCustomize && draft) return (
    <WikiLayoutEditor campaignId={campaignId} target={target} layout={draft} setLayout={preview}
      base={base} sections={sections} close={() => preview(null)} />
  );
  const main: ReactNode[] = [];
  const aside: ReactNode[] = [];
  layout.blocks.forEach((block, i) => {
    if (typeof block !== "string") {
      main.push(<CustomCard key={i} card={block} base={base} />);
    } else if (!layout.hidden?.includes(block)) {
      const side = (block === "info" || block === "links") && layout.position !== "top";
      const column = side ? aside : main;
      column.push(<Fragment key={block}>{sections[block]}</Fragment>);
    }
  });
  return (
    <>
      {canCustomize && (
        <button type="button" className="world-shortcut" disabled={!saved} onClick={() => preview(saved)}>
          <Pencil size={15} /> Editar layout
        </button>
      )}
      <div className="wiki-article" data-position={aside.length ? layout.position : "top"}>
        <main className="wiki-article-main">{main}{children}</main>
        {!!aside.length && <aside className="min-w-0 space-y-4">{aside}</aside>}
      </div>
    </>
  );
}
