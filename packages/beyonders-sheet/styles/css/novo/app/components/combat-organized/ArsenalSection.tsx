import React from "react";
import { Target, ChevronRight, Plus } from "lucide-react";
import { ArsenalSectionProps, EMPTY_ATTACK, CINZEL_STYLE } from "./types";
import { AttackCard } from "./AttackCard";

export function ArsenalSection({
  attacks,
  sectionsOpen,
  toggleSection,
  setWeaponModal,
  calcPool,
  openAttack,
  setOpenAttack,
  mythicCost,
  rollAttack,
  rolling,
  getAttr,
  getSkill,
  addUpgradeToAttack,
  updateUpgradeOnAttack,
  removeUpgradeFromAttack,
  handleDeleteAttack,
  updateAttackById,
  inventoryItems,
  onUpdateInventoryItems,
}: ArsenalSectionProps) {
  return (
    <div className="rounded-xl border border-zinc-700/50 bg-gradient-to-br from-zinc-800/45 via-zinc-900/65 to-zinc-950 p-[1px] shadow-[inset_0_0_15px_rgba(255,255,255,0.02),0_16px_30px_rgba(0,0,0,0.28)] overflow-hidden">
      <div className="rounded-[11px] bg-gradient-to-b from-zinc-900/95 to-zinc-950/80 overflow-hidden">
        <button
          onClick={() => toggleSection("arsenal")}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-zinc-800/35 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-700/40"
        >
          <div className="flex items-center gap-2">
            <Target className="w-3.5 h-3.5 text-red-300/90" />
            <span className="text-sm tracking-widest uppercase text-red-300" style={CINZEL_STYLE}>
              Arsenal
            </span>
          </div>
          <ChevronRight className={`w-4 h-4 text-red-300/80 transition-transform duration-200 ${sectionsOpen.arsenal ? "rotate-90" : ""}`} />
        </button>

        {sectionsOpen.arsenal && (
          <div className="px-4 pb-4">
            <div className="flex items-center justify-between mb-3 pt-3">
              <h4 className="text-sm tracking-widest uppercase text-red-400" style={CINZEL_STYLE}>
                Armas
              </h4>
              <button
                onClick={() => setWeaponModal({ ...EMPTY_ATTACK })}
                className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-900/30 border border-red-800/45 text-red-300 text-xs hover:bg-red-900/50 transition-colors duration-200"
              >
                <Plus className="w-3 h-3" /> Adicionar Arma
              </button>
            </div>
            <div className="space-y-2">
              {attacks.length === 0 && <p className="text-center py-6 text-zinc-600 text-sm">Nenhuma arma no arsenal.</p>}

              {attacks.map((atk) => {
                const pool = calcPool(atk);
                const isOpen = openAttack === atk.id;

                return (
                  <AttackCard
                    key={atk.id}
                    atk={atk}
                    pool={pool}
                    isOpen={isOpen}
                    rolling={rolling}
                    setWeaponModal={setWeaponModal}
                    setOpenAttack={setOpenAttack}
                    mythicCost={mythicCost(atk)}
                    rollAttack={rollAttack}
                    getAttr={getAttr}
                    getSkill={getSkill}
                    addUpgradeToAttack={addUpgradeToAttack}
                    updateUpgradeOnAttack={updateUpgradeOnAttack}
                    removeUpgradeFromAttack={removeUpgradeFromAttack}
                    handleDeleteAttack={handleDeleteAttack}
                    updateAttackById={updateAttackById}
                    inventoryItems={inventoryItems}
                    onUpdateInventoryItems={onUpdateInventoryItems}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
