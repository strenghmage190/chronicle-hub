import type { InitiativeEntry } from "@/lib/v5/types";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { attributes } from "@/lib/systems/etmos";
import { attacks, complexity, type profile } from "@/lib/systems/etmosDesk";
import { EssencePrint } from "../character/etmos/Cordel";
import { Stamp } from "../character/etmos/Stamp";

type Beast = NonNullable<ReturnType<typeof profile>>;
type Attack = Beast["attacks"][number];

export function BeastPortrait({ beast }: { beast: Beast }) {
  return (
    <span className="br-portrait" aria-hidden="true">
      {beast.name.startsWith("Planta") ? (
        <svg viewBox="0 0 88 88">
          <circle cx="44" cy="38" r="34" fill="#ffc647" />
          <path fill="#10141f" d="M5 80 1 48l20 16L9 29l28 30L30 7l18 24 21-29-4 41 21-19-8 33 10 22Z" />
          <path
            fill="#55f6ae"
            d="M42 87Q17 85 6 59q21 6 30 15l-8-22 11-5 9 29q6-21 37-28L68 68l18-4-30 23Z"
          />
          <path
            fill="#f44f32"
            stroke="#10141f"
            strokeWidth="3"
            d="M60 8Q14 4 13 33t34 29q21-2 30-24L39 32Z"
          />
          <path fill="#fff1cc" d="m59 9-2 16-6-7-1 10-7-4-6 8-8-6Zm-23 24 10-9 4 10 10-8 1 9 13-9-1 12Z" />
          <path
            fill="#10141f"
            d="M19 31q5-19 22-16L27 28Zm14 13 26 2-16 7ZM16 71l18 8-5 1Zm40 5 14-16-13 9Z"
          />
        </svg>
      ) : beast.name === "Curupira" ? (
        <svg viewBox="0 0 88 88">
          <path fill="#10141f" d="M0 88V52l20 19L7 34l28 32L69 22l-5 36 24-24v54Z" />
          <path fill="#f34f25" d="M20 57Q0 36 15 14l9 14Q21 10 45 0q-7 12 8 19L65 2l-2 22 17-7-11 37Z" />
          <path fill="#ffc647" d="M23 38 18 25l16 11-2-12 11 9 6-13 6 15 13-5-8 14Z" />
          <path fill="#10141f" d="m21 43 21-10 26 8-3 10 18-8-11 18-9 2-17 17-21-17-9-2L4 41l20 10Z" />
          <path
            fill="#55f6ae"
            d="m25 48 17 6-7 5Zm39 0-15 6 5 6ZM7 86l-5-17 21 12-5-12 21 17Zm81 0H51l22-17-4 10 16-12Z"
          />
          <path fill="#fae7bc" d="M34 64q9 6 22-2l-10 9Z" />
        </svg>
      ) : (
        <EssencePrint
          attribute={beast.soul > beast.body ? "Alma" : beast.mind > beast.body ? "Mente" : "Corpo"}
        />
      )}
    </span>
  );
}

export function BeastStats({ beast, roller }: { beast: Beast; roller?: string }) {
  const values = { Corpo: beast.body, Mente: beast.mind, Alma: beast.soul };
  return (
    <div className="br-triad" data-roll={!!roller}>
      <div>
        {attributes.map((attribute) => {
          const value = values[attribute];
          const content = (
            <>
              <EssencePrint attribute={attribute} />
              <span>{attribute}</span>
              <strong>{value}</strong>
              {roller && (
                <small>
                  <Stamp kind="dado" />
                  2d6 + {value}
                </small>
              )}
            </>
          );
          return roller ? (
            <button
              key={attribute}
              type="button"
              aria-label={`Testar ${attribute} com 2d6 + ${value}`}
              onClick={() =>
                requestDiceRoll({ npcRoll: true, characterName: roller, label: attribute, genMod: value })
              }
            >
              {content}
            </button>
          ) : (
            <div key={attribute}>{content}</div>
          );
        })}
      </div>
      <dl>
        <div>
          <dt>
            <Stamp kind="raio" />
            Movimento
          </dt>
          <dd>{beast.move} m</dd>
        </div>
        <div>
          <dt>
            <Stamp kind="livro" />
            Complexidade máx.
          </dt>
          <dd>{complexity(beast.mind)}</dd>
        </div>
      </dl>
    </div>
  );
}

export function BeastMeter({
  resource,
  adjust,
  name,
}: {
  resource: NonNullable<InitiativeEntry["sceneResources"]>[number];
  adjust(delta: number): void;
  name: string;
}) {
  const { id, label, current, max } = resource;
  return (
    <div className="br-reserve" data-track={id}>
      <div>
        <div>
          <b>{label}</b>
          <span>
            {current} / {max}
          </span>
        </div>
        <div aria-hidden="true">
          {Array.from({ length: Math.min(24, Math.max(0, max)) }, (_, i) => (
            <i key={i} data-filled={i < current} />
          ))}
        </div>
      </div>
      {[-1, 1].map((delta) => (
        <button
          type="button"
          key={delta}
          disabled={delta < 0 && !current}
          aria-label={(delta < 0 ? "Diminuir " : "Aumentar ") + label + " de " + name}
          onClick={() => adjust(delta)}
        >
          {delta < 0 ? "−" : "+"}
        </button>
      ))}
    </div>
  );
}

export function AttackLine({
  name,
  roll,
  disabled,
}: {
  name: Attack;
  roll?: () => void;
  disabled?: boolean;
}) {
  const area = name === "Explosão elemental" || name === "Grito fúnebre";
  return (
    <div className="br-strike">
      {roll && !area ? (
        <button type="button" disabled={disabled} onClick={roll}>
          <Stamp kind="dado" />
          {name}
        </button>
      ) : (
        <b>
          <Stamp kind={area ? "chama" : "raio"} />
          {name}
        </b>
      )}
      <span>{attacks[name]}</span>
    </div>
  );
}

export function BeastAbilities({
  beast,
  entry,
  combat,
}: {
  beast: Beast;
  entry: InitiativeEntry;
  combat(): void;
}) {
  const chosen = entry.etmosCombatant ?? "Corpo";
  const bonus = { Corpo: beast.body, Mente: beast.mind, Alma: beast.soul }[chosen];
  return (
    <div className="br-abilities">
      <section>
        <h4>
          <Stamp kind="pena" />
          {beast.custom ? "Variante da mesa" : "Aptidões da criatura"}
        </h4>
        {beast.details && <p>{beast.details}</p>}
        {beast.combatant ? (
          <p>
            Combatente soma{" "}
            <b>
              {chosen} (+{bonus})
            </b>{" "}
            aos testes de ataque.
          </p>
        ) : (
          beast.optionalCombatant && (
            <p>Sem aptidão fixa. Para usar Combatente, escolha Corpo, Mente ou Alma na aba Combate.</p>
          )
        )}
      </section>
      <h4>{beast.optionalCombatant || !beast.combatant ? "Ataque sugerido" : "Ataques"} · defesa ineficaz</h4>
      {beast.attacks.map((name) => (
        <AttackLine key={name} name={name} />
      ))}
      <button type="button" className="br-return" onClick={combat}>
        <Stamp kind="chama" />
        Voltar ao combate
      </button>
    </div>
  );
}
