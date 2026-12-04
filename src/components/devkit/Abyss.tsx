"use client";
import { useStress, longName } from "./stress";
import { useRef, useState } from "react";
import { Eye } from "lucide-react";
const tiers = [
  {
    name: "Distorção Menor",
    effects: [
      ["Falha Material", 1, "Arma emperra, corda rompe ou item quebra."],
      ["O Cenário Grita", 2, "O terreno se torna difícil."],
      [
        "Distração Súbita",
        1,
        "Ouve sussurros e perde um dado na próxima rolagem.",
      ],
    ],
  },
  {
    name: "Reação do Cosmos",
    effects: [
      [
        "Desgaste de Artefato",
        3,
        "A condição da arma ou do selado cai um nível.",
      ],
      ["Choque Psíquico", 4, "Perda de Vontade ou dano mental direto."],
      ["Abertura Tática", 3, "O próximo inimigo ganha dois dados no ataque."],
      ["Convergência Menor", 4, "Inimigos menores chegam ao local."],
    ],
  },
  {
    name: "Manifestação Mítica",
    effects: [
      ["Fogo Amigo Obrigatório", 5, "Um aliado próximo sofre metade do dano."],
      [
        "Despertar do Artefato",
        6,
        "Um Artefato Selado se ativa contra o grupo.",
      ],
      ["Intrusão do Abismo", 8, "Um espírito maligno entra no combate."],
    ],
  },
] as const;
export function Abyss() {
  const stress = useStress();
  const ref = useRef<HTMLDialogElement>(null),
    [pool, setPool] = useState(stress === "Alerta Crítico" ? 12 : 8),
    [event, setEvent] = useState("");
  return (
    <div className="dk-actions">
      <button className="dk-action" onClick={() => ref.current?.showModal()}>
        <Eye size={18} />
        {stress === "Texto Longo" ? longName : "O Abismo Observa"} · {pool} C
      </button>
      {event && <output>{event}</output>}
      <dialog ref={ref} className="dk-abyss">
        <h2>O Abismo Observa</h2>
        <p>{pool} pontos de Caos disponíveis</p>
        <div>
          {tiers.map((t) => (
            <section key={t.name}>
              <h4>{t.name}</h4>
              {t.effects.map(([name, cost, text]) => (
                <button
                  key={name}
                  disabled={cost > pool}
                  onClick={() => {
                    setPool((p) => p - cost);
                    setEvent(name);
                    ref.current?.close();
                  }}
                >
                  <strong>
                    {name} · {cost} C
                  </strong>
                  <small>{text}</small>
                </button>
              ))}
            </section>
          ))}
        </div>
        <button className="dk-action" onClick={() => ref.current?.close()}>
          Fechar
        </button>
      </dialog>
    </div>
  );
}
