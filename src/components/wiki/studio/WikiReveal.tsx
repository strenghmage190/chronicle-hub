import { pictures } from "./WikiAppearance";
import { useEffect, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { publishSpotlight } from "@/lib/firebase/live";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { CampaignMember } from "@/lib/v5/types";
import { mentionDraft, publicLines } from "@/lib/wiki/mentions";
import { sectionNames, wikiStyle } from "@/lib/wiki/wikiStyle";
import type { Article, Kind, WorldData } from "./worldData";
import { fogLabels, relations } from "./WorldIndex";

export function WikiReveal({
  a,
  world,
  kind,
  change,
  statusLabels,
  historyKey,
}: {
  a: Article;
  world: WorldData;
  kind: Kind;
  change: (patch: Partial<Article>) => void;
  statusLabels: Record<string, string>;
  historyKey: string;
}) {
  const { campaign, member } = useCampaign();
  const [players, setPlayers] = useState<CampaignMember[]>([]);
  const [target, setTarget] = useState("");
  const [fields, setFields] = useState<string[]>([]);
  const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [log, setLog] = useState<string[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(historyKey) ?? "[]");
    } catch {
      return [];
    }
  });
  useEffect(
    () =>
      subscribeCampaignMembers(
        campaign.id,
        (rows) =>
          setPlayers(
            rows.filter((m) => m.role === "player" && m.uid !== member.uid),
          ),
        (e) => {
          setPlayers([]);
          setMessage(formatFirebaseError(e));
        },
      ),
    [campaign.id, member.uid],
  );
  const visible = world.targets.filter((t) => t.published);
  const clean = (text: string) =>
    mentionDraft(publicLines(text), visible).text.trim();
  const links = [
    ...world.articles.npc.filter(
      (n) =>
        n.visibilityState !== "hidden" &&
        [a.leaderNpcId, a.controllerNpcId].includes(n.id),
    ),
    ...world.articles.faction.filter(
      (f) =>
        f.isVisible &&
        [
          a.factionId,
          ...(a.secondaryFactionIds ?? []),
          ...(a.alliedFactionIds ?? []),
          ...(a.rivalFactionIds ?? []),
        ].includes(f.id),
    ),
    ...world.articles.location.filter(
      (l) =>
        l.isVisible &&
        [
          a.parentLocationId,
          a.locationId,
          a.headquartersLocationId,
          ...(a.frequentLocationIds ?? []),
          ...(a.territoryLocationIds ?? []),
        ].includes(l.id),
    ),
  ];
  const rows = [
    ...(kind === "npc"
      ? [
          { key: "status", label: "Estado", value: statusLabels[a.status!] },
          {
            key: "relationship",
            label: "Relação",
            value: relations[a.relationship!],
          },
        ]
      : []),
    ...links.map((l) => ({
      key: "link:" + l.id,
      label: "Vínculo",
      value: l.name,
    })),
    ...Object.entries({
      ...sectionNames,
      roleTitle: "Cargo",
      affiliation: "Afiliação",
      quote: "Frase",
      district: "Distrito",
      motto: "Lema",
      territories: "Territórios",
      leaderName: "Liderança",
    }).map(([key, label]) => ({
      key,
      label,
      value: clean(String(a[key as keyof Article] ?? "")),
    })),
    ...wikiStyle(a.wikiStyle).fields.map((f, i) => ({
      key: "custom" + i,
      label: clean(f.label),
      value: pictures.has(f.label) ? "" : clean(f.value),
    })),
  ].filter((r) => r.value);
  const avatar = a.avatarUrl ?? a.crestUrl ?? a.imageUrl;
  const images = [
    { url: avatar, caption: "Retrato" },
    { url: a.coverUrl, caption: "Capa" },
    ...(a.gallery ?? []),
  ].filter((i) => i.url);
  const selected = rows.filter((r) => fields.includes(r.key));
  const body = selected.map((r) => r.label + " · " + r.value).join("\n\n");
  const url = images.find((i) => i.url === image)?.url ?? null;
  const title = fields.includes("name") ? a.name : "Revelação";
  const recipient = target
    ? players.find((p) => p.uid === target)?.displayName
    : "Toda a mesa";
  const fog = a.visibilityState ?? (a.isVisible ? "revealed" : "hidden");
  async function send() {
    if (
      !recipient ||
      busy ||
      !window.confirm(
        "Enviar a prévia selecionada agora para " + recipient + "?",
      )
    )
      return;
    setBusy(true);
    try {
      await publishSpotlight(campaign.id, {
        kind,
        title,
        imageUrl: url,
        body,
        triggeredBy: member.uid,
        targetUid: target || null,
      });
      const next = [
        new Date().toLocaleString("pt-BR") +
          " · " +
          recipient +
          " · " +
          [
            fields.includes("name") ? "Nome" : "",
            ...selected.map((r) => r.label),
            url ? "Imagem" : "",
          ]
            .filter(Boolean)
            .join(", "),
        ...log,
      ].slice(0, 30);
      setLog(next);
      try {
        sessionStorage.setItem(historyKey, JSON.stringify(next));
      } catch {
        /* histórico em memória */
      }
      setMessage("Projeção enviada.");
      setFields([]);
      setImage("");
    } catch (e) {
      setMessage(formatFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="space-y-3">
        <h3 className="studio-heading">Visão do jogador após salvar</h3>
        <div
          className="flex flex-wrap gap-1"
          role="group"
          aria-label="Visibilidade do registro"
        >
          {(["hidden", "partial", "revealed"] as const)
            .filter((v) => kind === "npc" || v !== "partial")
            .map((v) => (
              <button
                type="button"
                key={v}
                className="world-shortcut aria-pressed:bg-[var(--accent-soft)]"
                aria-pressed={fog === v}
                onClick={() =>
                  change(
                    kind === "npc"
                      ? { visibilityState: v }
                      : { isVisible: v === "revealed" },
                  )
                }
              >
                {fog === v ? "✓ " : ""}
                {fogLabels[v]}
              </button>
            ))}
        </div>
        {fog === "hidden" ? (
          <p>Oculto. O registro não aparece na Wiki dos jogadores.</p>
        ) : (
          <>
            {avatar && (
              <img
                className="size-20 object-cover"
                src={avatar}
                alt="Retrato"
              />
            )}
            <h4 className="font-display text-xl">{a.name}</h4>
            {fog === "partial" && kind === "npc" && (
              <p>
                {statusLabels[a.status!]} · {relations[a.relationship!]}
              </p>
            )}
            {fog === "partial" ? (
              <p>Informação restrita · Em investigação</p>
            ) : (
              <>
                <p>
                  Registro revelado. Inclui vínculos públicos, campos
                  personalizados e galeria.
                </p>
                {rows.map((r) => (
                  <div key={r.key}>
                    <strong>{r.label}</strong>
                    <p className="whitespace-pre-wrap">{r.value}</p>
                  </div>
                ))}
                <div className="grid grid-cols-3 gap-2">
                  {images.slice(avatar ? 1 : 0).map((im, i) => (
                    <img
                      key={i}
                      loading="lazy"
                      src={im.url!}
                      alt={im.caption}
                      className="aspect-video object-cover"
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>
      <fieldset disabled={busy} className="min-w-0 space-y-3">
        <legend className="studio-heading">Revelar uma pista agora</legend>
        <p className="text-sm">
          Projete apenas a seleção, sem alterar a visibilidade da Wiki. A
          projeção substitui a anterior para esse público.
        </p>
        <label>
          Destinatário
          <select value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Toda a mesa</option>
            {players.map((p) => (
              <option key={p.uid} value={p.uid}>
                {p.displayName}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-1">
          {[{ key: "name", label: "Nome" }, ...rows].map((r) => (
            <label key={r.key} className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={fields.includes(r.key)}
                onChange={(e) =>
                  setFields(
                    e.target.checked
                      ? [...fields, r.key]
                      : fields.filter((k) => k !== r.key),
                  )
                }
              />
              {r.label}
            </label>
          ))}
        </div>
        <label>
          Uma imagem
          <select value={image} onChange={(e) => setImage(e.target.value)}>
            <option value="">Sem imagem</option>
            {images.map((im, i) => (
              <option key={i} value={im.url!}>
                {im.caption || "Imagem " + (i + 1)}
              </option>
            ))}
          </select>
        </label>
        <article className="border-l-2 border-[var(--accent)] pl-3">
          <strong>{title}</strong>
          {url && (
            <img className="max-h-48" src={url} alt="Prévia da projeção" />
          )}
          <p className="whitespace-pre-wrap">{body}</p>
        </article>
        {body.length > 5000 && (
          <p role="alert">
            Selecione menos campos. Limite de 5.000 caracteres.
          </p>
        )}
        <button
          type="button"
          className="world-shortcut"
          disabled={
            !recipient ||
            (!url && !body && !fields.includes("name")) ||
            body.length > 5000
          }
          onClick={send}
        >
          {busy
            ? "Enviando…"
            : "Projetar para " + (recipient ?? "destinatário indisponível")}
        </button>
        <p role="status">{message}</p>
        <details>
          <summary>Projeções desta sessão ({log.length})</summary>
          {log.map((item, i) => (
            <p key={i} className="py-1 text-sm">
              {item}
            </p>
          ))}
        </details>
      </fieldset>
    </div>
  );
}
