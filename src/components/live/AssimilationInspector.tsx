import { useState } from "react";
import { ChevronDown, Dices, Backpack, Shield, Star } from "lucide-react";
import { InstinctArt } from "../character/wizard/AssimilacaoScenes";
import { readAptitude } from "../dice/AssimilacaoPoolSelector";
import { AssimilationRuleText } from "../dice/AssimilationGlyph";
import { mutationByCode } from "@/lib/compendium/assimilacao";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import {
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  getAccumulatedMutationPressures,
  getAcquiredMutationLevels,
  type AssimilacaoSheetData,
  type AssimilacaoMutationItem,
  type AssimilacaoInstinctKey,
  type AssimilacaoAptitude,
} from "@/lib/systems/assimilacao";
import { grade, maxUses, qualities, uses } from "@/lib/systems/assimilacaoField";
import { gearRoll, locations, locationOf, strikeOf, tagsOf } from "@/lib/systems/assimilacaoGear";
import type { CharacterData, ThreatRatings } from "@/lib/v5/types";
import "./assim-inspector.css";

type Props = {
  char: Pick<CharacterData, "id" | "name" | "assimilationMemorialAt">;
  data: AssimilacaoSheetData;
};
const instinctName = (key: AssimilacaoInstinctKey) => ASSIMILACAO_INSTINCTS.find((i) => i.key === key)?.label;

function Equipment({ char, data }: Props) {
  const rows = data.equipment
    .flatMap((item) => {
      const strike = strikeOf(item);
      const protection =
        item.category === "Proteção" ||
        item.perfilArsenal?.categoria === "Proteção" ||
        tagsOf(item).some((t) => t === "Protetivo" || t === "Armadura");
      return strike || protection ? [{ item, strike, where: locationOf(item) }] : [];
    })
    .sort(
      (a, b) =>
        Number(a.where === "bag") - Number(b.where === "bag") || Number(!a.strike) - Number(!b.strike),
    );
  return (
    <>
      <h4>
        Armas e proteções <span>{rows.length}</span>
      </h4>
      {!rows.length && <p>Nenhuma arma ou proteção configurada na ficha.</p>}
      {rows.map(({ item, strike, where }) => {
        const quality = grade(item),
          left = uses(item);
        const locked = !!char.assimilationMemorialAt || !quality || left === 0;
        const roll = (damage: boolean) =>
          requestDiceRoll({ ...gearRoll(item, char.id, damage), characterName: char.name });
        return (
          <div key={item.id} className="ai-equipment" data-stowed={where === "bag"}>
            <div className="ai-caption">
              <b>{item.name}</b>
              <small>
                {where === "bag" ? <Backpack size={14} /> : !strike ? <Shield size={14} /> : null}
                {where === "body" ? "No corpo" : locations[where]}
              </small>
            </div>
            {strike && (
              <p>
                {instinctName(strike.instinct)} + Armas · {strike.range}
              </p>
            )}
            <div className="ai-tags">
              <span data-warning={!quality}>
                {qualities[quality]} · Q{quality}
              </span>
              {left != null && (
                <span data-warning={!left}>
                  {left}/{maxUses(item)} usos
                </span>
              )}
              {tagsOf(item).map((tag, i) => (
                <span key={i}>{tag}</span>
              ))}
            </div>
            {strike && (
              <div className="ai-rolls">
                <button type="button" disabled={locked} onClick={() => roll(false)}>
                  Atacar{" "}
                  <strong>
                    {data.instincts[strike.instinct]}d6 + {data.practices.armas}d10
                  </strong>
                </button>
                <button type="button" disabled={locked} onClick={() => roll(true)}>
                  {strike.die === "fixo" ? "Dano fixo" : "Rolar dano"}{" "}
                  <strong>
                    {strike.count}
                    {strike.die !== "fixo" && strike.die}
                  </strong>
                </button>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

function Archive({ data, char }: Props) {
  const cards = data.mutations;
  const pressures = getAccumulatedMutationPressures(cards);
  return (
    <>
      <h4>
        Arquivo biológico{" "}
        <span>
          {cards.length} {cards.length === 1 ? "carta" : "cartas"}
        </span>
      </h4>
      <div className="ai-caption">
        <span>
          Assimilação {data.assimilationPoints}/{data.assimilationLevel}
        </span>
        <span>Pressões {pressures}/10</span>
      </div>
      <meter aria-label="Pressões acumuladas" value={pressures} min={0} max={10} high={8} optimum={0} />
      {!char.assimilationMemorialAt && (
        <button
          type="button"
          className="ai-primary"
          onClick={() =>
            requestDiceRoll({
              characterId: char.id,
              characterName: char.name,
              label: "Teste de Assimilação",
              isAssimilationTest: true,
              assimD6: 0,
              assimD10: 1,
              assimD12: data.assimilationLevel,
              assimKeepAll: true,
              assimKeep: 1 + data.assimilationLevel,
            })
          }
        >
          <Dices size={17} /> Teste de Assimilação · 1d10 + {data.assimilationLevel}d12
        </button>
      )}
      {!cards.length && <p>Sem mutações adquiridas.</p>}
      <MutationStrips cards={cards} />
    </>
  );
}

export function MutationStrips({ cards }: { cards: AssimilacaoMutationItem[] }) {
  return (
    <>
      {cards.map((m) => {
        const card = mutationByCode.get(m.cardCode);
        const source = card?.name === m.name ? card : undefined;
        const levels = getAcquiredMutationLevels(m).flatMap((n) => source?.levels[n - 1] ?? []);
        return (
          <details key={m.id} className="ai-mutation" data-kind={m.category}>
            <summary>
              <strong>{m.cardCode || "✦"}</strong>
              <span>
                <b>{m.name}</b>
                <small>
                  {m.category}
                  {m.pressures > 0 && " · " + m.pressures + " de pressão"}
                </small>
              </span>
              <ChevronDown size={16} />
              {!!levels.length && (
                <span className="ai-tags">
                  {levels.map((l) => (
                    <span key={l.name}>{l.name}</span>
                  ))}
                </span>
              )}
            </summary>
            <div>
              <p>
                <AssimilationRuleText text={m.description || source?.description || "Sem descrição."} />
              </p>
              {levels.map((l) => (
                <section key={l.name}>
                  <b>{l.name}</b>
                  <p>
                    <AssimilationRuleText text={l.effect} />
                  </p>
                </section>
              ))}
              {m.appearanceNote && <p>{m.appearanceNote}</p>}
            </div>
          </details>
        );
      })}
    </>
  );
}

export function AssimilationInspector({ char, data, tab }: Props & { tab: string }) {
  const [instinct, pick] = useState<AssimilacaoInstinctKey>(data.favoriteRolls[0]?.instinct ?? "percepcao");
  const [skill, choose] = useState<AssimilacaoAptitude>(data.favoriteRolls[0]?.aptitude ?? "sobrevivencia");
  const aptitude = readAptitude(data, skill);
  const label = instinctName(instinct) + " + " + aptitude.label;
  const d6 = data.instincts[instinct],
    d10 = aptitude.value;
  const test = () =>
    requestDiceRoll({
      characterId: char.id,
      characterName: char.name,
      label,
      assimInstinct: instinct,
      assimAptitude: skill,
      assimD6: d6,
      assimD10: d10,
    });
  return (
    <div key={tab} className="ai-inspector">
      {tab === "Combate" ? (
        <Equipment char={char} data={data} />
      ) : tab === "Poderes / Rituais" ? (
        <Archive char={char} data={data} />
      ) : (
        <>
          <InstinctGrid
            instinct={instinct}
            skill={skill}
            pick={pick}
            choose={choose}
            ratings={{ ...data.instincts, ...data.practices, ...data.knowledges }}
          />
          {data.favoriteRolls.length > 0 && (
            <div className="ai-favorites">
              {data.favoriteRolls.map((f) => (
                <button
                  type="button"
                  key={f.instinct + f.aptitude}
                  onClick={() => {
                    pick(f.instinct);
                    choose(f.aptitude);
                  }}
                >
                  <Star size={14} />
                  {instinctName(f.instinct)} + {readAptitude(data, f.aptitude).label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            className="ai-primary"
            disabled={!!char.assimilationMemorialAt || !(d6 + d10)}
            onClick={test}
          >
            <Dices size={18} />
            <span>Rolar teste · {label}</span>
            <strong>
              {d6}d6 + {d10}d10
            </strong>
          </button>
        </>
      )}
    </div>
  );
}

export function FieldPocket(props: Props) {
  const [tab, select] = useState("Combate");
  const [open, setOpen] = useState(false);
  return (
    <details className="ai-pocket" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        Minificha <ChevronDown size={16} />
      </summary>
      {open && (
        <>
          <nav aria-label="Minificha">
            {["Combate", "Atributos", "Poderes / Rituais"].map((key, i) => (
              <button key={key} type="button" aria-pressed={tab === key} onClick={() => select(key)}>
                {["Combate", "Instintos", "Mutações"][i]}
              </button>
            ))}
          </nav>
          <AssimilationInspector {...props} tab={tab} />
        </>
      )}
    </details>
  );
}

export function InstinctGrid({
  instinct,
  skill,
  pick,
  choose,
  ratings,
}: {
  instinct?: AssimilacaoInstinctKey;
  skill?: AssimilacaoAptitude;
  pick: (key: AssimilacaoInstinctKey) => void;
  choose: (key: AssimilacaoAptitude) => void;
  ratings: ThreatRatings;
}) {
  return (
    <>
      <h4>
        Instintos <span>d6</span>
      </h4>
      <div className="ai-instincts">
        {ASSIMILACAO_INSTINCTS.map((i) => (
          <button key={i.key} type="button" aria-pressed={instinct === i.key} onClick={() => pick(i.key)}>
            <InstinctArt kind={i.key} />
            <strong>{ratings[i.key] ?? "—"}</strong>
            <span>{i.label}</span>
          </button>
        ))}
      </div>
      <div className="ai-skills">
        {(
          [
            ["Práticas", ASSIMILACAO_PRACTICES],
            ["Conhecimentos", ASSIMILACAO_KNOWLEDGES],
          ] as const
        ).map(([title, entries]) => (
          <section key={title}>
            <h4>
              {title} <span>d10</span>
            </h4>
            {entries.map(({ key, label }) => (
              <button key={key} type="button" aria-pressed={skill === key} onClick={() => choose(key)}>
                {label}
                <strong>{ratings[key] ?? "—"}</strong>
              </button>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
