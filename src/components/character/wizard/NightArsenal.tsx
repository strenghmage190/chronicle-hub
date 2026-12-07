"use client";
import { useState } from "react";
export const equipment = {
  "Armas brancas": ["Bengala laminada", "Adaga de prata", "Pé-de-cabra"],
  "Armas de fogo": ["Pistola com supressor"],
  "Munição especial": ["Munição incendiária", "Estaca"],
  "Tecnologia e segurança": [
    "Telefone criptografado",
    "Colete leve",
    "Deck de invasão",
    "Escutas",
    "Gazuas",
    "Telefone descartável",
  ],
  "Itens ocultos e vasos": [
    "Traje de gala",
    "Convite VIP",
    "Cálice ritualístico",
    "Giz hermético",
    "Bolsas de sangue",
  ],
};
export const kits = {
  "Aristocrata do Elísio": [
    "Traje de gala",
    "Telefone criptografado",
    "Bengala laminada",
    "Convite VIP",
  ],
  "Xerife / Caçador": [
    "Pistola com supressor",
    "Munição incendiária",
    "Colete leve",
    "Pé-de-cabra",
  ],
  "Feiticeiro de Sangue": [
    "Cálice ritualístico",
    "Adaga de prata",
    "Giz hermético",
    "Bolsas de sangue",
  ],
  "Infiltrador Nosferatu": [
    "Deck de invasão",
    "Escutas",
    "Gazuas",
    "Telefone descartável",
  ],
};
export function NightArsenal({
  slots,
  change,
  kit,
  choose,
}: {
  slots: string[];
  change: (slots: string[]) => void;
  kit: string;
  choose: (kit: keyof typeof kits) => void;
}) {
  const [tab, setTab] = useState<keyof typeof equipment>("Armas brancas");
  const [activeSlot, setActiveSlot] = useState(0);
  const empty = slots.findIndex((s) => !s.trim());
  const risk = slots.reduce(
    (sum, item) =>
      sum +
      (equipment["Armas de fogo"].includes(item) ||
      equipment["Munição especial"].includes(item)
        ? 2
        : equipment["Armas brancas"].includes(item)
          ? 1
          : 0),
    0,
  );
  return (
    <section className="blood-ritual">
      <h3>Maleta de equipamento</h3>
      <p>
        {slots.filter((s) => s.trim()).length}/11 espaços · Risco à Máscara{" "}
        {risk === 0 ? "discreto" : risk < 4 ? "visível" : "alto"}
      </p>
      <div className="blood-chips">
        {(Object.keys(kits) as (keyof typeof kits)[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === kit}
            onClick={() => choose(k)}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="studio-case">
        <div className="studio-slots" aria-label="Espaços da maleta">
          {slots.map((item, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={activeSlot === i}
              title={item || "Vazio"}
              aria-label={`Espaço ${i + 1} · ${item || "Vazio"}`}
              onClick={() => setActiveSlot(i)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              <b aria-hidden>{item ? "◆" : "◇"}</b>
            </button>
          ))}
        </div>
        <label htmlFor="arsenal-item">Espaço {activeSlot + 1}</label>
        <input
          id="arsenal-item"
          value={slots[activeSlot]}
          placeholder="Vazio"
          onChange={(e) =>
            change(
              slots.map((old, i) => (i === activeSlot ? e.target.value : old)),
            )
          }
        />
      </div>
      <div className="blood-chips">
        {(Object.keys(equipment) as (keyof typeof equipment)[]).map((k) => (
          <button
            type="button"
            key={k}
            aria-pressed={k === tab}
            onClick={() => setTab(k)}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="blood-chips">
        {equipment[tab].map((v) => (
          <button
            type="button"
            key={v}
            disabled={empty < 0}
            onClick={() => {
              change(slots.map((old, i) => (i === empty ? v : old)));
              setActiveSlot(empty);
            }}
          >
            + {v}
          </button>
        ))}
      </div>
    </section>
  );
}
