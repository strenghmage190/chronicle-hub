import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { readTimelineHistory } from "@/lib/firebase/timeline";
import type { TimelineEvent } from "@/lib/v5/types";

export function TimelineHistory({
  campaignId,
  events,
  close,
}: {
  campaignId: string;
  events: TimelineEvent[];
  close: () => void;
}) {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof readTimelineHistory>>>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    readTimelineHistory(campaignId).then(
      (data) => {
        if (active) setRows(data);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [campaignId]);
  const titles = new Map(events.map((e) => [e.id, e.title]));
  return (
    <Modal
      open
      onClose={close}
      title="Histórico da cronologia"
      frameClassName="chrono-drawer"
      maxWidthClass="max-w-lg"
    >
      {failed ? (
        <p role="alert">Não foi possível carregar o histórico.</p>
      ) : !rows ? (
        <p role="status">Carregando…</p>
      ) : (
        <>
          <p className="text-xs text-[var(--text-secondary)]">
            {rows.length ? "Últimas 50 alterações de marcos · só Mestre" : "Nenhuma alteração registrada."}
          </p>
          <ol className="chrono-options">
            {rows.map((row) => {
              const description = (
                <>
                  <strong>{row.title || titles.get(row.eventId) || row.eventId}</strong>
                  <br />
                  {row.action} · {row.time?.toDate().toLocaleString("pt-BR")}
                </>
              );
              return (
                <li key={row.id} className="py-2 [overflow-wrap:anywhere]">
                  {Object.keys(row.before).length ? (
                    <details>
                      <summary>{description}</summary>
                      {Object.entries(row.before).map(([key, value]) => {
                        const name = {
                          title: "Título",
                          summary: "Resumo",
                          orderIndex: "Ordem",
                          endOrderIndex: "Fim",
                          durationDays: "Dias adicionais",
                          calendarYear: "Ano",
                          calendarMonth: "Mês",
                          calendarDay: "Dia",
                          inGameDate: "Data",
                        }[key];
                        const next = row.after[key as keyof typeof row.after];
                        const show = (v: unknown) =>
                          key === "calendarMonth" && typeof v === "number" ? v + 1 : String(v ?? "—");
                        return name && value !== next ? (
                          <p key={key}>
                            {name} · {show(value)} → {show(next)}
                          </p>
                        ) : null;
                      })}
                    </details>
                  ) : (
                    description
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </Modal>
  );
}
