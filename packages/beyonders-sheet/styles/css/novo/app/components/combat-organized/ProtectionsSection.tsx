import React, { useState } from "react";
import { Shield, Plus, Trash2, CheckCircle2, ShieldOff } from "lucide-react";
import { ProtectionsSectionProps, CINZEL_STYLE } from "./types";

export function ProtectionsSection({
  protections,
  addingProtection,
  setAddingProtection,
  handleAddProtection,
  handleDeleteProtection,
  handleEquipProtection,
}: ProtectionsSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-blue-400" />
          <h4 className="text-[11px] font-black tracking-[0.25em] uppercase text-blue-200" style={CINZEL_STYLE}>
            Proteções & Blindagem
          </h4>
        </div>
        {!addingProtection && (
          <button
            onClick={() => setAddingProtection(true)}
            className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-900/20 border border-blue-800/40 text-blue-300 text-[10px] font-bold uppercase tracking-widest hover:bg-blue-800/40 hover:border-blue-500 transition-all"
          >
            <Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform" /> Adicionar Blindagem
          </button>
        )}
      </div>

      <div className="space-y-3">
        {addingProtection && (
          <div className="rounded-2xl border border-blue-800/30 bg-blue-950/10 p-5 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase text-blue-400 font-black tracking-widest ml-1">Equipamento</label>
                <input
                  id="prot-name"
                  placeholder="Ex: Colete Tático"
                  className="w-full bg-zinc-950/80 border border-blue-900/30 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                  onKeyDown={(e) => {
                     if (e.key === 'Enter') {
                        const name = (document.getElementById('prot-name') as HTMLInputElement).value;
                        const bonus = parseInt((document.getElementById('prot-bonus') as HTMLInputElement).value) || 0;
                        const qual = (document.getElementById('prot-qual') as HTMLInputElement).value;
                        if (name) handleAddProtection({ name, armorBonus: bonus, qualities: qual, isEquipped: true });
                     }
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase text-blue-400 font-black tracking-widest ml-1">Bônus de Absorção</label>
                <input
                  id="prot-bonus"
                  type="number"
                  placeholder="+1"
                  className="w-full bg-zinc-950/80 border border-blue-900/30 rounded-xl px-4 py-2.5 text-xs text-zinc-100 font-black focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[9px] uppercase text-blue-400 font-black tracking-widest ml-1">Propriedades / Qualidade</label>
                <input
                  id="prot-qual"
                  placeholder="Ex: Superior, Blindagem de Chumbo"
                  className="w-full bg-zinc-950/80 border border-blue-900/30 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  const name = (document.getElementById('prot-name') as HTMLInputElement).value;
                  const bonus = parseInt((document.getElementById('prot-bonus') as HTMLInputElement).value) || 0;
                  const qual = (document.getElementById('prot-qual') as HTMLInputElement).value;
                  if (name) handleAddProtection({ name, armorBonus: bonus, qualities: qual, isEquipped: true });
                }}
                className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-lg shadow-blue-900/20"
              >
                Confirmar
              </button>
              <button
                onClick={() => setAddingProtection(false)}
                className="px-6 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-[11px] font-black uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {protections.length === 0 && !addingProtection && (
          <div className="py-12 text-center bg-zinc-950/20 rounded-3xl border border-zinc-900 border-dashed group">
             <div className="w-12 h-12 rounded-full bg-zinc-900/50 flex items-center justify-center mx-auto mb-4 border border-zinc-800 transition-all group-hover:scale-110">
                <ShieldOff className="w-5 h-5 text-zinc-800" />
             </div>
             <p className="text-[10px] text-zinc-700 uppercase tracking-[0.2em] font-black">Nenhuma blindagem detectada</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3">
          {protections.map((p) => (
            <div
              key={p.id}
              className={`group relative overflow-hidden rounded-3xl p-4 border transition-all duration-300 ${
                p.isEquipped
                  ? "bg-blue-950/15 border-blue-500/40 shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
                  : "bg-zinc-900/20 border-zinc-900 opacity-60 grayscale"
              }`}
            >
              {p.isEquipped && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[40px] rounded-full pointer-events-none" />
              )}

              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-4 min-w-0">
                   <div className={`p-2.5 rounded-2xl border-2 transition-all ${
                     p.isEquipped ? 'bg-blue-900/30 border-blue-500/40 text-blue-400' : 'bg-zinc-950 border-zinc-800 text-zinc-700'
                   }`}>
                      <Shield className="w-4 h-4" />
                   </div>
                   <div className="flex flex-col min-w-0">
                      <span className={`text-[13px] font-black tracking-tight truncate ${p.isEquipped ? 'text-white' : 'text-zinc-500'}`}>
                        {p.name}
                      </span>
                      {p.qualities && (
                        <span className="text-[10px] text-zinc-500 truncate leading-tight mt-0.5">
                          {p.qualities}
                        </span>
                      )}
                   </div>
                </div>

                <div className="flex items-center gap-3 ml-4">
                  <div className={`px-3 py-1 rounded-xl bg-blue-950/30 border text-[11px] font-black ${
                    p.isEquipped ? 'text-blue-400 border-blue-500/30' : 'text-zinc-600 border-zinc-800'
                  }`}>
                    +{p.armorBonus} OBS
                  </div>

                  <button
                    onClick={() => handleEquipProtection(p.id)}
                    className={`h-9 px-4 rounded-xl border-2 transition-all text-[10px] font-black uppercase tracking-widest ${
                      p.isEquipped
                        ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-400 hover:scale-105"
                        : "bg-zinc-950 border-zinc-800 text-zinc-700 hover:text-blue-400 hover:border-blue-900"
                    }`}
                  >
                    {p.isEquipped ? <CheckCircle2 className="w-4 h-4" /> : "Equipar"}
                  </button>

                  <button
                    onClick={() => handleDeleteProtection(p.id)}
                    className="w-9 h-9 flex items-center justify-center rounded-xl bg-zinc-950/60 border-2 border-zinc-900 text-zinc-700 hover:text-red-500 hover:border-red-900/50 hover:bg-red-950/20 hover:scale-110 transition-all font-black"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
