import { useState, type CSSProperties } from "react";
import { Compass, Eclipse, Fingerprint, Feather, Leaf, Moon, SprayCan } from "lucide-react";
import { CAMPAIGN_SYSTEMS, getSystemMeta } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";
import styles from "./worlds.module.css";

export const worlds = {
  vtm_v5: {
    art: "/images/wod/clans/toreador.webp",
    ink: "#ff989d",
    Icon: Moon,
    tags: "Fome · Humanidade · Disciplinas",
  },
  vtm_v20: {
    art: "/images/wod/logos/vtm-ankh-white.webp",
    ink: "#e7c883",
    Icon: Feather,
    tags: "Clãs · Geração · Sangue",
  },
  ordem_paranormal: {
    art: "/images/ordem/op-thumb.webp",
    ink: "#dfd2af",
    Icon: Fingerprint,
    tags: "Investigação · Rituais · NEX",
  },
  assimilacao: {
    art: "/images/assimilacao/preview.webp",
    ink: "#edc47b",
    Icon: Leaf,
    tags: "Colapso · Instintos · Mutações",
  },
  beyonders: {
    art: "/images/beyonders/art/arte-014.webp",
    ink: "#ecc990",
    Icon: Eclipse,
    tags: "Caminhos · Sequências · Tarô",
  },
  etmos: {
    art: "/images/etmos/preview-AER.webp",
    ink: "#ffce52",
    Icon: SprayCan,
    tags: "Brasilis · Palavras · Magia",
  },
  generic: { art: "", ink: "#cbd8ea", Icon: Compass, tags: "Regras próprias · Fichas · Dados" },
} satisfies Record<CampaignSystem, { art: string; ink: string; Icon: typeof Moon; tags: string }>;

function isEmblem(id: CampaignSystem) {
  return id === "vtm_v5" || id === "vtm_v20" || id === "etmos";
}

export function worldStyle(id: CampaignSystem) {
  const { ink, art } = worlds[id];
  return {
    "--ink": ink,
    "--art": art ? `url("${art}")` : "none",
    "--fit": isEmblem(id) ? "auto 43%" : "cover",
    "--tint":
      id === "vtm_v5" ? "#801933" : id === "vtm_v20" ? "#135444" : id === "etmos" ? "#58358c" : "#394968",
  } as CSSProperties;
}

export function Cover({ id, url }: { id: CampaignSystem; url?: string | null }) {
  const art = worlds[id].art;
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
  ) : (
    <div aria-hidden className={styles.art}>
      {art && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={art} alt="" loading="lazy" decoding="async"
          className={!isEmblem(id)
            ? "size-full object-cover object-[60%_center]"
            : "absolute left-[60%] top-1/2 h-[43%] w-auto -translate-x-[60%] -translate-y-1/2"} />
      )}
      {id === "generic" && <Compass className={styles.dial} strokeWidth={1} />}
    </div>
  );
}

export function Poster({ id, name, url }: { id: CampaignSystem; name?: string; url?: string | null }) {
  const { Icon, tags } = worlds[id];
  return (
    <span className={styles.poster} style={worldStyle(id)}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" className={styles.customCover} src={url} />
      ) : null}
      <Icon
        className={id === "generic" && !url ? styles.dial : undefined}
        size={26}
        strokeWidth={1.5}
        aria-hidden
      />
      <strong className="font-display">{name?.trim() || getSystemMeta(id).shortName}</strong>
      <span>{name?.trim() ? getSystemMeta(id).shortName : tags}</span>
    </span>
  );
}

export function WorldPicker({
  current,
  choose,
}: {
  current: CampaignSystem;
  choose: (id: CampaignSystem) => void;
}) {
  const [preview, setPreview] = useState(current);
  return (
    <div className={styles.gallery} style={worldStyle(preview)}>
      {CAMPAIGN_SYSTEMS.map(({ id }, index) => (
        <button
          key={id}
          style={{ animationDelay: `${index * 35}ms` }}
          type="button"
          autoFocus={id === current}
          onFocus={() => setPreview(id)}
          onMouseEnter={() => setPreview(id)}
          onClick={() => choose(id)}
        >
          <Poster id={id} />
        </button>
      ))}
    </div>
  );
}
