import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

const engravings = {
    body: (
        <>
            <path d="m25 41 22-25 4-1-1 6-21 23m-7-9 13 11m-12-5-5 6 3 2 5-6" />
            <circle cx="22" cy="26" r="8" strokeDasharray="4 2" />
            <path d="M12 26h6l2-5 3 10 2-5h6" />
        </>
    ),
    masks: (
        <>
            <path d="M13 22q12 5 25-2 1 20-12 24-12-4-13-22Zm5 6 5 1m6-1 5-2m-12 9q4 4 8-1" />
            <path d="m39 42 8-14m-7 10q6 0 9-4m-5-10-1-5 5-3 5 4-2 7-6 2-4-4Zm2-3 4-2 1 4-4 1Z" />
        </>
    ),
    ether: (
        <>
            <circle cx="32" cy="31" r="17" />
            <ellipse cx="32" cy="31" rx="21" ry="9" transform="rotate(-45 32 31)" />
            <path d="M17 31q15-16 30 0-15 16-30 0Zm15-22v7m0 31v8" />
            <circle cx="32" cy="31" r="4" />
        </>
    ),
    steel: (
        <>
            <path d="M11 20h30v5H27l-4 6-3 9-6-3 4-12h-7Zm13 5q0 9 7 4l1-4" />
            <circle cx="23" cy="22" r="4" />
            <path d="m29 43 18-20 4-3-2 7-17 19m-7-7 11 10m-8-5-5 6" />
        </>
    ),
    court: (
        <>
            <path d="m14 20 6 5 5-9 5 9 6-5-3 13H17Zm3 16h16M18 40h15q0 9-8 9-7 0-7-9Zm7 9v4m-5 0h10" />
            <path d="m35 44 14-26q-12-1-14 17l5-2m0-3 7-4" />
        </>
    ),
    archive: (
        <>
            <path d="M10 36q8-3 17 1 8-4 17-1v12q-9-2-17 2-9-4-17-2Zm17 1v13" />
            <circle cx="33" cy="24" r="9" />
            <path d="m40 31 9 9" />
            <circle cx="15" cy="20" r="3" />
            <path d="m17 23 7 8m-4-5-3 3" />
        </>
    ),
};
export type Emblem = keyof typeof engravings;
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
    budgets: number[];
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
                                    <svg
                                        viewBox="0 0 64 64"
                                        aria-hidden
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className={ready ? 'size-12' : 'size-20'}
                                    >
                                        <circle cx="32" cy="32" r="29" />
                                        <circle cx="32" cy="32" r="26" strokeDasharray="1 4" />
                                        {engravings[g.emblem]}
                                    </svg>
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
