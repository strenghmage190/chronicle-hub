"use client";

import { useEffect, useRef, useState } from "react";
import { History } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { historyRequest, type Comparison, type Entry, type Page, type Selection } from "@/lib/firebase/history";

type Tab = "versions" | "trash" | "points";
const tabs = { versions: "Versões", trash: "Lixeira", points: "Pontos de restauração" };
const labels = { edit: "Antes da edição", create: "Criação", delete: "Exclusão", checkpoint: "Cópia", point: "Ponto" };
const date = (ms: number) => new Date(ms).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
const button = "btn-ghost-glass min-h-11 px-3 py-2 text-sm";
type Choice = Selection & { title: string };

export default function HistoryDialog({ onClose }: { onClose: () => void }) {
  const { campaign, member, isStoryteller } = useCampaign();
  const uid = useAuth().user?.uid;
  if (!uid || uid !== member.uid) return null;
  return <Ledger key={JSON.stringify([uid, campaign.id, isStoryteller, campaign.archived, campaign.storytellerId])}
    uid={uid} onClose={onClose} />;
}

function Ledger({ uid, onClose }: { uid: string; onClose: () => void }) {
  const { campaign } = useCampaign();
  const primary = uid === campaign.storytellerId;
  const [tab, setTab] = useState<Tab>("versions");
  const [point, setPoint] = useState<Entry>();
  const [page, setPage] = useState<Page>();
  const [entry, setEntry] = useState<Entry>();
  const [comparison, setComparison] = useState<Comparison>();
  const [fields, setFields] = useState<number[]>([]);
  const [queue, setQueue] = useState<Choice[]>([]);
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const generation = useRef(0);
  const [reload, setReload] = useState(0);
  const [now, setNow] = useState(Date.now);
  const canWrite = !campaign.archived;
  const selected = entry && comparison && fields.length ? {
    id: entry.id, version: comparison.version, fields, title: entry.label,
  } : undefined;
  const choices = selected ? [...queue.filter(item => item.id !== selected.id), selected] : queue;

  function clearPreview() {
    setEntry(undefined);
    setComparison(undefined);
    setConfirm(false);
    setFields([]);
  }
  function navigate(next: Tab, target?: Entry) {
    generation.current++;
    setPage(undefined);
    setTab(next);
    setPoint(target);
    setQueue([]);
    clearPreview();
    setReload(value => value + 1);
  }

  async function run<T>(params: Record<string, unknown>, done: (result: T) => void) {
    const ticket = ++generation.current;
    setBusy(true);
    setError("");
    try {
      const result = await historyRequest<T>(campaign.id, uid, params);
      if (ticket === generation.current) done(result);
    } catch (cause) {
      if (ticket !== generation.current) return;
      const code = (cause as { code?: string })?.code;
      if (code === "functions/permission-denied") {
        setPage(undefined);
        setQueue([]);
        clearPreview();
        setError("Acesso indisponível. Verifique seu papel na mesa.");
      } else if (code === "functions/failed-precondition") {
        setConfirm(false);
        setQueue([]);
        clearPreview();
        setError("A versão ou um vínculo mudou. Confira os dados atuais e compare de novo.");
      } else {
        setError("Não foi possível confirmar a operação. Confira a conexão e os salvamentos antes de atualizar.");
      }
    } finally {
      if (ticket === generation.current) setBusy(false);
    }
  }
  function load(cursor?: string) {
    void run<Page>({ op: "list", tab, point: point?.id ?? null, cursor: cursor ?? null }, result => {
      setPage(previous => cursor && previous ? { ...result, rows: [...previous.rows, ...result.rows] } : result);
    });
  }
  useEffect(() => {
    load();
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => { generation.current++; window.clearInterval(timer); };
    // The component is keyed by account, role, campaign and archive status.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload]);

  function compare(row: Entry) {
    setNotice("");
    if (row.action === "point") return navigate("points", row);
    void run<Comparison>({ op: "compare", id: row.id }, result => {
      setEntry(row);
      setComparison(result);
      setFields(queue.find(choice => choice.id === row.id && choice.version === result.version)?.fields ?? []);
    });
  }
  function restore() {
    void run<{ count: number }>({ op: "restore", selection: choices.map(({id,version,fields}) => ({ id,version,fields })) }, result => {
      setNotice("Restauração confirmada. Registros recuperados — " + result.count + ".");
      navigate(tab, point);
    });
  }
  const rows = page?.rows.filter(row => row.until > now) ?? [];
  const expired = comparison && now >= comparison.until;
  return (
    <Modal open onClose={onClose} maxWidthClass="max-w-3xl" title="Histórico da mesa" eyebrow={campaign.name}
      emblem={<History aria-hidden className="size-6 shrink-0" />}
      subtitle={canWrite ? "Versões e lixeira por 30 dias. Pontos por 90 dias. Anexos dependem do arquivo original." : "Mesa arquivada · Somente leitura"}
      footer={<div className="flex flex-wrap items-center justify-between gap-2">
        {confirm ? <>
          <button className={button} disabled={busy} onClick={() => setConfirm(false)}>Cancelar</button>
          <button className="btn-accent min-h-11 px-4" disabled={busy || !!expired || !canWrite} onClick={restore}>Confirmar restauração</button>
        </> : <>
          <button className={button} disabled={busy} onClick={() => entry ? clearPreview() : point ? navigate("points") : onClose()}>
            {entry || point ? "Voltar" : "Fechar"}
          </button>
          {canWrite && primary && point && selected && <button className={button} disabled={busy || !!expired || choices.length > 12}
            onClick={() => { setQueue(choices); clearPreview(); }}>Incluir na seleção</button>}
          {canWrite && choices.length > 0 && <button className="btn-accent min-h-11 px-4"
            disabled={busy || !!expired || choices.length > 12 || (!!entry && !selected)}
            onClick={() => setConfirm(true)}>Revisar seleção ({choices.length})</button>}
        </>}
      </div>}>
      <div className="space-y-4 font-sans text-sm text-[var(--text-primary)] [overflow-wrap:anywhere]">
        {busy && <p role="status">Conferindo com a mesa…</p>}
        {notice && <p role="status">{notice}</p>}
        {error && <div role="alert">{error} <button className={button} disabled={busy} onClick={() => navigate(tab,point)}>Atualizar</button></div>}
        {confirm ? <>
          <h3 className="font-display text-lg">Restaurar como nova edição?</h3>
          <p>Os campos escolhidos vão substituir os valores atuais. Itens excluídos podem trazer registros vinculados.</p>
          <ul className="list-disc pl-5">{choices.map(item => <li key={item.id}>{item.title} · {item.fields.length} selecionado(s)</li>)}</ul>
        </> : entry && comparison ? <>
          <h3 className="font-display text-lg">{entry.kind} · {entry.label}</h3>
          <p>{labels[entry.action]} · {date(entry.at)} · Expira em {date(entry.until)}</p>
          {expired ? <p>Esta versão expirou.</p> : !comparison.fields.length ? <p>Não há diferenças que possam ser recuperadas.</p> :
            <fieldset disabled={!canWrite || busy} className="min-w-0">
              <legend>Escolha os campos que deseja recuperar.</legend>
              {comparison.fields.map((field, i) => <label key={i} className="block min-h-11 border-b border-[var(--border)] py-3">
                <span className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={fields.includes(i)}
                  className="size-5 shrink-0 accent-[var(--accent)]"
                  onChange={e => setFields(e.target.checked ? [...fields, i] : fields.filter(n => n !== i))} />{field.label}</span>
                <span className="mt-2 grid gap-3 sm:grid-cols-2">
                  {[field.before,field.after].map((value,j) => <span key={j} className="min-w-0 whitespace-pre-wrap">
                    <strong className="block text-xs text-[var(--text-secondary)]">{j ? "Recuperar" : "Atual"}</strong>
                    {value || "(vazio)"}</span>)}
                </span>
              </label>)}
            </fieldset>}
        </> : <>
          <nav aria-label="Histórico" className="flex flex-wrap gap-1">
            {(Object.keys(tabs) as Tab[]).map(key => (key !== "points" || primary) && <button key={key}
              aria-pressed={tab === key} className={button + " aria-pressed:underline aria-pressed:underline-offset-4"}
              onClick={() => { setNotice(""); navigate(key); }} disabled={busy}>{tabs[key]}</button>)}
          </nav>
          {point ? <p>Ponto de {date(point.at)} · Selecione até 12 registros por vez.</p> :
            primary && canWrite && tab === "points" && <button className="btn-accent min-h-11 px-4" disabled={busy}
              onClick={() => void run<{ count: number }>({ op:"checkpoint" }, result => {
                setNotice("Ponto salvo com " + result.count + " registros.");
                navigate("points");
              })}>Criar ponto de restauração</button>}
          {queue.map(item => <button key={item.id} className={button} disabled={busy}
            onClick={() => setQueue(queue.filter(q => q !== item))}>Remover {item.title} da seleção</button>)}
          {page && !rows.length && <p>Nenhum registro disponível nesta página.</p>}
          <ol>{rows.map(row => <li key={row.id} className="border-b border-[var(--border)]">
            <button disabled={busy} className="flex min-h-11 w-full flex-wrap items-center justify-between gap-2 py-3 text-left hover:underline"
              onClick={() => compare(row)}>
              <span className="min-w-0"><span className="block text-xs text-[var(--text-secondary)]">{row.kind} · {labels[row.action]}</span>
                <strong className="font-display text-base">{row.label}</strong></span>
              <span className="font-mono-num text-xs">{row.author === uid && "Você · "}{date(row.at)}</span>
            </button>
          </li>)}</ol>
          {page?.cursor && <button className={button} disabled={busy} onClick={() => load(page.cursor!)}>Carregar mais</button>}
          {page && <button className={button} disabled={busy} onClick={() => navigate(tab,point)}>Atualizar</button>}
        </>}
      </div>
    </Modal>
  );
}
