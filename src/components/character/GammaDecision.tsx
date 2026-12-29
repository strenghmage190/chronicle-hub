import { useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";

export type Decision = {
  title: string;
  message: ReactNode;
  action: string;
  reason?: string;
  survival?: boolean;
  promotion?: string;
  accept: (reason: string, survived: boolean, completed: boolean) => void;
};

export function GammaDecision({ request, close }: { request: Decision; close: () => void }) {
  const [reason, explain] = useState("");
  const [completed, complete] = useState(true);
  const [survived, survive] = useState(false);
  return (
    <Modal open title={request.title} eyebrow="Contos da Vigília" onClose={close}
      frameClassName="ol-sheet gx-decision" maxWidthClass="max-w-md"
      footer={<div className="ol-actions">
        <button type="button" onClick={close}>Cancelar</button>
        <button type="button" className="ol-primary" disabled={!!request.reason && !reason.trim()}
          onClick={() => { close(); request.accept(reason.trim(), survived, completed); }}>
          {request.action}
        </button>
      </div>}>
      {request.message}
      {request.reason && <label>{request.reason}
        <textarea value={reason} maxLength={300} rows={3} onChange={e => explain(e.target.value)} />
      </label>}
      {request.promotion && <label>
        <input type="checkbox" checked={completed} onChange={e => complete(e.target.checked)} />
        Missão concluída · {request.promotion}
      </label>}
      {request.survival && <label>
        <input type="checkbox" checked={survived} onChange={e => survive(e.target.checked)} />
        Sobreviveu à cena com 0 PV e recupera 1 PV
      </label>}
    </Modal>
  );
}
