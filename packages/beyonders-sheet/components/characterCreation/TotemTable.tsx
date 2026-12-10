import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { TotemEmblem, type Emblem } from './TotemEmblem';
export type { Emblem } from './TotemEmblem';

const ranks = ['I · Primária', 'II · Secundária', 'III · Terciária'];
const metals = ['#e6bd70', '#c4d3e4', '#d69c77'];

interface Totem {
    emblem: Emblem;
    label: string;
    title: string;
    description: string;
    budget: number;
    remaining: number;
    rank: number;
}

export function TotemTable({
    groups,
    budgets,
    fixed = false,
    onOrder,
    children,
}: {
    groups: Totem[];
    budgets: readonly number[];
    fixed?: boolean;
    onOrder: (order: number[]) => void;
    children: (index: number) => ReactNode;
}) {
    const [picks, setPicks] = useState<number[]>([]);
    const [tab, setTab] = useState(0);
    const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const reduce = useReducedMotion();
    useEffect(() => () => clearTimeout(timeout.current), []);
    const ready = fixed || groups.every((g) => g.rank >= 0);
    function choose(index: number) {
        if (picks.includes(index) || picks.length > 1) return;
        if (!picks.length) {
            setPicks([index]);
            return;
        }
        const order = [picks[0], index, groups.findIndex((_, i) => i !== index && i !== picks[0])];
        setPicks(order);
        timeout.current = setTimeout(
            () => {
                onOrder(order);
                setPicks([]);
            },
            reduce ? 0 : 350,
        );
    }
    function reorder() {
        setPicks([]);
        onOrder([]);
    }
    return (
        <LayoutGroup>
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 aria-live="polite" className="font-display text-xl">
                        {ready
                            ? 'Distribuição de pontos'
                            : picks.length === 3
                              ? 'Vocações seladas'
                              : picks.length
                                ? '2º Toque — Escolha sua vocação secundária'
                                : '1º Toque — Escolha sua vocação primária'}
                        {!ready && picks.length < 2 && (
                            <small className="ml-2 text-amber-200">{budgets[picks.length]} pts</small>
                        )}
                    </h3>
                    {ready && !fixed && (
                        <button
                            onClick={reorder}
                            className="rounded-lg border border-amber-200/30 px-3 py-2 text-sm"
                        >
                            ↺ Reordenar prioridades
                        </button>
                    )}
                </div>
                {ready && (
                    <div className="flex gap-2 md:hidden">
                        {groups.map((g, i) => (
                            <button
                                key={g.emblem}
                                aria-pressed={tab === i}
                                onClick={() => setTab(i)}
                                className="rounded-lg border px-2 py-2 text-sm aria-pressed:text-amber-200"
                            >
                                {g.label}
                            </button>
                        ))}
                    </div>
                )}
                <div className="grid items-start gap-3 md:grid-cols-3">
                    {groups.map((g, i) => {
                        const rank = ready ? g.rank : picks.indexOf(i);
                        const color = metals[rank] ?? '#bca786';
                        return (
                            <div
                                key={g.emblem}
                                style={{ '--metal': color } as CSSProperties}
                                className={ready && tab !== i ? 'hidden min-w-0 md:block' : 'min-w-0'}
                            >
                                <motion.button
                                    type="button"
                                    layout={!reduce}
                                    layoutId={g.emblem}
                                    disabled={fixed || (!ready && picks.includes(i))}
                                    aria-label={
                                        ready ? g.label + (fixed ? '' : ' · Reordenar prioridades') : g.label
                                    }
                                    initial={reduce ? false : { opacity: 0, y: 10 }}
                                    animate={{
                                        opacity: 1,
                                        y: 0,
                                        scale: !ready && rank === 0 && !reduce ? 1.025 : 1,
                                    }}
                                    transition={{
                                        duration: reduce ? 0 : 0.3,
                                        delay: ready || picks.length ? 0 : i * 0.06,
                                    }}
                                    onClick={() => (ready ? reorder() : choose(i))}
                                    className={
                                        'rpg-panel relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-[#111422] px-3 text-center text-[var(--metal)] focus-visible:outline-2 ' +
                                        (ready ? 'py-3' : 'min-h-40 py-6 md:min-h-72')
                                    }
                                    style={{
                                        borderColor: color,
                                        backgroundImage:
                                            'radial-gradient(ellipse at 50% 25%, ' +
                                            color +
                                            (rank >= 0 ? '28' : '12') +
                                            ', transparent 75%)',
                                    }}
                                >
                                    <TotemEmblem emblem={g.emblem} className={ready ? 'size-12' : 'size-20'} />
                                    {!ready && rank >= 0 && (
                                        <motion.span
                                            aria-hidden
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="absolute inset-x-0 top-4 tracking-[.6em]"
                                        >
                                            ✧ · ✧
                                        </motion.span>
                                    )}
                                    <strong className="font-display text-xl">{g.label}</strong>
                                    {!ready && (
                                        <>
                                            <span>{g.title}</span>
                                            <small className="text-slate-300">{g.description}</small>
                                        </>
                                    )}
                                    {rank >= 0 && (
                                        <span className="text-xs uppercase tracking-wide">{ranks[rank]} · {budgets[rank]} pts</span>
                                    )}
                                </motion.button>
                                {ready && (
                                    <motion.div
                                        initial={reduce ? false : { opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="space-y-2 pt-3"
                                    >
                                        <p className="text-sm text-[var(--metal)]" aria-live="polite">
                                            {g.remaining < 0
                                                ? 'Retire ' + -g.remaining + ' pontos'
                                                : g.remaining === 0
                                                  ? '✓ Pilar Selado'
                                                  : 'Restam ' + g.remaining + ' de ' + g.budget}
                                        </p>
                                        <div aria-hidden className="flex flex-wrap gap-1.5 pb-2">
                                            {Array.from({ length: g.budget }, (_, j) => (
                                                <span
                                                    key={j}
                                                    className={
                                                        'size-2 rotate-45 border border-[var(--metal)] ' +
                                                        (j < g.remaining
                                                            ? 'bg-[var(--metal)] shadow-[0_0_5px_var(--metal)]'
                                                            : 'opacity-30')
                                                    }
                                                />
                                            ))}
                                        </div>
                                        {children(i)}
                                    </motion.div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>
        </LayoutGroup>
    );
}
