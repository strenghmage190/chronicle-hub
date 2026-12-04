"use client";
import { useStress, longName } from "./stress";
import { createPortal } from "react-dom";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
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
  const [modalHost, setModalHost] = useState<HTMLElement | null>(null);
  const [pool, setPool] = useState(stress === "Alerta Crítico" ? 12 : 8);
  const [event, setEvent] = useState("");
  const close = () => setModalHost(null);

  return (
    <div className="dk-actions">
      <button
        className="dk-action"
        onClick={(e) =>
          setModalHost(
            e.currentTarget.closest<HTMLElement>(".dk") ?? document.body,
          )
        }
      >
        <Eye size={18} />
        {stress === "Texto Longo" ? longName : "O Abismo Observa"} · {pool} C
      </button>
      {event && <output>{event}</output>}
      {modalHost &&
        createPortal(
          <Modal
            open
            title="O Abismo Observa"
            eyebrow="Reserva do Caos"
            subtitle={`${pool} pontos de Caos disponíveis`}
            maxWidthClass="max-w-4xl"
            onClose={close}
            footer={
              <div className="flex justify-end">
                <button
                  className="btn-ghost-glass min-h-11 rounded-md px-4 py-2"
                  onClick={close}
                >
                  Fechar
                </button>
              </div>
            }
          >
            <div className="dk-abyss-tiers">
              {tiers.map((tier) => (
                <section key={tier.name}>
                  <h3 className="font-display font-semibold">{tier.name}</h3>
                  {tier.effects.map(([name, cost, description]) => (
                    <button
                      key={name}
                      className="btn-ghost-glass"
                      disabled={cost > pool}
                      onClick={() => {
                        setPool((points) => points - cost);
                        setEvent(name);
                        close();
                      }}
                    >
                      <strong>
                        {name} · {cost} C
                      </strong>
                      <small>{description}</small>
                    </button>
                  ))}
                </section>
              ))}
            </div>
          </Modal>,
          modalHost,
        )}
    </div>
  );
}
