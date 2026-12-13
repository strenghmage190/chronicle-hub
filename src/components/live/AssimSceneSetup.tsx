import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { initiativeOptions, prepareInitiative, type InitiativeMethod } from "@/lib/systems/sceneInitiative";
import type { CampaignInitiativeState, CharacterData, InitiativeEntry, NpcPublic } from "@/lib/v5/types";
import { safeUuid } from "@/lib/utils";

type Props = {
  source: CampaignInitiativeState;
  characters: CharacterData[];
  npcs: NpcPublic[];
  close(): void;
  save(next: CampaignInitiativeState): Promise<void>;
};

export function AssimSceneSetup({ source, characters, npcs, close, save }: Props) {
  const [name, setName] = useState(source.sceneName);
  const [method, setMethod] = useState<InitiativeMethod>(source.entries.length ? "manual" : "players");
  const [rows, setRows] = useState(() =>
    prepareInitiative(source.entries, characters, "assimilacao", "manual"),
  );
  const [query, search] = useState("");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const original = new Set(source.entries.map((e) => e.id));
  const pc = characters
    .filter((c) => (!c.system || c.system === "assimilacao") && !c.assimilationMemorialAt)
    .map((c) => ({ name: c.name, kind: "pc" as const, characterId: c.id }));
  const npc = npcs
    .filter((n) => n.visibilityState !== "hidden")
    .map((n) => ({ name: n.name, kind: "npc" as const, npcId: n.id }));
  type Candidate = (typeof pc)[number] | (typeof npc)[number] | { name: string; kind: "other" };
  const included = (item: Candidate) =>
    rows.some((e) =>
      item.kind === "pc" && e.characterId
        ? item.characterId === e.characterId
        : item.kind === "npc" && e.npcId
          ? item.npcId === e.npcId
          : e.name.toLocaleLowerCase() === item.name.toLocaleLowerCase(),
    );
  const remaining = 60 - rows.length;
  function arrange(entries: InitiativeEntry[], mode = method) {
    setMethod(mode);
    setRows(prepareInitiative(entries, characters, "assimilacao", mode));
  }
  function add(items: Candidate[]) {
    const additions = items
      .filter((item) => !included(item))
      .map((item) => ({
        ...item,
        id: safeUuid(),
        initiative: 10,
        conditions: [],
        notes: "",
      }));
    if (additions.length <= remaining) arrange([...rows, ...additions]);
  }
  function move(index: number, to: number) {
    const next = [...rows];
    next[to] = { ...rows[index], initiative: rows[to].initiative };
    next[index] = { ...rows[to], initiative: rows[index].initiative };
    arrange(next, "manual");
  }
  async function confirm() {
    setBusy(true);
    const current = source.active ? source.entries[source.turnIndex]?.id : undefined;
    try {
      await save({
        ...source,
        sceneName: name.trim() || source.sceneName,
        entries: rows,
        turnIndex: Math.max(
          0,
          rows.findIndex((r) => r.id === current),
        ),
      });
      close();
    } catch {
      setError("Não foi possível salvar. Confira se a cena mudou em outra tela e tente novamente.");
      setBusy(false);
    }
  }
  const available = pc.filter((item) => !included(item));
  return (
    <Modal
      open
      title="Preparar iniciativa"
      maxWidthClass="max-w-4xl"
      onClose={() => {
        if (!busy) close();
      }}
      footer={
        <div className="field-save">
          <span>
            {source.active
              ? "A cena está ao vivo. O turno atual será mantido."
              : "Confirme a ordem e depois use “Mostrar aos jogadores”."}
          </span>
          <button className="btn-ghost-glass" disabled={busy} onClick={close}>
            Cancelar
          </button>
          <button className="btn-accent" disabled={!rows.length || busy} onClick={confirm}>
            {busy ? "Salvando…" : "Confirmar ordem"}
          </button>
        </div>
      }
    >
      <fieldset disabled={busy} className="field-setup">
        <label>
          Nome da cena
          <input
            className="input-dark"
            maxLength={160}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <div className="field-method" role="group" aria-label="Prioridade">
          {initiativeOptions("assimilacao").map(([value, label]) => (
            <button
              key={value}
              className="btn-ghost-glass"
              aria-pressed={method === value}
              onClick={() => arrange(rows, value)}
            >
              {label}
            </button>
          ))}
        </div>
        <section>
          <h3>Participantes</h3>
          <input
            type="search"
            className="input-dark"
            placeholder="Buscar Infectado ou NPC"
            aria-label="Buscar participante"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <div className="field-choices chronicle-scroll">
            {available.length > 0 && (
              <button
                className="btn-ghost-glass"
                disabled={available.length > remaining}
                onClick={() => add(available)}
              >
                Incluir todos os Infectados ({available.length})
              </button>
            )}
            {[...pc, ...npc]
              .filter((item) => item.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
              .map((item) => (
                <button
                  key={item.kind + (item.kind === "pc" ? item.characterId : item.npcId)}
                  disabled={!remaining || included(item)}
                  onClick={() => add([item])}
                >
                  <span>{item.name}</span>
                  <small>{item.kind === "pc" ? "Infectado" : "NPC"}</small>
                  {included(item) ? "✓" : <Plus size={16} />}
                </button>
              ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (custom.trim() && remaining) {
                add([{ name: custom.trim(), kind: "other" }]);
                setCustom("");
              }
            }}
          >
            <input
              className="input-dark"
              maxLength={100}
              placeholder="Outro participante ou perigo"
              aria-label="Outro participante ou perigo"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
            />
            <button
              className="btn-ghost-glass"
              disabled={!remaining || !custom.trim() || included({ name: custom.trim(), kind: "other" })}
              aria-label="Adicionar participante"
            >
              <Plus size={17} />
            </button>
          </form>
        </section>
        <section>
          <h3>Ordem de ação · {rows.length}/60</h3>
          {!rows.length && <p>Escolha quem participa da cena para montar a ordem.</p>}
          <ol className="chronicle-scroll">
            {rows.map((r, i) => (
              <li key={r.id}>
                <span className="font-mono-num">{i + 1}</span>
                <strong>{r.name}</strong>
                <input
                  type="number"
                  className="input-dark"
                  aria-label={"Iniciativa de " + r.name}
                  value={r.initiative}
                  onChange={(e) =>
                    arrange(
                      rows.map((x) =>
                        x.id === r.id ? { ...x, initiative: Math.trunc(Number(e.target.value)) } : x,
                      ),
                      "manual",
                    )
                  }
                />
                <button aria-label={"Subir " + r.name} disabled={!i} onClick={() => move(i, i - 1)}>
                  <ArrowUp size={16} />
                </button>
                <button
                  aria-label={"Descer " + r.name}
                  disabled={i === rows.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  <ArrowDown size={16} />
                </button>
                {!original.has(r.id) && (
                  <button
                    aria-label={"Retirar " + r.name}
                    onClick={() => setRows(rows.filter((x) => x.id !== r.id))}
                  >
                    <X size={16} />
                  </button>
                )}
              </li>
            ))}
          </ol>
          {error && <p role="alert">{error}</p>}
        </section>
      </fieldset>
    </Modal>
  );
}
