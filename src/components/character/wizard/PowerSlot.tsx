import type { Discipline } from "@/lib/v5/types";

export type SlotPower = Discipline["powers"][number];

export function PowerSlot({ label, options, value, onChange, disabled }: {
  label: string; options: SlotPower[]; value?: SlotPower;
  onChange: (power?: SlotPower) => void; disabled?: boolean;
}) {
  return <div className="vitae-slot"><label>{label}
    <select value={value?.name ?? ""} disabled={disabled} onChange={e=>onChange(options.find(p=>p.name===e.target.value))}>
      <option value="">Escolher poder</option>
      {options.map(p=><option key={p.id} value={p.name}>{p.name} · nível {p.level}</option>)}
    </select></label>
    {value && <details><summary>{[value.cost,value.dicePool].filter(Boolean).join(" · ") || "Detalhes do poder"}</summary><p>{value.description}</p></details>}
  </div>;
}
