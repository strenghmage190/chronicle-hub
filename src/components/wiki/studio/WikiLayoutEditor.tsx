"use client";

import { Eye, EyeOff, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCenter, pointerWithin,
  useDroppable, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { uploadImageToCloudinary } from "@/lib/upload/cloudinary";
import { saveWikiLayout } from "@/lib/firebase/wikiLayout";
import {
  defaultArticleLayout, defaultShortcuts, maxWikiCards, type WikiTarget, defaultWikiLayout, validWikiLink,
  wikiDestinations, wikiSections, type WikiLayout, type WikiCard,
} from "@/lib/wiki/homeLayout";
import { CustomCard } from "./WikiBentoHome";

type Block = WikiLayout["blocks"][number] | "featured";
const label = (b: Block) => typeof b === "object" ? b.title || "Sem título"
  : b === "featured" ? "Destaques" : wikiSections[b];

function Slot({ id, block, hidden, toggle, edit, remove, children, busy }: {
  id: string; block: Block; hidden: boolean; toggle: () => void; edit?: () => void;
  remove?: () => void; children: ReactNode; busy: boolean;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, isOver } =
    useSortable({ id, disabled: busy });
  const name = label(block);
  return (
    <div ref={setNodeRef} className="wiki-slot" data-over={isOver} data-drag={isDragging}
      data-width={typeof block === "object" ? block.width : 3}
      style={{ transition, transform: transform ? `translate3d(${transform.x}px,${transform.y}px,0)` : undefined }}>
      <div className="wiki-slot-tools">
        <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners}
          className="touch-none cursor-grab active:cursor-grabbing" aria-label={`Arrastar ${name}`}><GripVertical size={18} /></button>
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <button type="button" aria-label={`${hidden ? "Mostrar" : "Ocultar"} ${name}`} onClick={toggle}>
          {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
        {edit && <button type="button" aria-label={`Editar ${name}`} onClick={edit}><Pencil size={16} /></button>}
        {remove && <button type="button" aria-label={`Excluir ${name}`} onClick={remove}><Trash2 size={16} /></button>}
      </div>
      {children}
    </div>
  );
}

function Side({ id }: { id: "left" | "right" }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return <div ref={setNodeRef} className="wiki-side" data-side={id} data-over={isOver}>
    {id === "left" ? "Esquerda" : "Direita"}
  </div>;
}

const templates = ["Nota", "Atalho", "Imagem", "Título de seção"];

export default function WikiLayoutEditor({ campaignId, layout, setLayout, close, target, sections, feature, base }: {
  target?: WikiTarget; campaignId: string; layout: WikiLayout; setLayout: (layout: WikiLayout) => void;
  close: () => void; sections: Partial<Record<keyof typeof wikiSections, ReactNode>>; feature?: ReactNode; base: string;
}) {
  const [original] = useState(layout);
  const [lastPosition, setLastPosition] = useState<WikiLayout["position"]>(layout.position === "hidden" ? "left" : layout.position);
  const [editing, setEditing] = useState<number | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [menu, setMenu] = useState("");
  const [images] = useState(() => new Map<string, { file: File; uploaded?: string }>());
  useEffect(() => () => {
    for (const url of images.keys()) URL.revokeObjectURL(url);
  }, [images]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const { blocks, hidden = [], shortcuts = defaultShortcuts, position } = layout;
  const invalid = blocks.some(b => typeof b !== "string" && (!b.title.trim() || !validWikiLink(b.link)));
  const items: Block[] = [...blocks];
  if (!target) items.splice(layout.featuredIndex ?? 0, 0, "featured");

  function update(next: Block[], side = position) {
    const index = next.indexOf("featured");
    setLayout({ ...layout, position: side, blocks: next.filter(b => b !== "featured"),
      ...(index >= 0 ? { featuredIndex: index } : {}) });
  }
  function isSide(b: Block) {
    return b === "featured" || b === "info" || b === "links";
  }
  function drop({ active, over }: DragEndEvent) {
    setDrag(null);
    if (!over || active.id === over.id) return;
    const from = Number(active.id);
    const to = Number(over.id);
    if (over.id === "left" || over.id === "right") {
      setLayout({ ...layout, position: over.id });
      return;
    }
    const crosses = isSide(items[from]) !== isSide(items[to]);
    update(arrayMove(items, from, to), crosses && position !== "hidden" ? "top" : position);
    setEditing(null);
  }
  function isHidden(b: Block) {
    return typeof b === "object" ? !!b.hidden : b === "featured" ? position === "hidden" : hidden.includes(b);
  }
  function place(next: WikiLayout["position"]) {
    if (next === "hidden" && position !== "hidden") setLastPosition(position);
    setLayout({ ...layout, position: next });
  }
  function toggle(b: Block) {
    if (typeof b === "object") update(items.map(item => item === b ? { ...b, hidden: !b.hidden } : item));
    else if (b === "featured") place(position === "hidden" ? lastPosition : "hidden");
    else setLayout({ ...layout, hidden: hidden.includes(b) ? hidden.filter(k => k !== b) : [...hidden, b] });
  }
  function add(where: string) {
    return <div className="wiki-insert relative">
      <button type="button" className="world-shortcut" aria-expanded={menu === where}
        onClick={() => setMenu(menu === where ? "" : where)}><Plus size={16} />Adicionar bloco</button>
      {menu === where && <div className="wiki-add">
        {templates.map(title => <button type="button" key={title} disabled={blocks.length >= 4 + maxWikiCards} onClick={() => {
          const next = [...items];
          const i = where === "end" ? next.length : next.indexOf(target ? "info" : "catalog");
          const heading = title === "Título de seção";
          next.splice(i, 0, { title, text: "", image: null, width: heading ? 3 : 1,
            link: title === "Atalho" ? "map" : "", ...(heading ? { heading } : {}) });
          update(next);
          setMenu("");
          setEditing(i);
          requestAnimationFrame(() => document.querySelector<HTMLInputElement>(".wiki-fields input")?.select());
        }}>{title}</button>)}
        {items.map((b, i) => isHidden(b) && <button key={i} type="button" onClick={() => {
          toggle(b); setMenu("");
        }}>Mostrar {label(b)}</button>)}
        <small>{blocks.length - 4}/{maxWikiCards} cartões · Não inclua segredos.</small>
      </div>}
    </div>;
  }
  async function save() {
    setSaving(true);
    try {
      const next = [...blocks];
      for (const [i, b] of blocks.entries()) {
        if (typeof b === "string" || !b.image) continue;
        const pending = images.get(b.image);
        if (!pending) continue;
        pending.uploaded ??= await uploadImageToCloudinary(pending.file);
        next[i] = { ...b, image: pending.uploaded };
      }
      await saveWikiLayout(campaignId, { ...layout, blocks: next }, original, target);
      close();
    } catch (err) {
      setError(err instanceof Error && err.message.includes("outra janela") ? err.message : formatFirebaseError(err));
      setSaving(false);
    }
  }

  function fields(card: Block, index: number) {
    function change(patch: Partial<WikiCard>) {
      update(items.map((b, i) => i === index && typeof b !== "string" ? { ...b, ...patch } : b));
    }
    return <div className="wiki-fields grid gap-2 p-2">
      {card === "banner" ? <>
        <strong>Atalhos do banner</strong>
        <div className="grid grid-cols-2 gap-1 py-2">
          {(Object.keys(wikiDestinations) as typeof shortcuts).map(key =>
            <button type="button" className="world-shortcut" key={key} aria-pressed={shortcuts.includes(key)}
              onClick={() => setLayout({ ...layout, shortcuts: shortcuts.includes(key)
                ? shortcuts.filter(k => k !== key) : [...shortcuts, key] })}>
              {shortcuts.includes(key) ? <Eye size={15} /> : <EyeOff size={15} />}{wikiDestinations[key]}
            </button>)}
        </div>
      </> : typeof card === "object" && <>
        <label>Título do cartão
          <input value={card.title} maxLength={100} onChange={e => change({ title: e.target.value })} />
        </label>
        {!card.heading && <>
          <label>Texto
            <textarea rows={3} maxLength={1000} value={card.text} onChange={e => change({ text: e.target.value })} />
          </label>
          <ImageUpload label="Imagem do cartão" aspect="free" showPreview
            value={card.image?.startsWith("blob:") ? null : card.image}
            onChange={image => change({ image })}
            onCroppedFile={file => {
              const image = URL.createObjectURL(file);
              images.set(image, { file });
              change({ image });
            }} />
          {card.image?.startsWith("blob:") && (
            <button type="button" className="world-shortcut" onClick={() => change({ image: null })}>
              Remover imagem pendente
            </button>
          )}
          <label>Destino
            <select value={!card.link || Object.hasOwn(wikiDestinations, card.link) ? card.link : "external"}
              onChange={e => change({ link: e.target.value === "external" ? "https://" : e.target.value })}>
              <option value="">Sem link</option>
              {Object.entries(wikiDestinations).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              <option value="external">Link externo</option>
            </select>
          </label>
          {card.link && !Object.hasOwn(wikiDestinations, card.link) && (
            <label>Endereço HTTPS
              <input type="url" maxLength={1500} value={card.link} onChange={e => change({ link: e.target.value })} />
            </label>
          )}
          <label>Largura
            <select value={card.width} onChange={e => change({ width: Number(e.target.value) })}>
              <option value={1}>Uma coluna</option><option value={2}>Duas colunas</option><option value={3}>Linha inteira</option>
            </select>
          </label>
          {!validWikiLink(card.link) && <p role="alert">Informe um endereço HTTPS válido.</p>}
        </>}
      </>}
      <button type="button" className="world-shortcut" onClick={() => setEditing(null)}>Concluir edição</button>
    </div>;
  }

  const main: ReactNode[] = [];
  const aside: ReactNode[] = [];
  items.forEach((b, i) => {
    const custom = typeof b === "object";
    const side = (position === "left" || position === "right") && isSide(b);
    const column = side ? aside : main;
    column.push(
      <Slot key={i} id={String(i)} block={b} busy={saving} hidden={isHidden(b)} toggle={() => toggle(b)}
        edit={custom || b === "banner" ? () => setEditing(editing === i ? null : i) : undefined}
        remove={custom ? () => { update(items.filter((_, j) => i !== j)); setEditing(null); } : undefined}>
        {editing === i && fields(b, i)}
        {!isHidden(b) && <div inert className="wiki-sample">
          {custom ? <CustomCard card={b} base={base} /> : b === "featured" ? feature : sections[b]}
        </div>}
      </Slot>
    );
  });
  return (
    <fieldset disabled={saving} className="wiki-live min-w-0"
      onPointerDown={e => { if (!(e.target as Element).closest(".wiki-insert")) setMenu(""); }}
      onKeyDown={e => { if (e.key === "Escape") setMenu(""); }}>
      <div className="wiki-edit-bar">
        <strong>Editando layout <span>— arraste os blocos para organizar</span></strong>
        <label>{target ? "Informações e referências" : "Destaques"}
          <select value={position} onChange={e => place(e.target.value as WikiLayout["position"])}>
            <option value="left">Esquerda</option><option value="right">Direita</option>
            <option value="top">Entre blocos</option>
            {!target && <option value="hidden">Ocultos</option>}
          </select>
        </label>
        {!target && <label>Colunas
          <select aria-label="Colunas de verbetes" value={layout.columns ?? 3}
            onChange={e => setLayout({ ...layout, columns: Number(e.target.value) })}>
            {[1, 2, 3, 4].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>}
        {add("bar")}
        <button type="button" className="world-shortcut" onClick={() => {
          setEditing(null); setMenu(""); setLayout(target ? defaultArticleLayout : defaultWikiLayout);
        }}>Restaurar padrão</button>
        <button type="button" className="world-shortcut" onClick={close}>Cancelar</button>
        <button type="button" className="btn-accent min-h-11 px-4" disabled={saving || invalid} onClick={save}>
          {saving ? "Salvando…" : "Salvar layout"}
        </button>
        {(invalid || error) && <p role="alert">{invalid ? "Revise títulos e links dos cartões." : error}</p>}
      </div>
      <DndContext sensors={sensors} collisionDetection={args => args.pointerCoordinates ? pointerWithin(args) : closestCenter(args)}
        onDragStart={({ active }) => { setMenu(""); setDrag(Number(active.id)); }}
        onDragEnd={drop} onDragCancel={() => setDrag(null)}>
        {drag !== null && items[drag] === "featured" && <><Side id="left" /><Side id="right" /></>}
        <SortableContext items={items.map((_, i) => String(i))}>
          <div className={target ? "wiki-article" : "wiki-layout"} data-position={position}>
            <div className={target ? "wiki-article-main" : "wiki-catalog chronicle-scroll"}>
              {main}
              {add("end")}
            </div>
            {!!aside.length && <aside className="min-w-0 space-y-4">{aside}</aside>}
          </div>
        </SortableContext>
        <DragOverlay dropAnimation={null}>
          {drag !== null && <div className="wiki-drag"><GripVertical size={18} />{label(items[drag])}</div>}
        </DragOverlay>
      </DndContext>
    </fieldset>
  );
}
