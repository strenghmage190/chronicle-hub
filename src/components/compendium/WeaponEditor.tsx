import {
  ammunitionMods,
  armorMods,
  curseElement,
  curseGroups,
  firearmMods,
  meleeMods,
} from "@/lib/compendium/ordemGear";
import { useMemo, useState, type FormEvent } from "react";
import { Anvil, Axe, Backpack, Minus, Plus, Shield, Swords } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import {
  CompendiumItemSchema,
  SYSTEM_PRESETS,
  type CompendiumItem,
} from "@/lib/compendium/schema";
import { getOfficialCompendiumItems } from "@/lib/compendium/officialCatalog";
import { createWeapon } from "@/lib/compendium/weapons";
import {
  convertArmoredDamage,
  forgeItem,
  gearFields,
  gearKind,
  gearKinds,
  gearStats,
  gearSummary,
  gearTemplates,
  modifications,
} from "@/lib/compendium/arsenal";

export function GearCard({ item }: { item: CompendiumItem }) {
  const [incoming, setIncoming] = useState(0);
  const armor = Number(item.equipamento?.campos.Armadura ?? 0);
  const converted = convertArmoredDamage(incoming, armor);
  const kind = gearKind(item),
    Icon = item.icone === "Axe" ? Axe : kind === "Arma" ? Swords : kind === "Proteção" ? Shield : Backpack;
  return (
    <div className="min-w-0 space-y-2 break-words">
      <div className="flex items-center gap-2 text-[var(--accent-muted)]">
        <Icon size={18} aria-hidden />
        {item.categoria}
      </div>
      <strong className="block font-display text-xl">
        {item.nome || "Sem nome"}
      </strong>
      <p className="font-mono-num text-sm">{gearSummary(item)}</p>
      {!!item.equipamento && (
        <p className="text-xs">
          {[
            ...item.equipamento.modificacoes,
            ...item.equipamento.maldicoes,
          ].join(" · ")}
        </p>
      )}
      {item.sistema === "vtm_v5" && kind === "Proteção" && armor > 0 && (
        <div>
          <label>
            Dano agravado elegível
            <input
              className="input-dark min-w-0 w-16"
              type="number"
              min={0}
              value={incoming}
              onChange={(e) => setIncoming(Math.max(0, Number(e.target.value)))}
            />
          </label>
          <p className="font-mono-num text-sm">
            {converted.aggravated} agravado · {converted.superficial}{" "}
            superficial
          </p>
        </div>
      )}
      {!!item.tags.length && <p className="text-xs">{item.tags.join(" · ")}</p>}
    </div>
  );
}

const options = (values: string[]) =>
  values.map((value) => ({ label: value, value }));
const tagOptions = {
  vtm_v5: [
    "Estaca",
    "Incendiária",
    "Silenciada",
    "Duas mãos",
    "Perfura armadura",
  ],
  vtm_v20: [],
  ordem_paranormal: [],
  generic: [],
  assimilacao: [
    "Improvisado",
    "Quebradiço",
    "Barulhento",
    "Pesado",
    "Letal",
    "Ocultável",
    "Munição escassa",
    "Protetor",
    "Incendiário",
  ],
  beyonders: ["Prata", "Sagrado", "Não-Letal", "Frágil", "Cruel", "Silenciosa"],
};
function MultiChips({
  label,
  values,
  selected,
  change,
}: {
  label: string;
  values: string[];
  selected: string[];
  change: (v: string[]) => void;
}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="flex flex-wrap gap-1">
        {values.map((v) => (
          <button
            type="button"
            key={v}
            aria-pressed={selected.includes(v)}
            className="codex-filter min-h-11"
            onClick={() =>
              change(
                selected.includes(v)
                  ? selected.filter((x) => x !== v)
                  : [...selected, v],
              )
            }
          >
            {v}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function WeaponEditor({
  initial,
  isNew,
  storyteller,
  onSave,
  onClose,
  sheet = false,
}: {
  initial: CompendiumItem;
  isNew: boolean;
  storyteller: boolean;
  sheet?: boolean;
  onSave: (item: CompendiumItem, share: boolean) => Promise<void>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [share, setShare] = useState(false);
  const [saving, setSaving] = useState(false);
  const [extra, setExtra] = useState("");
  const sys = draft.sistema,
    kind = gearKind(draft) ?? "Item",
    w = draft.arma;
  const gear = draft.equipamento ?? {
    campos: {},
    modificacoes: [],
    maldicoes: [],
  };
  const numericFields = [
    "Pente",
    "Cadência",
    "Armadura",
    "Absorção",
    "Espaços",
    "Nível de acesso",
    "Espiritualidade",
    "Quantidade",
    "Cargas",
    "Munição atual",
  ];
  const fields = gear.campos,
    spec = gearFields(sys, kind),
    roll = draft.rolagem,
    preset = SYSTEM_PRESETS[sys];
  const patch = (p: Partial<CompendiumItem>) =>
    setDraft((prev) => ({ ...prev, ...p }));
  const field = (key: string, value: string) =>
    patch({ equipamento: { ...gear, campos: { ...fields, [key]: value } } });
  const molds = useMemo(
    () =>
      gearTemplates(sys, getOfficialCompendiumItems(sys)).filter(
        (i) => gearKind(i) === kind,
      ),
    [sys, kind],
  );
  const rollPatch = (p: Partial<typeof roll>) =>
    patch({ rolagem: { ...roll, ...p } });
  const number = (
    label: string,
    value: number,
    min: number,
    max: number,
    change: (n: number) => void,
    step = 1,
  ) => (
    <fieldset className="min-w-0">
      <legend>{label}</legend>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="btn-ghost-glass min-h-11 min-w-11"
          aria-label={"Diminuir " + label}
          disabled={value <= min}
          onClick={() => change(Math.max(min, value - step))}
        >
          <Minus size={15} />
        </button>
        <input
          aria-label={label}
          className="input-dark min-w-0 w-20 text-center"
          type="number"
          min={min}
          max={max}
          step={step}
          required
          value={value}
          onChange={(e) => change(Number(e.target.value))}
        />
        <button
          type="button"
          className="btn-ghost-glass min-h-11 min-w-11"
          aria-label={"Aumentar " + label}
          disabled={value >= max}
          onClick={() => change(Math.min(max, value + step))}
        >
          <Plus size={15} />
        </button>
      </div>
    </fieldset>
  );
  const input = (
    label: string,
    value: string,
    change: (s: string) => void,
    required = false,
  ) => (
    <label>
      {label}
      <input
        className="input-dark"
        required={required}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      if (sys === "ordem_paranormal" && gearStats(draft).tier > 4)
        throw new Error("As modificações ultrapassam a categoria IV.");
      if (
        fields.Classe === "Artefato Selado" &&
        ["Poder contido", "Selamento", "Preço vivo"].some(
          (key) => !fields[key]?.trim(),
        )
      )
        throw new Error("Informe poder, preço vivo e método de selamento.");
      if (sys === "ordem_paranormal") {
        const selected = new Set(gear.maldicoes.map(curseElement));
        if (
          [
            ["Sangue", "Conhecimento"],
            ["Conhecimento", "Energia"],
            ["Energia", "Morte"],
            ["Morte", "Sangue"],
          ].some(([a, b]) => selected.has(a) && selected.has(b))
        )
          throw new Error(
            "Maldições de elementos opressores são incompatíveis.",
          );
        if (
          gear.modificacoes.includes("Reforçada") &&
          gear.modificacoes.includes("Discreta")
        )
          throw new Error("Escolha entre proteção reforçada e discreta.");
      }
      const parsed = CompendiumItemSchema.parse({
        ...draft,
        nome: draft.nome.trim(),
        tags: draft.tags.map((t) => t.trim()).filter(Boolean),
      });
      await onSave(parsed, share);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setSaving(false);
    }
  }
  const close = () => {
    if (!saving) onClose();
  };
  return (
    <Modal
      open
      onClose={close}
      title="Forja de armas e itens"
      emblem={<Anvil aria-hidden />}
      maxWidthClass="max-w-5xl"
    >
      <form
        onSubmit={submit}
        className="grid min-w-0 gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      >
        <div className="compendium-filter-fields grid min-w-0 gap-3">
          <ChoiceChips
            label="Tipo"
            value={kind}
            choices={options(gearKinds)}
            onChange={(value) => {
              if (value === kind) return;
              const next = forgeItem(sys, gearKinds.find((k) => k === value)!);
              setDraft((prev) => {
                const copy = {
                  ...prev,
                  categoria: next.categoria,
                  icone: next.icone,
                  rolagem: next.rolagem,
                  equipamento: next.equipamento,
                };
                if (next.arma) copy.arma = next.arma;
                else delete copy.arma;
                return copy;
              });
            }}
          />
          {isNew && (
            <ChoiceChips
              label="Molde"
              choices={molds.map((item) => ({
                value: item.id,
                label: item.nome,
              }))}
              onChange={(id) => {
                const model = molds.find((i) => i.id === id);
                if (model)
                  setDraft({
                    ...structuredClone(model),
                    id: draft.id,
                    origem: "homebrew",
                    isVisibleToPlayers: draft.isVisibleToPlayers ?? true,
                  });
              }}
            />
          )}
          {input("Nome", draft.nome, (nome) => patch({ nome }), true)}
          {Object.entries({
            ...spec,
            ...Object.fromEntries(
              Object.keys(fields)
                .filter((k) => !(k in spec))
                .map((k) => [k, null]),
            ),
          }).map(([key, values]) => (
            <div key={key}>
              {values ? (
                <ChoiceChips
                  label={key}
                  choices={options(values)}
                  value={fields[key]}
                  onChange={(v) => field(key, v)}
                />
              ) : numericFields.includes(key) ? (
                number(
                  key,
                  Number(fields[key] || (key === "Quantidade" ? 1 : 0)),
                  key === "Quantidade" ? 1 : 0,
                  999,
                  (n) => field(key, String(n)),
                  key === "Espaços" && sys === "beyonders" ? 0.5 : 1,
                )
              ) : (
                input(
                  key,
                  fields[key] ?? "",
                  (v) => field(key, v),
                  fields.Classe === "Artefato Selado" &&
                    ["Preço vivo", "Selamento", "Poder contido"].includes(key),
                )
              )}
            </div>
          ))}
          {sys === "generic" && (
            <div>
              {input("Novo campo", extra, setExtra)}
              <button
                type="button"
                className="codex-filter"
                disabled={!extra.trim() || extra.trim() in fields}
                onClick={() => {
                  field(extra.trim(), "");
                  setExtra("");
                }}
              >
                Adicionar campo
              </button>
            </div>
          )}
          {kind === "Arma" && !w && (
            <button
              className="codex-filter min-h-11"
              type="button"
              onClick={() => patch({ arma: createWeapon(sys).arma })}
            >
              Definir perfil de dano
            </button>
          )}
          {w && (
            <>
              {sys === "ordem_paranormal" ? (
                <ChoiceChips
                  label="Alcance"
                  value={draft.alcance}
                  choices={options([
                    "Adjacente",
                    "Curto",
                    "Médio",
                    "Longo",
                    "Extremo",
                  ])}
                  onChange={(alcance) => patch({ alcance })}
                />
              ) : (
                input("Alcance", draft.alcance, (alcance) => patch({ alcance }))
              )}
              {sys === "generic" ? (
                input("Atributo", roll.atributo, (atributo) =>
                  rollPatch({ atributo }),
                )
              ) : (
                <ChoiceChips
                  label="Atributo"
                  value={roll.atributo}
                  choices={options(preset.attributes)}
                  onChange={(atributo) => rollPatch({ atributo })}
                />
              )}
              {sys === "generic" || sys === "beyonders" ? (
                input("Perícia", roll.pericia, (pericia) =>
                  rollPatch({ pericia }),
                )
              ) : (
                <ChoiceChips
                  label={sys === "assimilacao" ? "Prática" : "Perícia"}
                  value={roll.pericia}
                  choices={options(
                    sys.startsWith("vtm")
                      ? [
                          "Briga",
                          "Armas Brancas",
                          "Armas de Fogo",
                          sys === "vtm_v20" ? "Esportes" : "Atletismo",
                        ]
                      : sys === "ordem_paranormal"
                        ? ["Luta", "Pontaria"]
                        : preset.skills,
                  )}
                  onChange={(pericia) => rollPatch({ pericia })}
                />
              )}
              {sys === "generic" &&
                input("Fórmula de ataque", roll.formulaDados, (formulaDados) =>
                  rollPatch({ formulaDados }),
                )}
              {["ordem_paranormal", "generic", "beyonders"].includes(sys)
                ? input(
                    "Fórmula de dano",
                    w.formula,
                    (formula) => patch({ arma: { ...w, formula } }),
                    true,
                  )
                : number(
                    sys === "vtm_v5" ? "Modificador de dano" : "Dano base",
                    w.danoBase,
                    0,
                    sys === "vtm_v5" ? 4 : 50,
                    (danoBase) => patch({ arma: { ...w, danoBase } }),
                  )}
              {(sys === "vtm_v20" || sys === "ordem_paranormal") && (
                <label>
                  <input
                    type="checkbox"
                    checked={w.somaForca}
                    onChange={(e) =>
                      patch({ arma: { ...w, somaForca: e.target.checked } })
                    }
                  />{" "}
                  Somar Força ao dano
                </label>
              )}
              <ChoiceChips
                label="Tipo de dano"
                value={w.tipoDano}
                choices={options(preset.damageTypes)}
                onChange={(tipoDano) => patch({ arma: { ...w, tipoDano } })}
              />
              {number("Bônus de ataque", roll.bonusFixo, -50, 50, (bonusFixo) =>
                rollPatch({ bonusFixo }),
              )}
              {sys === "ordem_paranormal" && (
                <>
                  {number(
                    "Margem de ameaça",
                    roll.margemCritico,
                    2,
                    20,
                    (margemCritico) => rollPatch({ margemCritico }),
                  )}
                  {number(
                    "Multiplicador crítico",
                    roll.multiplicadorCritico,
                    2,
                    5,
                    (multiplicadorCritico) =>
                      rollPatch({ multiplicadorCritico }),
                  )}
                </>
              )}
            </>
          )}
          {sys === "ordem_paranormal" && (
            <>
              {(w ||
                kind === "Proteção" ||
                /munição|munições/i.test(fields.Classe || draft.subcategoria) ||
                /câmera de aura/i.test(draft.nome)) && (
                <MultiChips
                  label="Modificações"
                  values={
                    kind === "Proteção"
                      ? armorMods
                      : !w && /câmera de aura/i.test(draft.nome)
                        ? ["Lente de Revelação"]
                        : !w
                          ? ammunitionMods
                          : fields.Classe === "Fogo"
                            ? firearmMods
                            : fields.Classe
                              ? meleeMods
                              : modifications
                  }
                  selected={gear.modificacoes}
                  change={(modificacoes) =>
                    patch({ equipamento: { ...gear, modificacoes } })
                  }
                />
              )}
              {Object.entries(curseGroups[kind]).map(([element, values]) => (
                <MultiChips
                  key={element}
                  label={"Maldições de " + element}
                  values={values}
                  selected={gear.maldicoes}
                  change={(maldicoes) =>
                    patch({ equipamento: { ...gear, maldicoes } })
                  }
                />
              ))}
            </>
          )}
          {!!tagOptions[sys].length && (
            <MultiChips
              label="Tags"
              values={tagOptions[sys]}
              selected={draft.tags}
              change={(tags) => patch({ tags })}
            />
          )}
          <label>
            Tags livres
            <input
              className="input-dark"
              value={draft.tags.join(",")}
              onChange={(e) => patch({ tags: e.target.value.split(",") })}
            />
          </label>
          <label>
            Descrição
            <textarea
              className="input-dark"
              value={draft.descricao}
              onChange={(e) => patch({ descricao: e.target.value })}
            />
          </label>
        </div>
        <aside className="rpg-panel min-w-0 self-start space-y-4 p-4 md:sticky md:top-0">
          <GearCard item={draft} />
          {w && (
            <p className="text-sm">
              {[roll.atributo, roll.pericia].filter(Boolean).join(" + ")}
            </p>
          )}
          {draft.descricao && (
            <p className="rpg-prose whitespace-pre-line wrap-anywhere">
              {draft.descricao}
            </p>
          )}
          {sheet && (
            <label className="block">
              <input
                type="checkbox"
                checked={share}
                onChange={(e) => setShare(e.target.checked)}
              />{" "}
              Salvar também no compêndio da campanha
            </label>
          )}
          {storyteller && (!sheet || share) && (
            <label className="block">
              <input
                type="checkbox"
                checked={draft.isVisibleToPlayers !== false}
                onChange={(e) =>
                  patch({ isVisibleToPlayers: e.target.checked })
                }
              />{" "}
              Visível aos jogadores
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="btn-accent min-h-11" disabled={saving}>
            {saving
              ? "Salvando…"
              : sheet && isNew
                ? "Adicionar à ficha"
                : "Salvar alterações"}
          </button>
        </aside>
      </form>
    </Modal>
  );
}
