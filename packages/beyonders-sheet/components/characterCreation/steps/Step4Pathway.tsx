import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { getPathwaySymbol, getPathwayTarotCard } from '@/lib/systems/beyondersAssets';
import { getPathwayDomainParticlesForSeq } from '../../../data/pathway-domain-vocabulary';
import type { PathwayData } from '../../../types';

type CompanionType = 'humano' | 'animal';

interface Step4PathwayProps {
    compact?: boolean;
    companionType: CompanionType;
    pathwayDisplayNames: Record<string, string>;
    pathwaysData: Record<string, PathwayData>;
    selectedPathway: string;
    setSelectedPathway: (value: string) => void;
    pathways: string[];
    pathwayDescriptions: Record<string, { shortDescription: string }>;
    permissions: {
        can_create_pathways?: boolean;
        max_pathways?: number | null;
    };
    selectedSecondaryPathways: string[];
    setSelectedSecondaryPathways: (value: string[] | ((prev: string[]) => string[])) => void;
}

const fold = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const control = 'min-h-11 rounded-md border border-amber-200/30 px-3 text-sm text-amber-100';
const wrap = (index: number, count: number) => (index + count) % count;

export function Step4Pathway({
    compact = false, companionType, pathwayDisplayNames, pathwaysData, selectedPathway, setSelectedPathway, pathways,
    pathwayDescriptions, permissions, selectedSecondaryPathways, setSelectedSecondaryPathways,
}: Step4PathwayProps) {
    const [index, setIndex] = useState(() => Math.max(0, pathways.indexOf(selectedPathway)));
    const [direction, setDirection] = useState(1);
    const [mode, setMode] = useState<'focus' | 'grid'>('focus');
    const [query, setQuery] = useState('');
    const reducedMotion = useReducedMotion();
    const [strip, setStrip] = useState<HTMLDivElement | null>(null);
    const touch = useRef<{ x: number; y: number } | null>(null);
    const active = pathways[index];
    const count = pathways.length;
    const selected = selectedPathway === active;
    const secondary = selectedSecondaryPathways.includes(active);
    const maxSecondary = (permissions.max_pathways ?? 1) - 1;
    const powersFor = (path: string) => (pathwaysData[path]?.poderesInatos ?? []).filter(p => String(p.seq).trim() === '9');
    const rank = (path: string) => powersFor(path)[0]?.nome ?? '';
    const symbol = getPathwaySymbol(active);
    const nextRank = pathwaysData[active]?.poderesInatos?.find(power => String(power.seq).trim() === '8');
    const fade = { duration: reducedMotion ? 0 : 0.16 };

    function move(delta: number) {
        setDirection(Math.sign(delta));
        setIndex(i => wrap(i + delta, count));
    }
    function explore(i: number) {
        const forward = wrap(i - index, count);
        move(forward <= count / 2 ? forward : forward - count);
        setMode('focus');
    }
    function consecrate(path: string) {
        if (selectedSecondaryPathways.includes(path)) setSelectedSecondaryPathways(prev => prev.filter(p => p !== path));
        setSelectedPathway(path);
    }
    useEffect(() => {
        if (mode !== 'focus') return;
        const keydown = (e: KeyboardEvent) => {
            if (e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable=true]'))) return;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                const delta = e.key === 'ArrowLeft' ? -1 : 1;
                setDirection(delta);
                setIndex(i => wrap(i + delta, count));
            }
        };
        window.addEventListener('keydown', keydown);
        return () => window.removeEventListener('keydown', keydown);
    }, [mode, count]);
    useEffect(() => {
        const bar = strip;
        const button = bar?.children[index] as HTMLElement | undefined;
        if (bar && button) bar.scrollTo({ left: button.offsetLeft - (bar.clientWidth - button.offsetWidth) / 2, behavior: reducedMotion ? 'instant' : 'smooth' });
    }, [index, strip, reducedMotion]);

    const matches = pathways.filter(path => fold([path, pathwayDisplayNames[path], rank(path)].join(' ')).includes(fold(query)));
    return (
        <div className="min-w-0 space-y-5">
            <div role="group" aria-label="Visualização dos caminhos" className="inline-flex max-w-full rounded-lg border border-amber-200/25 bg-[#10101b] p-1">
                {(['focus', 'grid'] as const).map(value => <button type="button" key={value} aria-pressed={mode === value} onClick={() => setMode(value)}
                    className="min-h-11 rounded px-3 text-sm text-slate-300 aria-pressed:bg-[#453728] aria-pressed:text-amber-100">
                    {value === 'focus' ? 'Explorar Cartas' : `Ver Todos (${count})`}
                </button>)}
            </div>
            <AnimatePresence mode="wait" initial={false}>
                <motion.div key={mode} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
                    {mode === 'focus' ? <>
                        <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
                            <div className="min-w-0 rounded-t-[45%] border-y border-amber-200/20 pb-2" style={{ background: `radial-gradient(ellipse at 50% 50%, ${symbol?.color ?? '#b58844'}42, transparent 72%)` }}>
                                <div role="group" aria-label="Carrossel de caminhos" className="relative isolate h-[20rem] touch-pan-y select-none overflow-hidden [perspective:700px] sm:h-[23rem]"
                                    onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
                                    onTouchCancel={() => { touch.current = null; }}
                                    onTouchEnd={e => {
                                        if (!touch.current) return;
                                        const dx = e.changedTouches[0].clientX - touch.current.x;
                                        const dy = e.changedTouches[0].clientY - touch.current.y;
                                        touch.current = null;
                                        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); move(dx < 0 ? 1 : -1); }
                                    }}>
                                    {[-1, 0, 1].map(slot => {
                                        const path = pathways[wrap(index + slot, count)];
                                        const card = getPathwayTarotCard(path);
                                        const medal = getPathwaySymbol(path);
                                        const x = (position: number) => `${-50 + position * 65}%`;
                                        return <motion.button type="button" key={path} aria-label={`${slot ? 'Explorar' : 'Em foco'} ${pathwayDisplayNames[path]}`}
                                            onClick={() => { if (slot) move(slot); }}
                                            className="absolute top-[6%] left-1/2 h-[84%] w-fit max-w-[63%] rounded-md border border-[#daba76] bg-[#171420] shadow-xl"
                                            style={{ zIndex: slot ? 1 : 2 }}
                                            initial={{ x: x(slot + direction), opacity: 0 }}
                                            animate={{ x: x(slot), scale: slot ? 0.82 : 1, rotateY: -slot * 13, rotate: slot * 5, opacity: slot ? 0.4 : 1 }}
                                            transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 27 }}>
                                            <img draggable={false} className="h-full max-w-full rounded-md object-contain" src={card?.src} alt={card?.name} />
                                            {medal && <img draggable={false} className="absolute bottom-[-.7rem] left-1/2 size-14 -translate-x-1/2 rounded-full bg-[#15121c] object-contain" style={{ boxShadow: `0 0 18px ${medal.color}` }} src={medal.src} alt="" />}
                                        </motion.button>;
                                    })}
                                </div>
                                <div className="flex items-center justify-center gap-4 text-amber-100">
                                    <button className={control} aria-label="Caminho anterior" onClick={() => move(-1)}>←</button>
                                    <span className="text-sm tabular-nums" aria-live="polite" aria-atomic="true"><span className="sr-only">{pathwayDisplayNames[active]} · </span>{index + 1} / {count}</span>
                                    <button className={control} aria-label="Próximo caminho" onClick={() => move(1)}>→</button>
                                </div>
                            </div>
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.section key={active} aria-label="Detalhes do caminho" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}
                                    className="min-w-0 space-y-3 break-words border-l border-amber-200/25 bg-[#100f19]/85 px-4 py-3 text-sm text-slate-200">
                                    <div className="flex items-center gap-3">{symbol && <img className="size-12 shrink-0" src={symbol.src} alt="" />}
                                        <div><h3 className="font-display text-3xl">{pathwayDisplayNames[active]}</h3>
                                            <p className="text-amber-200">Sequência 9 · {rank(active)}</p></div></div>
                                    {!compact && selected && <p className="text-amber-200">✓ Caminho Selecionado</p>}
                                    <p className="text-base italic">{pathwayDescriptions[active]?.shortDescription}</p>
                                    {pathwaysData[active]?.keyAttributes && <p><strong>Atributos-chave</strong> · {pathwaysData[active].keyAttributes}</p>}
                                    {powersFor(active).map(power => <div key={power.nome} className="space-y-2 border-t border-amber-200/20 pt-3">
                                        <h4 className="font-display text-lg">Poder inato · {power.nome}</h4>
                                        {power.desc && <p>{power.desc}</p>}
                                        {power.bonus && <p><strong className="text-emerald-200">Benefício</strong> · {power.bonus}</p>}
                                        {power.burden && <p><strong className="text-rose-200">Fardo</strong> · {power.burden}</p>}
                                    </div>)}
                                    {!compact && <>
                                    <h4 className="font-display text-lg">Partículas de domínio</h4>
                                    <ul className="flex flex-wrap gap-2">{getPathwayDomainParticlesForSeq(active, 9).map(p => <li key={p.name} className="rounded border border-amber-200/20 px-2 py-1">{p.name} · {p.translation}</li>)}</ul>
                                    {nextRank && <p className="text-slate-300">Próxima sequência · <strong>8 — {nextRank.nome}</strong></p>}
                                    <p className="border-l-2 border-rose-400/60 pl-3"><strong className="text-rose-200">Perda de Controle</strong> · Avançar antes de digerir a poção aumenta o risco.</p>
                                    </>}
                                    <button type="button" disabled={selected} onClick={() => consecrate(active)} className="min-h-11 rounded-md bg-[#d6b67a] px-4 py-2 font-semibold text-[#211927]">{selected ? '✓ Caminho Consagrado' : '✦ Consagrar este Caminho'}</button>
                                    {companionType === 'humano' && permissions.can_create_pathways && maxSecondary > 0 && selectedPathway && !selected &&
                                        <button type="button" className={control + ' block disabled:opacity-50'} disabled={!secondary && selectedSecondaryPathways.length >= maxSecondary}
                                            onClick={() => setSelectedSecondaryPathways(prev => secondary ? prev.filter(p => p !== active) : [...prev, active])}>
                                            {secondary ? 'Remover caminho secundário' : 'Adicionar como secundário'}
                                        </button>}
                                </motion.section>
                            </AnimatePresence>
                        </div>
                        <div ref={setStrip} role="group" aria-label="Acesso rápido aos caminhos" className="relative mt-4 flex max-w-full gap-1 overflow-x-auto border-y border-amber-200/20 py-2">
                            {pathways.map((path, i) => <button key={path} title={pathwayDisplayNames[path]} aria-label={pathwayDisplayNames[path]} aria-pressed={i === index}
                                onClick={() => explore(i)} className="size-11 shrink-0 rounded-full border border-transparent p-1 aria-pressed:border-amber-300">
                                <img src={getPathwaySymbol(path)?.src} alt="" className="size-full object-contain" />
                            </button>)}
                        </div>
                    </> : <div className="space-y-4">
                        <input type="search" aria-label="Filtrar caminhos" placeholder="Filtrar por nome ou Sequência 9..." value={query} onChange={e => setQuery(e.target.value)}
                            className="min-h-11 w-full rounded-md border border-amber-200/30 bg-[#10101b] px-3" />
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                            {matches.map(path => <div key={path} className={'relative min-w-0 rounded-lg border bg-[#13121e] ' + (path === selectedPathway || selectedSecondaryPathways.includes(path) ? 'border-amber-300' : 'border-amber-200/20')}>
                                <button className="block w-full p-3" onClick={() => explore(pathways.indexOf(path))}>
                                    <div className="relative mx-auto w-fit"><img src={getPathwayTarotCard(path)?.src} alt="" className="h-28 rounded-sm" />
                                        <img src={getPathwaySymbol(path)?.src} alt="" className="absolute -bottom-2 -left-3 size-9" /></div>
                                    <h3 className="mt-3 font-display text-lg">{pathwayDisplayNames[path]}</h3><p className="text-sm text-slate-300">Seq. 9 · {rank(path)}</p>
                                </button>
                                <button className="absolute top-0 right-0 grid size-11 place-items-center text-amber-100" aria-label={`Consagrar ${pathwayDisplayNames[path]}`} aria-pressed={path === selectedPathway}
                                    onClick={() => consecrate(path)}><span className="rounded-full border border-amber-200/40 bg-[#211a27] px-1.5">✓</span></button>
                            </div>)}
                        </div>
                        {matches.length === 0 && <p role="status">Nenhum caminho encontrado.</p>}
                    </div>}
                </motion.div>
            </AnimatePresence>
            {companionType === 'animal' && (
                <section className="rounded-xl border border-amber-200/20 bg-[#111422]/95 p-4 sm:p-5">
                    <h3 className="font-display text-2xl text-amber-100">Evolução do Caminho Primal</h3>
                    <dl className="mt-3 divide-y divide-amber-200/15">
                        {[
                            ['7', 'Rastreio de ressonância emocional', 'O dano natural aumenta um passo.'],
                            ['5', 'Metamorfose Parcial', 'Gaste 2 PE para manifestar uma adaptação bestial por uma cena.'],
                            ['4', 'Forma Híbrida', 'Uma vez por dia, gaste 10 PE para assumir forma humanoide por uma hora.'],
                            ['2', 'Passagem Instintiva', 'Uma vez por história, teleporte-se para um ambiente selvagem familiar.'],
                        ].map(([sequence, title, detail]) => (
                            <div key={sequence} className="grid gap-1 py-3 sm:grid-cols-[7rem_1fr] sm:gap-4">
                                <dt className="text-sm text-amber-200">Sequência {sequence}</dt>
                                <dd><strong className="text-slate-100">{title}</strong>
                                    <p className="mt-1 text-sm leading-relaxed text-slate-300">{detail}</p></dd>
                            </div>
                        ))}
                    </dl>
                </section>
            )}
        </div>
    );
}
