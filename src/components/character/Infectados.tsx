import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid, List, Plus, Search, Download } from "lucide-react";
import type { CharacterData } from "@/lib/v5/types";
import { createCharacter } from "@/lib/firebase/characters";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useToast } from "@/components/ui/ToastProvider";
import { ASSIMILACAO_GENERATIONS, normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { VitalSigns } from "./VitalSigns";
import { useEntryEffects } from "./AssimEntryEffects";
import { fieldInput, livingStage, Mycelium } from "./AssimFieldTheme";
import "./infectados.css";

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export default function Infectados({
  campaignId,
  characters,
  master,
  uid,
  create,
  loading,
  pending,
  download,
  exporting,
}: {
  campaignId: string;
  characters: CharacterData[];
  master: boolean;
  uid?: string;
  create: () => void;
  loading: boolean;
  pending: boolean;
  download: () => void;
  exporting: boolean;
}) {
  const effects = useEntryEffects();
  const [filter, filterBy] = useState(""),
    [search, query] = useState(""),
    [list, toggle] = useState(false),
    [busy, setBusy] = useState(false);
  const router = useRouter(),
    { pushToast } = useToast();
  const root = "/c/" + campaignId + "/characters/";
  async function duplicate(c: CharacterData) {
    if (
      !uid ||
      busy ||
      (!master && c.userId !== uid) ||
      !window.confirm("Criar uma cópia de " + c.name + " nas suas fichas?")
    )
      return;
    setBusy(true);
    try {
      const id = await createCharacter({
        campaignId,
        userId: uid,
        isPrivate: c.isPrivate,
        name: "Cópia de " + c.name,
        playerName: c.userId === uid ? c.playerName : "",
        system: "assimilacao",
        concept: c.concept,
        initialCharacter: { avatarUrl: c.avatarUrl || "" },
        initialSystemData: { ...c.systemData },
      });
      router.push(root + id);
    } catch (error) {
      pushToast({ title: "Erro ao duplicar", description: formatFirebaseError(error), variant: "error" });
    } finally {
      setBusy(false);
    }
  }
  const found = characters
    .map((c) => ({ c, d: normalizeAssimilacaoData(c.systemData) }))
    .filter(
      ({ d, c }) =>
        (!filter || filter === d.geracao) &&
        fold([c.name, c.playerName, d.ocupacao].join(" ")).includes(fold(search.trim())),
    );
  const add = (
    <button className="ae-impact" disabled={pending} onClick={create}>
      <Plus size={18} />
      Novo Infectado
    </button>
  );
  return (
    <main {...fieldInput} className="infectados" data-edition="assimilacao" data-fx={effects.fx}>
      <header>
        <div>
          <small>
            Arquivo de campo / {characters.filter((c) => !c.assimilationMemorialAt).length} ativos
          </small>
          <h1>Infectados</h1>
        </div>
        <div className="inf-actions">
          {effects.control}
          {uid && characters.some((c) => c.userId === uid) && (
            <button onClick={download} disabled={exporting}>
              <Download size={16} />
              Exportar minhas fichas
            </button>
          )}
          {add}
        </div>
      </header>
      <nav aria-label="Filtrar fichas">
        <label>
          <Search size={17} />
          <input
            type="search"
            aria-label="Buscar infectado"
            placeholder="Nome, jogador ou ocupação"
            value={search}
            onChange={(e) => query(e.target.value)}
          />
        </label>
        <select aria-label="Geração" value={filter} onChange={(e) => filterBy(e.target.value)}>
          <option value="">Todas as gerações</option>
          {ASSIMILACAO_GENERATIONS.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <div className="inf-actions">
          <button aria-pressed={!list} onClick={() => toggle(false)}>
            <LayoutGrid size={15} />
            Mural
          </button>
          <button aria-pressed={list} onClick={() => toggle(true)}>
            <List size={15} />
            Lista
          </button>
        </div>
      </nav>
      {loading ? (
        <p role="status">Lendo prontuários…</p>
      ) : (
        <>
          {!found.length && (
            <p role="status">
              {characters.length
                ? "Nenhum prontuário corresponde à busca."
                : "Registre o primeiro Infectado da campanha."}
            </p>
          )}
          {[false, true].map((dead) => {
            const rows = found.filter(({ c }) => !!c.assimilationMemorialAt === dead);
            if (dead && !rows.length) return null;
            return (
              <section key={String(dead)}>
                {dead && <h2>Memorial</h2>}
                <div className="inf-grid" data-list={list}>
                  {rows.map(({ c, d }, index) => {
                    const age = d.notes.match(/^Idade: (.+)$/m)?.[1],
                      href = root + c.id,
                      own = c.userId === uid;
                    return (
                      <article key={c.id} data-memorial={dead} data-depth={livingStage(d.assimilationLevel)} style={{ "--arrival": Math.min(index, 4) * 15 + "ms" } as React.CSSProperties}>
                        <Link className="inf-profile" href={href}>
                          {!dead && <Mycelium level={d.assimilationLevel} />}
                          {c.avatarUrl ? (
                            <img alt="" src={c.avatarUrl} />
                          ) : (
                            <b>{c.name.slice(0, 1).toUpperCase()}</b>
                          )}
                          <div>
                            <small>
                              {d.geracao}
                              {age && " · " + age}
                            </small>
                            <h2>{c.name}</h2>
                            {d.ocupacao || "Infectado"}
                            {own ? " · Sua ficha" : c.playerName && " · " + c.playerName}
                          </div>
                        </Link>
                        <VitalSigns data={d} memorial={dead} />
                        <footer>
                          <Link className="ae-impact" href={href}>Abrir ficha</Link>
                          {!dead && (own || master) && (
                            <>
                              <Link href={href + "#editar"}>Editar</Link>
                              <button disabled={busy} onClick={() => duplicate(c)}>
                                Duplicar
                              </button>
                            </>
                          )}
                          <Link href={href + "#pdf"}>PDF</Link>
                        </footer>
                      </article>
                    );
                  })}
                  {!dead && <div className="inf-add">{add}</div>}
                </div>
              </section>
            );
          })}
        </>
      )}
    </main>
  );
}
