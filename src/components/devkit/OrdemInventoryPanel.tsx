import { Fragment, useState, type HTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Archive, Backpack, Check, Hand, Shield, SprayCan, ChevronRight, Crosshair, Minus, Plus, Search, X } from "lucide-react";
import { OrdemTraces } from "./OrdemTraces";
import { OrdemSigil } from "./OrdemSigil";
import { Modal } from "@/components/ui/Modal";
import { protections, studyCatalog, type StudyProtection } from "./ordemProtection";
import { catalog, type Bag, type Item, type inventorySummary } from "./ordemInventory";
import { normalizeSkill, type Edition } from "./ordemRoll";
import "./ordem-inventory.css";
import { OrdemImprovements } from "./OrdemImprovements";

type Props = {
  cardLayout?: boolean;
  studyElement?: string;
  studyItems?: Item[];
  loadBook?: () => Promise<void>;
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
  if (item.key || !item.icon) return <OrdemSigil kind={item.kind} name={item.name} />;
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

function ItemSeal({ element, item }: { element: string; item: Item }) {
  return <span className="oi-seal" aria-hidden="true">
    <OrdemTraces element={element} />
    <Print item={item} />
  </span>;
}

function spaceLabel(item: Item) {
  const n = item.spaces ?? 1;
  return item.extra != null ? "+" + item.extra + " de carga" : n === 1 ? "1 espaço" : n + " espaços";
}

export function OrdemInventory({ cardLayout, studyItems, loadBook, studyElement, protection, equipment, attack, attackKeys, healing, closeHealing, readOnly, edition, host, skin, bag, update, load, extra, missing, heal, consumeHealing }: Props) {
  const [filter, setFilter] = useState("Mochila");
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setActive] = useState<Item | null>(null);
  const [progress, setProgress] = useState("");
  async function chooseFilter(mode: string) {
    setFilter(mode);
    setQuery("");
    if (mode !== "Catálogo" || !loadBook) return;
    setProgress("Carregando compêndio…");
    try { await loadBook(); setProgress(""); }
    catch { setProgress("Falha ao carregar. Clique em Catálogo para tentar de novo."); }
  }
  const active = healing ? (equipment ?? catalog[edition]).find(item => item.name === "Cicatrizante") : studyItems?.find(i => i.name === selected?.name) ?? selected;
  const [receipt, setReceipt] = useState("");
  const { limit, used, armor, hands, count } = load;
  const illustrated = !!studyElement || cardLayout;
  const segments = Math.min(36, limit ?? 0);
  const free = limit === null ? 0 : Math.max(0, limit - used);

  const equipped = filter === "Em uso";
  const items = (studyItems ?? equipment ?? (protection ? studyCatalog : catalog[edition])).filter(item => {
    const slot = bag[item.key ?? item.name];
    return (filter === "Catálogo" || (equipped ? slot?.equipped : slot?.quantity)) &&
      normalizeSkill([item.name, item.kind, item.family, ...(slot?.mods ?? [])].join(" ")).includes(normalizeSkill(query));
  });
  const group = (item: Item) => bag[item.key ?? item.name]?.equipped ? "Equipados" :
    studyElement ? "Na mochila" : item.kind === "Suprimento" ? "Consumíveis" : "Equipamentos";
  const groups = ["Equipados", "Na mochila", "Equipamentos", "Consumíveis"];
  if (filter === "Mochila") items.sort((a, b) => groups.indexOf(group(a)) - groups.indexOf(group(b)));
  function closeItem() {
    setReceipt("");
    setActive(null);
    if (healing) closeHealing?.();
  }
  const slot = active && bag[active.key ?? active.name];
  const quantity = slot?.quantity ?? 0;
  const piece = protection && (protection.options ?? protections).find(item => item.name === active?.name);
  const canAttack = attack && active?.kind === "Arma" && attackKeys?.includes(active.key ?? active.name);
  const held = active?.action === "Empunhar";
  const needsHand = (item: Item) => item.action === "Empunhar" && hands + (item.hands ?? 1) > 2;
  const busy = !!active && !slot?.equipped && needsHand(active);
  const gamma = edition === "vigilia";
  const maximum = limit === null ? 0 : limit * 2 - (gamma && bag.Mochila?.equipped ? 2 : 0);
  const blocked = limit !== null && used + (active?.spaces ?? 1) > maximum && (active?.extra == null || !!active.spaces);
  const spray = active?.name === "Cicatrizante" && !active.key;
  const description = active && studyItems && active.extra != null
    ? "Vestida, aumenta sua capacidade em " + active.extra + " espaços. Guardada, perde o bônus."
    : active?.description;
  const weapon = active?.weapon;
  const Action = slot?.equipped ? Archive : held ? Hand : Shield;
  function toggleItem() {
    if (!active || busy || !quantity) return;
    if (protection && piece) protection.toggle(piece);
    else update({ ...bag, [active.key ?? active.name]: { ...slot, quantity, ...(studyItems && {floating:false,day:false}), equipped: !slot?.equipped } });
  }
  function adjust(delta: number) {
    if (!active) return;
    const next = quantity + delta;
    setReceipt("");
    if (studyItems && next === 0) {
      update({ ...bag, [active.name]: { quantity: 0, equipped: false, bonds: slot?.bonds } });
      return;
    }
    update({ ...bag, [active.key ?? active.name]: { ...slot, quantity: next, equipped: next > 0 && !!slot?.equipped } });
  }
  function useSpray() {
    if (!quantity || missing <= 0) return;
    const roll = () => 1 + Math.floor(Math.random() * (gamma ? 4 : 8));
    const dice = [roll(), roll()];
    const amount = dice[0] + dice[1] + (gamma ? 0 : 2);
    if (consumeHealing && active) {
      consumeHealing(amount, { ...bag, [active.key ?? active.name]: { ...slot, quantity: quantity - 1, equipped: false } });
    } else {
      adjust(-1);
      heal(amount);
    }
    const result = dice.join(" + ") + (gamma ? "" : " + 2") + (studyElement ? " = " + amount : "");
    setReceipt(`${result} · Recuperou ${Math.min(amount, missing)} PV`);
  }

  return <section data-inventory={studyElement} className={equipment ? "oi-panel" : "ol-sheet oi-panel"} aria-label="Inventário">
    {!equipment && <header>
      <Backpack size={18} />Inventário
      {illustrated && <small>{count} {count === 1 ? "peça" : "peças"}</small>}
      <b>{limit === null ? `Armadura ${armor}` : `Carga ${used}/${limit}`}</b>
    </header>}
    {edition==="vigilia"&&limit!==null&&<p className="gx-load">Até {limit} sem penalidades · Acima disso até {maximum}, fica <b>LENTO</b></p>}
    {limit !== null && <div className="oi-gauge" data-over={illustrated ? used > limit : undefined} aria-hidden="true">
      {Array.from({ length: segments }, (_, i) => <i key={i} data-filled={i * limit < used * segments} />)}
    </div>}
    <div className="oi-summary" role="status">
      {illustrated && limit !== null ?
        <span>{free === 1 ? "1 espaço livre" : free + " espaços livres"}{extra > 0 && " · +" + extra + " avulsa"}</span> :
      <span>{count} {count === 1 ? "peça" : "peças"}{extra > 0 && limit !== null && ` · +${extra} avulsa`}</span>}
      {limit !== null && used > limit && <b>{used > maximum ? "Acima do máximo" : edition==="vigilia"?"LENTO":"Sobrecarga"}</b>}
      <span>{studyElement && <Hand size={15} aria-hidden />}Mãos {hands}/2</span>
    </div>
    <div className="oi-tools">
      {!searching && <div>{(equipment ? ["Mochila", "Em uso"] : ["Mochila", "Em uso", "Catálogo"]).map(mode =>
        <button key={mode} type="button" aria-pressed={filter === mode}
          onClick={() => chooseFilter(mode)}>{mode}</button>)}</div>}
      {searching && <label><Search size={15} /><input autoFocus type="search" value={query}
        onKeyDown={event => {
          if (illustrated && event.key === "Escape") {
            event.preventDefault();
            setQuery("");
            setSearching(false);
            event.currentTarget.closest(".oi-tools")?.querySelector<HTMLButtonElement>(".oi-search")?.focus();
          }
        }}
        placeholder={`Buscar em ${filter.toLowerCase()}`} aria-label="Buscar item" onChange={e => setQuery(e.target.value)} /></label>}
      <button type="button" className="oi-search" aria-label={searching ? "Fechar busca" : "Pesquisar itens"}
        aria-expanded={searching} onClick={() => { setSearching(!searching); setQuery(""); }}>
        {searching ? <X size={18} /> : <Search size={17} />}
      </button>
    </div>
    {filter === "Catálogo" && studyItems && <div className="oi-summary" role="status">{progress || "Compêndio · Livro Básico · " + items.length + " itens"}</div>}
    <ul>
      {items.map((item, index) => {
        const entry = bag[item.key ?? item.name];
        const heading = filter === "Mochila" && (!index || group(items[index - 1]) !== group(item));
        const quantity = entry?.quantity ?? 0;
        const dose = item.name === "Cicatrizante";
        const detail = dose && quantity ? quantity + (quantity === 1 ? " dose" : " doses") : spaceLabel(item);
        const action = !quantity ? "Adicionar" : entry?.equipped ? "Guardar"
          : cardLayout && needsHand(item) ? "Mãos cheias"
          : cardLayout && dose && !missing ? "Vida completa"
          : item.action ?? (dose ? "Usar dose" : "Consultar");
        return <Fragment key={item.key ?? item.name}>
          {studyElement && heading && <li className="oi-section" role="presentation"><h3>{group(item)}</h3></li>}
          <li data-equipped={!!entry?.equipped}>
            {!illustrated && heading && <h3 className="omob-category">{group(item)}</h3>}
            <button type="button" aria-haspopup="dialog" onClick={() => { setReceipt(""); setActive(item); }}>
              {illustrated ? <>
                {studyElement ? <ItemSeal element={studyElement} item={item} /> : <Print item={item} />}
                <span className="oi-info">
                  <small>{cardLayout ? <span>{item.kind} · </span> : item.kind + " · "}{detail}</small>
                  <strong>{item.name}</strong>
                  {!!entry?.mods?.length && <small>{entry.mods.join(" · ")}</small>}
                  <span className="oi-intent">
                    {cardLayout && entry?.equipped && <span className="rlp-equipped"><Check size={13} aria-hidden />Em uso</span>}
                    {action}<ChevronRight size={15} aria-hidden />
                  </span>
                </span>
                {quantity > 1 && !dose && <b>×{quantity}</b>}
              </> : <>
                <Print item={item} />
                <span>{item.name}<small>{item.kind}{item.armor && ` · +${item.armor} armadura`}</small></span>
                {entry?.equipped && <Check aria-label="Em uso" className="oi-checked" size={19} />}
                <b>{entry?.quantity ? `×${entry.quantity}` : <ChevronRight size={16} aria-hidden />}</b>
              </>}
            </button>
          </li>
        </Fragment>;
      })}
    </ul>
    {!items.length && <p role="status">{query ? "Nenhum item encontrado." : equipped
      ? "Nenhum item equipado." : illustrated ? "Mochila vazia. Abra o Catálogo para adicionar itens." : "Mochila vazia. Abra o Compêndio para adicionar itens."}</p>}
    {active && host && createPortal(<div {...skin}>
      <Modal open title={active.name} eyebrow={studyElement ? active.kind + " · " + studyElement : active.kind}
        frameClassName={studyElement ? "ol-sheet oi-modal oi-elemental" : cardLayout ? "ol-sheet oi-modal rlp-item-modal" : "ol-sheet oi-modal"}
        maxWidthClass="max-w-md" onClose={closeItem}
        footer={!readOnly && <div className="ol-actions">
          {piece && protection && !quantity && <button type="button" disabled={busy || blocked}
            onClick={() => protection.toggle(piece)}>{held ? "Adicionar e empunhar" : "Adicionar e vestir"}</button>}
          {canAttack &&
            <button type="button" className="ol-primary" aria-haspopup="dialog"
              onClick={() => { closeItem(); attack(active.key ?? active.name); }}><Crosshair size={17}/>Atacar</button>}
          {healing && !quantity ? <button type="button" onClick={closeItem}>Concluir</button> : !quantity ? <button type="button" className="ol-primary" disabled={blocked} onClick={() => adjust(1)}>
            <Plus />Adicionar à mochila</button> :
          active.action ? <button type="button" className={canAttack ? undefined : "ol-primary"} disabled={busy}
            data-stow={studyElement ? !!slot?.equipped : undefined} onClick={toggleItem}>
            {studyElement && <Action size={21} aria-hidden />}{slot?.equipped ? "Guardar" : active.action}</button> :
          spray ? <button type="button" className="ol-primary" disabled={!missing}
            onClick={useSpray}>{studyElement && <SprayCan size={21} aria-hidden />}{missing ? "Usar uma dose" : "Vida completa"}</button> :
          <button type="button" className="ol-primary" onClick={closeItem}>Concluir</button>}
        </div>}>
        {studyElement ? <>
          <div className="oi-relic" data-equipped={!!slot?.equipped}>
            <div><small>{spray ? "Cura" : "Carga"}</small><strong>{spray ? (gamma ? "2d4" : "2d8+2") : active.spaces ?? (active.extra != null ? 0 : 1)}</strong>
              <small>{spray ? "PV" : "por peça"}</small></div>
            <ItemSeal key={String(!!slot?.equipped) + (receipt ? quantity : "")} element={studyElement} item={active} />
            <div><small>{held ? "Mãos" : "Categoria"}</small>
              <strong>{held ? active.hands ?? 1 : active.category ?? "—"}</strong>
              {held ? <small>{hands}/2 em uso</small> : (active.extra != null || spray) && <small>{spaceLabel(active)}</small>}</div>
          </div>
          <div className="oi-location" role="status">
            {slot?.equipped ? <Check size={16}/> : <Backpack size={16}/>}
            {!quantity ? receipt ? "Sem estoque" : "No catálogo" : slot?.equipped ? "Em uso" : "Na mochila"}
          </div>
        </> : <div className="oi-record">
          <Print item={active} />
          <div>
            <strong>{!quantity ? "No catálogo" : slot?.equipped ? "Em uso" : "Na mochila"}</strong>
            {active.category && <small>Categoria {active.category}</small>}
            {limit !== null && <small>{cardLayout ? spaceLabel(active) : active.extra ? "+2 de capacidade" : ((active.spaces ?? 1) + " espaço(s) por peça")}</small>}
            {active.armor && <small>Armadura +{active.armor}</small>}
          </div>
        </div>}
        <p className="whitespace-pre-wrap">{description}</p>
        {studyItems && weapon && "count" in weapon && <strong className="oi-stats">
          {weapon.count}d{weapon.sides}{slot?.mods?.includes("Cruel") && " + 2"} · {weapon.detail} · Cat. {active.category}</strong>}
        {piece && studyItems && <strong className="oi-stats">Defesa +{piece.defense}{piece.rd && " · RD " + piece.rd} · {slot?.equipped ? "Aplicada" : "Ao equipar"}</strong>}
        {studyItems && !!slot?.mods?.length && <span className="oi-stats">{slot.mods.join(" · ")}</span>}
        {studyItems && !readOnly && slot && quantity > 0 && <OrdemImprovements item={active} slot={slot}
          change={patch => update({ ...bag, [active.name]: { ...slot, ...patch } })} />}
        {!readOnly && quantity > 0 && <div className="oi-count">
          <span>{studyElement && spray ? "Doses restantes" : "Quantidade"}</span>
          <button type="button" aria-label="Retirar uma unidade" onClick={() => adjust(-1)}><Minus size={17} /></button>
          <output>{quantity}</output>
          <button type="button" aria-label="Adicionar uma unidade" disabled={blocked || active.extra != null}
            onClick={() => adjust(1)}><Plus size={17} /></button>
        </div>}
        <div className="oi-feedback" role="status">
          {receipt && <b>{receipt}</b>}
          {busy && (quantity > 0 || piece) && <span className="oi-warning">{active.hands === 2 ? "Libere as duas mãos para empunhar." : "Guarde um item para liberar uma mão."}</span>}
          {limit !== null && <span>Carga {used}/{limit}{blocked ? " · Limite máximo atingido" : used > limit ? " · Sobrecarga" : ""}</span>}
        </div>
      </Modal>
    </div>, host)}
  </section>;
}
