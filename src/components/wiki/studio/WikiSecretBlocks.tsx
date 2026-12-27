import { Eye, Lock, Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  maxSecretBlocks,
  saveSecretBlocks,
  watchDiscoveries,
  watchSecretBlocks,
  type Discovery,
  type SecretBlock,
} from "@/lib/firebase/wikiSecrets";
import { safeUuid } from "@/lib/utils";
import type { CampaignMember } from "@/lib/v5/types";
import type { Kind } from "./worldData";

type Props = {
  campaign: string;
  kind: Kind;
  id: string;
  uid: string;
  gm: boolean;
  archived?: boolean;
  revealed: boolean;
};

export function WikiSecretBlocks(props: Props) {
  const { campaign, kind, id, uid, gm } = props;
  return (
    <Blocks key={JSON.stringify([campaign, kind, id, uid, gm])} {...props} />
  );
}

function Blocks(props: Props) {
  const { campaign, kind, id, uid, gm, archived, revealed } = props;
  const [blocks, setBlocks] = useState<SecretBlock[]>();
  const [discoveries, setDiscoveries] = useState<Discovery[]>([]);
  const [failed, setFailed] = useState(false);
  const [retry, refresh] = useState(0);
  const [editor, open] = useState<{
    base: SecretBlock[];
    item?: SecretBlock;
  }>();
  useEffect(() => {
    let active = true;
    const fail = () => {
      if (active) {
        setFailed(true);
        setBlocks(undefined);
        setDiscoveries([]);
        open(undefined);
      }
    };
    const stop = gm
      ? watchSecretBlocks(
          campaign,
          kind,
          id,
          (rows) => {
            if (active) setBlocks(rows);
          },
          fail,
        )
      : watchDiscoveries(
          campaign,
          kind,
          id,
          uid,
          (rows) => {
            if (active) setDiscoveries(rows);
          },
          fail,
        );
    return () => {
      active = false;
      stop();
    };
  }, [campaign, kind, id, gm, uid, retry]);
  if (failed)
    return (
      <p role="alert">
        Não foi possível consultar as descobertas.{" "}
        <button
          type="button"
          className="world-shortcut"
          onClick={() => {
            setFailed(false);
            refresh(retry + 1);
          }}
        >
          Tentar novamente
        </button>
      </p>
    );
  if (gm && !blocks) return <p role="status">Consultando o Cofre…</p>;
  if (!gm && !discoveries.length) return null;
  const vault = blocks ?? [];
  const editable = gm && !archived;
  return (
    <section
      className="wiki-secret-blocks space-y-3"
      aria-label={gm ? "Blocos de segredo" : "Descobertas"}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg">
          {gm ? "Blocos de segredo" : "Descobertas"}
        </h3>
        {editable &&
          (vault.length < maxSecretBlocks ? (
            <button
              type="button"
              className="world-shortcut"
              onClick={() => open({ base: vault })}
            >
              <Plus size={16} />
              Adicionar segredo
            </button>
          ) : (
            <small>Limite de {maxSecretBlocks} blocos</small>
          ))}
      </header>
      {gm && !revealed && (
        <p className="text-sm text-[var(--text-secondary)]">
          O acesso fica suspenso até o verbete ser revelado à mesa.
        </p>
      )}
      {(gm ? vault : discoveries).map((row, index) => {
        const item = gm ? vault[index] : undefined;
        const audience = item?.recipients;
        const Icon = audience === "all" ? Eye : audience?.length ? Users : Lock;
        return (
          <article
            key={row.id}
            className="wiki-secret-block"
            data-private={!!item && !audience?.length}
          >
            {item && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Icon size={15} />
                  {audience === "all"
                    ? "Toda a mesa"
                    : audience?.length
                      ? audience.length === 1
                        ? "1 jogador"
                        : audience.length + " jogadores"
                      : "Só Mestre"}
                </span>
                {editable && (
                  <button
                    type="button"
                    className="world-shortcut"
                    onClick={() => open({ base: vault, item })}
                  >
                    {audience?.length
                      ? "Gerenciar acesso"
                      : revealed
                        ? "Editar ou revelar"
                        : "Editar segredo"}
                  </button>
                )}
              </div>
            )}
            <h4 className="font-display text-lg font-semibold">{row.title}</h4>
            <p className="whitespace-pre-wrap">{row.text}</p>
          </article>
        );
      })}
      {editable && editor && (
        <SecretEditor {...props} {...editor} close={() => open(undefined)} />
      )}
    </section>
  );
}

function SecretEditor({
  campaign,
  kind,
  id,
  uid,
  base,
  item,
  close,
  revealed,
}: Props & {
  base: SecretBlock[];
  item?: SecretBlock;
  close: () => void;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [text, setText] = useState(item?.text ?? "");
  const initial =
    item?.recipients === "all"
      ? "all"
      : item?.recipients.length
        ? "some"
        : "private";
  const [mode, setMode] = useState(initial);
  const [selected, select] = useState<string[]>(
    Array.isArray(item?.recipients) ? item.recipients : [],
  );
  const [players, setPlayers] = useState<CampaignMember[]>();
  const [failed, fail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (mode !== "some") return;
    fail(false);
    return subscribeCampaignMembers(
      campaign,
      (rows) =>
        setPlayers(rows.filter((p) => p.role === "player" && p.uid !== uid)),
      () => {
        setPlayers(undefined);
        fail(true);
      },
    );
  }, [mode, campaign, uid]);
  const recipients = mode === "all" ? "all" : mode === "some" ? selected : [];
  const dirty =
    title !== (item?.title ?? "") ||
    text !== (item?.text ?? "") ||
    mode !== initial ||
    JSON.stringify(recipients) !== JSON.stringify(item?.recipients ?? []);
  const valid =
    title.trim() &&
    text.trim() &&
    (mode === "private" || revealed) &&
    (mode !== "some" ||
      (selected.length > 0 &&
        selected.every((key) => players?.some((p) => p.uid === key))));
  const cancel = () => {
    if (
      !busy &&
      (!dirty || window.confirm("Descartar as alterações deste bloco?"))
    )
      close();
  };
  async function save(remove = false) {
    if (busy || (!remove && !valid)) return;
    if (
      remove &&
      !window.confirm("Excluir este bloco e retirar o acesso dos jogadores?")
    )
      return;
    const row: SecretBlock = {
      id: item?.id ?? safeUuid(),
      title: title.trim(),
      text: text.trim(),
      recipients,
    };
    const next = remove
      ? base.filter((b) => b.id !== item?.id)
      : item
        ? base.map((b) => (b.id === item.id ? row : b))
        : [...base, row];
    setBusy(true);
    setError("");
    try {
      await saveSecretBlocks(campaign, kind, id, base, next);
      close();
    } catch (e) {
      setBusy(false);
      setError(formatFirebaseError(e));
    }
  }
  return (
    <Modal
      open
      onClose={cancel}
      title={item ? "Editar segredo" : "Novo segredo"}
      eyebrow="Cofre do Mestre"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          {item && (
            <button
              type="button"
              className="world-shortcut mr-auto"
              disabled={busy}
              onClick={() => void save(true)}
            >
              Excluir
            </button>
          )}
          <button
            type="button"
            className="world-shortcut"
            disabled={busy}
            onClick={cancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-accent min-h-11 rounded-lg px-4 py-2 text-sm"
            disabled={!valid || busy || !dirty}
            onClick={() => void save()}
          >
            {busy
              ? "Salvando…"
              : mode === "all"
                ? "Revelar a todos"
                : mode === "some"
                  ? "Revelar aos selecionados"
                  : item?.recipients.length
                    ? "Retirar acesso e salvar"
                    : "Salvar no Cofre"}
          </button>
        </div>
      }
    >
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        <label className="block">
          Título
          <input
            value={title}
            maxLength={100}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. A verdadeira linhagem"
          />
        </label>
        <label className="block">
          Texto do segredo
          <textarea
            value={text}
            rows={5}
            maxLength={4000}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <label>
          Acesso
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="private">Só Mestre</option>
            <option value="some" disabled={!revealed}>
              Jogadores específicos
            </option>
            <option value="all" disabled={!revealed}>
              Toda a mesa
            </option>
          </select>
        </label>
        {!revealed ? (
          <p>
            Revele o verbete antes de compartilhar o bloco. Para editar agora,
            escolha Só Mestre.
          </p>
        ) : mode === "some" ? (
          <fieldset>
            <legend>Quem poderá ler?</legend>
            {failed ? (
              <p role="alert">Não foi possível listar os jogadores.</p>
            ) : !players ? (
              <p>Carregando jogadores…</p>
            ) : (
              <>
                {!players.length && <p>Nenhum jogador disponível.</p>}
                {[...new Set([...players.map((p) => p.uid), ...selected])].map(
                  (key) => {
                    const player = players.find((p) => p.uid === key);
                    const sameName =
                      player?.displayName &&
                      players.some(
                        (p) =>
                          p.uid !== key && p.displayName === player.displayName,
                      );
                    return (
                      <label
                        key={key}
                        className="flex min-h-11 items-center gap-3 [overflow-wrap:anywhere]"
                      >
                        <input
                          type="checkbox"
                          checked={selected.includes(key)}
                          onChange={(e) =>
                            select(
                              e.target.checked
                                ? [...selected, key]
                                : selected.filter((k) => k !== key),
                            )
                          }
                        />
                        {sameName
                          ? player.displayName + " · " + (player.email || key)
                          : player?.displayName ||
                            player?.email ||
                            (player
                              ? key
                              : "Jogador indisponível · remova para salvar")}
                      </label>
                    );
                  },
                )}
              </>
            )}
          </fieldset>
        ) : (
          mode === "all" && (
            <p>
              Todos os jogadores atuais e futuros poderão ler o título e o texto
              deste bloco.
            </p>
          )
        )}
        {error && <p role="alert">{error}</p>}
      </fieldset>
    </Modal>
  );
}
