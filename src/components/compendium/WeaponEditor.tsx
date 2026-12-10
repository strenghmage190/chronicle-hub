import { useState, type FormEvent } from "react";
import { Anvil, Backpack, Shield, Swords } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { CompendiumItemSchema, SYSTEM_PRESETS, type CompendiumItem } from "@/lib/compendium/schema";
import { createWeapon, weaponModels } from "@/lib/compendium/weapons";
import { elements, forgeItem, gearFields, gearKind, gearKinds, gearStats, gearSummary, modifications } from "@/lib/compendium/arsenal";

export function GearCard({item}: {item: CompendiumItem}) {
  const kind = gearKind(item), Icon = kind === "Arma" ? Swords : kind === "Proteção" ? Shield : Backpack;
  return <div className="min-w-0 space-y-2 break-words">
    <div className="flex items-center gap-2 text-[var(--accent-muted)]"><Icon size={18} aria-hidden/>{item.categoria}</div>
    <strong className="block font-display text-xl">{item.nome || "Sem nome"}</strong>
    <p className="font-mono-num text-sm">{gearSummary(item)}</p>
    {!!item.tags.length && <p className="text-xs">{item.tags.join(" · ")}</p>}
  </div>;
}

const options = (values: string[]) => values.map(value => ({label: value, value}));
const tagOptions = {
  vtm_v5: ["Estaca","Incendiária","Silenciada","Duas mãos","Perfura armadura"],
  vtm_v20: [], ordem_paranormal: [], generic: [],
  assimilacao: ["Improvisado","Quebradiço","Barulhento","Pesado","Letal","Ocultável","Munição escassa","Protetor","Incendiário"],
  beyonders: ["Prata","Sagrado","Não-Letal","Frágil","Cruel","Silenciosa"],
};
function MultiChips({label, values, selected, change}: {label: string; values: string[]; selected: string[]; change: (v: string[]) => void}) {
  return <fieldset><legend>{label}</legend><div className="flex flex-wrap gap-1">{values.map(v =>
    <button type="button" key={v} aria-pressed={selected.includes(v)} className="codex-filter min-h-11" onClick={() => change(selected.includes(v) ? selected.filter(x => x !== v) : [...selected,v])}>{v}</button>)}</div></fieldset>;
}

export function WeaponEditor({initial, isNew, storyteller, onSave, onClose, sheet = false}: {
  initial: CompendiumItem; isNew: boolean; storyteller: boolean; sheet?: boolean;
  onSave: (item: CompendiumItem, share: boolean) => Promise<void>; onClose: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [share, setShare] = useState(false);
  const [saving, setSaving] = useState(false);
  const [extra, setExtra] = useState("");
  const sys = draft.sistema, kind = gearKind(draft) ?? "Item", w = draft.arma;
  const gear = draft.equipamento ?? {campos: {}, modificacoes: [], maldicoes: []};
  const fields = gear.campos, spec = gearFields(sys, kind), roll = draft.rolagem, preset = SYSTEM_PRESETS[sys];
  const patch = (p: Partial<CompendiumItem>) => setDraft(prev => ({...prev,...p}));
  const field = (key: string, value: string) => patch({equipamento: {...gear, campos: {...fields,[key]:value}}});
  const rollPatch = (p: Partial<typeof roll>) => patch({rolagem: {...roll,...p}});
  const number = (label: string, value: number, min: number, max: number, change: (n: number) => void) =>
    <label>{label}<input className="input-dark" type="number" min={min} max={max} required value={value} onChange={e => change(Number(e.target.value))}/></label>;
  const input = (label: string, value: string, change: (s: string) => void, required = false) =>
    <label>{label}<input className="input-dark" required={required} value={value} onChange={e => change(e.target.value)}/></label>;
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true); setError("");
    try {
      if (sys === "ordem_paranormal" && gearStats(draft).tier > 4) throw new Error("As modificações ultrapassam a categoria IV.");
      const parsed = CompendiumItemSchema.parse({...draft, nome: draft.nome.trim()});
      await onSave(parsed,share); onClose();
    } catch (err) {setError(err instanceof Error ? err.message : "Falha ao salvar.");}
    finally {setSaving(false);}
  }
  const close = () => { if (!saving) onClose(); };
  return <Modal open onClose={close} title="Forja de armas e itens" emblem={<Anvil aria-hidden/>} maxWidthClass="max-w-5xl">
    <form onSubmit={submit} className="grid min-w-0 gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="compendium-filter-fields grid min-w-0 gap-3">
        <ChoiceChips label="Tipo" value={kind} choices={options(gearKinds)} onChange={value => {
          if (value === kind) return;
          const next = forgeItem(sys, gearKinds.find(k => k === value)!);
          setDraft({...draft, categoria: next.categoria, icone: next.icone, rolagem: next.rolagem, equipamento: next.equipamento});
          setDraft(prev => {const copy = {...prev}; if (next.arma) copy.arma = next.arma; else delete copy.arma; return copy;});
        }}/>
        {isNew && kind === "Arma" && <ChoiceChips label="Molde" choices={weaponModels.map(value => ({value,label:value}))} onChange={model => setDraft({...createWeapon(sys,model), id:draft.id})}/>}
        {input("Nome",draft.nome,nome => patch({nome}),true)}
        {Object.entries({...spec, ...Object.fromEntries(Object.keys(fields).filter(k => !(k in spec)).map(k => [k,null]))}).map(([key,values]) =>
          <div key={key}>{values ? <ChoiceChips label={key} choices={options(values)} value={fields[key]} onChange={v => field(key,v)}/> :
            input(key,fields[key] ?? "",v => field(key,v),fields.Classe === "Artefato Selado" && ["Preço vivo","Selamento"].includes(key))}</div>)}
        {sys === "generic" && <div>{input("Novo campo",extra,setExtra)}<button type="button" className="codex-filter" disabled={!extra.trim() || extra.trim() in fields} onClick={() => {field(extra.trim(),"");setExtra("");}}>Adicionar campo</button></div>}
        {w && <>
          {sys === "ordem_paranormal" ? <ChoiceChips label="Alcance" value={draft.alcance} choices={options(["Adjacente","Curto","Médio","Longo","Extremo"])} onChange={alcance => patch({alcance})}/> : input("Alcance",draft.alcance,alcance => patch({alcance}))}
          {sys === "generic" ? input("Atributo",roll.atributo,atributo => rollPatch({atributo})) : <ChoiceChips label="Atributo" value={roll.atributo} choices={options(preset.attributes)} onChange={atributo => rollPatch({atributo})}/>}
          {sys === "generic" || sys === "beyonders" ? input("Perícia",roll.pericia,pericia => rollPatch({pericia})) :
            <ChoiceChips label={sys === "assimilacao" ? "Prática" : "Perícia"} value={roll.pericia} choices={options(sys.startsWith("vtm") ? ["Briga","Armas Brancas","Armas de Fogo",sys === "vtm_v20" ? "Esportes" : "Atletismo"] : sys === "ordem_paranormal" ? ["Luta","Pontaria"] : preset.skills)} onChange={pericia => rollPatch({pericia})}/>}
          {sys === "generic" && input("Fórmula de ataque",roll.formulaDados,formulaDados => rollPatch({formulaDados}))}
          {["ordem_paranormal","generic","beyonders"].includes(sys) ? input("Fórmula de dano",w.formula,formula => patch({arma:{...w,formula}}),true) :
            number(sys === "vtm_v5" ? "Modificador de dano" : "Dano base",w.danoBase,0,sys === "vtm_v5" ? 4 : 50,danoBase => patch({arma:{...w,danoBase}}))}
          {sys === "vtm_v20" && <label><input type="checkbox" checked={w.somaForca} onChange={e => patch({arma:{...w,somaForca:e.target.checked}})}/> Somar Força ao dano</label>}
          <ChoiceChips label="Tipo de dano" value={w.tipoDano} choices={options(preset.damageTypes)} onChange={tipoDano => patch({arma:{...w,tipoDano}})}/>
          {number("Bônus de ataque",roll.bonusFixo,-50,50,bonusFixo => rollPatch({bonusFixo}))}
          {sys === "ordem_paranormal" && <>{number("Margem de ameaça",roll.margemCritico,2,20,margemCritico => rollPatch({margemCritico}))}{number("Multiplicador crítico",roll.multiplicadorCritico,2,5,multiplicadorCritico => rollPatch({multiplicadorCritico}))}</>}
        </>}
        {sys === "ordem_paranormal" && <>{w && <MultiChips label="Modificações" values={modifications} selected={gear.modificacoes} change={modificacoes => patch({equipamento:{...gear,modificacoes}})}/>}
          <MultiChips label="Maldições elementais" values={elements} selected={gear.maldicoes} change={maldicoes => patch({equipamento:{...gear,maldicoes}})}/></>}
        {!!tagOptions[sys].length && <MultiChips label="Tags" values={tagOptions[sys]} selected={draft.tags} change={tags => patch({tags})}/>}
        <label>Tags livres<input className="input-dark" value={draft.tags.join(",")} onChange={e => patch({tags:e.target.value.split(",")})}/></label>
        <label>Descrição<textarea className="input-dark" value={draft.descricao} onChange={e => patch({descricao:e.target.value})}/></label>
      </div>
      <aside className="rpg-panel min-w-0 self-start space-y-4 p-4 md:sticky md:top-0">
        <GearCard item={draft}/>
        {w && <p className="text-sm">{[roll.atributo,roll.pericia].filter(Boolean).join(" + ")}</p>}
        {draft.descricao && <p className="rpg-prose whitespace-pre-line wrap-anywhere">{draft.descricao}</p>}
        {sheet && <label className="block"><input type="checkbox" checked={share} onChange={e => setShare(e.target.checked)}/> Salvar também no compêndio da campanha</label>}
        {storyteller && (!sheet || share) && <label className="block"><input type="checkbox" checked={draft.isVisibleToPlayers !== false} onChange={e => patch({isVisibleToPlayers:e.target.checked})}/> Visível aos jogadores</label>}
        {error && <p role="alert">{error}</p>}
        <button className="btn-accent min-h-11" disabled={saving}>{saving ? "Salvando…" : sheet && isNew ? "Adicionar à ficha" : "Salvar alterações"}</button>
      </aside>
    </form>
  </Modal>;
}
