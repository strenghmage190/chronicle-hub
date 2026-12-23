"use client";
import {
  Plus,
  Trash2,
  WandSparkles,
  BookOpen,
  ShieldCheck,
  Flame,
  Gauge,
  Droplet,
  Stars,
  Leaf,
} from "lucide-react";
import { OrdemElementSymbol } from "@/components/rpg/OrdemElementSymbol";
import { safeUuid } from "@/lib/utils";
import { recipes, choices } from "@/lib/systems/etmosItems";
import { SYSTEM_PRESETS, type CompendiumItem as Item } from "@/lib/compendium/schema";
import {
  capacity,
  costOptions,
  cursePrices,
  refResult,
  refStages,
  sealedArtifact,
  sealRules,
  specialty,
} from "@/lib/compendium/forgeEffects";
import { validateDiceFormula } from "@/lib/dice/formula";

const titles = {
  ordem_paranormal: ["Influência do Outro Lado", Flame],
  beyonders: ["Reforja Arcana", Stars],
  etmos: ["Encantamento", WandSparkles],
  assimilacao: ["Artefato e desgaste", Leaf],
  vtm_v5: ["Sangue e rituais", Droplet],
  vtm_v20: ["Poderes e encantamentos", BookOpen],
  generic: ["Regras da mesa", Gauge],
} as const;

export function EffectSummary({ item }: { item: Item }) {
  const f = item.equipamento?.campos ?? {};
  const cap = capacity(item);
  const values = [
    f.Elemento,
    sealedArtifact(item) && "Grau " + (f.Grau || "3"),
    f.Receita,
    f.Gatilho,
    f.Passivo,
    f.Poder,
    item.duracao,
    item.alvoOuArea,
    cap !== null && cap + " cargas",
    ...item.custos.map((c) => c.quantidade + " " + c.recurso + " / " + c.porUsoOuTurno),
    ...item.instanciasDanoCura.map((x) => x.tipoInstancia + " · " + x.formula + " " + x.tipoDano),
    ...item.modificadores.map((x) => x.alvo + " " + x.valorOuCondicao + " · " + x.ativoQuando),
    ...cursePrices(item).map((x) => "Falha em " + x.trait + " · −" + x.cost + " SAN"),
  ].filter(Boolean);
  if (!values.length) return null;
  return (
    <div className="forge-summary" aria-live="polite">
      {values.map((v, i) => (
        <span key={i}>{v}</span>
      ))}
    </div>
  );
}

export function ForgeEffects({ item, patch }: { item: Item; patch: (p: Partial<Item>) => void }) {
  const sys = item.sistema;
  const [title, Icon] = titles[sys];
  const gear = item.equipamento ?? { campos: {}, modificacoes: [], maldicoes: [] };
  const f = gear.campos;
  const edit = (changes: Record<string, string>) =>
    patch({ equipamento: { ...gear, campos: { ...f, ...changes } } });
  const field = (label: string, opts?: string[]) => (
    <label key={label}>
      <span>{label}</span>
      {opts ? (
        <select
          className="input-dark"
          value={f[label] ?? ""}
          onChange={(e) => edit({ [label]: e.target.value })}
        >
          <option value="">Selecionar…</option>
          {opts.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      ) : (
        <input
          className="input-dark"
          value={f[label] ?? ""}
          maxLength={350}
          onChange={(e) => edit({ [label]: e.target.value })}
        />
      )}
    </label>
  );
  const cost = costOptions[sys][0];
  const sealed = sealedArtifact(item);
  const recipe = recipes.find((r) => r[0] === f.Receita);
  const remove = (label: string, fn: () => void) => (
    <button className="forge-delete" type="button" aria-label={"Remover " + label} onClick={fn}>
      <Trash2 size={16} />
    </button>
  );
  return (
    <div className="forge-effects">
      <h3>
        <Icon size={20} />
        {title}
      </h3>
      {sys === "ordem_paranormal" && (
        <>
          <div className="forge-elements">
            {["Sangue", "Conhecimento", "Energia", "Morte", "Medo"].map((el) => (
              <button
                type="button"
                key={el}
                aria-pressed={f.Elemento === el}
                onClick={() => edit({ Elemento: f.Elemento === el ? "" : el })}
              >
                <span aria-hidden>
                  <OrdemElementSymbol element={el} />
                </span>
                {el}
              </button>
            ))}
          </div>
          <p>
            O elemento identifica o item. Em Melhorias, escolha maldições para armas, proteções ou acessórios.
            Itens especiais têm regras próprias.
          </p>
          {cursePrices(item).map((x) => (
            <p key={x.element}>
              {x.element} · Falhou em {x.trait}? Perca {x.cost} SAN no inventário.
            </p>
          ))}
        </>
      )}
      {sys === "vtm_v5" && (
        <p>
          O teste de Despertar pode aumentar a Fome. Confira as condições de alimentação e a Potência do
          Sangue antes de usar uma bolsa.
        </p>
      )}
      {sys === "vtm_v20" && (
        <p>O custo por uso respeita o limite da Geração. Confira o sangue já gasto neste turno.</p>
      )}
      {sys === "assimilacao" && (
        <p>
          Escolha as características em Melhorias. Para dano por símbolos, use uma pilha como 2d10. O desgaste
          por uso é opcional.
        </p>
      )}
      {sys === "etmos" && (
        <>
          <div className="forge-fields">
            <label>
              <span>Receita</span>
              <select
                className="input-dark"
                value={f.Receita ?? ""}
                onChange={(e) => {
                  const campos: Record<string, string> = {
                    ...f,
                    Receita: e.target.value,
                    "Custo de recurso": String(choices(e.target.value)[0]),
                  };
                  delete campos["Cargas restantes"];
                  patch({ equipamento: { ...gear, campos } });
                }}
              >
                <option value="">Encantamento livre</option>
                {recipes.map(([name]) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            {recipe && (
              <label>
                <span>Estresse por uso</span>
                <select
                  className="input-dark"
                  value={f["Custo de recurso"]}
                  onChange={(e) => edit({ "Custo de recurso": e.target.value })}
                >
                  {choices(recipe[0]).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {recipe && (
            <p>
              {recipe[1]} PP · Módulos, p. {recipe[2]} · Item pronto. A preparação de um novo encantamento
              acontece na oficina.
            </p>
          )}
        </>
      )}
      {sealed && (
        <p>
          <ShieldCheck size={16} /> Selamento · {sealRules[f.Grau || "3"]} · Vontade + Ocultismo. Isole o
          local e prepare o material de oposição. Defina poder, preço e ritual em Melhorias.
        </p>
      )}
      <div className="forge-fields">
        {specialty[sys].map((k) => field(k))}
        {sys === "assimilacao" && field("Desgaste por uso", ["Não", "Sim"])}
      </div>
      {sys === "beyonders" && (
        <details>
          <summary>Etapas da reforja · {refResult(f)}</summary>
          <p>
            Registre a resolução de cada fase com o Mestre. Resultado sugerido conforme o livro 0.982S, pp.
            299–302.
          </p>
          <div className="forge-fields">
            {field("DT do projeto")}
            {field("Criações do diagrama")}
          </div>
          <p>Com 3 criações, some um dado à sintonia. A partir de 6, pode repetir um 1 na fusão.</p>
          {refStages.map((k, i) => (
            <div key={k} className="forge-phase">
              {field(k, ["Sucesso", "Crítico", "Falha", ...(i === 2 ? ["Explosão"] : [])])}
              <p>
                {
                  [
                    "Raciocínio + Ocultismo. Ao falhar, aborte ou force com 1d3 de dano à Sanidade e 1 Corrupção nesta forja.",
                    "Inteligência + Engenharia ou Ciências. Uma falha reduz a durabilidade ou aumenta o custo dos materiais.",
                    "Destreza ou Força + Ofícios. Acumule sucessos até a DT. Um 1 natural no d10 causa explosão e dano de fogo igual à DT.",
                    "Prontidão + Ofícios. Uma falha deixa um defeito ou maldição menor.",
                  ][i]
                }
              </p>
            </div>
          ))}
          {field("Sucessos da fusão")}
          {refResult(f).startsWith("Obra-Prima") && field("Afixo mágico")}
          <button
            type="button"
            onClick={() =>
              edit(
                Object.fromEntries([...refStages, "Sucessos da fusão", "Afixo mágico"].map((k) => [k, ""])),
              )
            }
          >
            Reiniciar etapas
          </button>
        </details>
      )}
      <h3>
        <WandSparkles size={18} />
        Ativação
      </h3>
      <div className="forge-fields">
        {field("Gatilho")}
        {field("Passivo")}
        {field("Poder")}
        <label>
          <span>Duração</span>
          <input
            className="input-dark"
            placeholder="Até o fim da cena"
            value={item.duracao}
            onChange={(e) => patch({ duracao: e.target.value })}
          />
        </label>
        <label>
          <span>Alvo ou área</span>
          <input
            className="input-dark"
            value={item.alvoOuArea}
            onChange={(e) => patch({ alvoOuArea: e.target.value })}
          />
        </label>
        {!recipe && (
          <label>
            <span>Carga máxima</span>
            <input
              className="input-dark"
              type="number"
              min={1}
              max={999}
              placeholder="Sem limite"
              value={f["Carga máxima"] ?? ""}
              onChange={(e) => edit({ "Carga máxima": e.target.value })}
            />
          </label>
        )}
      </div>
      {item.custos.map((x, i) => {
        const update = (v: Partial<typeof x>) =>
          patch({ custos: item.custos.map((c) => (c === x ? { ...x, ...v } : c)) });
        return (
          <div className="forge-row" key={x.id}>
            {sys === "generic" ? (
              <label>
                <span>Barra da ficha</span>
                <input
                  className="input-dark"
                  value={x.recurso}
                  onChange={(e) => update({ recurso: e.target.value })}
                />
              </label>
            ) : (
              <strong>
                {x.recurso} · {x.porUsoOuTurno}
              </strong>
            )}
            <label>
              <span>Custo</span>
              <input
                className="input-dark"
                type="number"
                min={0}
                max={sys === "vtm_v5" ? 5 : 999}
                value={x.quantidade}
                onChange={(e) => update({ quantidade: Number(e.target.value) })}
              />
            </label>
            {remove("custo " + (i + 1), () => patch({ custos: item.custos.filter((c) => c !== x) }))}
          </div>
        );
      })}
      {item.instanciasDanoCura.map((x, i) => {
        const update = (v: Partial<typeof x>) =>
          patch({ instanciasDanoCura: item.instanciasDanoCura.map((c) => (c === x ? { ...x, ...v } : c)) });
        return (
          <div className="forge-row" key={x.id}>
            <label>
              <span>Efeito</span>
              <select
                className="input-dark"
                value={x.tipoInstancia}
                onChange={(e) => update({ tipoInstancia: e.target.value === "cura" ? "cura" : "dano" })}
              >
                <option value="dano">Dano</option>
                <option value="cura">Cura</option>
              </select>
            </label>
            <label>
              <span>Fórmula</span>
              <input
                className="input-dark"
                value={x.formula}
                aria-invalid={!validateDiceFormula(x.formula).valid}
                onChange={(e) => update({ formula: e.target.value })}
              />
            </label>
            <label>
              <span>Tipo</span>
              <input
                className="input-dark"
                value={x.tipoDano}
                onChange={(e) => update({ tipoDano: e.target.value })}
              />
            </label>
            {remove("efeito " + (i + 1), () =>
              patch({ instanciasDanoCura: item.instanciasDanoCura.filter((c) => c !== x) }),
            )}
          </div>
        );
      })}
      {item.modificadores.map((x, i) => {
        const update = (v: Partial<typeof x>) =>
          patch({ modificadores: item.modificadores.map((c) => (c === x ? { ...x, ...v } : c)) });
        return (
          <div className="forge-row" key={x.id}>
            <label>
              <span>Modificar</span>
              <select
                className="input-dark"
                value={x.alvoTipo}
                onChange={(e) => update({ alvoTipo: e.target.value as typeof x.alvoTipo, alvo: "" })}
              >
                <option value="atributo">Atributo</option>
                <option value="pericia">Perícia</option>
                <option value="condicao">Condição</option>
                <option value="defesa">Defesa</option>
                <option value="resistencia_dano">Resistência</option>
              </select>
            </label>
            <label>
              <span>Alvo</span>
              <input
                list={"forge-target-" + i}
                className="input-dark"
                value={x.alvo}
                onChange={(e) => update({ alvo: e.target.value })}
              />
              <datalist id={"forge-target-" + i}>
                {(x.alvoTipo === "atributo"
                  ? SYSTEM_PRESETS[sys].attributes
                  : x.alvoTipo === "pericia"
                    ? SYSTEM_PRESETS[sys].skills
                    : []
                ).map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </datalist>
            </label>
            <label>
              <span>Valor ou condição</span>
              <input
                className="input-dark"
                value={x.valorOuCondicao}
                onChange={(e) => update({ valorOuCondicao: e.target.value })}
              />
            </label>
            <label>
              <span>Enquanto</span>
              <select
                className="input-dark"
                value={x.ativoQuando}
                onChange={(e) => update({ ativoQuando: e.target.value as typeof x.ativoQuando })}
              >
                <option value="equipado">Equipado</option>
                <option value="ativo">Ativo</option>
                <option value="sempre">Sempre</option>
              </select>
            </label>
            {remove("modificador " + (i + 1), () =>
              patch({ modificadores: item.modificadores.filter((c) => c !== x) }),
            )}
          </div>
        );
      })}
      <div className="forge-add">
        {cost && !item.custos.length && !recipe && (
          <button
            type="button"
            onClick={() =>
              patch({ custos: [{ id: safeUuid(), recurso: cost, quantidade: 1, porUsoOuTurno: "uso" }] })
            }
          >
            <Plus size={15} />
            Custo
          </button>
        )}
        <button
          type="button"
          disabled={item.instanciasDanoCura.length >= 20}
          onClick={() =>
            patch({
              instanciasDanoCura: [
                ...item.instanciasDanoCura,
                {
                  id: safeUuid(),
                  tipoInstancia: "dano",
                  formula: sys === "assimilacao" ? "1d10" : "1",
                  tipoDano: SYSTEM_PRESETS[sys].damageTypes[0] || "Geral",
                  ignoraResistencia: false,
                  multiplicaCritico: false,
                  escalonamento: "",
                },
              ],
            })
          }
        >
          <Plus size={15} />
          Dano ou cura
        </button>
        <button
          type="button"
          disabled={item.modificadores.length >= 30}
          onClick={() =>
            patch({
              modificadores: [
                ...item.modificadores,
                {
                  id: safeUuid(),
                  alvoTipo: "atributo",
                  alvo: item.rolagem.atributo || SYSTEM_PRESETS[sys].attributes[0],
                  valorOuCondicao: "+1",
                  ativoQuando: "equipado",
                },
              ],
            })
          }
        >
          <Plus size={15} />
          Modificador
        </button>
      </div>
      <p>
        O inventário desconta custos por uso e calcula dano e cura. Aplique o resultado ao alvo após conferir
        a resistência. Ajustes numéricos de atributo e perícia entram nos ataques compatíveis do Arsenal.
        Outras condições são lembretes.
      </p>
    </div>
  );
}
