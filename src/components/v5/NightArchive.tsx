"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createCharacter } from "@/lib/firebase/characters";
import { subscribeCampaignNpcs } from "@/lib/firebase/wiki";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useCampaign } from "../providers/CampaignProvider";
import type { CharacterData, NpcComposite } from "@/lib/v5/types";
import "./night-board.css";
import "./night-support.css";

export function Portrait({ name, url }: { name: string; url?: string | null }) {
  return url ? (
    <img className="ns-photo" alt="" src={url} />
  ) : (
    <span className="ns-photo" aria-hidden>
      {name.trim().slice(0, 1)}
    </span>
  );
}
export function NightArchive({
  rows,
  loading,
  download,
  exporting,
}: {
  rows: CharacterData[];
  loading: boolean;
  download: () => void;
  exporting: boolean;
}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const router = useRouter();
  const [npcs, set] = useState<NpcComposite[]>([]);
  const [error, fail] = useState("");
  const [tab, select] = useState(0);
  const [query, search] = useState("");
  const [list, layout] = useState(false);
  const [busy, lock] = useState(false);
  const base = "/c/" + campaign.id;
  const showNpcs = tab !== 0;
  useEffect(
    () =>
      showNpcs
        ? subscribeCampaignNpcs(campaign.id, isStoryteller, set, (e) => {
            set([]);
            fail(formatFirebaseError(e));
          })
        : undefined,
    [campaign.id, isStoryteller, showNpcs],
  );
  async function duplicate(pc: CharacterData) {
    lock(true);
    fail("");
    try {
      const { isPrivate } = pc;
      const data: Partial<CharacterData> = { ...pc };
      for (const field of ["id", "campaignId", "userId", "createdAt", "updatedAt", "isPrivate"] as const)
        delete data[field];
      const name = ("Cópia · " + pc.name).slice(0, 120);
      const copy = await createCharacter({
        campaignId: campaign.id,
        userId: member.uid,
        system: "vtm_v5",
        isPrivate,
        name,
        playerName: member.displayName,
        initialCharacter: { ...data, name, playerName: member.displayName },
      });
      router.push(base + "/characters/" + copy);
    } catch (e) {
      fail(formatFirebaseError(e));
    } finally {
      lock(false);
    }
  }
  const matches = (s: string) => s.toLowerCase().includes(query.toLowerCase().trim());
  const pcs = rows.filter((c) => matches(c.name + " " + c.clan + " " + c.playerName));
  const others = npcs.filter(
    (n) =>
      matches(n.name + " " + (n.details?.roleTitle ?? "")) &&
      /\bmortal\b|carniçal|ghoul/i.test(
        [n.name, n.details?.roleTitle, n.details?.tags?.join(" ")].join(" "),
      ) ===
        (tab === 2),
  );
  return (
    <div className="night-archive">
      <header>
        <small>V5 / {campaign.name}</small>
        <h1>Arquivo da noite</h1>
      </header>
      <nav className="nb-tools ns-archive-tabs" aria-label="Acervos">
        {["Coterie", "SPCs / Antagonistas", "Mortais & Carniçais"].map((t, i) => (
          <button key={t} aria-pressed={tab === i} onClick={() => select(i)}>
            {t}
          </button>
        ))}
      </nav>
      <div className="nb-tools ns-archive-tools">
        <input
          type="search"
          aria-label="Buscar no arquivo"
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder="Nome, jogador ou clã"
        />
        <button aria-pressed={!list} onClick={() => layout(false)}>
          Mural
        </button>
        <button aria-pressed={list} onClick={() => layout(true)}>
          Lista
        </button>
        {tab === 0 && <button disabled={exporting} onClick={download}>
          Exportar minhas fichas
        </button>}
      </div>
      {error && <p role="alert">{error}</p>}
      {query && !(tab === 0 ? pcs : others).length && !loading && <p role="status">Nenhum resultado nesta categoria.</p>}
      <div className="ns-archive" data-list={list}>
        {tab === 0 ? (
          <>
            {loading ? (
              <p data-night-loading role="status">
                Consultando dossiês…
              </p>
            ) : (
              pcs.map((c) => {
                const path = base + "/characters/" + c.id;
                return (
                  <article key={c.id}>
                    <Portrait name={c.name} url={c.avatarUrl} />
                    <section>
                      <small>
                        {c.clan} · {String(c.systemData?.sealedSect || c.systemData?.sect || "Sem seita")} ·{" "}
                        {c.generation}ª
                      </small>
                      <h2>{c.name}</h2>
                      <strong data-danger={c.hunger >= 4}>Fome {c.hunger}/5</strong>
                      <p>
                        Vitalidade {c.healthMax - c.healthAggravated - c.healthSuperficial}/{c.healthMax} ·
                        Vontade {c.willpowerMax - c.willpowerAggravated - c.willpowerSuperficial}/
                        {c.willpowerMax} · Humanidade {c.humanity}
                      </p>
                    </section>
                    <footer>
                      <Link href={path}>Abrir dossiê</Link>
                      {(isStoryteller || member.uid === c.userId) && (
                        <>
                          <Link href={path + "?editar=1"}>Editar</Link>
                          <button disabled={busy} onClick={() => void duplicate(c)}>
                            Duplicar
                          </button>
                        </>
                      )}
                      <Link href={path + "?pdf=1"}>PDF</Link>
                    </footer>
                  </article>
                );
              })
            )}
            <article className="ns-new">
              {!pcs.length && !loading && (
                <p>{query ? "Nenhum resultado" : "Nenhuma ficha na noite ainda"}</p>
              )}
              <h2>+ Novo Abraço</h2>
              <footer>
                <Link href={base + "/characters/new"}>Guiada</Link>
                <Link href={base + "/characters/new?modo=rapida"}>Rápida</Link>
              </footer>
            </article>
          </>
        ) : (
          <>
            {others.map((n) => (
              <article key={n.id}>
                <Portrait name={n.name} url={n.avatarUrl} />
                <section>
                  <small>{n.details?.roleTitle}</small>
                  <h2>{n.name}</h2>
                </section>
                <footer>
                  <Link href={base + "/npcs?selected=" + n.id}>Abrir dossiê</Link>
                </footer>
              </article>
            ))}
            {!others.length && <p>Nenhum registro nesta seção.</p>}
            <Link href={base + "/npcs"}>Diretório de SPCs ↗</Link>
          </>
        )}
      </div>
    </div>
  );
}
