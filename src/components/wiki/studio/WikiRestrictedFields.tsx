import { useEffect, useState } from "react";
import {
  loadPrivateFields,
  savePrivateFields,
  subscribePrivateFields,
} from "@/lib/firebase/wikiStudio";
import {
  wikiFieldError,
  wikiStyle,
  type WikiField,
} from "@/lib/wiki/wikiStyle";
import { WikiFields, type FieldPlayer } from "./WikiFields";
import type { Article, Kind } from "./worldData";

type Props = {
  campaign: string;
  kind: Kind;
  article: Article;
  uid?: string;
  readerUid?: string;
  editable?: boolean;
  players?: FieldPlayer[];
  onDirtyChange?: (dirty: boolean) => void;
};

export function WikiRestrictedFields(props: Props) {
  const { campaign, kind, article, readerUid, uid, editable } = props;
  return (
    <RestrictedSession
      key={JSON.stringify([
        campaign,
        kind,
        article.id,
        readerUid,
        uid,
        editable,
      ])}
      {...props}
    />
  );
}

function RestrictedSession({
  campaign,
  kind,
  article,
  readerUid,
  editable,
  players,
  onDirtyChange,
}: Props) {
  const [base, setBase] = useState<WikiField[]>(),
    [fields, setFields] = useState<WikiField[]>();
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [retry, setRetry] = useState(0);
  const [expanded, setExpanded] = useState(!!readerUid);
  const dirty = JSON.stringify(base) !== JSON.stringify(fields);
  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);
  useEffect(() => {
    let current = true;
    const receive = (next: WikiField[]) => {
      if (current) {
        setBase(next);
        setFields(next);
        setError("");
      }
    };
    const fail = () => {
      if (current) {
        setBase(undefined);
        setFields(undefined);
        setError("Não foi possível abrir os campos restritos.");
      }
    };
    const stop = readerUid
      ? subscribePrivateFields(
          campaign,
          kind,
          article.id,
          readerUid,
          receive,
          fail,
        )
      : undefined;
    if (!readerUid)
      loadPrivateFields(campaign, kind, article.id).then(receive, fail);
    return () => {
      current = false;
      stop?.();
    };
  }, [campaign, kind, article.id, readerUid, retry]);
  if (!fields || !base)
    return error ? (
      <p role="alert">
        {error}{" "}
        <button
          type="button"
          className="world-shortcut"
          onClick={() => {
            setError("");
            setRetry(retry + 1);
          }}
        >
          Tentar novamente
        </button>
      </p>
    ) : editable ? (
      <p role="status">Abrindo campos restritos…</p>
    ) : null;
  const value = { ...wikiStyle(null), fields };
  if (!editable || readerUid) {
    if (!fields.length) return null;
    return (
      <details
        open={expanded}
        onToggle={(event) => setExpanded(event.currentTarget.open)}
        className="space-y-2"
      >
        <summary className="studio-heading cursor-pointer min-h-11">
          {readerUid ? "Compartilhado com você" : "Campos restritos"}
        </summary>
        {expanded && (
          <WikiFields article={article} kind={kind} value={value} privateMode />
        )}
      </details>
    );
  }
  async function save() {
    if (!fields || !base || busy) return;
    const invalid = wikiFieldError(fields);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    setBusy(true);
    try {
      await savePrivateFields(campaign, kind, article.id, fields, base);
      setBase(fields);
    } catch {
      setError(
        "Não foi possível salvar. Se outra janela alterou estes campos, copie suas mudanças e reabra o registro.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <fieldset disabled={busy} className="space-y-3">
      <WikiFields
        article={article}
        kind={kind}
        value={value}
        change={(s) => setFields(s.fields)}
        privateMode
        players={players}
      />
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="world-shortcut"
          disabled={!dirty}
          onClick={save}
        >
          {busy ? "Salvando…" : "Salvar campos restritos"}
        </button>
        {dirty && (
          <button
            type="button"
            className="world-shortcut"
            onClick={() => {
              setError("");
              setFields(base);
            }}
          >
            Descartar alterações dos campos
          </button>
        )}
      </div>
    </fieldset>
  );
}
