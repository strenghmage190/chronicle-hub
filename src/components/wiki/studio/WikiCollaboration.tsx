import { useEffect, useState } from "react";
import {
  joinWiki,
  currentWhisper,
  revokeWhisper,
} from "@/lib/firebase/wikiSession";
import { recordReveal, loadPrivateFields } from "@/lib/firebase/wikiStudio";
import { loadPrivateGallery } from "@/lib/firebase/wiki";
import { grantedTo } from "@/lib/firebase/wikiAccess";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { wikiStyle, type WikiField } from "@/lib/wiki/wikiStyle";
import { WikiFields } from "./WikiFields";
import { EntityGallery } from "./EntityGallery";
import { draftConflicts, revisionLabels } from "./wikiRevision";
import { show } from "./WikiRevisions";
import type { EntityGalleryImage } from "@/lib/v5/types";
import type { Article, Kind, WorldData } from "./worldData";

export function WikiPresence({ kind, id }: { kind: Kind; id: string }) {
  const { campaign, member } = useCampaign();
  const [others, setOthers] = useState<string[]>([]);
  const [state, setState] = useState("");
  useEffect(() => {
    function update() {
      setState(navigator.onLine ? "Conectado" : "Sem conexão");
    }
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    const stop = joinWiki(
      campaign.id,
      kind,
      id,
      member.uid,
      member.displayName,
      setOthers,
      () => setState("Presença indisponível"),
    );
    return () => {
      stop();
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, [campaign.id, member.uid, member.displayName, kind, id]);
  return (
    <p className="text-xs text-[var(--text-secondary)]" role="status">
      {state}
      {others.length > 0 && (
        <strong className="text-[var(--text-primary)]">
          {" "}
          · Também em edição por {others.join(", ")}
        </strong>
      )}
    </p>
  );
}

export function Conflicts({
  base,
  live,
  patch,
  choose,
}: {
  base: Article;
  live: Article;
  patch: Partial<Article>;
  choose: (key: keyof Article, keep: boolean) => void;
}) {
  const keys = draftConflicts(live, base, patch);
  if (!keys.length) return null;
  return (
    <details
      open
      className="rounded-lg border border-[var(--accent)] p-2 text-sm max-h-[32dvh] overflow-auto"
    >
      <summary className="cursor-pointer">
        Edição simultânea · {keys.length} em conflito
      </summary>
      {keys.map((key) => (
        <section key={key} className="mt-2 break-words">
          <strong>{revisionLabels[key] ?? key}</strong>
          <div className="grid sm:grid-cols-2 gap-2">
            {[false, true].map((keep) => (
              <div key={String(keep)} className="min-w-0">
                <button
                  type="button"
                  className="world-shortcut"
                  onClick={() => choose(key, keep)}
                >
                  {keep ? "Manter minha edição" : "Usar versão recebida"}
                </button>
                <p className="whitespace-pre-wrap">
                  {show((keep ? patch : live)[key])}
                </p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </details>
  );
}

export function GrantedPreview({
  reader,
  a,
  kind,
  world,
}: {
  reader: string;
  a: Article;
  kind: Kind;
  world: WorldData;
}) {
  const { campaign } = useCampaign();
  const [grants, setGrants] = useState<{
    fields: WikiField[];
    images: EntityGalleryImage[];
  }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    Promise.all([
      loadPrivateFields(campaign.id, kind, a.id),
      loadPrivateGallery(campaign.id, kind, a.id),
    ]).then(
      ([allFields, allImages]) => {
        function filter() {
          if (!active) return;
          const fields = grantedTo(allFields, reader),
            images = grantedTo(allImages, reader);
          setGrants({ fields, images });
          const expiry = Math.min(
            ...[...fields, ...images].map((r) =>
              r.expiresAt ? Date.parse(r.expiresAt) : Infinity,
            ),
          );
          if (Number.isFinite(expiry))
            timer = setTimeout(
              filter,
              Math.min(2147483647, Math.max(1, expiry - Date.now())),
            );
        }
        filter();
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [campaign.id, kind, a.id, reader]);
  if (failed)
    return (
      <p role="alert">Não foi possível conferir os acessos individuais.</p>
    );
  if (!grants) return <p role="status">Conferindo acessos…</p>;
  return (
    <section className="min-w-0">
      <h4 className="studio-heading">Compartilhamentos individuais salvos</h4>
      {!grants.fields.length && !grants.images.length && (
        <p>Nenhum acesso extra.</p>
      )}
      <WikiFields
        article={a}
        kind={kind}
        value={{ ...wikiStyle({}), fields: grants.fields }}
        targets={world.targets.filter((t) => t.published)}
        privateMode
        preview
      />
      {!!grants.images.length && (
        <EntityGallery images={grants.images} editMode={false} />
      )}
    </section>
  );
}

export function RevokeProjection({
  recipient,
  kind,
  id,
  refresh,
}: {
  recipient: string;
  kind: Kind;
  id: string;
  refresh: () => void;
}) {
  const { campaign, member } = useCampaign();
  const [active, setActive] =
    useState<Awaited<ReturnType<typeof currentWhisper>>>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let here = true;
    currentWhisper(campaign.id, recipient).then(
      (row) => {
        if (here) setActive(row);
      },
      (e) => {
        if (here) setMessage(formatFirebaseError(e));
      },
    );
    return () => {
      here = false;
    };
  }, [campaign.id, recipient]);
  async function revoke() {
    if (
      !active ||
      busy ||
      !confirm(
        "Encerrar a projeção individual atual? Cópias já vistas continuam com o jogador.",
      )
    )
      return;
    setBusy(true);
    try {
      await revokeWhisper(campaign.id, recipient, active.stamp, member.uid);
      setActive(null);
      await recordReveal(
        campaign.id,
        kind,
        id,
        member.uid,
        "Projeção individual encerrada · " + active.title,
      );
      refresh();
    } catch (e) {
      setMessage(formatFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="text-sm">
      {active && (
        <button
          className="world-shortcut"
          type="button"
          disabled={busy}
          onClick={revoke}
        >
          Encerrar projeção atual · {active.title}
        </button>
      )}
      <span role="status">{message}</span>
    </div>
  );
}
