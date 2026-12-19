import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { Workshop, type ModuleProps } from "./Workshop";

const pages = { equipment: "Itens", notes: "Caderno", items: "Encantamentos" } as const;
type Page = keyof typeof pages;

export function Backpack({
  d,
  disabled,
  change,
  editable,
  openSecrets,
  edit,
}: ModuleProps & {
  editable: boolean;
  openSecrets?: () => void;
  edit: (key: "equipment" | "notes") => void;
}) {
  const [page, select] = useState<Page>("equipment");
  return (
    <div className="et-studio ez-pack">
      <nav className="ez-local-tabs no-print" aria-label="Mochila">
        {(Object.keys(pages) as Page[]).map((k) => (
          <button
            type="button"
            key={k}
            aria-current={page === k ? "page" : undefined}
            onClick={() => select(k)}
          >
            {pages[k]}
          </button>
        ))}
      </nav>
      {(["equipment", "notes"] as const).map((k) => (
        <div key={k} hidden={page !== k}>
          <div className="ez-notes">
            <h3>{k === "equipment" ? "Equipamentos" : "Caderno público"}</h3>
            <p className="chronicle-scroll" tabIndex={0}>
              {d[k] || (k === "equipment" ? "Mochila vazia" : "Sem anotações")}
            </p>
          </div>
          {editable && (
            <button className="no-print" onClick={() => edit(k)}>
              {k === "equipment" ? "Editar equipamentos" : "Editar caderno"}
            </button>
          )}
        </div>
      ))}
      <div hidden={page !== "items"}>
        <Workshop {...{ d, change, disabled }} />
      </div>
      {openSecrets && (
        <button className="ez-envelope no-print" onClick={openSecrets}>
          <LockKeyhole size={18} /> Notas privadas
        </button>
      )}
    </div>
  );
}
