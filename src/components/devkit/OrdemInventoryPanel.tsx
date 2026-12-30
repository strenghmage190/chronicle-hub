import { useState, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Backpack, Check, ChevronRight, Crosshair, Minus, Plus, Search, X } from "lucide-react";
import { OrdemSigil } from "./OrdemSigil";
import { Modal } from "@/components/ui/Modal";
import { protections, studyCatalog, type StudyProtection } from "./ordemProtection";
import { catalog, type Bag, type Item, type inventorySummary } from "./ordemInventory";
import { normalizeSkill, type Edition } from "./ordemRoll";
import "./ordem-inventory.css";

type Props = {
  readOnly?: boolean;
  protection?: StudyProtection;
  equipment?: Item[];
  attackKeys?: string[];
  attack?: (key: string) => void;
  healing?: boolean;
  closeHealing?: () => void;
  edition: Edition;
  host: HTMLElement | null;
  skin: HTMLAttributes<HTMLDivElement>;
  bag: Bag;
  update: (next: Bag) => void;
  load: ReturnType<typeof inventorySummary>;
  extra: number;
  missing: number;
  heal: (amount: number) => void;
  consumeHealing?: (amount: number, nextBag: Bag) => void;
};

function Print({ item }: { item: Item }) {
  if (item.key) return <OrdemSigil kind={item.kind} name={item.name} />;
  return <span aria-hidden="true" className="oi-print" style={item.icon.includes("/")
    ? { backgroundImage: `url("/images/ordem/icons/${item.icon}.svg")` } : undefined}>
    {item.icon === "helmet" && <svg viewBox="0 0 80 80" fill="currentColor">
      <path d="M9 30Q10 6 40 5Q64 6 71 24L56 21Q41 9 26 24L22 35Z" />
      <path d="M33 23L41 16L49 20L47 25Q64 27 66 44L26 49Q18 34 35 26ZM20 48L70 43L71 47L20 53ZM26 54L39 52L49 61L61 58L52 73L32 68ZM60 51L66 50L70 60L64 57Z" />
      <path d="M11 30L17 35L12 58L4 54Z" />
    </svg>}
    {item.icon === "rune" && <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="4">
      <path d="M11 59L16 23L36 6L57 12L69 47L61 70L22 73Z M39 62L39 18 M23 32L39 18L54 32 M22 38L39 50L56 36 M25 56L39 45L54 57" />
    </svg>}
  </span>;
}

export function OrdemInventory({ protection, equipment, attack, attackKeys, healing, closeHealing, readOnly, edition, host, skin, bag, update, load, extra, missing, heal, consumeHealing }: Props) {
  const [filter, setFilter] = useState("Mochila");
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setActive] = useState<Item | null>(null);
  const active = healing ? catalog[edition].find(item => item.name === "Cicatrizante") : selected;
  const [receipt, setReceipt] = useState("");
  const { limit, used, armor, hands, count } = load;

  const equipped = filter === "Em uso";
  const items = (equipment ?? (protection ? studyCatalog : catalog[edition])).filter(item => {
    const slot = bag[item.key ?? item.name];
    return (filter === "Catálogo" || (equipped ? slot?.equipped : slot?.quantity)) &&
      normalizeSkill(item.name + " " + item.kind).includes(normalizeSkill(query));
  });
  const group = (item: Item) => bag[item.key ?? item.name]?.equipped ? "Equipados" :
    item.kind === "Suprimento" ? "Consumíveis" : "Equipamentos";
  const groups = ["Equipados", "Equipamentos", "Consumíveis"];
  if (filter === "Mochila") items.sort((a, b) => groups.indexOf(group(a)) - groups.indexOf(group(b)));
  function closeItem() {
    setReceipt("");
    setActive(null);
    if (healing) closeHealing?.();
  }
  const slot = active && bag[active.key ?? active.name];
  const quantity = slot?.quantity ?? 0;
  const piece = protections.find(item => item === active);
  const canAttack = attack && active?.kind === "Arma" && attackKeys?.includes(active.key ?? active.name);
  const busy = active?.action === "Empunhar" && !slot?.equipped && hands >= 2;
  const blocked = limit !== null && used + (active?.spaces ?? 1) > limit * 2 && !active?.extra;
  function adjust(delta: number) {
    if (!active) return;
    const next = quantity + delta;
    update({ ...bag, [active.key ?? active.name]: { ...slot, quantity: next, equipped: next > 0 && !!slot?.equipped } });
    setReceipt("");
  }
  function useSpray() {
    const dice = [1 + Math.floor(Math.random() * 8), 1 + Math.floor(Math.random() * 8)];
    const amount = dice[0] + dice[1] + 2;
    if (consumeHealing && active) {
      consumeHealing(amount, { ...bag, [active.key ?? active.name]: { ...slot, quantity: quantity - 1, equipped: false } });
    } else {
      adjust(-1);
      heal(amount);
    }
    setReceipt(`${dice.join(" + ")} + 2 · Recuperou ${Math.min(amount, missing)} PV`);
  }

  return <section className={equipment ? "oi-panel" : "ol-sheet oi-panel"} aria-label="Inventário">
    {!equipment && <header>
      <Backpack size={18} />Inventário
      <b>{limit === null ? `Armadura ${armor}` : `Carga ${used}/${limit}`}</b>
    </header>}
    {edition==="vigilia"&&limit!==null&&<p className="gx-load">Até {limit} sem penalidades · {limit+1} a {limit*2} ficando <b>LENTO</b></p>}
    {limit !== null && <div className="oi-gauge" aria-hidden="true">
      {Array.from({ length: limit }, (_, i) => <i key={i} data-filled={i < used} />)}
    </div>}
    <div className="oi-summary" role="status">
      <span>{count} {count === 1 ? "peça" : "peças"}{extra > 0 && limit !== null && ` · +${extra} avulsa`}</span>
      {limit !== null && used > limit && <b>{used > limit * 2 ? "Acima do máximo" : edition==="vigilia"?"LENTO":"Sobrecarga"}</b>}
      <span>Mãos {hands}/2</span>
    </div>
    <div className="oi-tools">
      {!searching && <div>{(equipment ? ["Mochila", "Em uso"] : ["Mochila", "Em uso", "Catálogo"]).map(mode =>
        <button key={mode} type="button" aria-pressed={filter === mode}
          onClick={() => { setFilter(mode); setQuery(""); }}>{mode}</button>)}</div>}
      {searching && <label><Search size={15} /><input autoFocus type="search" value={query}
        placeholder={`Buscar em ${filter.toLowerCase()}`} aria-label="Buscar item" onChange={e => setQuery(e.target.value)} /></label>}
      <button type="button" className="oi-search" aria-label={searching ? "Fechar busca" : "Pesquisar itens"}
        aria-expanded={searching} onClick={() => { setSearching(!searching); setQuery(""); }}>
        {searching ? <X size={18} /> : <Search size={17} />}
      </button>
    </div>
    <ul>
      {items.map((item, index) => {
        const entry = bag[item.key ?? item.name];
        return <li key={item.key ?? item.name} data-equipped={!!entry?.equipped}>
          {filter === "Mochila" && (!index || group(items[index - 1]) !== group(item)) &&
            <h3 className="omob-category">{group(item)}</h3>}
          <button type="button" aria-haspopup="dialog" onClick={() => { setReceipt(""); setActive(item); }}>
            <Print item={item} />
            <span>{item.name}<small>{item.kind}{item.armor && ` · +${item.armor} armadura`}</small></span>
            {entry?.equipped && <Check aria-label="Em uso" className="oi-checked" size={19} />}
            <b>{entry?.quantity ? `×${entry.quantity}` : <ChevronRight size={16} aria-hidden />}</b>
          </button>
        </li>;
      })}
    </ul>
    {!items.length && <p role="status">{query ? "Nenhum item encontrado." : equipped
      ? "Nenhum item equipado." : "Mochila vazia. Abra o Compêndio para adicionar itens."}</p>}
    {active && host && createPortal(<div {...skin}>
      <Modal open title={active.name} eyebrow={active.kind} frameClassName="ol-sheet oi-modal"
        maxWidthClass="max-w-md" onClose={closeItem}
        footer={!readOnly && <div className="ol-actions">
          {canAttack &&
            <button type="button" className="ol-primary" aria-haspopup="dialog"
              onClick={() => { closeItem(); attack(active.key ?? active.name); }}><Crosshair size={17}/>Atacar</button>}
          {healing && !quantity ? <button type="button" onClick={closeItem}>Concluir</button> : !quantity ? <button type="button" className="ol-primary" disabled={blocked} onClick={() => adjust(1)}>
            <Plus />Adicionar à mochila</button> :
          active.action ? <button type="button" className={canAttack ? undefined : "ol-primary"} disabled={busy}
            onClick={() => protection && piece ? protection.toggle(piece) : update({ ...bag, [active.key ?? active.name]: { ...slot, quantity, equipped: !slot?.equipped } })}>
            {slot?.equipped ? "Guardar" : active.action}</button> :
          !active.key && active.name === "Cicatrizante" ? <button type="button" className="ol-primary" disabled={!missing}
            onClick={useSpray}>{missing ? "Usar uma dose" : "Vida completa"}</button> :
          <button type="button" className="ol-primary" onClick={closeItem}>Concluir</button>}
        </div>}>
        <div className="oi-record">
          <Print item={active} />
          <div>
            <strong>{!quantity ? "No catálogo" : slot?.equipped ? "Em uso" : "Na mochila"}</strong>
            {active.category && <small>Categoria {active.category}</small>}
            {limit !== null && <small>{active.extra ? "+2 de capacidade" : ((active.spaces ?? 1) + " espaço(s) por peça")}</small>}
            {active.armor && <small>Armadura +{active.armor}</small>}
          </div>
        </div>
        <p className="whitespace-pre-wrap">{active.description}</p>
        {!readOnly && quantity > 0 && <div className="oi-count">
          <span>Quantidade</span>
          <button type="button" aria-label="Retirar uma unidade" onClick={() => adjust(-1)}><Minus size={17} /></button>
          <output>{quantity}</output>
          <button type="button" aria-label="Adicionar uma unidade" disabled={blocked || !!active.extra}
            onClick={() => adjust(1)}><Plus size={17} /></button>
        </div>}
        <div className="oi-feedback" role="status">
          {receipt && <b>{receipt}</b>}
          {busy && quantity > 0 && <span>Guarde um item para liberar uma mão.</span>}
          {limit !== null && <span>Carga {used}/{limit}{blocked ? " · Limite máximo atingido" : used > limit ? " · Sobrecarga" : ""}</span>}
        </div>
      </Modal>
    </div>, host)}
  </section>;
}
