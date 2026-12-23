import React, { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";
import { Attack } from "../../../../../../types";
import { Weapon } from "../../../../../../data/equipment";
import { WeaponModalProps, AttackDraft, CINZEL_STYLE, ATTRIBUTES } from "./types";
import { ALL_WEAPONS, weaponToAttack, cap } from "./utils";

const weaponFieldClass =
  "weapon-modal-input w-full! min-w-0! text-left! text-base! sm:text-sm! placeholder:text-zinc-400";

export function WeaponModal({ initial, skillsGerais, onSave, onClose }: WeaponModalProps) {
  const dialog = React.useRef<HTMLDialogElement>(null);
  const id = React.useId();
  React.useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    panel.showModal();
    return () => panel.close();
  }, []);

  const [form, setForm] = useState<AttackDraft>({ ...initial });
  const [catalogSearch, setCatalogSearch] = useState("");

  const setField = <K extends keyof AttackDraft>(field: K, value: AttackDraft[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const isNew = !initial.id && initial.inventoryItemId == null;

  const catalogResults = useMemo(() => {
    if (!catalogSearch.trim()) return [];
    const q = catalogSearch.toLowerCase();
    return ALL_WEAPONS.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        w.qualidades.some((ql) => ql.toLowerCase().includes(q)),
    ).slice(0, 8);
  }, [catalogSearch]);

  const applyFromCatalog = (w: Weapon) => {
    setForm((prev) => ({ ...prev, ...weaponToAttack(w) }));
    setCatalogSearch("");
  };

  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby={id}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-center justify-center bg-transparent p-3 text-zinc-100 open:flex backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-zinc-950 border border-zinc-800/60 rounded-2xl overflow-hidden shadow-2xl max-h-full flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/40">
          <h3 id={id} className="text-sm font-semibold text-zinc-100" style={CINZEL_STYLE}>
            {!initial.id
              ? "Nova Arma"
              : initial.inventoryItemId != null
                ? "Dados de Combate"
                : "Editar Arma"}
          </h3>
          <button
            onClick={onClose}
            aria-label="Fechar janela"
            className="w-9 h-9 rounded-lg bg-zinc-800/60 flex items-center justify-center text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain flex-1 px-5 py-4 space-y-3">
          {isNew && (
            <div className="space-y-1">
              <label htmlFor={`${id}-catalog`} className="text-[10px] uppercase tracking-wider text-zinc-400 inline-flex! items-center gap-1">
                <Search className="w-3 h-3" /> Buscar no Catálogo
              </label>
              <input
                id={`${id}-catalog`}
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Nome da arma"
                className={weaponFieldClass}
              />
              {catalogResults.length > 0 && (
                <div className="rounded-xl border border-zinc-800/60 overflow-hidden">
                  {catalogResults.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => applyFromCatalog(w)}
                      className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-zinc-800/60 border-b border-zinc-800/30 last:border-b-0"
                    >
                      <div>
                        <p className="text-xs text-zinc-200">{w.name}</p>
                        <p className="text-[10px] text-zinc-500">{w.dano}</p>
                      </div>
                      <span className="text-[10px] text-red-400">usar</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {([
            ["name", "Nome da Arma"],
            ["damageFormula", "Fórmula de Dano Base (ex: 1d10, 2d6)"],
            ["range", "Alcance (ex: Perto 5m, Longo)"],
            ["specialQualities", "Qualidades Especiais"],
            ["enhancements", "Aprimoramentos"],
          ] as const).map(([field, label]) => (
            <div key={field} className="space-y-1">
              <label htmlFor={`${id}-${field}`} className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{label}</label>
              <input
                id={`${id}-${field}`}
                type="text"
                value={form[field] ?? ""}
                onChange={(e) => setField(field, e.target.value)}
                className={weaponFieldClass}
              />
            </div>
          ))}

          <div className="space-y-1">
            <label htmlFor={`${id}-skill`} className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Perícia</label>
            <select
              id={`${id}-skill`}
              value={form.skill ?? ""}
              onChange={(e) => setField("skill", e.target.value)}
              className={weaponFieldClass}
            >
              <option value="" style={{ background: '#121218' }}>Nenhuma</option>
              {skillsGerais.map((s) => (
                <option key={s.name} value={s.name} style={{ background: '#121218' }}>
                  {s.name} ({s.pts})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor={`${id}-attribute`} className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Atributo Principal</label>
              <select
                id={`${id}-attribute`}
                value={form.attribute}
                onChange={(e) => setField("attribute", e.target.value)}
                className={weaponFieldClass}
              >
                {ATTRIBUTES.map((attr) => (
                  <option key={attr} value={attr} style={{ background: '#121218' }}>
                    {cap(attr)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor={`${id}-secondary`} className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Atributo Secundário</label>
              <select
                id={`${id}-secondary`}
                value={form.secondaryAttribute ?? ""}
                onChange={(e) => setField("secondaryAttribute", e.target.value)}
                className={weaponFieldClass}
              >
                <option value="" style={{ background: '#121218' }}>Nenhum</option>
                {ATTRIBUTES.map((attr) => (
                  <option key={attr} value={attr} style={{ background: '#121218' }}>
                    {cap(attr)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor={`${id}-quality`} className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Qualidade / Raridade</label>
              <select
                id={`${id}-quality`}
                value={form.quality}
                onChange={(e) => setField("quality", e.target.value as Attack["quality"])}
                className={weaponFieldClass}
              >
                <option value="Comum" style={{ background: '#121218' }}>Comum (1 Slot)</option>
                <option value="Superior" style={{ background: '#121218' }}>Superior (+1) (1 Slot)</option>
                <option value="Raro" style={{ background: '#121218' }}>Raro (2 Slots)</option>
                <option value="Épico" style={{ background: '#121218' }}>Épico (2 Slots)</option>
                <option value="Obra-Prima" style={{ background: '#121218' }}>Obra-Prima / Místico (3 Slots)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor={`${id}-bonus`} className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Bônus de Ataque</label>
              <input
                id={`${id}-bonus`}
                type="number"
                value={form.bonusAttack}
                onChange={(e) => setField("bonusAttack", Number(e.target.value))}
                className={weaponFieldClass}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor={`${id}-ammo`} className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Munição Atual</label>
              <input
                id={`${id}-ammo`}
                type="number"
                min={0}
                value={form.ammo ?? 0}
                onChange={(e) => setField("ammo", Math.max(0, Number(e.target.value)))}
                className={weaponFieldClass}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor={`${id}-max-ammo`} className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Munição Max (Pente)</label>
              <input
                id={`${id}-max-ammo`}
                type="number"
                min={0}
                value={form.maxAmmo ?? 0}
                onChange={(e) => setField("maxAmmo", Math.max(0, Number(e.target.value)))}
                placeholder="0 = Sem munição"
                className={weaponFieldClass}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2 px-5 py-4 border-t border-zinc-800/60 bg-zinc-950/80">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-700/80 text-zinc-400 text-sm font-semibold hover:bg-zinc-800/80 hover:text-zinc-200 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              if (form.name.trim()) onSave(form);
            }}
            disabled={!form.name.trim()}
            className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-950 to-red-900 border border-red-700/70 text-red-200 text-sm font-bold hover:from-red-900 hover:to-red-850 hover:text-white transition-all shadow-[0_0_15px_rgba(185,28,28,0.25)] disabled:opacity-40"
          >
            {initial.id ? "Salvar" : "Adicionar"}
          </button>
        </div>
      </div>
    </dialog>,
    document.querySelector(".beyonders-sheet") ?? document.body,
  );
}
