"use client";

import { useGamma } from "../character/GammaPanel";
import { tier } from "../character/gamma";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Camera, Fingerprint, Pencil, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_CLASSES, ORDEM_ORIGENS } from "@/lib/systems/ordem";
import { legacyOrigins, milestones, ranks, trailOptions, type Edition, type Identity } from "./ordemIdentity";
import "./ordem-credential.css";

export function Portrait({ photo, portraitSrc }: Pick<Identity, "photo"> & { portraitSrc?: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const src = photo && photo !== "drawing" ? URL.createObjectURL(photo) : "";
    setUrl(src);
    return () => { if (src) URL.revokeObjectURL(src); };
  }, [photo]);
  return <span className="oi-photo" aria-hidden>
    {portraitSrc ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={portraitSrc} alt="" />
    ) : photo === "drawing" ? <svg viewBox="0 0 80 96" fill="#211f1e">
      <path d="M0 96L5 80 20 72Q8 66 14 42Q10 9 35 6Q48 2 55 13Q69 14 66 47L70 69 57 72 75 82 80 96Z"/>
      <path fill="#dec7a3" d="M27 34Q41 31 49 18L58 35 55 53 45 65 45 70 51 72 37 87 26 71 32 66 32 58 26 49Z"/>
      <path d="M22 37L35 35 40 39 30 38ZM45 39L51 35 58 37 50 38ZM30 41L39 41Q34 46 30 41M47 41H55Q49 46 47 41M44 41L46 50H41L44 48ZM37 55L43 53 48 55 42 56ZM29 53L42 65 47 63 32 72ZM16 81L29 68 37 88 54 68 67 83 39 96Z"/>
      <path fill="none" stroke="#dec7a3" strokeWidth=".9" d="M17 46Q15 13 39 10M21 35Q27 32 40 17M50 14Q59 19 62 44M8 88L21 76 32 92M45 93L57 76 69 85M24 43V54"/>
    </svg> : photo && url ? <span style={{ backgroundImage: `url("${url}")` }} /> : <Fingerprint />}
  </span>;
}

export function Credential({ identity, open, portraitSrc, rankStamp }: { rankStamp?: string; identity: Identity; open: () => void; portraitSrc?: string }) {
  return <button className="oi-id" aria-label={identity.name ? "Editar identidade de " + identity.name : "Editar identidade"} aria-haspopup="dialog" onClick={open}>
    <Portrait photo={identity.photo} portraitSrc={portraitSrc} />
    <span className="oi-copy">
      <strong className="font-display">{identity.name || "Sem identificação"} <Pencil size={13} /></strong>
      <small>{[identity.origin, identity.role, identity.trail].filter(Boolean).join(" · ") || "Preencher registro"}</small>
      {rankStamp && <em className="ordem-rank">{rankStamp}</em>}
    </span>
  </button>;
}

type RecordData = { survivorStage: number; identity: Identity; level: number; nex: number; rank: number };

export function CredentialModal({ validateTrail, preview, edition, values, progress, close, update, portraitSrc, portraitEditor }: {
  validateTrail?: (name: string) => string;
  preview?: (amount:number)=>string;
  edition: Edition; values: RecordData; progress: boolean; close: () => void;
  update: (patch: Partial<RecordData>) => void;
  portraitSrc?: string;
  portraitEditor?: ReactNode;
}) {
  const [draft, setDraft] = useState(values.identity);
  const gamma=useGamma();
  const [rank, setRank] = useState(values.rank);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const beta = edition === "vigilia";
  const survivor = edition === "arquivo" && values.identity.role === "Sobrevivente";
  const id = survivor ? "survivorStage" : beta ? "level" : "nex";
  const [amount, setAmount] = useState(values[id]);
  const steps = survivor ? [1,2,3,4,5] : beta ? Array.from({ length: 10 }, (_, i) => i + 1)
    : [...Array.from({ length: 20 }, (_, i) => i * 5), 99].filter(n => n || edition === "legado" || !values.nex);
  const format = (n: number) => survivor ? "Estágio " + n : beta ? "Nível " + n : n + "%";
  const trailError = draft.trail !== values.identity.trail && validateTrail?.(draft.trail);
  const marks = milestones(edition, draft.role);
  const next = marks.find(n => n > amount);
  function save() {
    if (progress) update(beta ? {level:amount,rank:gamma?tier(amount):rank} : {[id]:amount});
    else update({ identity: { ...draft, name: draft.name.trim(), origin: draft.origin.trim() } });
    close();
  }
  function choice(label: string, key: "origin" | "role" | "trail", options: readonly string[]) {
    return <label>{label}<select aria-label={label} value={draft[key]} disabled={!options.length}
      onChange={e => setDraft({ ...draft, [key]: e.target.value, ...(key === "role" ? { trail: "" } : {}) })}>
      <option value="">{options.length ? "A definir" : "Escolha a classe"}</option>
      {options.map(name => <option key={name}>{name}</option>)}
    </select></label>;
  }
  return <Modal open onClose={close} frameClassName="ol-sheet oi-modal" maxWidthClass="max-w-md"
    eyebrow={beta ? "Diário de vigília" : edition === "legado" ? "Renascimento Legado" : "Ordo Realitas"}
    title={progress ? "Progressão" : "Identidade"}
    footer={<div className="ol-actions"><button onClick={close}>Cancelar</button>
      <button className="ol-primary" disabled={progress ? !!gamma && (gamma.busy || !!gamma.g.pending) : !draft.name.trim() || reading || !!trailError} onClick={save}>
        {progress ? "Confirmar" : "Salvar"}</button></div>}>
    <div className="oi-fields">
      <div className="oi-proof">
        <Portrait photo={draft.photo} portraitSrc={portraitSrc} />
        {progress ? <div><strong>{draft.name || "Sem identificação"}</strong>
          <small>{[draft.role, draft.trail].filter(Boolean).join(" · ")}</small></div> : portraitEditor ?? <>
          <input hidden ref={file} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Arquivo de retrato"
            onChange={async e => {
              const photo = e.target.files?.[0];
              e.target.value = "";
              if (!photo) return;
              setReading(true);
              const src = URL.createObjectURL(photo);
              try {
                if (!["image/png", "image/jpeg", "image/webp"].includes(photo.type)) throw new Error();
                const image = new Image();
                image.src = src;
                await image.decode();
                setDraft(prev => ({ ...prev, photo }));
                setError("");
              } catch { setError("Escolha uma imagem PNG, JPEG ou WebP válida."); }
              finally { URL.revokeObjectURL(src); setReading(false); }
            }} />
          <button disabled={reading} onClick={() => file.current?.click()}><Camera size={17} />{draft.photo ? "Trocar" : "Retrato"}</button>
          {draft.photo && <button disabled={reading} aria-label="Remover retrato" onClick={() => {
            setDraft({ ...draft, photo: null }); setError("");
          }}><X size={17} /></button>}
        </>}
      </div>
      {progress ? <>
        <label>{survivor ? "Estágio" : beta ? "Nível" : "Exposição paranormal · NEX"}
          <select aria-label={survivor ? "Estágio" : beta ? "Nível" : "Exposição paranormal · NEX"} value={amount} onChange={e => setAmount(Number(e.target.value))}>
            {steps.map(n => <option key={n} value={n}>{format(n)}</option>)}
          </select>
        </label>
        {gamma ? <div className="gx-tier">Patamar <strong>{ranks[tier(amount)]}</strong></div> :
          beta && <label>Patamar<select aria-label="Patamar" value={rank} onChange={e => setRank(Number(e.target.value))}>
          {ranks.map((name, i) => <option key={name} value={i}>{name}</option>)}
        </select></label>}
        <div className="oi-path" aria-hidden>{steps.map(n =>
          <i key={n} data-lit={n <= amount} data-mark={marks.includes(n)} />)}</div>
        <div role="status" className="oi-status">
          <strong>{format(values[id])}{amount !== values[id] && " → " + format(amount)}</strong>
          {survivor ? "Limite de 1 PE por turno. A trilha avança nos estágios 2 e 4." : beta ? "O patamar modifica as tabelas de lesão e trauma." : marks.length ?
            next ? "Próximo poder de trilha em " + format(next) : "Último marco de trilha alcançado."
            : "Exposição registrada separadamente."}
        </div>
        {preview && amount!==values[id] && <strong aria-live="polite">{preview(amount)}</strong>}
        <small>Os valores atuais não aumentam. Confira as escolhas em Progressão após confirmar.</small>
      </> : <>
        {error && <small role="alert">{error}</small>}
        {trailError && <small role="alert">{trailError}</small>}
        <label>Nome<input name="agent" maxLength={60} value={draft.name}
          onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
        {beta ? <label>Vocação<input name="vocation" maxLength={48} value={draft.origin}
          onChange={e => setDraft({ ...draft, origin: e.target.value })} /></label>
          : choice("Origem", "origin", edition === "legado" ? legacyOrigins : ORDEM_ORIGENS)}
        {beta ? choice("Perfil", "role", ["Executor", "Analista", "Vigilante"])
          : <div className="oi-pair">{edition === "arquivo" && choice("Classe", "role", ORDEM_CLASSES)}
            {choice("Trilha", "trail", trailOptions(edition, draft.role))}</div>}
      </>}
    </div>
  </Modal>;
}
